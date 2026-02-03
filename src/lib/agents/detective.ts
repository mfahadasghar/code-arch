// Uses Gemini 3's 'high' thinking level for deep pattern analysis
import { streamContent } from '../gemini';

export interface DetectiveResult {
  thinking: string;
  patterns: {
    name: string;
    confidence: number;
    description: string;
    locations: string[];
  }[];
  complexity: 'low' | 'medium' | 'high' | 'extreme';
  strategy: string[];
}

const DETECTIVE_PROMPT = `You are the DETECTIVE AGENT - a code forensics expert specializing in identifying obfuscation patterns.

Your task: Analyze the code and identify ALL obfuscation techniques used.

IMPORTANT: Think out loud. Show your reasoning process step by step.

Format your response EXACTLY like this:

<thinking>
[Your detailed analysis process here - examine the code systematically, note suspicious patterns, reason about what each obfuscation technique might be]
</thinking>

<result>
{
  "patterns": [
    {
      "name": "String Array Encoding",
      "confidence": 95,
      "description": "Strings stored in array and accessed via index lookup function",
      "locations": ["line 1-5", "throughout code"]
    }
  ],
  "complexity": "high",
  "strategy": [
    "First decode the string array",
    "Then rename variables based on usage",
    "Finally simplify control flow"
  ]
}
</result>

CRITICAL:
- The result MUST be valid JSON
- "complexity" must be one of: "low", "medium", "high", "extreme"
- "patterns" must be an array (even if empty: [])
- "strategy" must be an array of strings

Analyze this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* detectPatterns(code: string): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, DetectiveResult, unknown> {
  const prompt = DETECTIVE_PROMPT.replace('{CODE}', code);

  let fullResponse = '';
  let thinkingContent = '';
  let thinkingComplete = false;

  // Use 'high' thinking for deep pattern analysis
  for await (const chunk of streamContent(prompt, 'high')) {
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
  let result: DetectiveResult = {
    thinking: thinkingContent,
    patterns: [],
    complexity: 'medium',
    strategy: []
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse detective result:', e);
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
