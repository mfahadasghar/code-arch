import { NextRequest } from 'next/server';
import { chunkCode, mergeChunks, estimateTokens } from '@/lib/chunker';
import { deobfuscateChunk } from '@/lib/agents/combined';
import { extractContext, CodeContext } from '@/lib/agents/context-extractor';
import { detectPatterns, DetectiveResult } from '@/lib/agents/detective';
import { decodeStrings } from '@/lib/agents/decoder';
import { renameIdentifiers } from '@/lib/agents/renamer';
import { simplifyCode } from '@/lib/agents/simplifier';
import { documentCode } from '@/lib/agents/documenter';
import { formatCode } from '@/lib/prettier';

export const maxDuration = 300; // Allow up to 5 minutes for large files with chunking

interface AgentMessage {
  agent: string;
  type: 'start' | 'thinking' | 'result' | 'complete' | 'error' | 'chunk-progress';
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

// Delay between chunks to avoid rate limiting
const CHUNK_DELAY_MS = 5000; // 5 seconds between chunks

// Delay after each agent completes to show results
const AGENT_RESULT_DELAY_MS = 2500; // 2.5 seconds to view results

// Token threshold for switching to chunked mode
const CHUNK_TOKEN_THRESHOLD = 8000;

async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

          // Check if chunking is needed based on token count
          const tokens = estimateTokens(formattedCode);
          const needsChunking = tokens > CHUNK_TOKEN_THRESHOLD;

          if (needsChunking) {
            // ============================================
            // CONTEXT-AWARE CHUNKED MODE - For large files
            // ============================================
            const chunks = chunkCode(formattedCode);

            // Send initial info to UI
            controller.enqueue(encoder.encode(createMessage('pipeline', 'chunk-progress', JSON.stringify({
              totalChunks: chunks.length,
              currentChunk: 0,
              estimatedTokens: tokens,
              phase: 'context'
            }))));

            // PHASE 1: Extract context from the entire codebase
            controller.enqueue(encoder.encode(createMessage('detective', 'start',
              `Large file detected (~${tokens} tokens). Analyzing full codebase structure first...`
            )));

            let codeContext: CodeContext | null = null;
            for await (const output of extractContext(formattedCode)) {
              if (output.type === 'thinking') {
                controller.enqueue(encoder.encode(createMessage('detective', 'thinking', output.content)));
              } else if (output.type === 'result') {
                codeContext = JSON.parse(output.content);
                // Send context summary to UI
                controller.enqueue(encoder.encode(createMessage('detective', 'result', JSON.stringify({
                  globals: codeContext?.globals?.length || 0,
                  patterns: codeContext?.encodingPatterns?.length || 0,
                  namingSuggestions: codeContext?.namingMap?.length || 0,
                  summary: codeContext?.summary || ''
                }))));
              }
            }
            controller.enqueue(encoder.encode(createMessage('detective', 'complete',
              `Context extracted: ${codeContext?.globals?.length || 0} globals, ${codeContext?.encodingPatterns?.length || 0} patterns, ${codeContext?.namingMap?.length || 0} naming suggestions`
            )));

            // Wait before processing chunks
            await delay(CHUNK_DELAY_MS);

            // PHASE 2: Process each chunk with context
            controller.enqueue(encoder.encode(createMessage('pipeline', 'chunk-progress', JSON.stringify({
              totalChunks: chunks.length,
              currentChunk: 0,
              estimatedTokens: tokens,
              phase: 'processing'
            }))));

            const deobfuscatedChunks: { id: number; code: string }[] = [];
            const allPatterns: { name: string; confidence: number; description: string }[] = [];
            let overallComplexity: 'low' | 'medium' | 'high' | 'extreme' = 'low';
            const complexityOrder = ['low', 'medium', 'high', 'extreme'];

            // Add patterns from context
            if (codeContext?.encodingPatterns) {
              codeContext.encodingPatterns.forEach(p => {
                allPatterns.push({
                  name: p.type,
                  confidence: 90,
                  description: p.description
                });
              });
            }

            // Process each chunk with context
            for (let i = 0; i < chunks.length; i++) {
              const chunk = chunks[i];

              controller.enqueue(encoder.encode(createMessage('pipeline', 'chunk-progress', JSON.stringify({
                totalChunks: chunks.length,
                currentChunk: i + 1,
                chunkLines: `${chunk.startLine}-${chunk.endLine}`,
                phase: 'processing'
              }))));

              controller.enqueue(encoder.encode(createMessage('decoder', 'start',
                `Processing chunk ${i + 1}/${chunks.length} (lines ${chunk.startLine}-${chunk.endLine}) with context...`
              )));

              // Process chunk with combined agent + context
              let chunkResult = null;
              for await (const output of deobfuscateChunk(chunk.code, i, chunks.length, codeContext || undefined)) {
                if (output.type === 'thinking') {
                  controller.enqueue(encoder.encode(createMessage('decoder', 'thinking', output.content)));
                } else if (output.type === 'result') {
                  chunkResult = JSON.parse(output.content);
                }
              }

              if (chunkResult) {
                deobfuscatedChunks.push({
                  id: chunk.id,
                  code: chunkResult.deobfuscatedCode || chunk.code
                });

                // Collect additional patterns
                if (chunkResult.patterns) {
                  allPatterns.push(...chunkResult.patterns);
                }

                // Track highest complexity
                if (chunkResult.complexity) {
                  const currentIdx = complexityOrder.indexOf(overallComplexity);
                  const newIdx = complexityOrder.indexOf(chunkResult.complexity);
                  if (newIdx > currentIdx) {
                    overallComplexity = chunkResult.complexity;
                  }
                }
              }

              controller.enqueue(encoder.encode(createMessage('decoder', 'complete',
                `Chunk ${i + 1}/${chunks.length} complete`
              )));

              // Delay between chunks to avoid rate limiting
              if (i < chunks.length - 1) {
                controller.enqueue(encoder.encode(createMessage('renamer', 'start',
                  `Rate limit cooldown (${CHUNK_DELAY_MS / 1000}s)...`
                )));
                await delay(CHUNK_DELAY_MS);
                controller.enqueue(encoder.encode(createMessage('renamer', 'complete', 'Ready for next chunk')));
              }
            }

            // PHASE 3: Merge and finalize
            controller.enqueue(encoder.encode(createMessage('simplifier', 'start', 'Merging all chunks...')));
            const finalCode = mergeChunks(deobfuscatedChunks);
            controller.enqueue(encoder.encode(createMessage('simplifier', 'complete', `Merged ${chunks.length} chunks successfully`)));

            controller.enqueue(encoder.encode(createMessage('documenter', 'start', 'Finalizing output...')));
            controller.enqueue(encoder.encode(createMessage('documenter', 'complete', 'Processing complete')));

            // Deduplicate patterns
            const uniquePatterns = Array.from(
              new Map(allPatterns.map(p => [p.name, p])).values()
            );

            // Final result
            const detectiveResult = {
              patterns: uniquePatterns,
              complexity: overallComplexity,
              strategy: [
                'Extracted codebase context',
                `Identified ${codeContext?.globals?.length || 0} global identifiers`,
                `Found ${codeContext?.encodingPatterns?.length || 0} encoding patterns`,
                `Processed ${chunks.length} chunks with shared context`,
                'Applied consistent naming across chunks'
              ]
            };

            controller.enqueue(encoder.encode(createMessage('pipeline', 'complete', JSON.stringify({
              success: true,
              originalCode: code,
              formattedCode,
              finalCode,
              detectiveResult,
              codeContext: codeContext ? {
                summary: codeContext.summary,
                globalsCount: codeContext.globals?.length || 0,
                patternsCount: codeContext.encodingPatterns?.length || 0
              } : null,
              chunked: true,
              totalChunks: chunks.length
            }))));

          } else {
            // ============================================
            // NORMAL MODE - Original multi-agent pipeline
            // ============================================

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

            // Delay to show results before next agent
            await delay(AGENT_RESULT_DELAY_MS);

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

            // Delay to show results before next agent
            await delay(AGENT_RESULT_DELAY_MS);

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

            // Delay to show results before next agent
            await delay(AGENT_RESULT_DELAY_MS);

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

            // Delay to show results before next agent
            await delay(AGENT_RESULT_DELAY_MS);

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
              detectiveResult,
              chunked: false,
              totalChunks: 1
            }))));
          }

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
