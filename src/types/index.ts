// TypeScript types for CodeArchaeologist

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
