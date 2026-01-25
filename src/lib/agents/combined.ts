import { streamContent } from '../gemini';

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

const COMBINED_PROMPT = `You are a CODE DEOBFUSCATION EXPERT. Your task is to analyze and deobfuscate JavaScript code in a SINGLE pass.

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
  totalChunks: number
): AsyncGenerator<{ type: 'thinking' | 'result' | 'progress', content: string }, CombinedResult, unknown> {
  const prompt = COMBINED_PROMPT.replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  yield {
    type: 'progress',
    content: JSON.stringify({ chunkId, totalChunks, status: 'processing' })
  };

  for await (const chunk of streamContent(prompt)) {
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
      // Try to extract JSON from the result
      const jsonStr = resultMatch[1].trim();

      // Handle case where code contains backticks or special chars
      // Extract deobfuscatedCode separately if JSON parsing fails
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
