import { streamContent } from '../gemini';
import { AnalysisResult } from '@/types';

const REFACTOR_PROMPT = `You are a code refactoring expert specializing in JavaScript/TypeScript deobfuscation. Your task is to transform obfuscated code into clean, readable code while preserving exact functionality.

Given the analysis:
{ANALYSIS}

Apply these transformations:
1. RENAME: Replace obfuscated variable/function names with meaningful semantic names based on their behavior
   - _0x1234 -> descriptive names like "encryptData", "userConfig", etc.
   - Single letters (a, b, x) -> meaningful names based on usage
2. DECODE: Convert encoded strings back to readable form
   - Hex strings -> actual text
   - Base64 -> decoded content
   - Escaped characters -> normal characters
3. SIMPLIFY: Untangle obfuscated control flow
   - Flatten unnecessary nesting
   - Simplify complex ternary chains
   - Remove dead code branches
4. COMMENT: Add brief inline comments for non-obvious logic

CRITICAL RULES:
- PRESERVE exact behavior - do not change functionality
- Output ONLY the refactored code, no explanations
- Keep the code syntactically valid JavaScript
- Do not add new functionality or remove existing functionality

Here is the obfuscated code to refactor:

`;

export async function* refactorCode(
  code: string,
  analysis: AnalysisResult
): AsyncGenerator<string, void, unknown> {
  const analysisJson = JSON.stringify(analysis, null, 2);
  const prompt =
    REFACTOR_PROMPT.replace('{ANALYSIS}', analysisJson) +
    '```javascript\n' +
    code +
    '\n```\n\nRefactored code:';

  let inCodeBlock = false;
  let codeBlockStarted = false;
  let buffer = '';

  for await (const chunk of streamContent(prompt)) {
    buffer += chunk;

    // Handle code block detection
    if (!codeBlockStarted) {
      const codeBlockMatch = buffer.match(/```(?:javascript|js)?\s*\n/);
      if (codeBlockMatch) {
        codeBlockStarted = true;
        inCodeBlock = true;
        buffer = buffer.substring(codeBlockMatch.index! + codeBlockMatch[0].length);
      }
    }

    if (inCodeBlock) {
      // Check for end of code block
      const endIndex = buffer.indexOf('```');
      if (endIndex !== -1) {
        yield buffer.substring(0, endIndex);
        inCodeBlock = false;
        buffer = '';
      } else {
        // Yield most of the buffer, keep last few chars in case ``` is split across chunks
        if (buffer.length > 3) {
          yield buffer.substring(0, buffer.length - 3);
          buffer = buffer.substring(buffer.length - 3);
        }
      }
    } else if (!codeBlockStarted) {
      // No code block yet, just stream the raw content
      yield chunk;
    }
  }

  // Yield any remaining buffer
  if (buffer && !buffer.includes('```')) {
    yield buffer;
  }
}

export async function refactorCodeSync(
  code: string,
  analysis: AnalysisResult
): Promise<string> {
  let result = '';
  for await (const chunk of refactorCode(code, analysis)) {
    result += chunk;
  }
  return result;
}
