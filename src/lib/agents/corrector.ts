// Corrector Agent - Self-correction with feedback context
// Uses Gemini 3's 'high' thinking level for complex debugging reasoning
import { streamContent } from '../gemini';

export interface CorrectorResult {
  thinking: string;
  correctedCode: string;
  changesApplied: string[];
  confidence: number;
}

const CORRECTOR_PROMPT = `You are the CORRECTOR AGENT - an expert at fixing deobfuscated code to match original behavior.

Your task: Fix the deobfuscated code so it behaves identically to the original.

CONTEXT:
- The deobfuscated code was generated from the original obfuscated code
- Verification found behavioral differences between them
- You must fix the deobfuscated code WITHOUT changing its readability

FEEDBACK FROM VERIFICATION:
{FEEDBACK}

IMPORTANT: Think carefully about why the behavior differs and how to fix it.

Guidelines:
- Focus on fixing the BEHAVIOR, not the obfuscation style
- Keep variable names readable (don't revert to obfuscated names)
- Preserve any comments and documentation
- Make minimal changes to fix the issues
- If a function was incorrectly simplified, restore the correct logic

Format your response EXACTLY like this:

<thinking>
[Analyze the differences. Why does the deobfuscated code behave differently? What specific changes are needed to fix the behavior while keeping code readable?]
</thinking>

<result>
{
  "correctedCode": "// The fixed code here - complete, executable JavaScript\\nfunction example() {\\n  return 'fixed';\\n}",
  "changesApplied": [
    "Fixed incorrect simplification of X",
    "Restored missing logic in function Y"
  ],
  "confidence": 85
}
</result>

CRITICAL:
- The result MUST be valid JSON
- "correctedCode" must be the COMPLETE fixed code (not a diff)
- Escape all quotes, backslashes, and newlines properly
- "changesApplied" should list each fix you made
- "confidence" is 0-100 indicating how confident you are the fix is correct

ORIGINAL CODE (obfuscated - this is the source of truth for behavior):
\`\`\`javascript
{ORIGINAL}
\`\`\`

DEOBFUSCATED CODE (needs fixing):
\`\`\`javascript
{DEOBFUSCATED}
\`\`\``;

export async function* correctWithFeedback(
  originalCode: string,
  deobfuscatedCode: string,
  feedback: string
): AsyncGenerator<{ type: 'thinking' | 'result'; content: string }, CorrectorResult, unknown> {
  const prompt = CORRECTOR_PROMPT
    .replace('{ORIGINAL}', originalCode)
    .replace('{DEOBFUSCATED}', deobfuscatedCode)
    .replace('{FEEDBACK}', feedback);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'high' thinking level for complex debugging reasoning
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
  let result: CorrectorResult = {
    thinking: thinkingContent,
    correctedCode: deobfuscatedCode, // Fallback to original if parsing fails
    changesApplied: [],
    confidence: 0,
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = {
        ...result,
        correctedCode: parsed.correctedCode || deobfuscatedCode,
        changesApplied: parsed.changesApplied || [],
        confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 50,
      };
    } catch (e) {
      console.error('Failed to parse corrector result:', e);

      // Try to extract code from markdown blocks
      const codeMatch = fullResponse.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
      if (codeMatch) {
        result.correctedCode = codeMatch[1].trim();
        result.changesApplied = ['Code extracted from response'];
        result.confidence = 40;
      }
    }
  } else {
    // Try to extract code block
    const codeMatch = fullResponse.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
    if (codeMatch) {
      result.correctedCode = codeMatch[1].trim();
      result.changesApplied = ['Code extracted from response'];
      result.confidence = 40;
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}

/**
 * Generate feedback string from behavior comparison
 */
export function generateFeedback(
  attemptNumber: number,
  differences: string[],
  originalOutput: string[],
  deobfuscatedOutput: string[]
): string {
  const lines: string[] = [
    `Attempt ${attemptNumber} failed verification.`,
    '',
    'Behavioral differences found:',
    ...differences.map(d => `  - ${d}`),
    '',
  ];

  if (originalOutput.length > 0 || deobfuscatedOutput.length > 0) {
    lines.push('Console output comparison:');
    lines.push('  Original output:');
    if (originalOutput.length === 0) {
      lines.push('    (no output)');
    } else {
      originalOutput.slice(0, 10).forEach(o => lines.push(`    > ${o}`));
      if (originalOutput.length > 10) {
        lines.push(`    ... and ${originalOutput.length - 10} more lines`);
      }
    }
    lines.push('  Deobfuscated output:');
    if (deobfuscatedOutput.length === 0) {
      lines.push('    (no output)');
    } else {
      deobfuscatedOutput.slice(0, 10).forEach(o => lines.push(`    > ${o}`));
      if (deobfuscatedOutput.length > 10) {
        lines.push(`    ... and ${deobfuscatedOutput.length - 10} more lines`);
      }
    }
  }

  return lines.join('\n');
}
