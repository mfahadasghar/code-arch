// Uses Gemini 3's 'high' thinking level for comprehensive codebase analysis
import { streamContent } from '../gemini';

export interface CodeContext {
  globals: {
    name: string;
    type: 'variable' | 'function' | 'class' | 'array';
    purpose?: string;
  }[];
  encodingPatterns: {
    type: string;
    description: string;
    decoderFunction?: string;
    stringArrayName?: string;
  }[];
  structure: {
    hasIIFE: boolean;
    hasStringArray: boolean;
    hasControlFlowFlattening: boolean;
    hasDeadCode: boolean;
    mainEntryPoint?: string;
  };
  namingMap: {
    obfuscated: string;
    suggested: string;
    reason: string;
  }[];
  summary: string;
}

const CONTEXT_EXTRACTOR_PROMPT = `You are a CODE ANALYSIS EXPERT. Your task is to extract structural context from obfuscated JavaScript code.

DO NOT deobfuscate the code. Only analyze and extract information about:
1. Global variables, functions, and classes
2. Obfuscation/encoding patterns used
3. Code structure (IIFE, string arrays, control flow)
4. Suggest meaningful names for obfuscated identifiers

This context will be used to process the code in chunks, so focus on information that helps understand the WHOLE codebase.

Format your response EXACTLY like this:

<thinking>
[Analyze the code structure, identify patterns, note important globals]
</thinking>

<result>
{
  "globals": [
    {"name": "_0x1234", "type": "array", "purpose": "String lookup table"},
    {"name": "_0x5678", "type": "function", "purpose": "String decoder function"}
  ],
  "encodingPatterns": [
    {
      "type": "String Array Rotation",
      "description": "Strings stored in array with rotation/shuffle function",
      "decoderFunction": "_0x5678",
      "stringArrayName": "_0x1234"
    }
  ],
  "structure": {
    "hasIIFE": true,
    "hasStringArray": true,
    "hasControlFlowFlattening": false,
    "hasDeadCode": true,
    "mainEntryPoint": "init"
  },
  "namingMap": [
    {"obfuscated": "_0xabc", "suggested": "config", "reason": "Holds configuration object"},
    {"obfuscated": "_0xdef", "suggested": "handleClick", "reason": "Event handler for clicks"}
  ],
  "summary": "This code appears to be a [describe purpose]. It uses string array encoding with a rotation function. Main functionality includes [key features]."
}
</result>

Analyze this code and extract context:
\`\`\`javascript
{CODE}
\`\`\``;

// Gemini 3 supports 1M tokens - we can analyze much larger portions
// For context extraction, we analyze a significant portion for better understanding
const MAX_ANALYSIS_LENGTH = 400000; // ~100k tokens - leverage Gemini 3's large context

export async function* extractContext(
  code: string
): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, CodeContext, unknown> {
  // For large files, analyze the beginning (where most globals/patterns are defined)
  const codeToAnalyze = code.length > MAX_ANALYSIS_LENGTH
    ? code.substring(0, MAX_ANALYSIS_LENGTH) + '\n// ... (truncated for analysis)'
    : code;

  const prompt = CONTEXT_EXTRACTOR_PROMPT.replace('{CODE}', codeToAnalyze);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'high' thinking for comprehensive codebase structure analysis
  for await (const chunk of streamContent(prompt, 'high')) {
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
  let result: CodeContext = {
    globals: [],
    encodingPatterns: [],
    structure: {
      hasIIFE: false,
      hasStringArray: false,
      hasControlFlowFlattening: false,
      hasDeadCode: false
    },
    namingMap: [],
    summary: ''
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse context result:', e);
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}

/**
 * Create a compact context string to include with each chunk
 */
export function createContextPrompt(context: CodeContext): string {
  let prompt = `## CODEBASE CONTEXT (from full file analysis)\n\n`;

  prompt += `### Summary\n${context.summary}\n\n`;

  if (context.encodingPatterns.length > 0) {
    prompt += `### Encoding Patterns Detected\n`;
    context.encodingPatterns.forEach(p => {
      prompt += `- **${p.type}**: ${p.description}`;
      if (p.decoderFunction) prompt += ` (decoder: ${p.decoderFunction})`;
      if (p.stringArrayName) prompt += ` (string array: ${p.stringArrayName})`;
      prompt += '\n';
    });
    prompt += '\n';
  }

  if (context.globals.length > 0) {
    prompt += `### Global Identifiers\n`;
    context.globals.slice(0, 20).forEach(g => { // Limit to top 20 to save tokens
      prompt += `- \`${g.name}\` (${g.type}): ${g.purpose || 'unknown purpose'}\n`;
    });
    prompt += '\n';
  }

  if (context.namingMap.length > 0) {
    prompt += `### Suggested Renames (use these consistently!)\n`;
    context.namingMap.slice(0, 30).forEach(n => { // Limit to top 30
      prompt += `- \`${n.obfuscated}\` → \`${n.suggested}\` (${n.reason})\n`;
    });
    prompt += '\n';
  }

  prompt += `### Structure\n`;
  prompt += `- IIFE wrapper: ${context.structure.hasIIFE ? 'Yes' : 'No'}\n`;
  prompt += `- String array: ${context.structure.hasStringArray ? 'Yes' : 'No'}\n`;
  prompt += `- Control flow flattening: ${context.structure.hasControlFlowFlattening ? 'Yes' : 'No'}\n`;
  if (context.structure.mainEntryPoint) {
    prompt += `- Main entry point: ${context.structure.mainEntryPoint}\n`;
  }

  return prompt;
}
