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

Your task: Decode ALL encoded strings in the code.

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
      "original": "\\x48\\x65\\x6c\\x6c\\x6f",
      "decoded": "Hello",
      "encoding": "hex"
    }
  ],
  "decodedCode": "// The full code with all strings decoded inline..."
}
</result>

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
      console.error('Failed to parse decoder result:', e);
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
