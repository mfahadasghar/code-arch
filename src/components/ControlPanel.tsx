'use client';

import { PipelineStage } from '@/types';

interface ControlPanelProps {
  onDeobfuscate: () => void;
  onReset: () => void;
  onExport: () => void;
  onLoadSample: () => void;
  stage: PipelineStage;
  hasCode: boolean;
  hasResult: boolean;
}

export default function ControlPanel({
  onDeobfuscate,
  onReset,
  onExport,
  onLoadSample,
  stage,
  hasCode,
  hasResult,
}: ControlPanelProps) {
  const isProcessing = ['formatting', 'analyzing', 'refactoring', 'verifying'].includes(stage);

  return (
    <div className="flex items-center gap-3 p-4 bg-gray-900/50 rounded-lg border border-gray-700">
      {/* Main Action Button */}
      <button
        onClick={onDeobfuscate}
        disabled={!hasCode || isProcessing}
        className={`
          px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200
          flex items-center gap-2
          ${
            isProcessing
              ? 'bg-blue-600/50 text-blue-200 cursor-wait'
              : hasCode
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-600/25'
              : 'bg-gray-700 text-gray-400 cursor-not-allowed'
          }
        `}
      >
        {isProcessing ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </>
        ) : (
          <>
            <span>🔓</span>
            Deobfuscate
          </>
        )}
      </button>

      {/* Load Sample Button */}
      <button
        onClick={onLoadSample}
        disabled={isProcessing}
        className="px-4 py-2.5 rounded-lg text-sm font-medium bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-all border border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        📄 Load Sample
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Export Button */}
      {hasResult && (
        <button
          onClick={onExport}
          className="px-4 py-2.5 rounded-lg text-sm font-medium bg-green-600/20 text-green-400 hover:bg-green-600/30 transition-all border border-green-600/40"
        >
          💾 Export Clean Code
        </button>
      )}

      {/* Reset Button */}
      <button
        onClick={onReset}
        disabled={isProcessing}
        className="px-4 py-2.5 rounded-lg text-sm font-medium bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 transition-all border border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ↺ Reset
      </button>
    </div>
  );
}
