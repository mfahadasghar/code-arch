import { NextRequest } from 'next/server';
import { detectPatterns, DetectiveResult } from '@/lib/agents/detective';
import { decodeStrings } from '@/lib/agents/decoder';
import { renameIdentifiers } from '@/lib/agents/renamer';
import { simplifyCode } from '@/lib/agents/simplifier';
import { documentCode } from '@/lib/agents/documenter';
import { formatCode } from '@/lib/prettier';

export const maxDuration = 60; // Allow up to 60 seconds for the multi-agent pipeline

interface AgentMessage {
  agent: string;
  type: 'start' | 'thinking' | 'result' | 'complete' | 'error';
  content: string;
  timestamp: number;
}

function createMessage(agent: string, type: AgentMessage['type'], content: string): string {
  const message: AgentMessage = {
    agent,
    type,
    content,
    timestamp: Date.now()
  };
  return `data: ${JSON.stringify(message)}\n\n`;
}

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code || typeof code !== 'string') {
      return new Response(JSON.stringify({ error: 'Code is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Format code first
          controller.enqueue(encoder.encode(createMessage('formatter', 'start', 'Formatting code with Prettier...')));
          let formattedCode: string;
          try {
            formattedCode = await formatCode(code);
            controller.enqueue(encoder.encode(createMessage('formatter', 'complete', 'Code formatted successfully')));
          } catch {
            formattedCode = code;
            controller.enqueue(encoder.encode(createMessage('formatter', 'complete', 'Using original code (formatting skipped)')));
          }

          // Agent 1: Detective
          controller.enqueue(encoder.encode(createMessage('detective', 'start', 'Analyzing obfuscation patterns...')));

          let detectiveResult: DetectiveResult | null = null;
          for await (const chunk of detectPatterns(formattedCode)) {
            if (chunk.type === 'thinking') {
              controller.enqueue(encoder.encode(createMessage('detective', 'thinking', chunk.content)));
            } else if (chunk.type === 'result') {
              detectiveResult = JSON.parse(chunk.content);
              controller.enqueue(encoder.encode(createMessage('detective', 'result', chunk.content)));
            }
          }
          controller.enqueue(encoder.encode(createMessage('detective', 'complete', 'Pattern analysis complete')));

          if (!detectiveResult) {
            throw new Error('Detective agent failed to produce results');
          }

          // Agent 2: Decoder
          controller.enqueue(encoder.encode(createMessage('decoder', 'start', 'Decoding obfuscated strings...')));

          let decodedCode = formattedCode;
          for await (const chunk of decodeStrings(formattedCode, detectiveResult)) {
            if (chunk.type === 'thinking') {
              controller.enqueue(encoder.encode(createMessage('decoder', 'thinking', chunk.content)));
            } else if (chunk.type === 'result') {
              const result = JSON.parse(chunk.content);
              decodedCode = result.decodedCode || decodedCode;
              controller.enqueue(encoder.encode(createMessage('decoder', 'result', chunk.content)));
            }
          }
          controller.enqueue(encoder.encode(createMessage('decoder', 'complete', 'String decoding complete')));

          // Agent 3: Renamer
          controller.enqueue(encoder.encode(createMessage('renamer', 'start', 'Analyzing semantics and renaming identifiers...')));

          let renamedCode = decodedCode;
          for await (const chunk of renameIdentifiers(decodedCode, detectiveResult)) {
            if (chunk.type === 'thinking') {
              controller.enqueue(encoder.encode(createMessage('renamer', 'thinking', chunk.content)));
            } else if (chunk.type === 'result') {
              const result = JSON.parse(chunk.content);
              renamedCode = result.renamedCode || renamedCode;
              controller.enqueue(encoder.encode(createMessage('renamer', 'result', chunk.content)));
            }
          }
          controller.enqueue(encoder.encode(createMessage('renamer', 'complete', 'Identifier renaming complete')));

          // Agent 4: Simplifier
          controller.enqueue(encoder.encode(createMessage('simplifier', 'start', 'Simplifying control flow...')));

          let simplifiedCode = renamedCode;
          for await (const chunk of simplifyCode(renamedCode, detectiveResult)) {
            if (chunk.type === 'thinking') {
              controller.enqueue(encoder.encode(createMessage('simplifier', 'thinking', chunk.content)));
            } else if (chunk.type === 'result') {
              const result = JSON.parse(chunk.content);
              simplifiedCode = result.simplifiedCode || simplifiedCode;
              controller.enqueue(encoder.encode(createMessage('simplifier', 'result', chunk.content)));
            }
          }
          controller.enqueue(encoder.encode(createMessage('simplifier', 'complete', 'Code simplification complete')));

          // Agent 5: Documenter
          controller.enqueue(encoder.encode(createMessage('documenter', 'start', 'Adding documentation...')));

          let finalCode = simplifiedCode;
          for await (const chunk of documentCode(simplifiedCode)) {
            if (chunk.type === 'thinking') {
              controller.enqueue(encoder.encode(createMessage('documenter', 'thinking', chunk.content)));
            } else if (chunk.type === 'result') {
              const result = JSON.parse(chunk.content);
              finalCode = result.documentedCode || finalCode;
              controller.enqueue(encoder.encode(createMessage('documenter', 'result', chunk.content)));
            }
          }
          controller.enqueue(encoder.encode(createMessage('documenter', 'complete', 'Documentation complete')));

          // Final result
          controller.enqueue(encoder.encode(createMessage('pipeline', 'complete', JSON.stringify({
            success: true,
            originalCode: code,
            formattedCode,
            finalCode,
            detectiveResult
          }))));

          controller.close();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          controller.enqueue(encoder.encode(createMessage('pipeline', 'error', errorMessage)));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Deobfuscation error:', error);
    return new Response(
      JSON.stringify({
        error: 'Deobfuscation failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
