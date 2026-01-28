import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

let genAI: GoogleGenerativeAI | null = null;
let model: GenerativeModel | null = null;

// Using Gemma 3 27B for better rate limits (30 RPM, 15K RPD)
const MODEL_NAME = 'gemma-3-27b-it';
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 3000; // 3 seconds

// Max tokens we should send (rough estimate: 4 chars = 1 token)
const MAX_INPUT_CHARS = 50000; // ~12500 tokens

export function getGeminiClient(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

export function getModel(): GenerativeModel {
  if (!model) {
    const client = getGeminiClient();
    model = client.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
      },
    });
  }
  return model;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return message.includes('429') ||
           message.includes('quota') ||
           message.includes('rate limit') ||
           message.includes('too many requests') ||
           message.includes('failed to parse stream') ||
           message.includes('fetch') ||
           message.includes('network') ||
           message.includes('timeout') ||
           message.includes('500') ||
           message.includes('503') ||
           message.includes('internal');
  }
  return false;
}

function truncatePrompt(prompt: string): string {
  if (prompt.length <= MAX_INPUT_CHARS) {
    return prompt;
  }
  console.warn(`Prompt too long (${prompt.length} chars), truncating to ${MAX_INPUT_CHARS} chars`);
  return prompt.substring(0, MAX_INPUT_CHARS) + '\n\n[... truncated due to length ...]';
}

export async function generateContent(prompt: string): Promise<string> {
  const model = getModel();
  const safePrompt = truncatePrompt(prompt);
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent(safePrompt);
      const response = result.response;
      return response.text();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1}/${MAX_RETRIES} failed:`, lastError.message);

      if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
        console.log(`Retrying in ${delay}ms...`);
        await sleep(delay);
      } else if (!isRetryableError(error)) {
        throw error;
      }
    }
  }

  throw new Error(`Failed after ${MAX_RETRIES} retries: ${lastError?.message}`);
}

export async function* streamContent(prompt: string): AsyncGenerator<string, void, unknown> {
  const model = getModel();
  const safePrompt = truncatePrompt(prompt);
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContentStream(safePrompt);
      let hasYielded = false;

      for await (const chunk of result.stream) {
        try {
          const text = chunk.text();
          if (text) {
            hasYielded = true;
            yield text;
          }
        } catch (chunkError) {
          // Log but don't fail on individual chunk errors
          console.warn('Error processing chunk:', chunkError);
          continue;
        }
      }

      // If we yielded at least something, consider it a success
      if (hasYielded) {
        return;
      }

      // No content yielded, might need to retry
      throw new Error('No content received from stream');
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Stream attempt ${attempt + 1}/${MAX_RETRIES} failed:`, lastError.message);

      if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
        console.log(`Retrying stream in ${delay}ms...`);
        await sleep(delay);
      } else if (!isRetryableError(error)) {
        // For non-retryable errors, try falling back to non-streaming
        console.log('Falling back to non-streaming API...');
        try {
          const result = await model.generateContent(safePrompt);
          const text = result.response.text();
          if (text) {
            yield text;
            return;
          }
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
        }
        throw error;
      }
    }
  }

  throw new Error(`Stream failed after ${MAX_RETRIES} retries: ${lastError?.message}`);
}
