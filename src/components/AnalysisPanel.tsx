'use client';

import { AnalysisResult, VerificationResult } from '@/types';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  verification: VerificationResult | null;
  thinking: string;
  isAnalyzing: boolean;
}

export default function AnalysisPanel({
  analysis,
  verification,
  thinking,
  isAnalyzing,
}: AnalysisPanelProps) {
  return (
    <div className="h-full overflow-auto p-4 bg-gray-900/50 rounded-lg border border-gray-700">
      {/* Thinking Section */}
      {(isAnalyzing || thinking) && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-purple-400 mb-2 flex items-center gap-2">
            <span className="animate-pulse">🧠</span> AI Thinking
          </h3>
          <div className="bg-purple-900/20 border border-purple-700/30 rounded-lg p-3 text-sm text-purple-200 font-mono whitespace-pre-wrap">
            {thinking || 'Processing...'}
          </div>
        </div>
      )}

      {/* Analysis Section */}
      {analysis && (
        <div className="space-y-6">
          {/* Summary */}
          <div>
            <h3 className="text-sm font-semibold text-blue-400 mb-2">📋 Summary</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{analysis.summary}</p>
          </div>

          {/* Obfuscation Patterns */}
          <div>
            <h3 className="text-sm font-semibold text-orange-400 mb-2">🔐 Obfuscation Patterns</h3>
            <div className="grid grid-cols-2 gap-2">
              <PatternBadge
                label="Variable Mangling"
                detected={analysis.obfuscationPatterns.variableMangling}
              />
              <PatternBadge
                label="String Encoding"
                detected={analysis.obfuscationPatterns.stringEncoding}
              />
              <PatternBadge
                label="Control Flow Flattening"
                detected={analysis.obfuscationPatterns.controlFlowFlattening}
              />
              <PatternBadge
                label="Dead Code Injection"
                detected={analysis.obfuscationPatterns.deadCodeInjection}
              />
            </div>
            {analysis.obfuscationPatterns.otherPatterns.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {analysis.obfuscationPatterns.otherPatterns.map((pattern, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-gray-700/50 text-gray-300 text-xs rounded"
                  >
                    {pattern}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Key Functions */}
          {analysis.keyFunctions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-green-400 mb-2">⚡ Key Functions</h3>
              <div className="space-y-2">
                {analysis.keyFunctions.slice(0, 5).map((fn, i) => (
                  <div
                    key={i}
                    className="bg-gray-800/50 rounded px-3 py-2 border border-gray-700/50"
                  >
                    <code className="text-cyan-400 text-sm">{fn.name}</code>
                    <p className="text-gray-400 text-xs mt-1">{fn.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dependencies */}
          {analysis.dependencies.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-yellow-400 mb-2">📦 Dependencies</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.dependencies.map((dep, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-yellow-900/30 text-yellow-300 text-xs rounded border border-yellow-700/30"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verification Section */}
      {verification && (
        <div className="mt-6 pt-6 border-t border-gray-700">
          <h3 className="text-sm font-semibold text-cyan-400 mb-3">✓ Verification Result</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-gray-400 text-sm">Confidence:</span>
              <div className="flex-1 bg-gray-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    verification.confidenceScore >= 90
                      ? 'bg-green-500'
                      : verification.confidenceScore >= 70
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${verification.confidenceScore}%` }}
                />
              </div>
              <span
                className={`text-sm font-bold ${
                  verification.confidenceScore >= 90
                    ? 'text-green-400'
                    : verification.confidenceScore >= 70
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}
              >
                {verification.confidenceScore}%
              </span>
            </div>

            <div
              className={`px-3 py-2 rounded text-sm ${
                verification.behaviorPreserved
                  ? 'bg-green-900/30 text-green-300 border border-green-700/30'
                  : 'bg-red-900/30 text-red-300 border border-red-700/30'
              }`}
            >
              {verification.behaviorPreserved
                ? '✓ Behavior preserved'
                : '⚠ Potential behavior changes detected'}
            </div>

            {verification.suggestions.length > 0 && (
              <div className="mt-2">
                <h4 className="text-xs font-semibold text-gray-400 mb-1">Suggestions:</h4>
                <ul className="text-xs text-gray-500 list-disc list-inside">
                  {verification.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!analysis && !thinking && !isAnalyzing && (
        <div className="h-full flex items-center justify-center text-gray-500 text-sm">
          <div className="text-center">
            <div className="text-4xl mb-2">🔍</div>
            <p>Paste code and click &quot;Deobfuscate&quot; to see analysis</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PatternBadge({ label, detected }: { label: string; detected: boolean }) {
  return (
    <div
      className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-2 ${
        detected
          ? 'bg-red-900/30 text-red-300 border border-red-700/30'
          : 'bg-gray-800/30 text-gray-500 border border-gray-700/30'
      }`}
    >
      <span>{detected ? '✓' : '○'}</span>
      <span>{label}</span>
    </div>
  );
}
