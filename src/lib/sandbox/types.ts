// Sandbox types for safe code execution and verification

export interface SandboxConfig {
  timeout: number; // Maximum execution time in ms (default: 5000)
  memoryLimit?: number; // Memory limit in bytes (not enforced in VM, just for reference)
  allowedGlobals?: string[]; // Whitelist of allowed global objects
}

export interface ExecutionResult {
  success: boolean;
  output: string[]; // Console.log outputs
  returnValue?: unknown; // Final return value
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  executionTime: number; // Time taken in ms
  memoryUsed?: number; // Approximate memory used
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  setup?: string; // Code to run before test
  input: string; // Test input/execution code
  expectedOutput?: string[]; // Expected console outputs
  expectedReturn?: unknown; // Expected return value
  expectedError?: string; // Expected error message (if testing error cases)
}

export interface TestResult {
  testCase: TestCase;
  originalExecution: ExecutionResult;
  deobfuscatedExecution: ExecutionResult;
  passed: boolean;
  mismatch?: {
    type: 'output' | 'return' | 'error' | 'behavior';
    description: string;
    originalValue: unknown;
    deobfuscatedValue: unknown;
  };
}

export interface BehaviorComparison {
  originalResult: ExecutionResult;
  deobfuscatedResult: ExecutionResult;
  behaviorMatch: boolean;
  differences: string[];
  confidenceScore: number; // 0-100
}

export interface CorrectionAttempt {
  attemptNumber: number;
  feedback: string;
  previousCode: string;
  correctedCode: string;
  behaviorComparison: BehaviorComparison;
  timestamp: number;
}

export interface VerificationReport {
  verified: boolean;
  attempts: CorrectionAttempt[];
  finalComparison: BehaviorComparison;
  testResults: TestResult[];
  summary: string;
  recommendations: string[];
}

// Default sandbox configuration
export const DEFAULT_SANDBOX_CONFIG: SandboxConfig = {
  timeout: 5000,
  memoryLimit: 50 * 1024 * 1024, // 50MB
  allowedGlobals: [
    'JSON',
    'Math',
    'Date',
    'Array',
    'Object',
    'String',
    'Number',
    'Boolean',
    'RegExp',
    'Map',
    'Set',
    'WeakMap',
    'WeakSet',
    'Promise',
    'Symbol',
    'Error',
    'TypeError',
    'RangeError',
    'SyntaxError',
    'parseInt',
    'parseFloat',
    'isNaN',
    'isFinite',
    'encodeURI',
    'decodeURI',
    'encodeURIComponent',
    'decodeURIComponent',
    'atob',
    'btoa',
  ],
};
