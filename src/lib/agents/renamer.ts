// Uses Gemini 3's 'medium' thinking level for semantic understanding
import { streamContent } from '../gemini';
import { DetectiveResult } from './detective';

export interface RenamerResult {
  thinking: string;
  renames: {
    original: string;
    suggested: string;
    reason: string;
    confidence: number;
  }[];
  renamedCode: string;
}

const RENAMER_PROMPT = `You are the RENAMER AGENT - an expert in understanding code semantics and suggesting meaningful names.

The DETECTIVE AGENT found these patterns:
{PATTERNS}

Your task: Analyze variable/function behavior and rename ALL obfuscated identifiers to SEMANTIC names.

IMPORTANT: Think out loud. Explain WHY you chose each name based on usage.

Naming guidelines:
- Functions: use verbs (getData, processInput, validateUser)
- Variables: use nouns describing content (userList, configOptions, totalCount)
- Booleans: use is/has/can prefixes (isValid, hasPermission, canEdit)
- Constants: use UPPER_SNAKE_CASE for true constants
- Classes: use PascalCase nouns (UserManager, EventEmitter)

Format your response EXACTLY like this:

<thinking>
[For each obfuscated name, analyze how it's used in the code, what data it holds or what action it performs, then decide on an appropriate semantic name]
</thinking>

<result>
{
  "renames": [
    {
      "original": "_0x3f2a",
      "suggested": "decodeString",
      "reason": "This function takes an index and returns a string from the lookup array",
      "confidence": 90
    }
  ],
  "renamedCode": "function decodeString(index) { return strings[index]; }"
}
</result>

CRITICAL:
- The result MUST be valid JSON
- Escape all quotes and backslashes in "renamedCode" properly
- "renames" must be an array (even if empty: [])
- "renamedCode" must contain the COMPLETE code with ALL identifiers renamed

Rename identifiers in this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* renameIdentifiers(
  code: string,
  detectiveResult: DetectiveResult
): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, RenamerResult, unknown> {
  const patternsStr = JSON.stringify(detectiveResult.patterns, null, 2);
  const prompt = RENAMER_PROMPT
    .replace('{PATTERNS}', patternsStr)
    .replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'medium' thinking for semantic understanding of variable purposes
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

  const resultMatch = fullResponse.match(/<result>\s*([\s\S]*?)\s*<\/result>/);
  let result: RenamerResult = {
    thinking: thinkingContent,
    renames: [],
    renamedCode: code
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse renamer result, attempting extraction:', e);
      // Try to extract renamedCode manually
      const codeMatch = resultMatch[1].match(/"renamedCode"\s*:\s*"([\s\S]*?)(?:"\s*\}|\"\s*,)/);
      if (codeMatch) {
        try {
          result.renamedCode = JSON.parse(`"${codeMatch[1]}"`);
        } catch {
          // Try extracting code block from response
          const codeBlockMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
          if (codeBlockMatch) {
            result.renamedCode = codeBlockMatch[1];
          }
        }
      }
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
