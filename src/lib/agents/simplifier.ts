import { streamContent } from '../gemini';
import { DetectiveResult } from './detective';

export interface SimplifierResult {
  thinking: string;
  simplifications: {
    type: string;
    description: string;
    before: string;
    after: string;
  }[];
  simplifiedCode: string;
}

const SIMPLIFIER_PROMPT = `You are the SIMPLIFIER AGENT - an expert in simplifying complex control flow and removing obfuscation artifacts.

The DETECTIVE AGENT found these patterns:
{PATTERNS}

Your task: Simplify control flow and remove dead code/obfuscation artifacts.

IMPORTANT: Think out loud. Explain each simplification you make.

Simplifications to apply:
- Remove string array + decoder function (inline the actual strings)
- Remove array rotation IIFE (it's just initialization)
- Flatten unnecessary nesting
- Convert hex numbers to decimal (0x64 → 100)
- Remove dead code branches
- Simplify complex ternary chains
- Remove redundant variable assignments
- Convert IIFE to direct code where appropriate

CRITICAL: Preserve exact behavior. Only simplify, never change logic.

Format your response EXACTLY like this:

<thinking>
[Analyze the code structure, identify simplification opportunities, explain what each change does and why it's safe]
</thinking>

<result>
{
  "simplifications": [
    {
      "type": "inline-strings",
      "description": "Removed string lookup array and inlined actual string values",
      "before": "_0x3f('0x1')",
      "after": "'Hello'"
    }
  ],
  "simplifiedCode": "function greet(name) { return 'Hello ' + name; }"
}
</result>

CRITICAL:
- The result MUST be valid JSON
- Escape all quotes and backslashes in "simplifiedCode" properly
- "simplifications" must be an array (even if empty: [])
- "simplifiedCode" must contain the COMPLETE simplified code

Simplify this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* simplifyCode(
  code: string,
  detectiveResult: DetectiveResult
): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, SimplifierResult, unknown> {
  const patternsStr = JSON.stringify(detectiveResult.patterns, null, 2);
  const prompt = SIMPLIFIER_PROMPT
    .replace('{PATTERNS}', patternsStr)
    .replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  for await (const chunk of streamContent(prompt)) {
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

  const resultMatch = fullResponse.match(/<result>\s*([\s\S]*?)\s*<\/result>/);
  let result: SimplifierResult = {
    thinking: thinkingContent,
    simplifications: [],
    simplifiedCode: code
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse simplifier result, attempting extraction:', e);
      // Try to extract simplifiedCode manually
      const codeMatch = resultMatch[1].match(/"simplifiedCode"\s*:\s*"([\s\S]*?)(?:"\s*\}|\"\s*,)/);
      if (codeMatch) {
        try {
          result.simplifiedCode = JSON.parse(`"${codeMatch[1]}"`);
        } catch {
          // Try extracting code block from response
          const codeBlockMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
          if (codeBlockMatch) {
            result.simplifiedCode = codeBlockMatch[1];
          }
        }
      }
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
