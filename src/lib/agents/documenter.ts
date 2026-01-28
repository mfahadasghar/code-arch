import { streamContent } from '../gemini';

export interface DocumenterResult {
  thinking: string;
  summary: string;
  documentation: {
    target: string;
    type: 'function' | 'class' | 'variable' | 'module';
    description: string;
    params?: { name: string; type: string; description: string }[];
    returns?: { type: string; description: string };
  }[];
  documentedCode: string;
}

const DOCUMENTER_PROMPT = `You are the DOCUMENTER AGENT - an expert in understanding code purpose and writing clear documentation.

Your task: Add documentation and comments to make the code self-explanatory.

IMPORTANT: Think out loud. Explain what each part of the code does.

Documentation guidelines:
- Add JSDoc comments to functions with @param and @returns
- Add a module-level comment explaining the overall purpose
- Add inline comments for non-obvious logic
- Keep comments concise but informative
- Don't over-comment obvious code

Format your response EXACTLY like this:

<thinking>
[Analyze each function/class, understand its purpose, determine what documentation would be most helpful for a developer reading this code]
</thinking>

<result>
{
  "summary": "A one-paragraph description of what this code does overall",
  "documentation": [
    {
      "target": "functionName",
      "type": "function",
      "description": "What this function does"
    }
  ],
  "documentedCode": "/**\\n * Greets a user by name\\n * @param {string} name - The name to greet\\n * @returns {string} The greeting message\\n */\\nfunction greet(name) { return 'Hello ' + name; }"
}
</result>

CRITICAL:
- The result MUST be valid JSON
- Escape all quotes, backslashes, and newlines in "documentedCode" properly (use \\n for newlines)
- "documentation" must be an array (even if empty: [])
- "documentedCode" must contain the COMPLETE code with JSDoc comments added

Document this code:
\`\`\`javascript
{CODE}
\`\`\``;

export async function* documentCode(
  code: string
): AsyncGenerator<{ type: 'thinking' | 'result', content: string }, DocumenterResult, unknown> {
  const prompt = DOCUMENTER_PROMPT.replace('{CODE}', code);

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
  let result: DocumenterResult = {
    thinking: thinkingContent,
    summary: '',
    documentation: [],
    documentedCode: code
  };

  if (resultMatch) {
    try {
      const parsed = JSON.parse(resultMatch[1]);
      result = { ...result, ...parsed };
    } catch (e) {
      console.error('Failed to parse documenter result, attempting extraction:', e);
      // Try to extract documentedCode manually
      const codeMatch = resultMatch[1].match(/"documentedCode"\s*:\s*"([\s\S]*?)(?:"\s*\}|\"\s*,)/);
      if (codeMatch) {
        try {
          result.documentedCode = JSON.parse(`"${codeMatch[1]}"`);
        } catch {
          // Try extracting code block from response
          const codeBlockMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
          if (codeBlockMatch) {
            result.documentedCode = codeBlockMatch[1];
          }
        }
      }
      // Try to extract summary
      const summaryMatch = resultMatch[1].match(/"summary"\s*:\s*"([^"]+)"/);
      if (summaryMatch) {
        result.summary = summaryMatch[1];
      }
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
