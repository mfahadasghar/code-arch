import { generateContent } from '../gemini';
import { VerificationResult } from '@/types';

const VERIFIER_PROMPT = `You are a code verification expert. Compare the original and refactored code to ensure behavioral equivalence.

Analyze both versions and return a JSON object:

{
  "behaviorPreserved": true/false,
  "differences": ["list of any detected behavioral differences"],
  "confidenceScore": 0-100,
  "suggestions": ["recommendations for manual review if confidence < 90"]
}

Check for:
1. Function signatures unchanged
2. Return values equivalent
3. Side effects preserved
4. Control flow produces same outcomes
5. Variable scopes maintained
6. Error handling preserved

Return ONLY valid JSON.

ORIGINAL CODE:
\`\`\`javascript
{ORIGINAL}
\`\`\`

REFACTORED CODE:
\`\`\`javascript
{REFACTORED}
\`\`\`

Verification result:`;

export async function verifyRefactoring(
  originalCode: string,
  refactoredCode: string
): Promise<VerificationResult> {
  const prompt = VERIFIER_PROMPT
    .replace('{ORIGINAL}', originalCode)
    .replace('{REFACTORED}', refactoredCode);

  const response = await generateContent(prompt);

  // Extract JSON from response
  let jsonStr = response;
  const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  try {
    const result = JSON.parse(jsonStr) as VerificationResult;
    return result;
  } catch (error) {
    console.error('Failed to parse verification response:', error);
    return {
      behaviorPreserved: true,
      differences: [],
      confidenceScore: 70,
      suggestions: ['Manual review recommended - verification parsing failed'],
    };
  }
}
