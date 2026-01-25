'use client';

import { useEffect, useRef } from 'react';

export interface AgentMessage {
  agent: string;
  type: 'start' | 'thinking' | 'result' | 'complete' | 'error';
  content: string;
  timestamp: number;
}

interface AgentThinkingPanelProps {
  messages: AgentMessage[];
  currentAgent: string | null;
}

const AGENT_CONFIG: Record<string, { name: string; icon: string; color: string }> = {
  formatter: { name: 'Formatter', icon: '✨', color: 'text-yellow-400' },
  detective: { name: 'Detective', icon: '🔍', color: 'text-blue-400' },
  decoder: { name: 'Decoder', icon: '🔓', color: 'text-green-400' },
  renamer: { name: 'Renamer', icon: '📝', color: 'text-purple-400' },
  simplifier: { name: 'Simplifier', icon: '🧹', color: 'text-orange-400' },
  documenter: { name: 'Documenter', icon: '📚', color: 'text-cyan-400' },
  pipeline: { name: 'Pipeline', icon: '⚡', color: 'text-white' },
};

export default function AgentThinkingPanel({ messages, currentAgent }: AgentThinkingPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const thinkingRefs = useRef<Record<string, string>>({});

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Group messages by agent for thinking accumulation
  messages.forEach((msg) => {
    if (msg.type === 'thinking') {
      thinkingRefs.current[msg.agent] = (thinkingRefs.current[msg.agent] || '') + msg.content;
    } else if (msg.type === 'start') {
      thinkingRefs.current[msg.agent] = '';
    }
  });

  // Get unique agents that have started
  const activeAgents = Array.from(new Set(messages.filter(m => m.type === 'start').map(m => m.agent)));

  return (
    <div className="h-full flex flex-col bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
      {/* Agent Pipeline Header */}
      <div className="flex items-center gap-2 p-3 border-b border-gray-700 bg-gray-800/50 overflow-x-auto">
        {Object.entries(AGENT_CONFIG).filter(([key]) => key !== 'pipeline').map(([key, config]) => {
          const isActive = currentAgent === key;
          const isComplete = messages.some(m => m.agent === key && m.type === 'complete');
          const hasStarted = messages.some(m => m.agent === key && m.type === 'start');

          return (
            <div
              key={key}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap
                ${isActive ? 'bg-blue-600/40 border-blue-500 text-blue-200 animate-pulse' : ''}
                ${isComplete ? 'bg-green-600/30 border-green-600/50 text-green-300' : ''}
                ${!hasStarted && !isComplete ? 'bg-gray-800/50 border-gray-700 text-gray-500' : ''}
                ${hasStarted && !isComplete && !isActive ? 'bg-gray-700/50 border-gray-600 text-gray-400' : ''}
                border
              `}
            >
              <span>{config.icon}</span>
              <span>{config.name}</span>
              {isComplete && <span className="text-green-400">✓</span>}
              {isActive && (
                <svg className="animate-spin h-3 w-3 ml-1" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* Thinking Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeAgents.map((agentKey) => {
          const config = AGENT_CONFIG[agentKey] || { name: agentKey, icon: '🤖', color: 'text-gray-400' };
          const thinking = thinkingRefs.current[agentKey] || '';
          const isComplete = messages.some(m => m.agent === agentKey && m.type === 'complete');
          const isActive = currentAgent === agentKey;

          return (
            <div key={agentKey} className="space-y-2">
              {/* Agent Header */}
              <div className={`flex items-center gap-2 ${config.color}`}>
                <span className="text-lg">{config.icon}</span>
                <span className="font-semibold">{config.name} Agent</span>
                {isActive && <span className="text-xs text-gray-400 animate-pulse">thinking...</span>}
                {isComplete && <span className="text-xs text-green-400">✓ done</span>}
              </div>

              {/* Thinking Content */}
              {thinking && (
                <div className="ml-7 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
                  <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">
                    {thinking}
                    {isActive && <span className="animate-pulse">▋</span>}
                  </pre>
                </div>
              )}
            </div>
          );
        })}

        {/* Empty State */}
        {activeAgents.length === 0 && (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-3">🤖</div>
              <p className="text-sm">Agent thinking will appear here</p>
              <p className="text-xs text-gray-600 mt-1">Click &quot;Deobfuscate&quot; to start the multi-agent pipeline</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
