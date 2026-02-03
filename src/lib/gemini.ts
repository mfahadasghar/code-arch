import { GoogleGenAI, ThinkingLevel as GeminiThinkingLevel } from '@google/genai';

// Thinking levels for Gemini 3 (string type for our API)
export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

// Map our string levels to SDK enum values
function toSdkThinkingLevel(level: ThinkingLevel): GeminiThinkingLevel {
  const mapping: Record<ThinkingLevel, GeminiThinkingLevel> = {
    'minimal': GeminiThinkingLevel.MINIMAL,
    'low': GeminiThinkingLevel.LOW,
    'medium': GeminiThinkingLevel.MEDIUM,
    'high': GeminiThinkingLevel.HIGH,
  };
  return mapping[level];
}

// Singleton client instance
let ai: GoogleGenAI | null = null;

// Model configuration
const PRIMARY_MODEL = 'gemini-3-flash-preview';
const FALLBACK_MODEL = 'gemini-2.5-flash'; // Gemma doesn't support thinking, use Gemini 2.5 as fallback

// Track which models support thinking
const THINKING_SUPPORTED_MODELS = ['gemini-3-flash-preview', 'gemini-3-pro-preview'];

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 3000;

// Gemini 3 supports 1M tokens input - we use 900k to leave buffer
const MAX_INPUT_TOKENS = 900000;
const CHARS_PER_TOKEN = 4; // Rough estimate

export function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

function estimateTokens(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

function truncateIfNeeded(prompt: string): string {
  const tokens = estimateTokens(prompt);
  if (tokens <= MAX_INPUT_TOKENS) {
    return prompt;
  }

  const maxChars = MAX_INPUT_TOKENS * CHARS_PER_TOKEN;
  console.warn(`Prompt too long (~${tokens} tokens), truncating to ~${MAX_INPUT_TOKENS} tokens`);
  return prompt.substring(0, maxChars) + '\n\n[... truncated due to length ...]';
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
           message.includes('fetch') ||
           message.includes('network') ||
           message.includes('timeout') ||
           message.includes('500') ||
           message.includes('503') ||
           message.includes('overloaded') ||
           message.includes('internal');
  }
  return false;
}

function shouldTryFallback(error: unknown): boolean {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return msg.includes('not found') ||
           msg.includes('not supported') ||
           msg.includes('invalid') ||
           msg.includes('permission') ||
           msg.includes('unavailable') ||
           msg.includes('overloaded') ||
           msg.includes('503');
  }
  return false;
}

function supportsThinking(model: string): boolean {
  return THINKING_SUPPORTED_MODELS.some(m => model.includes(m.replace('-preview', '')));
}

// Build config based on model capabilities
function buildConfig(model: string, thinkingLevel: ThinkingLevel) {
  if (supportsThinking(model)) {
    return {
      thinkingConfig: {
        thinkingLevel: toSdkThinkingLevel(thinkingLevel),
        includeThoughts: true,
      },
    };
  }
  // No thinking config for models that don't support it
  return undefined;
}

export interface StreamChunkWithThought {
  type: 'thought' | 'content';
  text: string;
}

/**
 * Generate content with Gemini 3 thinking capabilities
 */
export async function generateContent(
  prompt: string,
  thinkingLevel: ThinkingLevel = 'medium'
): Promise<{ thoughts: string[]; answer: string }> {
  const client = getGeminiClient();
  const safePrompt = truncateIfNeeded(prompt);

  let lastError: Error | null = null;
  let currentModel = PRIMARY_MODEL;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      console.log(`generateContent using model: ${currentModel}`);

      const response = await client.models.generateContent({
        model: currentModel,
        contents: safePrompt,
        config: buildConfig(currentModel, thinkingLevel),
      });

      const thoughts: string[] = [];
      let answer = '';

      // Extract thoughts and answer from response
      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (!part.text) continue;
          if ((part as { thought?: boolean }).thought) {
            thoughts.push(part.text);
          } else {
            answer += part.text;
          }
        }
      }

      return { thoughts, answer };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1}/${MAX_RETRIES} with ${currentModel} failed:`, lastError.message);

      // Try fallback model for certain errors
      if (shouldTryFallback(error) && currentModel === PRIMARY_MODEL) {
        console.log(`Switching to fallback model: ${FALLBACK_MODEL}`);
        currentModel = FALLBACK_MODEL;
        continue;
      }

      if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
        console.log(`Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw new Error(`Failed after ${MAX_RETRIES} retries: ${lastError?.message}`);
}

/**
 * Stream content with real-time thinking visualization
 * Yields both thought summaries and content chunks
 */
export async function* streamContent(
  prompt: string,
  thinkingLevel: ThinkingLevel = 'high'
): AsyncGenerator<string, void, unknown> {
  const client = getGeminiClient();
  const safePrompt = truncateIfNeeded(prompt);

  let lastError: Error | null = null;
  let currentModel = PRIMARY_MODEL;
  let usedFallback = false;

  for (let attempt = 0; attempt < MAX_RETRIES * 2; attempt++) {
    try {
      console.log(`Using model: ${currentModel} with thinking level: ${supportsThinking(currentModel) ? thinkingLevel : 'N/A (not supported)'}`);

      const response = await client.models.generateContentStream({
        model: currentModel,
        contents: safePrompt,
        config: buildConfig(currentModel, thinkingLevel),
      });

      let hasYielded = false;

      for await (const chunk of response) {
        const candidate = chunk.candidates?.[0];
        if (candidate?.content?.parts) {
          for (const part of candidate.content.parts) {
            if (part.text) {
              hasYielded = true;
              yield part.text;
            }
          }
        }
      }

      if (hasYielded) {
        return;
      }

      throw new Error('No content received from stream');
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Stream attempt ${attempt + 1} with ${currentModel} failed:`, lastError.message);

      // Try fallback model for overload/unavailable errors
      if (shouldTryFallback(error) && !usedFallback) {
        console.log(`Switching to fallback model: ${FALLBACK_MODEL}`);
        currentModel = FALLBACK_MODEL;
        usedFallback = true;
        continue;
      }

      if (isRetryableError(error) && attempt < MAX_RETRIES * 2 - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, Math.min(attempt, 3));
        console.log(`Retrying stream in ${delay}ms...`);
        await sleep(delay);
        continue;
      }

      // Try non-streaming fallback as last resort
      try {
        console.log('Trying non-streaming fallback...');
        const result = await client.models.generateContent({
          model: currentModel,
          contents: safePrompt,
          config: buildConfig(currentModel, thinkingLevel),
        });

        const candidate = result.candidates?.[0];
        if (candidate?.content?.parts) {
          for (const part of candidate.content.parts) {
            if (part.text) {
              yield part.text;
            }
          }
          return;
        }
      } catch (fallbackError) {
        console.error('Non-streaming fallback failed:', fallbackError);

        // If primary model failed, try fallback model
        if (!usedFallback) {
          console.log(`Switching to fallback model: ${FALLBACK_MODEL}`);
          currentModel = FALLBACK_MODEL;
          usedFallback = true;
          continue;
        }
      }
    }
  }

  throw new Error(`Stream failed after all retries: ${lastError?.message}`);
}

/**
 * Stream content with separate thought and content yields
 * Use this for agents that want to display thinking separately
 */
export async function* streamContentWithThoughts(
  prompt: string,
  thinkingLevel: ThinkingLevel = 'high'
): AsyncGenerator<StreamChunkWithThought, void, unknown> {
  const client = getGeminiClient();
  const safePrompt = truncateIfNeeded(prompt);

  const currentModel = PRIMARY_MODEL;

  try {
    const response = await client.models.generateContentStream({
      model: currentModel,
      contents: safePrompt,
      config: buildConfig(currentModel, thinkingLevel),
    });

    for await (const chunk of response) {
      const candidate = chunk.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.text) {
            const isThought = (part as { thought?: boolean }).thought === true;
            yield {
              type: isThought ? 'thought' : 'content',
              text: part.text,
            };
          }
        }
      }
    }
  } catch (error) {
    console.error('Stream with thoughts failed:', error);

    // Fallback to regular streaming
    for await (const text of streamContent(prompt, thinkingLevel)) {
      yield { type: 'content', text };
    }
  }
}

/**
 * Get current model name (for logging/display)
 */
export function getCurrentModelName(): string {
  return PRIMARY_MODEL;
}

/**
 * Check if input is within token limits
 */
export function isWithinTokenLimit(text: string): boolean {
  return estimateTokens(text) <= MAX_INPUT_TOKENS;
}

/**
 * Get estimated token count
 */
export function getTokenEstimate(text: string): number {
  return estimateTokens(text);
}
