'use client';

import { VerificationStatus } from '@/types';

interface VerificationBadgeProps {
  status: VerificationStatus;
  confidenceScore?: number;
  attempts?: number;
  className?: string;
}

const STATUS_CONFIG: Record<
  VerificationStatus,
  {
    icon: string;
    label: string;
    bgColor: string;
    textColor: string;
    borderColor: string;
    pulseColor?: string;
  }
> = {
  pending: {
    icon: '...',
    label: 'Pending',
    bgColor: 'bg-gray-500/20',
    textColor: 'text-gray-400',
    borderColor: 'border-gray-500/30',
  },
  running: {
    icon: '',
    label: 'Verifying',
    bgColor: 'bg-blue-500/20',
    textColor: 'text-blue-400',
    borderColor: 'border-blue-500/30',
    pulseColor: 'bg-blue-400',
  },
  verified: {
    icon: '',
    label: 'Verified',
    bgColor: 'bg-emerald-500/20',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
  },
  partial: {
    icon: '',
    label: 'Partial Match',
    bgColor: 'bg-yellow-500/20',
    textColor: 'text-yellow-400',
    borderColor: 'border-yellow-500/30',
  },
  failed: {
    icon: '',
    label: 'Verification Failed',
    bgColor: 'bg-red-500/20',
    textColor: 'text-red-400',
    borderColor: 'border-red-500/30',
  },
  skipped: {
    icon: '',
    label: 'Skipped',
    bgColor: 'bg-gray-500/20',
    textColor: 'text-gray-500',
    borderColor: 'border-gray-500/30',
  },
};

export function VerificationBadge({
  status,
  confidenceScore,
  attempts,
  className = '',
}: VerificationBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <div
      className={`
        inline-flex items-center gap-2 px-3 py-1.5 rounded-full
        ${config.bgColor} ${config.textColor} ${config.borderColor}
        border text-sm font-medium
        ${className}
      `}
    >
      {/* Status icon with optional pulse animation */}
      <span className="relative flex items-center justify-center">
        {status === 'running' && config.pulseColor && (
          <span
            className={`absolute w-4 h-4 rounded-full ${config.pulseColor} animate-ping opacity-75`}
          />
        )}
        <span className="relative text-base">{config.icon}</span>
      </span>

      {/* Label */}
      <span>{config.label}</span>

      {/* Confidence score badge */}
      {confidenceScore !== undefined && status !== 'pending' && status !== 'running' && (
        <span
          className={`
            ml-1 px-1.5 py-0.5 rounded text-xs font-mono
            ${
              confidenceScore >= 90
                ? 'bg-emerald-500/30 text-emerald-300'
                : confidenceScore >= 70
                  ? 'bg-yellow-500/30 text-yellow-300'
                  : 'bg-red-500/30 text-red-300'
            }
          `}
        >
          {confidenceScore}%
        </span>
      )}

      {/* Attempts indicator */}
      {attempts !== undefined && attempts > 1 && (
        <span className="ml-1 text-xs opacity-70">({attempts} attempts)</span>
      )}
    </div>
  );
}

// Compact version for inline use
export function VerificationBadgeCompact({
  status,
  confidenceScore,
}: {
  status: VerificationStatus;
  confidenceScore?: number;
}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${config.bgColor} ${config.textColor} text-xs font-medium`}
    >
      <span>{config.icon}</span>
      {confidenceScore !== undefined && <span>{confidenceScore}%</span>}
    </span>
  );
}
