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
      "description": "What this function does",
      "params": [
        { "name": "param1", "type": "string", "description": "What this param is for" }
      ],
      "returns": { "type": "boolean", "description": "What is returned" }
    }
  ],
  "documentedCode": "// The full code with JSDoc comments and inline documentation..."
}
</result>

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
      console.error('Failed to parse documenter result:', e);
    }
  }

  yield { type: 'result', content: JSON.stringify(result) };
  return result;
}
