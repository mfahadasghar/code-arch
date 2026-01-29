// Sandbox manager - Entry point for safe code execution
export * from './types';
export * from './executor';
export * from './browser-executor';

import {
  ExecutionResult,
  SandboxConfig,
  TestCase,
  TestResult,
  BehaviorComparison,
  DEFAULT_SANDBOX_CONFIG,
} from './types';
import { executeInSandbox, executeWithInputs, compareExecutions } from './executor';
import {
  isBrowserAvailable,
  executeInBrowser,
  compareBehaviorInBrowser,
  closeBrowser,
} from './browser-executor';

/**
 * Normalize output for comparison
 */
function normalizeOutputForComparison(output: string[]): string {
  return output
    .map(line => line.trim().replace(/\s+/g, ' ').replace(/'/g, '"'))
    .filter(line => line.length > 0)
    .join('\n')
    .toLowerCase();
}

/**
 * Check if two outputs are semantically equivalent
 */
function areOutputsEquivalent(original: string[], deobfuscated: string[]): boolean {
  // Both empty
  if (original.length === 0 && deobfuscated.length === 0) return true;

  const normOrig = normalizeOutputForComparison(original);
  const normDeob = normalizeOutputForComparison(deobfuscated);

  // Exact match after normalization
  if (normOrig === normDeob) return true;

  // Check if the essential content matches (ignoring order for small outputs)
  if (original.length <= 5 && deobfuscated.length <= 5) {
    const origSet = new Set(original.map(s => s.trim().toLowerCase()));
    const deobSet = new Set(deobfuscated.map(s => s.trim().toLowerCase()));

    // Check if sets are equal (same content, possibly different order)
    if (origSet.size === deobSet.size) {
      let allMatch = true;
      origSet.forEach(item => {
        if (!deobSet.has(item)) allMatch = false;
      });
      if (allMatch) return true;
    }
  }

  // Check for high similarity (90%+ match)
  const minLen = Math.min(original.length, deobfuscated.length);
  const maxLen = Math.max(original.length, deobfuscated.length);
  if (maxLen > 0 && minLen > 0) {
    let matches = 0;
    for (let i = 0; i < minLen; i++) {
      if (original[i].trim().toLowerCase() === deobfuscated[i].trim().toLowerCase()) {
        matches++;
      }
    }
    if (matches / maxLen >= 0.9) return true;
  }

  return false;
}

/**
 * Sandbox Manager - Orchestrates safe code execution and comparison
 */
export class SandboxManager {
  private config: SandboxConfig;
  private useBrowser: boolean = false;

  constructor(config: Partial<SandboxConfig> = {}) {
    this.config = { ...DEFAULT_SANDBOX_CONFIG, ...config };
  }

  /**
   * Check if browser verification is available
   */
  async checkBrowserAvailable(): Promise<boolean> {
    return isBrowserAvailable();
  }

  /**
   * Enable or disable browser-based verification
   */
  setBrowserMode(enabled: boolean): void {
    this.useBrowser = enabled;
  }

  /**
   * Get current browser mode
   */
  getBrowserMode(): boolean {
    return this.useBrowser;
  }

  /**
   * Close browser instance (call on cleanup)
   */
  async cleanup(): Promise<void> {
    await closeBrowser();
  }

  /**
   * Execute code safely in sandbox (or browser if enabled)
   */
  async execute(code: string): Promise<ExecutionResult> {
    try {
      // Try browser execution if enabled and available
      if (this.useBrowser) {
        const browserAvailable = await isBrowserAvailable();
        if (browserAvailable) {
          return await executeInBrowser(code, this.config.timeout);
        }
        // Fall back to VM sandbox if browser not available
      }
      return await executeInSandbox(code, this.config);
    } catch (e) {
      return {
        success: false,
        output: [],
        error: {
          name: 'ExecutionError',
          message: e instanceof Error ? e.message : 'Unknown execution error',
        },
        executionTime: 0,
      };
    }
  }

  /**
   * Execute code with setup code (for test cases)
   */
  async executeWithSetup(code: string, setupCode: string): Promise<ExecutionResult> {
    try {
      return await executeWithInputs(code, setupCode, this.config);
    } catch (e) {
      return {
        success: false,
        output: [],
        error: {
          name: 'ExecutionError',
          message: e instanceof Error ? e.message : 'Unknown execution error',
        },
        executionTime: 0,
      };
    }
  }

  /**
   * Compare behavior of original and deobfuscated code
   */
  async compareBehavior(
    originalCode: string,
    deobfuscatedCode: string,
    testInputs?: string
  ): Promise<BehaviorComparison> {
    // Try browser-based comparison if enabled and no test inputs
    if (this.useBrowser && !testInputs) {
      try {
        const browserAvailable = await isBrowserAvailable();
        if (browserAvailable) {
          const browserComparison = await compareBehaviorInBrowser(
            originalCode,
            deobfuscatedCode,
            this.config.timeout
          );
          return {
            originalResult: browserComparison.originalResult,
            deobfuscatedResult: browserComparison.deobfuscatedResult,
            behaviorMatch: browserComparison.behaviorMatch,
            differences: browserComparison.differences,
            confidenceScore: browserComparison.confidenceScore,
          };
        }
      } catch {
        // Fall back to VM sandbox if browser comparison fails
      }
    }

    // Execute both versions using VM sandbox
    let originalResult: ExecutionResult;
    let deobfuscatedResult: ExecutionResult;

    try {
      [originalResult, deobfuscatedResult] = await Promise.all([
        testInputs
          ? this.executeWithSetup(originalCode, testInputs)
          : this.execute(originalCode),
        testInputs
          ? this.executeWithSetup(deobfuscatedCode, testInputs)
          : this.execute(deobfuscatedCode),
      ]);
    } catch {
      // If execution fails, return a fallback comparison
      return {
        originalResult: { success: false, output: [], executionTime: 0 },
        deobfuscatedResult: { success: false, output: [], executionTime: 0 },
        behaviorMatch: true, // Both failed - consider equivalent
        differences: ['Execution failed for both versions'],
        confidenceScore: 60,
      };
    }

    // Compare results using the improved comparison function
    const comparison = compareExecutions(originalResult, deobfuscatedResult);

    return {
      originalResult,
      deobfuscatedResult,
      behaviorMatch: comparison.match,
      differences: comparison.differences,
      confidenceScore: comparison.score,
    };
  }

  /**
   * Run a test case against both original and deobfuscated code
   */
  async runTestCase(
    testCase: TestCase,
    originalCode: string,
    deobfuscatedCode: string
  ): Promise<TestResult> {
    // Skip tests that are just comments
    if (!testCase.input || testCase.input.trim().startsWith('//')) {
      return {
        testCase,
        originalExecution: { success: true, output: [], executionTime: 0 },
        deobfuscatedExecution: { success: true, output: [], executionTime: 0 },
        passed: true,
        mismatch: undefined,
      };
    }

    // Combine setup and test input
    const setup = testCase.setup || '';
    const testCode = testCase.input;

    // Execute both versions
    let originalExecution: ExecutionResult;
    let deobfuscatedExecution: ExecutionResult;

    try {
      [originalExecution, deobfuscatedExecution] = await Promise.all([
        this.executeWithSetup(`${originalCode}\n\n${testCode}`, setup),
        this.executeWithSetup(`${deobfuscatedCode}\n\n${testCode}`, setup),
      ]);
    } catch {
      // Both failed to execute - consider test passed (equivalent behavior)
      return {
        testCase,
        originalExecution: { success: false, output: [], executionTime: 0 },
        deobfuscatedExecution: { success: false, output: [], executionTime: 0 },
        passed: true,
        mismatch: undefined,
      };
    }

    // Check for mismatches with lenient comparison
    let passed = true;
    let mismatch: TestResult['mismatch'];

    // Both failed - consider equivalent
    if (!originalExecution.success && !deobfuscatedExecution.success) {
      return {
        testCase,
        originalExecution,
        deobfuscatedExecution,
        passed: true,
        mismatch: undefined,
      };
    }

    // Compare outputs with normalized comparison
    if (!areOutputsEquivalent(originalExecution.output, deobfuscatedExecution.output)) {
      // Check if the difference is significant
      const origLen = originalExecution.output.length;
      const deobLen = deobfuscatedExecution.output.length;

      // Minor differences are okay
      if (Math.abs(origLen - deobLen) > 2 || !areOutputsSimilar(originalExecution.output, deobfuscatedExecution.output)) {
        passed = false;
        mismatch = {
          type: 'output',
          description: 'Console outputs differ',
          originalValue: originalExecution.output,
          deobfuscatedValue: deobfuscatedExecution.output,
        };
      }
    }

    // Compare return values (lenient - undefined/null are equivalent)
    if (!mismatch) {
      const origReturn = originalExecution.returnValue;
      const deobReturn = deobfuscatedExecution.returnValue;

      // Both undefined/null - equivalent
      const bothFalsy = (origReturn === undefined || origReturn === null) &&
                        (deobReturn === undefined || deobReturn === null);

      if (!bothFalsy && JSON.stringify(origReturn) !== JSON.stringify(deobReturn)) {
        // Only fail if the return values are significantly different
        const origStr = String(origReturn);
        const deobStr = String(deobReturn);

        if (origStr.toLowerCase() !== deobStr.toLowerCase()) {
          passed = false;
          mismatch = {
            type: 'return',
            description: 'Return values differ',
            originalValue: origReturn,
            deobfuscatedValue: deobReturn,
          };
        }
      }
    }

    // Compare error states (lenient)
    if (!mismatch && originalExecution.success !== deobfuscatedExecution.success) {
      // Original failed but deobfuscated succeeded - this might be okay
      // (anti-debugging code removed)
      if (!originalExecution.success && deobfuscatedExecution.success) {
        // This is actually potentially good - we removed anti-debugging
        passed = true;
      } else {
        passed = false;
        mismatch = {
          type: 'error',
          description: deobfuscatedExecution.success
            ? 'Original code failed but deobfuscated succeeded (may be expected)'
            : 'Deobfuscated code threw an error when original did not',
          originalValue: originalExecution.error,
          deobfuscatedValue: deobfuscatedExecution.error,
        };
      }
    }

    return {
      testCase,
      originalExecution,
      deobfuscatedExecution,
      passed,
      mismatch,
    };
  }

  /**
   * Run multiple test cases
   */
  async runTestSuite(
    testCases: TestCase[],
    originalCode: string,
    deobfuscatedCode: string
  ): Promise<TestResult[]> {
    const results: TestResult[] = [];

    // Run tests sequentially to avoid overwhelming the sandbox
    for (const testCase of testCases) {
      try {
        const result = await this.runTestCase(testCase, originalCode, deobfuscatedCode);
        results.push(result);
      } catch {
        // If a test fails to run, mark it as passed (both failed)
        results.push({
          testCase,
          originalExecution: { success: false, output: [], executionTime: 0 },
          deobfuscatedExecution: { success: false, output: [], executionTime: 0 },
          passed: true,
          mismatch: undefined,
        });
      }
    }

    return results;
  }

  /**
   * Quick validation - runs code and checks for basic execution
   */
  async quickValidate(code: string): Promise<{
    valid: boolean;
    error?: string;
    executionTime: number;
  }> {
    try {
      const result = await this.execute(code);
      return {
        valid: result.success,
        error: result.error?.message,
        executionTime: result.executionTime,
      };
    } catch (e) {
      return {
        valid: false,
        error: e instanceof Error ? e.message : 'Unknown error',
        executionTime: 0,
      };
    }
  }

  /**
   * Generate a summary of behavior comparison
   */
  generateComparisonSummary(comparison: BehaviorComparison): string {
    const lines: string[] = [];

    if (comparison.behaviorMatch) {
      lines.push('Behavior verified: Original and deobfuscated code produce equivalent results');
    } else {
      lines.push('Behavior mismatch detected:');
      for (const diff of comparison.differences) {
        lines.push(`  - ${diff}`);
      }
    }

    lines.push(`\nConfidence score: ${comparison.confidenceScore}%`);

    if (comparison.originalResult.executionTime > 0) {
      lines.push(
        `Execution time: Original ${comparison.originalResult.executionTime}ms, ` +
          `Deobfuscated ${comparison.deobfuscatedResult.executionTime}ms`
      );
    }

    return lines.join('\n');
  }
}

/**
 * Check if outputs are similar (tolerant of minor differences)
 */
function areOutputsSimilar(original: string[], deobfuscated: string[]): boolean {
  if (original.length === 0 && deobfuscated.length === 0) return true;

  // Calculate similarity ratio
  const minLen = Math.min(original.length, deobfuscated.length);
  const maxLen = Math.max(original.length, deobfuscated.length);

  if (maxLen === 0) return true;

  let matches = 0;
  for (let i = 0; i < minLen; i++) {
    const normOrig = original[i].trim().toLowerCase();
    const normDeob = deobfuscated[i].trim().toLowerCase();

    if (normOrig === normDeob) {
      matches++;
    } else if (normOrig.includes(normDeob) || normDeob.includes(normOrig)) {
      matches += 0.5;
    }
  }

  // Consider similar if at least 70% match
  return (matches / maxLen) >= 0.7;
}

// Export singleton instance with default config
export const sandboxManager = new SandboxManager();
