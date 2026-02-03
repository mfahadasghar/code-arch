// TypeScript types for CodeArchaeologist

// Gemini 3 Thinking Levels
export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export interface AnalysisResult {
  summary: string;
  architecture: {
    components: string[];
    modules: string[];
    classes: string[];
  };
  obfuscationPatterns: {
    variableMangling: boolean;
    stringEncoding: boolean;
    controlFlowFlattening: boolean;
    deadCodeInjection: boolean;
    otherPatterns: string[];
  };
  keyFunctions: {
    name: string;
    purpose: string;
  }[];
  dependencies: string[];
}

export interface RefactorResult {
  code: string;
  changes: {
    type: 'rename' | 'decode' | 'simplify' | 'comment';
    description: string;
  }[];
}

export interface VerificationResult {
  behaviorPreserved: boolean;
  differences: string[];
  confidenceScore: number;
  suggestions: string[];
}

export type PipelineStage = 'idle' | 'formatting' | 'analyzing' | 'refactoring' | 'verifying' | 'complete' | 'error';

export interface PipelineState {
  stage: PipelineStage;
  progress: number;
  error?: string;
  analysis?: AnalysisResult;
  refactoredCode?: string;
  verification?: VerificationResult;
}

export interface StreamChunk {
  type: 'thinking' | 'content' | 'done' | 'error';
  content: string;
}

// Action Era - Verification and Execution Types
export interface ExecutionResult {
  success: boolean;
  output: string[];
  returnValue?: unknown;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  executionTime: number;
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  setup?: string;
  input: string;
  expectedOutput?: string[];
  expectedReturn?: unknown;
  expectedError?: string;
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
  confidenceScore: number;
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

export type VerificationStatus = 'pending' | 'running' | 'verified' | 'partial' | 'failed' | 'skipped';
