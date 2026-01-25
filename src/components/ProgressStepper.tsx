'use client';

import { PipelineStage } from '@/types';

interface ProgressStepperProps {
  currentStage: PipelineStage;
}

const stages: { id: PipelineStage; label: string; icon: string }[] = [
  { id: 'formatting', label: 'Format', icon: '✨' },
  { id: 'analyzing', label: 'Analyze', icon: '🔍' },
  { id: 'refactoring', label: 'Refactor', icon: '🔧' },
  { id: 'verifying', label: 'Verify', icon: '✓' },
];

const stageOrder: PipelineStage[] = ['idle', 'formatting', 'analyzing', 'refactoring', 'verifying', 'complete'];

function getStageStatus(
  stage: PipelineStage,
  currentStage: PipelineStage
): 'pending' | 'active' | 'complete' | 'error' {
  if (currentStage === 'error') return 'error';

  const currentIndex = stageOrder.indexOf(currentStage);
  const stageIndex = stageOrder.indexOf(stage);

  if (currentStage === 'complete') return 'complete';
  if (stageIndex < currentIndex) return 'complete';
  if (stageIndex === currentIndex) return 'active';
  return 'pending';
}

export default function ProgressStepper({ currentStage }: ProgressStepperProps) {
  if (currentStage === 'idle') return null;

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {stages.map((stage, index) => {
        const status = getStageStatus(stage.id, currentStage);

        return (
          <div key={stage.id} className="flex items-center">
            <div
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                ${status === 'complete' ? 'bg-green-600/20 text-green-400 border border-green-600/40' : ''}
                ${status === 'active' ? 'bg-blue-600/30 text-blue-300 border border-blue-500 animate-pulse' : ''}
                ${status === 'pending' ? 'bg-gray-800/50 text-gray-500 border border-gray-700' : ''}
                ${status === 'error' ? 'bg-red-600/20 text-red-400 border border-red-600/40' : ''}
              `}
            >
              <span>{stage.icon}</span>
              <span>{stage.label}</span>
              {status === 'active' && (
                <span className="ml-1">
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
                </span>
              )}
            </div>
            {index < stages.length - 1 && (
              <div
                className={`w-8 h-0.5 mx-1 transition-all duration-300 ${
                  getStageStatus(stages[index + 1].id, currentStage) !== 'pending'
                    ? 'bg-green-600/60'
                    : 'bg-gray-700'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
