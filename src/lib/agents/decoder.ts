// Uses Gemini 3's 'low' thinking level for straightforward string decoding
import { streamContent } from '../gemini';
import { DetectiveResult } from './detective';

export interface DecoderResult {
  thinking: string;
  decodedStrings: {
    original: string;
    decoded: string;
    encoding: string;
  }[];
  decodedCode: string;
}

const DECODER_PROMPT = `You are the DECODER AGENT - an expert in decoding obfuscated strings and encodings.

The DETECTIVE AGENT found these patterns:
{PATTERNS}

Your task: Decode ALL encoded strings in the code and output the FULL transformed code.

IMPORTANT: Think out loud. Show your decoding process step by step.

Look for:
- Hex encoded strings (\\x48\\x65\\x6c\\x6c\\x6f → "Hello")
- Unicode escapes (\\u0048 → "H")
- Base64 encoded content
- String array lookups (replace with actual strings)
- Character code constructions (String.fromCharCode)
- Array rotation/shuffling patterns

Format your response EXACTLY like this:

<thinking>
[Show your decoding process - identify each encoded string, decode it step by step, verify the result]
</thinking>

<result>
{
  "decodedStrings": [
    {
      "original": "\\\\x48\\\\x65\\\\x6c\\\\x6c\\\\x6f",
      "decoded": "Hello",
      "encoding": "hex"
    }
  ],
  "decodedCode": "function example() { return 'Hello'; }"
}
</result>

CRITICAL:
- The result MUST be valid JSON
- Escape all quotes and backslashes in the "decodedCode" field properly
- "decodedStrings" must be an array (even if empty: [])
- "decodedCode" must contain the COMPLETE transformed code as a single string

Decode this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* decodeStrings(
  code: string,
  detectiveResult: DetectiveResult
): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, DecoderResult, unknown> {
  const patternsStr = JSON.stringify(detectiveResult.patterns, null, 2);
  const prompt = DECODER_PROMPT
    .replace('{PATTERNS}', patternsStr)
    .replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'low' thinking for straightforward string decoding
  for await (const chunk of streamContent(prompt, 'low')) {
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
  let result: DecoderResult = {
    thinking: thinkingContent,
    decodedStrings: [],
    decodedCode: code
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse decoder result, attempting extraction:', e);
      // Try to extract decodedCode manually
      const codeMatch = resultMatch[1].match(/"decodedCode"\s*:\s*"([\s\S]*?)(?:"\s*\}|\"\s*,)/);
      if (codeMatch) {
        try {
          result.decodedCode = JSON.parse(`"${codeMatch[1]}"`);
        } catch {
          // Try extracting code block from response
          const codeBlockMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
          if (codeBlockMatch) {
            result.decodedCode = codeBlockMatch[1];
          }
        }
      }
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
