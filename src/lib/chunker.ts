/**
 * Code Chunker - Splits large code into processable chunks
 * Splits by logical boundaries (functions, classes) when possible
 */

export interface CodeChunk {
  id: number;
  code: string;
  startLine: number;
  endLine: number;
  type: 'function' | 'class' | 'block' | 'partial';
}

// Gemini 3 supports 1M tokens - we can handle much larger chunks
// Target chunk size in characters (roughly 50k tokens per chunk for very large files)
const TARGET_CHUNK_SIZE = 200000;  // ~50k tokens
const MAX_CHUNK_SIZE = 400000;     // ~100k tokens
const MIN_CHUNK_SIZE = 4000;       // ~1k tokens

// Threshold for when chunking is needed (leaving buffer for context + output)
export const CHUNK_TOKEN_THRESHOLD = 200000; // ~200k tokens - only chunk truly massive files

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 characters)
 */
export function estimateTokens(code: string): number {
  return Math.ceil(code.length / 4);
}

/**
 * Check if code needs chunking based on token limit
 */
export function needsChunking(code: string, maxTokens: number = 10000): boolean {
  return estimateTokens(code) > maxTokens;
}

/**
 * Find logical split points in code
 */
function findSplitPoints(code: string): number[] {
  const splitPoints: number[] = [0];
  const lines = code.split('\n');
  let currentPos = 0;
  let lastSplitPos = 0;

  // Patterns that indicate good split points
  const splitPatterns = [
    /^(function\s+\w+|const\s+\w+\s*=\s*function|let\s+\w+\s*=\s*function|var\s+\w+\s*=\s*function)/,
    /^(const\s+\w+\s*=\s*\(|let\s+\w+\s*=\s*\(|var\s+\w+\s*=\s*\()/,  // Arrow functions
    /^(class\s+\w+)/,
    /^(export\s+(default\s+)?(function|class|const|let|var))/,
    /^(module\.exports|exports\.)/,
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    currentPos += line.length + 1; // +1 for newline

    // Check if this line is a good split point
    const isSplitPoint = splitPatterns.some(pattern => pattern.test(trimmedLine));

    if (isSplitPoint) {
      const chunkSize = currentPos - lastSplitPos;

      // Only add split point if chunk is large enough
      if (chunkSize >= MIN_CHUNK_SIZE) {
        splitPoints.push(currentPos - line.length - 1);
        lastSplitPos = currentPos - line.length - 1;
      }
    }
  }

  splitPoints.push(code.length);
  return splitPoints;
}

/**
 * Split code into chunks
 */
export function chunkCode(code: string): CodeChunk[] {
  const chunks: CodeChunk[] = [];

  // If code is small enough, return as single chunk
  if (code.length <= MAX_CHUNK_SIZE) {
    return [{
      id: 0,
      code: code,
      startLine: 1,
      endLine: code.split('\n').length,
      type: 'block'
    }];
  }

  const splitPoints = findSplitPoints(code);
  let chunkId = 0;
  let currentChunkCode = '';
  let currentStartLine = 1;

  for (let i = 1; i < splitPoints.length; i++) {
    const segmentCode = code.substring(splitPoints[i - 1], splitPoints[i]);

    // If adding this segment would exceed max size, save current chunk
    if (currentChunkCode.length + segmentCode.length > MAX_CHUNK_SIZE && currentChunkCode.length > 0) {
      const endLine = currentStartLine + currentChunkCode.split('\n').length - 1;
      chunks.push({
        id: chunkId++,
        code: currentChunkCode,
        startLine: currentStartLine,
        endLine: endLine,
        type: 'block'
      });
      currentStartLine = endLine + 1;
      currentChunkCode = segmentCode;
    } else {
      currentChunkCode += segmentCode;
    }
  }

  // Add remaining code as final chunk
  if (currentChunkCode.length > 0) {
    chunks.push({
      id: chunkId,
      code: currentChunkCode,
      startLine: currentStartLine,
      endLine: currentStartLine + currentChunkCode.split('\n').length - 1,
      type: 'block'
    });
  }

  // If we still have chunks that are too large, force split them
  const finalChunks: CodeChunk[] = [];
  for (const chunk of chunks) {
    if (chunk.code.length > MAX_CHUNK_SIZE) {
      // Force split by size
      const forceSplitChunks = forceSplitBySize(chunk);
      finalChunks.push(...forceSplitChunks);
    } else {
      finalChunks.push(chunk);
    }
  }

  // Re-number chunk IDs
  return finalChunks.map((chunk, index) => ({ ...chunk, id: index }));
}

/**
 * Force split a chunk by size (last resort)
 */
function forceSplitBySize(chunk: CodeChunk): CodeChunk[] {
  const chunks: CodeChunk[] = [];
  const lines = chunk.code.split('\n');
  let currentCode = '';
  let currentStartLine = chunk.startLine;
  let chunkId = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (currentCode.length + line.length + 1 > TARGET_CHUNK_SIZE && currentCode.length > 0) {
      chunks.push({
        id: chunkId++,
        code: currentCode,
        startLine: currentStartLine,
        endLine: currentStartLine + currentCode.split('\n').length - 1,
        type: 'partial'
      });
      currentStartLine = chunk.startLine + i;
      currentCode = line + '\n';
    } else {
      currentCode += line + '\n';
    }
  }

  if (currentCode.trim().length > 0) {
    chunks.push({
      id: chunkId,
      code: currentCode,
      startLine: currentStartLine,
      endLine: currentStartLine + currentCode.split('\n').length - 1,
      type: 'partial'
    });
  }

  return chunks;
}

/**
 * Merge deobfuscated chunks back together
 */
export function mergeChunks(chunks: { id: number; code: string }[]): string {
  // Sort by ID to ensure correct order
  const sorted = [...chunks].sort((a, b) => a.id - b.id);
  return sorted.map(c => c.code).join('\n\n');
}

/**
 * Get chunk processing info for UI
 */
export function getChunkInfo(code: string): {
  totalChunks: number;
  estimatedTokens: number;
  needsChunking: boolean;
} {
  const tokens = estimateTokens(code);
  const chunks = chunkCode(code);

  return {
    totalChunks: chunks.length,
    estimatedTokens: tokens,
    needsChunking: chunks.length > 1
  };
}
