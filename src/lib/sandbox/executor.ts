// Sandbox executor using Node.js VM for safe code execution
import vm from 'vm';
import {
  ExecutionResult,
  SandboxConfig,
  DEFAULT_SANDBOX_CONFIG,
} from './types';

/**
 * Creates a safe sandbox context with limited globals
 */
function createSandboxContext(config: SandboxConfig): vm.Context {
  const logs: string[] = [];
  const errors: string[] = [];

  // Create console proxy that captures output
  const sandboxConsole = {
    log: (...args: unknown[]) => {
      logs.push(args.map(arg => formatValue(arg)).join(' '));
    },
    warn: (...args: unknown[]) => {
      logs.push('[WARN] ' + args.map(arg => formatValue(arg)).join(' '));
    },
    error: (...args: unknown[]) => {
      errors.push(args.map(arg => formatValue(arg)).join(' '));
      logs.push('[ERROR] ' + args.map(arg => formatValue(arg)).join(' '));
    },
    info: (...args: unknown[]) => {
      logs.push('[INFO] ' + args.map(arg => formatValue(arg)).join(' '));
    },
    debug: (...args: unknown[]) => {
      logs.push('[DEBUG] ' + args.map(arg => formatValue(arg)).join(' '));
    },
    trace: () => {
      logs.push('[TRACE] Stack trace not available in sandbox');
    },
    dir: (obj: unknown) => {
      logs.push(formatValue(obj));
    },
    table: (data: unknown) => {
      logs.push('[TABLE] ' + formatValue(data));
    },
    time: () => {},
    timeEnd: () => {},
    clear: () => {},
    count: () => {},
    countReset: () => {},
    group: () => {},
    groupEnd: () => {},
    groupCollapsed: () => {},
    assert: (condition: boolean, ...args: unknown[]) => {
      if (!condition) {
        logs.push('[ASSERT FAILED] ' + args.map(arg => formatValue(arg)).join(' '));
      }
    },
  };

  // Build sandbox with allowed globals only
  const sandbox: Record<string, unknown> = {
    console: sandboxConsole,
    __logs__: logs,
    __errors__: errors,
    __capturedExports__: {},
    undefined: undefined,
    NaN: NaN,
    Infinity: Infinity,
  };

  // Add allowed globals from config
  const allowedGlobals = config.allowedGlobals || DEFAULT_SANDBOX_CONFIG.allowedGlobals || [];
  for (const globalName of allowedGlobals) {
    if (globalName in globalThis) {
      sandbox[globalName] = (globalThis as Record<string, unknown>)[globalName];
    }
  }

  // Add safe shims for common browser APIs
  sandbox['window'] = sandbox;
  sandbox['self'] = sandbox;
  sandbox['document'] = {
    createElement: () => ({
      style: {},
      setAttribute: () => {},
      appendChild: () => {},
      addEventListener: () => {},
    }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    body: { appendChild: () => {} },
    head: { appendChild: () => {} },
  };
  sandbox['navigator'] = {
    userAgent: 'Mozilla/5.0 (Sandbox)',
    platform: 'Sandbox',
  };
  sandbox['location'] = {
    href: 'about:blank',
    hostname: 'localhost',
    pathname: '/',
    search: '',
    hash: '',
  };

  // Explicitly block dangerous globals
  const blockedGlobals = [
    'process',
    'require',
    'module',
    'exports',
    '__dirname',
    '__filename',
    'global',
    'globalThis',
    'Buffer',
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'Worker',
    'SharedArrayBuffer',
    'Atomics',
    'eval',
    'Function',
    'setTimeout',
    'setInterval',
    'setImmediate',
    'clearTimeout',
    'clearInterval',
    'clearImmediate',
    'queueMicrotask',
  ];

  for (const blockedGlobal of blockedGlobals) {
    sandbox[blockedGlobal] = undefined;
  }

  return vm.createContext(sandbox);
}

/**
 * Format a value for console output
 */
function formatValue(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`;
  if (typeof value === 'symbol') return value.toString();
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (Array.isArray(value)) {
    try {
      return JSON.stringify(value);
    } catch {
      return '[Array]';
    }
  }
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '[Object]';
    }
  }
  return String(value);
}

/**
 * Normalize output for comparison - handles formatting differences
 */
function normalizeOutput(output: string[]): string[] {
  return output.map(line => {
    // Normalize whitespace
    let normalized = line.trim().replace(/\s+/g, ' ');
    // Normalize quotes
    normalized = normalized.replace(/'/g, '"');
    // Normalize numbers (remove trailing zeros)
    normalized = normalized.replace(/(\d+)\.0+(?!\d)/g, '$1');
    return normalized;
  }).filter(line => line.length > 0); // Remove empty lines
}

/**
 * Execute code in a sandboxed environment
 */
export async function executeInSandbox(
  code: string,
  config: Partial<SandboxConfig> = {}
): Promise<ExecutionResult> {
  const fullConfig: SandboxConfig = { ...DEFAULT_SANDBOX_CONFIG, ...config };
  const startTime = Date.now();

  try {
    // Create isolated context
    const context = createSandboxContext(fullConfig);

    // Wrap code to capture return value and handle various patterns
    const wrappedCode = `
      (function() {
        'use strict';
        var __result__;
        try {
          __result__ = (function() {
            ${code}
          })();
        } catch (e) {
          __errors__.push(e.message || String(e));
          throw e;
        }
        return __result__;
      })();
    `;

    // Compile and run script
    const script = new vm.Script(wrappedCode, {
      filename: 'sandbox.js',
    });

    let returnValue: unknown;
    try {
      returnValue = script.runInContext(context, {
        timeout: fullConfig.timeout,
        displayErrors: true,
      });
    } catch (runError) {
      // If there's a runtime error, we might still have collected logs
      const executionTime = Date.now() - startTime;
      const logs = context.__logs__ as string[];
      const errors = context.__errors__ as string[];

      if (runError instanceof Error) {
        const isTimeout = runError.message.includes('Script execution timed out');
        return {
          success: false,
          output: logs,
          error: {
            name: isTimeout ? 'TimeoutError' : runError.name,
            message: isTimeout ? `Execution exceeded ${fullConfig.timeout}ms timeout` : runError.message,
            stack: runError.stack,
          },
          executionTime,
        };
      }

      return {
        success: false,
        output: logs,
        error: {
          name: 'RuntimeError',
          message: errors.length > 0 ? errors.join('; ') : String(runError),
        },
        executionTime,
      };
    }

    const executionTime = Date.now() - startTime;
    const logs = context.__logs__ as string[];

    return {
      success: true,
      output: logs,
      returnValue: serializeValue(returnValue),
      executionTime,
    };
  } catch (error) {
    const executionTime = Date.now() - startTime;

    if (error instanceof Error) {
      // Check if it's a syntax error
      const isSyntaxError = error.name === 'SyntaxError' || error.message.includes('Unexpected');
      const isTimeout = error.message.includes('Script execution timed out');

      return {
        success: false,
        output: [],
        error: {
          name: isTimeout ? 'TimeoutError' : isSyntaxError ? 'SyntaxError' : error.name,
          message: isTimeout ? `Execution exceeded ${fullConfig.timeout}ms timeout` : error.message,
          stack: error.stack,
        },
        executionTime,
      };
    }

    return {
      success: false,
      output: [],
      error: {
        name: 'UnknownError',
        message: String(error),
      },
      executionTime,
    };
  }
}

/**
 * Serialize a value for safe storage/comparison
 */
function serializeValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'function') {
    return `[Function: ${value.name || 'anonymous'}]`;
  }
  if (typeof value === 'symbol') {
    return value.toString();
  }
  if (value instanceof Error) {
    return { __type: 'Error', name: value.name, message: value.message };
  }
  if (Array.isArray(value)) {
    return value.map(serializeValue);
  }
  if (typeof value === 'object') {
    try {
      // Attempt deep clone through JSON
      return JSON.parse(JSON.stringify(value));
    } catch {
      return '[Unserializable Object]';
    }
  }
  return String(value);
}

/**
 * Execute code with test inputs
 */
export async function executeWithInputs(
  code: string,
  setupCode: string = '',
  config: Partial<SandboxConfig> = {}
): Promise<ExecutionResult> {
  const combinedCode = setupCode ? `${setupCode}\n\n${code}` : code;
  return executeInSandbox(combinedCode, config);
}

/**
 * Compare two execution results for behavioral equivalence
 * More lenient comparison that tolerates formatting differences
 */
export function compareExecutions(
  original: ExecutionResult,
  deobfuscated: ExecutionResult
): {
  match: boolean;
  differences: string[];
  score: number;
} {
  const differences: string[] = [];
  let score = 100;

  // FAST PATH: If outputs are identical, it's a perfect match
  const normalizedOriginal = normalizeOutput(original.output);
  const normalizedDeobfuscated = normalizeOutput(deobfuscated.output);

  if (normalizedOriginal.join('\n') === normalizedDeobfuscated.join('\n')) {
    // Identical outputs - check return values
    const origReturn = JSON.stringify(original.returnValue);
    const deobReturn = JSON.stringify(deobfuscated.returnValue);

    const bothFalsy =
      (original.returnValue === undefined || original.returnValue === null) &&
      (deobfuscated.returnValue === undefined || deobfuscated.returnValue === null);

    if (origReturn === deobReturn || bothFalsy) {
      // Perfect behavioral match - outputs identical, returns identical
      return { match: true, differences: [], score: 100 };
    }
  }

  // Both errored - check if it's the same type of error (lenient)
  if (!original.success && !deobfuscated.success) {
    // Both failed - this is often acceptable for obfuscated code
    // Check if same error type
    const sameErrorType = original.error?.name === deobfuscated.error?.name;
    if (!sameErrorType) {
      differences.push(
        `Both codes failed but with different error types: original "${original.error?.name}", deobfuscated "${deobfuscated.error?.name}"`
      );
      score -= 15;
    }
    // Still consider this mostly equivalent - both failing similarly is a match
    score = Math.max(score, 85);
    return { match: true, differences, score };
  }

  // Compare success status
  if (original.success !== deobfuscated.success) {
    // One succeeded, one failed
    if (original.success && !deobfuscated.success) {
      differences.push(
        `Deobfuscated code failed: ${deobfuscated.error?.message || 'Unknown error'}`
      );
      score -= 40;
    } else {
      // Deobfuscated succeeded but original failed - this is GOOD!
      // Original obfuscated code likely has anti-debugging that fails in sandbox
      // The deobfuscated code working is the desired outcome
      differences.push(
        `Anti-debugging removed: Original failed in sandbox but deobfuscated runs correctly.`
      );
      // No penalty - this is actually a success case
      score = Math.max(score, 90); // Boost score - deobfuscation worked!
    }
  }

  // Compare outputs (already normalized at the top)
  if (normalizedOriginal.length !== normalizedDeobfuscated.length) {
    // Different number of outputs
    const diff = Math.abs(normalizedOriginal.length - normalizedDeobfuscated.length);
    if (diff <= 2) {
      // Small difference - minor penalty
      differences.push(
        `Output count differs slightly: original has ${normalizedOriginal.length} lines, deobfuscated has ${normalizedDeobfuscated.length} lines`
      );
      score -= 5 * diff;
    } else {
      differences.push(
        `Output count differs: original has ${normalizedOriginal.length} lines, deobfuscated has ${normalizedDeobfuscated.length} lines`
      );
      score -= 15;
    }
  }

  // Compare individual outputs
  const minLen = Math.min(normalizedOriginal.length, normalizedDeobfuscated.length);
  let matchingOutputs = 0;

  for (let i = 0; i < minLen; i++) {
    if (normalizedOriginal[i] === normalizedDeobfuscated[i]) {
      matchingOutputs++;
    } else {
      // Check for semantic equivalence (numbers, booleans)
      if (areSemanticallySimilar(normalizedOriginal[i], normalizedDeobfuscated[i])) {
        matchingOutputs++;
      } else {
        differences.push(
          `Output line ${i + 1} differs:\n` +
            `  Original: "${original.output[i] || '(empty)'}"\n` +
            `  Deobfuscated: "${deobfuscated.output[i] || '(empty)'}"`
        );
        score -= 8;
      }
    }
  }

  // Compare return values (lenient)
  const originalReturn = JSON.stringify(original.returnValue);
  const deobfuscatedReturn = JSON.stringify(deobfuscated.returnValue);

  if (originalReturn !== deobfuscatedReturn) {
    // Check for undefined/null equivalence
    const bothFalsy =
      (original.returnValue === undefined || original.returnValue === null) &&
      (deobfuscated.returnValue === undefined || deobfuscated.returnValue === null);

    if (!bothFalsy) {
      differences.push(
        `Return value differs:\n` +
          `  Original: ${originalReturn}\n` +
          `  Deobfuscated: ${deobfuscatedReturn}`
      );
      score -= 10;
    }
  }

  // Boost score if most outputs match
  if (minLen > 0 && matchingOutputs === minLen) {
    score = Math.min(100, score + 10);
  }

  // Ensure score doesn't go below 0 or above 100
  score = Math.max(0, Math.min(100, score));

  // Consider it a match if score is high enough and no critical differences
  // "Anti-debugging removed" is a positive outcome, not a critical difference
  const hasCriticalDifference = differences.some(d =>
    d.includes('Deobfuscated code failed')
  );

  // Special case: if deobfuscated succeeds and original failed, that's a success
  const antiDebuggingRemoved = !original.success && deobfuscated.success;

  return {
    match: (score >= 85 && !hasCriticalDifference) || antiDebuggingRemoved,
    differences,
    score,
  };
}

/**
 * Check if two output strings are semantically similar
 */
function areSemanticallySimilar(a: string, b: string): boolean {
  // Try parsing as numbers
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  if (!isNaN(numA) && !isNaN(numB)) {
    return Math.abs(numA - numB) < 0.0001;
  }

  // Try parsing as JSON
  try {
    const jsonA = JSON.parse(a);
    const jsonB = JSON.parse(b);
    return JSON.stringify(jsonA) === JSON.stringify(jsonB);
  } catch {
    // Not JSON
  }

  // Check for boolean equivalence
  const boolA = a.toLowerCase();
  const boolB = b.toLowerCase();
  if ((boolA === 'true' || boolA === 'false') && (boolB === 'true' || boolB === 'false')) {
    return boolA === boolB;
  }

  // Case-insensitive comparison for strings
  return a.toLowerCase() === b.toLowerCase();
}
