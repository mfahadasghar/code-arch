// Tester Agent - AI-powered test case generation
// Uses Gemini 3's 'medium' thinking level for balanced test generation
import { streamContent } from '../gemini';
import { TestCase } from '../sandbox';

export interface TesterResult {
  thinking: string;
  testCases: TestCase[];
  coverage: {
    functions: string[];
    branches: string[];
    edgeCases: string[];
  };
}

const TESTER_PROMPT = `You are the TESTER AGENT - an expert at analyzing JavaScript code and generating executable test cases.

Your task: Generate test cases that will verify the behavior of this code by comparing console outputs.

CRITICAL REQUIREMENTS:
1. Test cases must be EXECUTABLE JavaScript code
2. Each test MUST produce console.log output to verify behavior
3. Tests should call functions defined in the code
4. If the code is self-executing (IIFE), create tests that verify its side effects
5. Keep tests simple and focused on one behavior each

Test case guidelines:
- Always use console.log() to output results
- Test main functions with typical inputs
- Test edge cases (empty strings, zero, null if applicable)
- If code defines variables/functions globally, use them
- If code is an IIFE that runs immediately, create a test that just verifies execution

Format your response EXACTLY like this:

<thinking>
[Analyze: What functions are defined? What do they do? What would be good test inputs?]
</thinking>

<result>
{
  "testCases": [
    {
      "id": "test_1",
      "name": "Test function with normal input",
      "description": "Verifies the main function works correctly",
      "setup": "",
      "input": "var result = myFunction(5);\\nconsole.log('Result:', result);"
    }
  ],
  "coverage": {
    "functions": ["myFunction"],
    "branches": [],
    "edgeCases": ["normal input"]
  }
}
</result>

IMPORTANT:
- The "input" field must be valid, executable JavaScript
- Use semicolons at the end of statements
- Use console.log() to output values for comparison
- If no functions are defined, test the overall execution effect
- Escape newlines as \\n and quotes properly in JSON

Analyze and generate tests for this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* generateTestCases(
  code: string
): AsyncGenerator<{ type: 'thinking' | 'result'; content: string }, TesterResult, unknown> {
  const prompt = TESTER_PROMPT.replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'medium' thinking for balanced test case generation
  for await (const chunk of streamContent(prompt, 'medium')) {
    fullResponse += chunk;

    if (fullResponse.includes('<thinking>') && !thinkingComplete) {
      const thinkingStart = fullResponse.indexOf('<thinking>') + 10;
      const thinkingEnd = fullResponse.indexOf('</thinking>');

      if (thinkingEnd > -1) {
        thinkingContent = fullResponse.substring(thinkingStart, thinkingEnd);
        thinkingComplete = true;
        yield { type: 'thinking', content: thinkingContent };
      } else {
        const currentThinking = fullResponse.substring(thinkingStart);
        if (currentThinking.length > thinkingContent.length) {
          const newContent = currentThinking.substring(thinkingContent.length);
          thinkingContent = currentThinking;
          yield { type: 'thinking', content: newContent };
        }
      }
    }
  }

  // Parse result
  const resultMatch = fullResponse.match(/<result>\s*([\s\S]*?)\s*<\/result>/);
  let result: TesterResult = {
    thinking: thinkingContent,
    testCases: [],
    coverage: {
      functions: [],
      branches: [],
      edgeCases: [],
    },
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = {
        ...result,
        testCases: (parsed.testCases || []).map((tc: Partial<TestCase>, i: number) => ({
          id: tc.id || `test_${i + 1}`,
          name: tc.name || `Test ${i + 1}`,
          description: tc.description || '',
          setup: tc.setup || '',
          input: tc.input || '',
        })),
        coverage: {
          functions: parsed.coverage?.functions || [],
          branches: parsed.coverage?.branches || [],
          edgeCases: parsed.coverage?.edgeCases || [],
        },
      };
    } catch (e) {
      console.error('Failed to parse tester result:', e);
      // Try to extract test cases manually
      result.testCases = extractTestCasesFromText(fullResponse);
    }
  } else {
    // Fallback: try to extract from raw response
    result.testCases = extractTestCasesFromText(fullResponse);
  }

  // Filter out invalid test cases and ensure we have valid ones
  result.testCases = result.testCases.filter(tc => {
    // Must have actual code, not just comments
    const hasCode = tc.input && tc.input.trim().length > 0;
    const isOnlyComment = /^\s*\/\//.test(tc.input.trim()) && !tc.input.includes('\n');
    return hasCode && !isOnlyComment;
  });

  // If no valid tests, generate smart fallback tests based on code analysis
  if (result.testCases.length === 0) {
    result.testCases = generateFallbackTests(code);
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}

/**
 * Generate fallback test cases by analyzing the code structure
 */
function generateFallbackTests(code: string): TestCase[] {
  const tests: TestCase[] = [];

  // Find function declarations
  const funcMatches = code.match(/function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g);
  const arrowFuncMatches = code.match(/(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:\([^)]*\)|[a-zA-Z_$][a-zA-Z0-9_$]*)\s*=>/g);

  const functionNames: string[] = [];

  if (funcMatches) {
    funcMatches.forEach(match => {
      const name = match.replace(/function\s+/, '').replace(/\s*\($/, '');
      if (name && !functionNames.includes(name)) {
        functionNames.push(name);
      }
    });
  }

  if (arrowFuncMatches) {
    arrowFuncMatches.forEach(match => {
      const nameMatch = match.match(/(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (nameMatch && nameMatch[1] && !functionNames.includes(nameMatch[1])) {
        functionNames.push(nameMatch[1]);
      }
    });
  }

  // Generate tests for found functions
  functionNames.slice(0, 3).forEach((funcName, i) => {
    tests.push({
      id: `auto_test_${i + 1}`,
      name: `Test ${funcName} function`,
      description: `Auto-generated test for ${funcName}`,
      setup: '',
      input: `try {
  var result = typeof ${funcName} === 'function' ? ${funcName}() : ${funcName};
  console.log('${funcName} result:', result);
} catch(e) {
  console.log('${funcName} error:', e.message);
}`,
    });
  });

  // Always add a basic execution test
  tests.push({
    id: 'auto_test_execution',
    name: 'Basic Execution Test',
    description: 'Verifies code executes and captures any output',
    setup: '',
    input: `console.log('Execution complete');`,
  });

  // Check for common patterns and add specific tests
  if (code.includes('console.log')) {
    // Code already has console.log - just verify execution
    tests.unshift({
      id: 'auto_test_existing_output',
      name: 'Verify Existing Output',
      description: 'Code has console.log statements - verifying they execute',
      setup: '',
      input: `// Code already produces output`,
    });
  }

  return tests;
}

/**
 * Attempt to extract test cases from unstructured text
 */
function extractTestCasesFromText(text: string): TestCase[] {
  const testCases: TestCase[] = [];

  // Look for code blocks that might be tests
  const codeBlocks = text.match(/```(?:javascript|js)?\n([\s\S]*?)```/g);

  if (codeBlocks) {
    codeBlocks.forEach((block, i) => {
      const code = block.replace(/```(?:javascript|js)?\n/, '').replace(/```$/, '').trim();
      // Only include if it looks like executable code (not just comments)
      if (code.length > 0 && code.length < 1000 && !code.startsWith('//')) {
        testCases.push({
          id: `extracted_test_${i + 1}`,
          name: `Extracted Test ${i + 1}`,
          description: 'Test case extracted from AI response',
          setup: '',
          input: code,
        });
      }
    });
  }

  return testCases;
}

/**
 * Generate quick test cases without streaming
 */
export async function quickGenerateTests(code: string): Promise<TestCase[]> {
  const generator = generateTestCases(code);
  let result: TesterResult | undefined;

  for await (const chunk of generator) {
    if (chunk.type === 'result') {
      result = JSON.parse(chunk.content);
    }
  }

  return result?.testCases || [];
}
