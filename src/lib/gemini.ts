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

// ============================================================================
// THOUGHT SIGNATURES - Multi-turn conversation with reasoning continuity
// ============================================================================

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  thoughtSignature?: string;
}

export interface ChatSession {
  history: ChatMessage[];
  lastThoughtSignature?: string;
}

/**
 * Create a new chat session for multi-turn conversations with thought signatures
 * Thought signatures maintain reasoning continuity across multiple turns
 */
export function createChatSession(): ChatSession {
  return {
    history: [],
    lastThoughtSignature: undefined,
  };
}

/**
 * Send a message in a chat session, maintaining thought signatures
 * This enables Gemini 3 to maintain its chain of reasoning across turns
 */
export async function* chatWithThoughtSignatures(
  session: ChatSession,
  message: string,
  thinkingLevel: ThinkingLevel = 'high'
): AsyncGenerator<{ type: 'thought' | 'content' | 'signature'; text: string }, string, unknown> {
  const client = getGeminiClient();
  const currentModel = PRIMARY_MODEL;

  // Build conversation history for the API
  const contents: Array<{ role: string; parts: Array<{ text: string; thoughtSignature?: string }> }> = [];

  // Add history with thought signatures preserved
  for (const msg of session.history) {
    const parts: Array<{ text: string; thoughtSignature?: string }> = [{ text: msg.content }];
    if (msg.thoughtSignature) {
      parts[0].thoughtSignature = msg.thoughtSignature;
    }
    contents.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts,
    });
  }

  // Add new user message
  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });

  console.log(`Chat with thought signatures - Turn ${session.history.length / 2 + 1}, thinking: ${thinkingLevel}`);

  try {
    const response = await client.models.generateContentStream({
      model: currentModel,
      contents,
      config: supportsThinking(currentModel) ? {
        thinkingConfig: {
          thinkingLevel: toSdkThinkingLevel(thinkingLevel),
          includeThoughts: true,
        },
      } : undefined,
    });

    let fullResponse = '';
    let capturedSignature: string | undefined;

    for await (const chunk of response) {
      const candidate = chunk.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          // Capture thought signature if present
          const partWithSig = part as { text?: string; thought?: boolean; thoughtSignature?: string };

          if (partWithSig.thoughtSignature) {
            capturedSignature = partWithSig.thoughtSignature;
            yield { type: 'signature', text: partWithSig.thoughtSignature };
          }

          if (partWithSig.text) {
            fullResponse += partWithSig.text;
            const isThought = partWithSig.thought === true;
            yield {
              type: isThought ? 'thought' : 'content',
              text: partWithSig.text,
            };
          }
        }
      }
    }

    // Update session history with the new exchange
    session.history.push({
      role: 'user',
      content: message,
    });

    session.history.push({
      role: 'model',
      content: fullResponse,
      thoughtSignature: capturedSignature,
    });

    // Store last signature for continuity
    if (capturedSignature) {
      session.lastThoughtSignature = capturedSignature;
      console.log('Captured thought signature for reasoning continuity');
    }

    return fullResponse;
  } catch (error) {
    console.error('Chat with thought signatures failed:', error);
    throw error;
  }
}

/**
 * Get session info for debugging/display
 */
export function getSessionInfo(session: ChatSession): {
  turns: number;
  hasThoughtSignature: boolean;
  historyLength: number;
} {
  return {
    turns: Math.floor(session.history.length / 2),
    hasThoughtSignature: !!session.lastThoughtSignature,
    historyLength: session.history.length,
  };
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

// ============================================================================
// TEXT-TO-SPEECH - Voice explanation using Gemini TTS
// ============================================================================

const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

// Available voices for TTS
export const TTS_VOICES = [
  'Kore', 'Puck', 'Charon', 'Fenrir', 'Aoede',
  'Leda', 'Orus', 'Zephyr', 'Nova', 'Stella'
] as const;

export type TTSVoice = typeof TTS_VOICES[number];

export interface TTSResult {
  audioData: string; // Base64 PCM audio data
  mimeType: string;
}

/**
 * Generate speech from text using Gemini TTS
 * Returns base64-encoded PCM audio data
 */
export async function generateSpeech(
  text: string,
  voice: TTSVoice = 'Kore'
): Promise<TTSResult> {
  const client = getGeminiClient();

  // Truncate text if too long for TTS
  const maxChars = 5000; // TTS has lower limits than text generation
  const safeText = text.length > maxChars
    ? text.substring(0, maxChars) + '...'
    : text;

  console.log(`Generating speech with voice: ${voice}, text length: ${safeText.length}`);

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: TTS_MODEL,
        contents: [{ parts: [{ text: safeText }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      const part = candidate?.content?.parts?.[0];

      if (part && 'inlineData' in part && part.inlineData) {
        return {
          audioData: part.inlineData.data || '',
          mimeType: part.inlineData.mimeType || 'audio/L16;rate=24000',
        };
      }

      throw new Error('No audio data in response');
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`TTS attempt ${attempt + 1}/${MAX_RETRIES} failed:`, lastError.message);

      if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
        console.log(`Retrying TTS in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw new Error(`TTS failed after ${MAX_RETRIES} retries: ${lastError?.message}`);
}

/**
 * Generate a code explanation and convert to speech
 * First generates text explanation, then converts to audio
 */
export async function explainCodeWithVoice(
  code: string,
  voice: TTSVoice = 'Kore'
): Promise<{ explanation: string; audio: TTSResult }> {
  // First, generate a spoken-friendly explanation
  const explanationPrompt = `You are explaining deobfuscated JavaScript code to a developer via voice.

Create a CONCISE spoken explanation (2-3 sentences max) that:
1. Describes what the code does in plain English
2. Mentions the main functions or logic
3. Is natural for text-to-speech (avoid special characters, code syntax)

Keep it under 200 words. Speak naturally as if explaining to a colleague.

Code to explain:
\`\`\`javascript
${code.substring(0, 3000)}
\`\`\`

Provide only the explanation, no preamble.`;

  const { answer } = await generateContent(explanationPrompt, 'low');
  const explanation = answer.trim();

  console.log('Generated explanation for TTS:', explanation.substring(0, 100) + '...');

  // Generate speech from the explanation
  const audio = await generateSpeech(explanation, voice);

  return { explanation, audio };
}
