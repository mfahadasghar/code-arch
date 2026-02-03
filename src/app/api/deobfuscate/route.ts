import { NextRequest } from 'next/server';
import { chunkCode, mergeChunks, estimateTokens, CHUNK_TOKEN_THRESHOLD } from '@/lib/chunker';
import { deobfuscateChunk } from '@/lib/agents/combined';
import { extractContext, CodeContext } from '@/lib/agents/context-extractor';
import { detectPatterns, DetectiveResult } from '@/lib/agents/detective';
import { decodeStrings } from '@/lib/agents/decoder';
import { renameIdentifiers } from '@/lib/agents/renamer';
import { generateTestCases, TesterResult } from '@/lib/agents/tester';
import { executeAndCompare, ExecutorResult } from '@/lib/agents/executor';
import {
  correctWithThoughtSignatures,
  createCorrectionSession,
  clearCorrectionSession,
  generateFeedback
} from '@/lib/agents/corrector';
import { formatCode } from '@/lib/prettier';
import { TestCase, CorrectionAttempt, VerificationReport } from '@/types';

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

// CHUNK_TOKEN_THRESHOLD imported from chunker - now set to 200k tokens for Gemini 3's 1M context

async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Maximum self-correction attempts
const MAX_CORRECTION_ATTEMPTS = 3;

export async function POST(request: NextRequest) {
  try {
    const { code, enableVerification = false, useBrowserVerification = false } = await request.json();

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

            // Final code is the renamed code (simplifier and documenter removed for efficiency)
            let finalCode = renamedCode;

            // Verification result tracking
            let verificationReport: VerificationReport | null = null;
            let verificationStatus: 'skipped' | 'verified' | 'partial' | 'failed' = 'skipped';

            // ============================================
            // ACTION ERA: VERIFICATION LOOP (if enabled)
            // ============================================
            if (enableVerification) {
              await delay(AGENT_RESULT_DELAY_MS);

              // Agent 6: Tester - Generate test cases from DEOBFUSCATED code
              // Important: Generate tests from finalCode (deobfuscated) so tests use the renamed function names
              controller.enqueue(encoder.encode(createMessage('tester', 'start', 'Generating test cases from deobfuscated code...')));

              let testerResult: TesterResult | null = null;
              let testCases: TestCase[] = [];

              for await (const chunk of generateTestCases(finalCode)) {
                if (chunk.type === 'thinking') {
                  controller.enqueue(encoder.encode(createMessage('tester', 'thinking', chunk.content)));
                } else if (chunk.type === 'result') {
                  testerResult = JSON.parse(chunk.content);
                  testCases = testerResult?.testCases || [];
                  controller.enqueue(encoder.encode(createMessage('tester', 'result', chunk.content)));
                }
              }
              controller.enqueue(encoder.encode(createMessage('tester', 'complete',
                `Generated ${testCases.length} test case(s)`)));

              await delay(AGENT_RESULT_DELAY_MS);

              // Agent 7: Executor - Verify behavior
              const verificationMode = useBrowserVerification ? 'browser (Puppeteer)' : 'VM sandbox';
              controller.enqueue(encoder.encode(createMessage('executor', 'start', `Verifying behavioral equivalence using ${verificationMode}...`)));

              let executorResult: ExecutorResult | null = null;
              let currentCode = finalCode;
              const correctionAttempts: CorrectionAttempt[] = [];
              let attempt = 0;
              let verified = false;

              // Create correction session for thought signature continuity
              const correctionSessionId = createCorrectionSession();
              controller.enqueue(encoder.encode(createMessage('corrector', 'thinking',
                'Initialized thought signature session for reasoning continuity across correction attempts')));

              // Self-correction loop with thought signatures
              while (!verified && attempt < MAX_CORRECTION_ATTEMPTS) {
                // Run executor (with optional browser verification)
                for await (const chunk of executeAndCompare(formattedCode, currentCode, testCases, { useBrowser: useBrowserVerification })) {
                  if (chunk.type === 'thinking') {
                    controller.enqueue(encoder.encode(createMessage('executor', 'thinking', chunk.content)));
                  } else if (chunk.type === 'result') {
                    executorResult = JSON.parse(chunk.content);
                    controller.enqueue(encoder.encode(createMessage('executor', 'result', chunk.content)));
                  }
                }

                if (executorResult?.verified) {
                  verified = true;
                  controller.enqueue(encoder.encode(createMessage('executor', 'complete',
                    `Behavior verified with ${executorResult.comparison.confidenceScore}% confidence`)));
                } else if (attempt < MAX_CORRECTION_ATTEMPTS - 1 && executorResult) {
                  // Need correction
                  controller.enqueue(encoder.encode(createMessage('executor', 'complete',
                    `Verification failed (attempt ${attempt + 1}/${MAX_CORRECTION_ATTEMPTS}). Starting correction with thought signatures...`)));

                  await delay(AGENT_RESULT_DELAY_MS);

                  // Agent 8: Corrector - Self-correction with THOUGHT SIGNATURES
                  controller.enqueue(encoder.encode(createMessage('corrector', 'start',
                    `Correction attempt ${attempt + 1}/${MAX_CORRECTION_ATTEMPTS} (using thought signatures for reasoning continuity)...`)));

                  const feedback = generateFeedback(
                    attempt + 1,
                    executorResult.comparison.differences,
                    executorResult.comparison.originalResult.output,
                    executorResult.comparison.deobfuscatedResult.output
                  );

                  let correctorResult = null;
                  // Use thought signatures for multi-turn correction
                  for await (const chunk of correctWithThoughtSignatures(
                    correctionSessionId,
                    attempt + 1,
                    formattedCode,
                    currentCode,
                    feedback
                  )) {
                    if (chunk.type === 'thinking') {
                      controller.enqueue(encoder.encode(createMessage('corrector', 'thinking', chunk.content)));
                    } else if (chunk.type === 'signature') {
                      // Notify UI that thought signature was captured
                      controller.enqueue(encoder.encode(createMessage('corrector', 'thinking',
                        '[Thought signature captured - reasoning will continue in next attempt]')));
                    } else if (chunk.type === 'result') {
                      correctorResult = JSON.parse(chunk.content);
                      controller.enqueue(encoder.encode(createMessage('corrector', 'result', chunk.content)));
                    }
                  }

                  if (correctorResult?.correctedCode) {
                    // Store correction attempt
                    correctionAttempts.push({
                      attemptNumber: attempt + 1,
                      feedback,
                      previousCode: currentCode,
                      correctedCode: correctorResult.correctedCode,
                      behaviorComparison: executorResult.comparison,
                      timestamp: Date.now(),
                    });

                    currentCode = correctorResult.correctedCode;
                    finalCode = currentCode; // Update final code with correction

                    const signatureStatus = correctorResult.usedThoughtSignatures
                      ? ' (thought signature preserved)'
                      : '';
                    controller.enqueue(encoder.encode(createMessage('corrector', 'complete',
                      `Applied ${correctorResult.changesApplied?.length || 0} correction(s)${signatureStatus}`)));
                  } else {
                    controller.enqueue(encoder.encode(createMessage('corrector', 'complete',
                      'Correction failed - keeping previous code')));
                  }

                  await delay(AGENT_RESULT_DELAY_MS);
                } else {
                  // Max attempts reached or no executor result
                  controller.enqueue(encoder.encode(createMessage('executor', 'complete',
                    `Verification incomplete after ${attempt + 1} attempt(s)`)));
                }

                attempt++;
              }

              // Clean up correction session
              clearCorrectionSession(correctionSessionId);

              // Build verification report
              verificationReport = {
                verified,
                attempts: correctionAttempts,
                finalComparison: executorResult?.comparison || {
                  originalResult: { success: false, output: [], executionTime: 0 },
                  deobfuscatedResult: { success: false, output: [], executionTime: 0 },
                  behaviorMatch: false,
                  differences: ['Verification not completed'],
                  confidenceScore: 0,
                },
                testResults: executorResult?.testResults || [],
                summary: executorResult?.summary || 'Verification not completed',
                recommendations: executorResult?.recommendations || [],
              };

              // Determine verification status
              if (verified) {
                verificationStatus = 'verified';
              } else if (verificationReport.finalComparison.confidenceScore >= 70) {
                verificationStatus = 'partial';
              } else {
                verificationStatus = 'failed';
              }
            }

            // Final result
            controller.enqueue(encoder.encode(createMessage('pipeline', 'complete', JSON.stringify({
              success: true,
              originalCode: code,
              formattedCode,
              finalCode,
              detectiveResult,
              chunked: false,
              totalChunks: 1,
              // Verification results (if enabled)
              verification: enableVerification ? {
                status: verificationStatus,
                report: verificationReport,
              } : null,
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
