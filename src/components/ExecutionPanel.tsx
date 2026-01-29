'use client';

import { useState } from 'react';
import { BehaviorComparison, TestResult } from '@/types';

interface ExecutionPanelProps {
  comparison: BehaviorComparison | null;
  testResults?: TestResult[];
  isLoading?: boolean;
}

export function ExecutionPanel({ comparison, testResults = [], isLoading }: ExecutionPanelProps) {
  const [activeTab, setActiveTab] = useState<'comparison' | 'tests'>('comparison');

  if (isLoading) {
    return (
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-6">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-300">Running behavioral verification...</span>
        </div>
      </div>
    );
  }

  if (!comparison) {
    return (
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-6 text-center text-gray-500">
        No execution data available. Enable verification to compare behavior.
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('comparison')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'comparison'
              ? 'bg-gray-700/50 text-white border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-white hover:bg-gray-700/30'
          }`}
        >
          Behavior Comparison
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'tests'
              ? 'bg-gray-700/50 text-white border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-white hover:bg-gray-700/30'
          }`}
        >
          Test Results {testResults.length > 0 && `(${testResults.length})`}
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'comparison' ? (
          <ComparisonView comparison={comparison} />
        ) : (
          <TestResultsView testResults={testResults} />
        )}
      </div>
    </div>
  );
}

function ComparisonView({ comparison }: { comparison: BehaviorComparison }) {
  const { originalResult, deobfuscatedResult, behaviorMatch, differences, confidenceScore } =
    comparison;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div
        className={`p-4 rounded-lg border ${
          behaviorMatch
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-red-500/10 border-red-500/30 text-red-300'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">{behaviorMatch ? '' : ''}</span>
          <span className="font-medium">
            {behaviorMatch ? 'Behavior Verified' : 'Behavior Mismatch Detected'}
          </span>
          <span className="ml-auto text-sm opacity-80">Confidence: {confidenceScore}%</span>
        </div>
      </div>

      {/* Side by side comparison */}
      <div className="grid grid-cols-2 gap-4">
        {/* Original */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
          <div className="px-3 py-2 bg-gray-700/50 border-b border-gray-700 flex items-center gap-2">
            <span className="text-amber-400">Original</span>
            <span
              className={`ml-auto text-xs px-2 py-0.5 rounded ${
                originalResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}
            >
              {originalResult.success ? 'Success' : 'Error'}
            </span>
          </div>
          <div className="p-3 max-h-48 overflow-y-auto">
            <ExecutionOutput result={originalResult} />
          </div>
        </div>

        {/* Deobfuscated */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
          <div className="px-3 py-2 bg-gray-700/50 border-b border-gray-700 flex items-center gap-2">
            <span className="text-blue-400">Deobfuscated</span>
            <span
              className={`ml-auto text-xs px-2 py-0.5 rounded ${
                deobfuscatedResult.success
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {deobfuscatedResult.success ? 'Success' : 'Error'}
            </span>
          </div>
          <div className="p-3 max-h-48 overflow-y-auto">
            <ExecutionOutput result={deobfuscatedResult} />
          </div>
        </div>
      </div>

      {/* Differences */}
      {differences.length > 0 && (
        <div className="bg-yellow-500/10 rounded-lg border border-yellow-500/30 p-4">
          <h4 className="text-yellow-400 font-medium mb-2 flex items-center gap-2">
            <span></span> Differences Found
          </h4>
          <ul className="space-y-1 text-sm text-yellow-200/80">
            {differences.map((diff, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5"></span>
                <span className="font-mono text-xs whitespace-pre-wrap">{diff}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Execution timing */}
      <div className="flex gap-4 text-xs text-gray-500">
        <span>Original: {originalResult.executionTime}ms</span>
        <span>Deobfuscated: {deobfuscatedResult.executionTime}ms</span>
      </div>
    </div>
  );
}

function ExecutionOutput({
  result,
}: {
  result: { success: boolean; output: string[]; error?: { name: string; message: string } };
}) {
  if (!result.success && result.error) {
    return (
      <div className="text-red-400 font-mono text-xs">
        <span className="text-red-500">{result.error.name}:</span> {result.error.message}
      </div>
    );
  }

  if (result.output.length === 0) {
    return <span className="text-gray-500 text-xs italic">No output</span>;
  }

  return (
    <div className="font-mono text-xs space-y-0.5">
      {result.output.map((line, i) => (
        <div key={i} className="text-gray-300">
          <span className="text-gray-600 select-none mr-2">{i + 1}.</span>
          {line}
        </div>
      ))}
    </div>
  );
}

function TestResultsView({ testResults }: { testResults: TestResult[] }) {
  if (testResults.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <span className="text-2xl block mb-2"></span>
        No test cases were generated or run.
      </div>
    );
  }

  const passed = testResults.filter(r => r.passed).length;
  const failed = testResults.length - passed;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center gap-4 p-3 bg-gray-900/50 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400">{passed}</span>
          <span className="text-gray-400 text-sm">Passed</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-red-400">{failed}</span>
          <span className="text-gray-400 text-sm">Failed</span>
        </div>
        <div className="ml-auto">
          <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${(passed / testResults.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Test list */}
      <div className="space-y-2">
        {testResults.map((result, i) => (
          <TestResultItem key={i} result={result} />
        ))}
      </div>
    </div>
  );
}

function TestResultItem({ result }: { result: TestResult }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-lg border overflow-hidden ${
        result.passed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'
      }`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-white/5 transition-colors"
      >
        <span className={result.passed ? 'text-emerald-400' : 'text-red-400'}>
          {result.passed ? '' : ''}
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-white font-medium">{result.testCase.name}</span>
          {result.testCase.description && (
            <span className="text-gray-500 text-sm ml-2 truncate">{result.testCase.description}</span>
          )}
        </div>
        <span className={`transform transition-transform ${expanded ? 'rotate-180' : ''}`}>

        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-gray-700/50">
          {/* Test input */}
          <div className="mt-3">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Test Code</span>
            <pre className="mt-1 p-2 bg-gray-900/50 rounded text-xs text-gray-300 font-mono overflow-x-auto">
              {result.testCase.input}
            </pre>
          </div>

          {/* Mismatch details */}
          {result.mismatch && (
            <div className="p-3 bg-red-500/10 rounded border border-red-500/30">
              <span className="text-red-400 text-sm font-medium">{result.mismatch.description}</span>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500">Original:</span>
                  <pre className="text-amber-300 mt-1">
                    {JSON.stringify(result.mismatch.originalValue, null, 2)}
                  </pre>
                </div>
                <div>
                  <span className="text-gray-500">Deobfuscated:</span>
                  <pre className="text-blue-300 mt-1">
                    {JSON.stringify(result.mismatch.deobfuscatedValue, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
