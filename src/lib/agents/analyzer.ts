import { generateContent } from '../gemini';
import { AnalysisResult } from '@/types';

const ANALYZER_PROMPT = `You are a code analysis expert specializing in JavaScript/TypeScript deobfuscation. Analyze the provided code and return a JSON object with the following structure:

{
  "summary": "A 2-3 sentence high-level description of what this code does",
  "architecture": {
    "components": ["list of key components identified"],
    "modules": ["list of modules or namespaces"],
    "classes": ["list of classes found"]
  },
  "obfuscationPatterns": {
    "variableMangling": true/false,
    "stringEncoding": true/false,
    "controlFlowFlattening": true/false,
    "deadCodeInjection": true/false,
    "otherPatterns": ["any other obfuscation techniques detected"]
  },
  "keyFunctions": [
    {"name": "function name or identifier", "purpose": "what this function does"}
  ],
  "dependencies": ["list of external libraries or APIs used"]
}

Important:
- Identify obfuscation patterns like hex-encoded strings, single-letter variables, unusual control flow
- Look for patterns like _0x prefixes, base64 encoding, eval() usage
- Identify the core functionality despite obfuscation
- Return ONLY valid JSON, no additional text

Here is the code to analyze:

`;

export async function analyzeCode(code: string): Promise<AnalysisResult> {
  const prompt = ANALYZER_PROMPT + '```javascript\n' + code + '\n```';

  const response = await generateContent(prompt);

  // Extract JSON from the response (handle markdown code blocks if present)
  let jsonStr = response;
  const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  try {
    const result = JSON.parse(jsonStr) as AnalysisResult;
    return result;
  } catch (error) {
    // If parsing fails, return a default structure with the raw response
    console.error('Failed to parse analysis response:', error);
    return {
      summary: response.substring(0, 500),
      architecture: {
        components: [],
        modules: [],
        classes: [],
      },
      obfuscationPatterns: {
        variableMangling: false,
        stringEncoding: false,
        controlFlowFlattening: false,
        deadCodeInjection: false,
        otherPatterns: [],
      },
      keyFunctions: [],
      dependencies: [],
    };
  }
}
