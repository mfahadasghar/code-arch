// Uses Gemini 3's 'medium' thinking level for balanced speed/quality
import { streamContent } from '../gemini';
import { CodeContext, createContextPrompt } from './context-extractor';

export interface CombinedResult {
  thinking: string;
  patterns: {
    name: string;
    confidence: number;
    description: string;
  }[];
  complexity: 'low' | 'medium' | 'high' | 'extreme';
  deobfuscatedCode: string;
  summary: string;
}

const COMBINED_PROMPT = `You are a CODE DEOBFUSCATION EXPERT. Your task is to deobfuscate this JavaScript code chunk.

{CONTEXT}

## YOUR TASK
Deobfuscate the code below. You MUST:
1. DECODE any encoded/encrypted strings using the patterns identified above
2. RENAME variables and functions using the suggested names from context (be consistent!)
3. SIMPLIFY control flow (remove dead code, simplify conditionals)
4. ADD brief documentation comments where helpful

IMPORTANT RULES:
- Preserve the exact behavior of the code
- Use the naming suggestions from context for consistency across chunks
- Make the code readable and maintainable
- Output valid, runnable JavaScript

Format your response EXACTLY like this:

<thinking>
[Your analysis - identify what this chunk does, apply context knowledge]
</thinking>

<result>
{
  "patterns": [
    {"name": "Pattern Name", "confidence": 95, "description": "Brief description"}
  ],
  "complexity": "medium",
  "summary": "What this chunk does",
  "deobfuscatedCode": "// The complete deobfuscated code here..."
}
</result>

IMPORTANT: The "deobfuscatedCode" must be the COMPLETE transformed code for this chunk.

Deobfuscate this code chunk:
\`\`\`javascript
{CODE}
\`\`\``;

const COMBINED_PROMPT_NO_CONTEXT = `You are a CODE DEOBFUSCATION EXPERT. Your task is to analyze and deobfuscate JavaScript code in a SINGLE pass.

Perform ALL of the following tasks:
1. DETECT obfuscation patterns (string encoding, variable mangling, control flow, etc.)
2. DECODE any encoded/encrypted strings
3. RENAME variables and functions to meaningful semantic names based on their behavior
4. SIMPLIFY control flow (remove dead code, simplify conditionals)
5. ADD brief documentation comments where helpful

IMPORTANT RULES:
- Preserve the exact behavior of the code
- Make the code readable and maintainable
- Use clear, descriptive variable/function names
- Keep inline comments minimal but helpful
- Output valid, runnable JavaScript

Format your response EXACTLY like this:

<thinking>
[Your analysis process - identify patterns, understand the code's purpose, plan transformations]
</thinking>

<result>
{
  "patterns": [
    {"name": "Pattern Name", "confidence": 95, "description": "Brief description"}
  ],
  "complexity": "medium",
  "summary": "One paragraph explaining what this code does",
  "deobfuscatedCode": "// The complete deobfuscated code here..."
}
</result>

IMPORTANT: The "deobfuscatedCode" must be the COMPLETE transformed code, not a snippet.

Deobfuscate this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* deobfuscateChunk(
  code: string,
  chunkId: number,
  totalChunks: number,
  context?: CodeContext
): AsyncGenerator<{ type: 'thinking' | 'result' | 'progress', content: string }, CombinedResult, unknown> {
  // Build prompt with or without context
  let prompt: string;
  if (context) {
    const contextPrompt = createContextPrompt(context);
    prompt = COMBINED_PROMPT
      .replace('{CONTEXT}', contextPrompt)
      .replace('{CODE}', code);
  } else {
    prompt = COMBINED_PROMPT_NO_CONTEXT.replace('{CODE}', code);
  }

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  yield {
    type: 'progress',
    content: JSON.stringify({ chunkId, totalChunks, status: 'processing' })
  };

  // Use 'medium' thinking for balanced speed/quality in deobfuscation
  for await (const chunk of streamContent(prompt, 'medium')) {
    fullResponse += chunk;

    // Stream thinking content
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
  let result: CombinedResult = {
    thinking: thinkingContent,
    patterns: [],
    complexity: 'medium',
    deobfuscatedCode: code, // Fallback to original
    summary: ''
  };

  if (resultMatch) {
    try {
      const jsonStr = resultMatch[1].trim();
      const parsed = JSON.parse(jsonStr);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse combined result, attempting extraction:', e);

      // Try to extract deobfuscatedCode manually
      const codeMatch = fullResponse.match(/"deobfuscatedCode"\s*:\s*"([\s\S]*?)"\s*\}/);
      if (codeMatch) {
        try {
          result.deobfuscatedCode = JSON.parse(`"${codeMatch[1]}"`);
        } catch {
          // Try extracting code block from response
          const codeBlockMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
          if (codeBlockMatch) {
            result.deobfuscatedCode = codeBlockMatch[1];
          }
        }
      }
    }
  }

  yield {
    type: 'progress',
    content: JSON.stringify({ chunkId, totalChunks, status: 'complete' })
  };

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
