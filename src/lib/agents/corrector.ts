// Corrector Agent - Self-correction with feedback context
// Uses Gemini 3's 'high' thinking level and THOUGHT SIGNATURES for reasoning continuity
import {
  streamContent,
  createChatSession,
  chatWithThoughtSignatures,
  ChatSession,
  getSessionInfo
} from '../gemini';

export interface CorrectorResult {
  thinking: string;
  correctedCode: string;
  changesApplied: string[];
  confidence: number;
  usedThoughtSignatures?: boolean;
}

// System prompt for the corrector with thought signature awareness
const CORRECTOR_SYSTEM_PROMPT = `You are the CORRECTOR AGENT - an expert at fixing deobfuscated code to match original behavior.

IMPORTANT: You are in a MULTI-TURN CORRECTION SESSION. Your reasoning is preserved across turns via Thought Signatures.
- Build upon your previous analysis
- Reference your earlier findings
- Each correction should learn from the last attempt

Your task: Fix the deobfuscated code so it behaves identically to the original.

Guidelines:
- Focus on fixing the BEHAVIOR, not the obfuscation style
- Keep variable names readable (don't revert to obfuscated names)
- Preserve any comments and documentation
- Make minimal changes to fix the issues
- If a function was incorrectly simplified, restore the correct logic

Format your response EXACTLY like this:

<thinking>
[Analyze the differences. Why does the deobfuscated code behave differently? What specific changes are needed? If this is a retry, reference what you learned from the previous attempt.]
</thinking>

<result>
{
  "correctedCode": "// The fixed code here",
  "changesApplied": ["List of changes made"],
  "confidence": 85
}
</result>`;

const CORRECTION_REQUEST_TEMPLATE = `
CORRECTION ATTEMPT #{ATTEMPT}

FEEDBACK FROM VERIFICATION:
{FEEDBACK}

ORIGINAL CODE (obfuscated - source of truth for behavior):
\`\`\`javascript
{ORIGINAL}
\`\`\`

CURRENT DEOBFUSCATED CODE (needs fixing):
\`\`\`javascript
{DEOBFUSCATED}
\`\`\`

Please analyze and fix the code. Remember to build upon your previous reasoning if this is a retry.`;

// Store for active correction sessions (enables thought signature continuity)
const activeSessions = new Map<string, ChatSession>();

/**
 * Create a new correction session with thought signatures
 * Returns a session ID for tracking
 */
export function createCorrectionSession(): string {
  const sessionId = `correction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const session = createChatSession();
  activeSessions.set(sessionId, session);
  console.log(`Created correction session: ${sessionId}`);
  return sessionId;
}

/**
 * Get session info for a correction session
 */
export function getCorrectionSessionInfo(sessionId: string): { turns: number; hasSignature: boolean } | null {
  const session = activeSessions.get(sessionId);
  if (!session) return null;
  const info = getSessionInfo(session);
  return { turns: info.turns, hasSignature: info.hasThoughtSignature };
}

/**
 * Clear a correction session
 */
export function clearCorrectionSession(sessionId: string): void {
  activeSessions.delete(sessionId);
  console.log(`Cleared correction session: ${sessionId}`);
}

/**
 * Correct code using thought signatures for multi-turn reasoning continuity
 * This maintains the AI's chain of thought across multiple correction attempts
 */
export async function* correctWithThoughtSignatures(
  sessionId: string,
  attemptNumber: number,
  originalCode: string,
  deobfuscatedCode: string,
  feedback: string
): AsyncGenerator<{ type: 'thinking' | 'result' | 'signature'; content: string }, CorrectorResult, unknown> {
  const session = activeSessions.get(sessionId);

  if (!session) {
    throw new Error(`Correction session not found: ${sessionId}`);
  }

  // Initialize session with system prompt on first turn
  if (session.history.length === 0) {
    session.history.push({
      role: 'user',
      content: CORRECTOR_SYSTEM_PROMPT,
    });
    session.history.push({
      role: 'model',
      content: 'I understand. I am the Corrector Agent ready to fix deobfuscated code. I will maintain reasoning continuity across correction attempts using thought signatures. Please provide the code and feedback.',
    });
  }

  // Build the correction request
  const correctionRequest = CORRECTION_REQUEST_TEMPLATE
    .replace('{ATTEMPT}', String(attemptNumber))
    .replace('{FEEDBACK}', feedback)
    .replace('{ORIGINAL}', originalCode)
    .replace('{DEOBFUSCATED}', deobfuscatedCode);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;
  let capturedSignature = false;

  console.log(`Correction attempt ${attemptNumber} with thought signatures (session: ${sessionId})`);

  // Use chat with thought signatures
  for await (const chunk of chatWithThoughtSignatures(session, correctionRequest, 'high')) {
    if (chunk.type === 'signature') {
      capturedSignature = true;
      yield { type: 'signature', content: 'Thought signature captured for reasoning continuity' };
      continue;
    }

    if (chunk.type === 'thought') {
      yield { type: 'thinking', content: chunk.text };
      continue;
    }

    // Content chunk
    fullResponse += chunk.text;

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
  let result: CorrectorResult = {
    thinking: thinkingContent,
    correctedCode: deobfuscatedCode,
    changesApplied: [],
    confidence: 0,
    usedThoughtSignatures: capturedSignature,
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
      const codeMatch = fullResponse.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
      if (codeMatch) {
        result.correctedCode = codeMatch[1].trim();
        result.changesApplied = ['Code extracted from response'];
        result.confidence = 40;
      }
    }
  } else {
    const codeMatch = fullResponse.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
    if (codeMatch) {
      result.correctedCode = codeMatch[1].trim();
      result.changesApplied = ['Code extracted from response'];
      result.confidence = 40;
    }
  }

  const sessionInfo = getSessionInfo(session);
  console.log(`Correction complete. Session has ${sessionInfo.turns} turns, signature: ${sessionInfo.hasThoughtSignature}`);

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}

/**
 * Legacy function - correct without thought signatures (single turn)
 * Kept for backwards compatibility
 */
export async function* correctWithFeedback(
  originalCode: string,
  deobfuscatedCode: string,
  feedback: string
): AsyncGenerator<{ type: 'thinking' | 'result'; content: string }, CorrectorResult, unknown> {
  const prompt = `${CORRECTOR_SYSTEM_PROMPT}

${CORRECTION_REQUEST_TEMPLATE
    .replace('{ATTEMPT}', '1')
    .replace('{FEEDBACK}', feedback)
    .replace('{ORIGINAL}', originalCode)
    .replace('{DEOBFUSCATED}', deobfuscatedCode)}`;

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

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

  const resultMatch = fullResponse.match(/<result>\s*([\s\S]*?)\s*<\/result>/);
  let result: CorrectorResult = {
    thinking: thinkingContent,
    correctedCode: deobfuscatedCode,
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
      const codeMatch = fullResponse.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
      if (codeMatch) {
        result.correctedCode = codeMatch[1].trim();
        result.changesApplied = ['Code extracted from response'];
        result.confidence = 40;
      }
    }
  } else {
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
