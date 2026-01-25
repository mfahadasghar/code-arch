'use client';

import { useState, useEffect, useRef } from 'react';

export interface AgentMessage {
  agent: string;
  type: 'start' | 'thinking' | 'result' | 'complete' | 'error' | 'chunk-progress';
  content: string;
  timestamp: number;
}

interface ChunkProgress {
  totalChunks: number;
  currentChunk: number;
  chunkLines?: string;
  estimatedTokens?: number;
}

interface AgentThinkingPanelProps {
  messages: AgentMessage[];
  currentAgent: string | null;
}

interface AgentConfig {
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

const AGENT_CONFIG: Record<string, AgentConfig> = {
  formatter: {
    name: 'Formatter',
    icon: '✨',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    description: 'Formatting code structure',
  },
  detective: {
    name: 'Detective',
    icon: '🔍',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    description: 'Analyzing obfuscation patterns',
  },
  decoder: {
    name: 'Decoder',
    icon: '🔓',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    description: 'Decoding hidden strings',
  },
  renamer: {
    name: 'Renamer',
    icon: '📝',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    description: 'Renaming variables semantically',
  },
  simplifier: {
    name: 'Simplifier',
    icon: '🧹',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    description: 'Simplifying control flow',
  },
  documenter: {
    name: 'Documenter',
    icon: '📚',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    description: 'Adding documentation',
  },
};

const AGENT_ORDER = ['formatter', 'detective', 'decoder', 'renamer', 'simplifier', 'documenter'];

interface ParsedThinking {
  sections: { title: string; content: string; type: 'observation' | 'analysis' | 'action' | 'finding' }[];
  raw: string;
}

function parseThinkingContent(content: string): ParsedThinking {
  const sections: ParsedThinking['sections'] = [];

  // Try to extract structured sections from thinking
  const lines = content.split('\n');
  let currentSection: { title: string; content: string; type: 'observation' | 'analysis' | 'action' | 'finding' } | null = null;

  const sectionPatterns = [
    { pattern: /^(observ|look|see|notice|found)/i, type: 'observation' as const, title: 'Observation' },
    { pattern: /^(analyz|examin|check|inspect)/i, type: 'analysis' as const, title: 'Analysis' },
    { pattern: /^(will|going to|need to|should|must)/i, type: 'action' as const, title: 'Action' },
    { pattern: /^(this is|appears to be|seems like|detected|identified)/i, type: 'finding' as const, title: 'Finding' },
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if line starts a new section
    let matched = false;
    for (const { pattern, type, title } of sectionPatterns) {
      if (pattern.test(trimmed)) {
        if (currentSection && currentSection.content.trim()) {
          sections.push(currentSection);
        }
        currentSection = { title, content: trimmed, type };
        matched = true;
        break;
      }
    }

    if (!matched && currentSection) {
      currentSection.content += '\n' + trimmed;
    } else if (!matched && !currentSection) {
      currentSection = { title: 'Analysis', content: trimmed, type: 'analysis' };
    }
  }

  if (currentSection && currentSection.content.trim()) {
    sections.push(currentSection);
  }

  // If no sections were created, create one big section
  if (sections.length === 0 && content.trim()) {
    sections.push({ title: 'Thinking', content: content.trim(), type: 'analysis' });
  }

  return { sections, raw: content };
}

interface ParsedResult {
  patterns?: { name: string; confidence: number; description: string; locations: string[] }[];
  complexity?: string;
  strategy?: string[];
  decodedStrings?: { original: string; decoded: string }[];
  renames?: { original: string; renamed: string; reason: string }[];
  summary?: string;
  raw: string;
}

function parseResultContent(content: string): ParsedResult {
  try {
    const parsed = JSON.parse(content);
    return { ...parsed, raw: content };
  } catch {
    return { raw: content };
  }
}

function ThinkingBlock({ thinking, isActive }: { thinking: ParsedThinking; isActive: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && isActive) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thinking.raw, isActive]);

  const typeConfig = {
    observation: { icon: '👁️', color: 'border-l-blue-400', bg: 'bg-blue-500/5' },
    analysis: { icon: '🧠', color: 'border-l-purple-400', bg: 'bg-purple-500/5' },
    action: { icon: '⚡', color: 'border-l-yellow-400', bg: 'bg-yellow-500/5' },
    finding: { icon: '💡', color: 'border-l-green-400', bg: 'bg-green-500/5' },
  };

  return (
    <div ref={scrollRef} className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
      {thinking.sections.map((section, i) => {
        const config = typeConfig[section.type];
        return (
          <div
            key={i}
            className={`${config.bg} border-l-4 ${config.color} rounded-r-lg p-3 transition-all`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm">{config.icon}</span>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {section.title}
              </span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
              {section.content}
              {isActive && i === thinking.sections.length - 1 && (
                <span className="inline-block w-2 h-4 bg-white/50 ml-1 animate-pulse" />
              )}
            </p>
          </div>
        );
      })}
      {thinking.sections.length === 0 && isActive && (
        <div className="flex items-center gap-2 text-gray-400">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <span className="text-sm">Thinking...</span>
        </div>
      )}
    </div>
  );
}

function ResultBlock({ result, agent }: { result: ParsedResult; agent: string }) {
  // Detective results
  if (agent === 'detective' && result.patterns) {
    return (
      <div className="space-y-4">
        {/* Complexity Badge */}
        {result.complexity && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Complexity:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              result.complexity === 'extreme' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
              result.complexity === 'high' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
              result.complexity === 'medium' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
              'bg-green-500/20 text-green-300 border border-green-500/30'
            }`}>
              {result.complexity.toUpperCase()}
            </span>
          </div>
        )}

        {/* Patterns */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Detected Patterns ({result.patterns.length})
          </h4>
          <div className="space-y-2">
            {result.patterns.map((pattern, i) => (
              <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-white">{pattern.name}</span>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${pattern.confidence}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{pattern.confidence}%</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">{pattern.description}</p>
                {pattern.locations.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {pattern.locations.map((loc, j) => (
                      <span key={j} className="px-2 py-0.5 bg-gray-700/50 rounded text-xs text-gray-300">
                        {loc}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Strategy */}
        {result.strategy && result.strategy.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Deobfuscation Strategy
            </h4>
            <div className="space-y-1">
              {result.strategy.map((step, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-gray-300">{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Decoder results
  if (agent === 'decoder' && result.decodedStrings) {
    return (
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Decoded Strings ({result.decodedStrings.length})
        </h4>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {result.decodedStrings.map((item, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <div className="flex items-center gap-2 text-xs">
                <code className="px-2 py-1 bg-red-500/10 text-red-300 rounded">{item.original.substring(0, 30)}...</code>
                <span className="text-gray-500">→</span>
                <code className="px-2 py-1 bg-green-500/10 text-green-300 rounded">{item.decoded}</code>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Renamer results
  if (agent === 'renamer' && result.renames) {
    return (
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Renamed Identifiers ({result.renames.length})
        </h4>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {result.renames.map((item, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-1">
                <code className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">{item.original}</code>
                <span className="text-gray-500">→</span>
                <code className="px-2 py-1 bg-purple-500/10 text-purple-300 rounded text-xs">{item.renamed}</code>
              </div>
              <p className="text-xs text-gray-500">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Summary for documenter/simplifier
  if (result.summary) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Summary</h4>
        <p className="text-sm text-gray-300">{result.summary}</p>
      </div>
    );
  }

  // Fallback - show raw
  return (
    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
      <p className="text-xs text-gray-400 font-mono whitespace-pre-wrap">{result.raw.substring(0, 500)}...</p>
    </div>
  );
}

export default function AgentThinkingPanel({ messages, currentAgent }: AgentThinkingPanelProps) {
  const [activeTab, setActiveTab] = useState<string>('formatter');

  // Track agent data using refs to avoid re-render loops
  const agentData = useRef<Record<string, { thinking: string; result: string; status: 'pending' | 'active' | 'complete' }>>({});
  const chunkProgressRef = useRef<ChunkProgress | null>(null);

  // Process messages (using refs to avoid state updates during render)
  messages.forEach((msg) => {
    // Handle chunk progress
    if (msg.type === 'chunk-progress') {
      try {
        chunkProgressRef.current = JSON.parse(msg.content) as ChunkProgress;
      } catch {}
      return;
    }
    if (!agentData.current[msg.agent]) {
      agentData.current[msg.agent] = { thinking: '', result: '', status: 'pending' };
    }

    if (msg.type === 'start') {
      agentData.current[msg.agent].status = 'active';
      agentData.current[msg.agent].thinking = '';
    } else if (msg.type === 'thinking') {
      agentData.current[msg.agent].thinking += msg.content;
    } else if (msg.type === 'result') {
      agentData.current[msg.agent].result = msg.content;
    } else if (msg.type === 'complete' && msg.agent !== 'pipeline') {
      agentData.current[msg.agent].status = 'complete';
    }
  });

  // Get chunk progress for rendering
  const chunkProgress = chunkProgressRef.current;

  // Auto-switch to current agent's tab
  useEffect(() => {
    if (currentAgent && AGENT_ORDER.includes(currentAgent)) {
      setActiveTab(currentAgent);
    }
  }, [currentAgent]);

  // Get agents that have started
  const startedAgents = AGENT_ORDER.filter(
    (agent) => agentData.current[agent]?.status === 'active' || agentData.current[agent]?.status === 'complete'
  );

  const activeConfig = AGENT_CONFIG[activeTab];
  const activeData = agentData.current[activeTab];
  const parsedThinking = activeData ? parseThinkingContent(activeData.thinking) : { sections: [], raw: '' };
  const parsedResult = activeData?.result ? parseResultContent(activeData.result) : null;

  return (
    <div className="h-full flex flex-col bg-[#0d0d12]">
      {/* Tabs */}
      <div className="flex border-b border-white/10 bg-black/30 overflow-x-auto">
        {AGENT_ORDER.map((agentKey, index) => {
          const config = AGENT_CONFIG[agentKey];
          const data = agentData.current[agentKey];
          const status = data?.status || 'pending';
          const isActive = activeTab === agentKey;
          const isCurrent = currentAgent === agentKey;

          return (
            <button
              key={agentKey}
              onClick={() => status !== 'pending' && setActiveTab(agentKey)}
              disabled={status === 'pending'}
              className={`
                relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all whitespace-nowrap
                ${isActive ? 'bg-white/5 text-white' : 'text-gray-500 hover:text-gray-300'}
                ${status === 'pending' ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                ${isActive ? 'border-b-2 border-blue-500' : ''}
              `}
            >
              {/* Step number */}
              <span className={`
                w-5 h-5 rounded-full flex items-center justify-center text-xs
                ${status === 'complete' ? 'bg-green-500/20 text-green-400' :
                  status === 'active' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-gray-700/50 text-gray-500'}
              `}>
                {status === 'complete' ? '✓' : index + 1}
              </span>

              {/* Icon & Name */}
              <span>{config.icon}</span>
              <span>{config.name}</span>

              {/* Active indicator */}
              {isCurrent && (
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {startedAgents.length === 0 ? (
          // Empty state
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                <span className="text-3xl">🤖</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">AI Agents Ready</h3>
              <p className="text-sm text-gray-500 max-w-xs">
                Watch as multiple specialized agents work together to deobfuscate your code
              </p>
            </div>
          </div>
        ) : (
          // Agent content
          <div className="h-full flex flex-col">
            {/* Agent Header */}
            <div className={`px-5 py-4 ${activeConfig.bgColor} border-b ${activeConfig.borderColor}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${activeConfig.bgColor} border ${activeConfig.borderColor} flex items-center justify-center text-xl`}>
                  {activeConfig.icon}
                </div>
                <div>
                  <h3 className={`font-semibold ${activeConfig.color}`}>{activeConfig.name} Agent</h3>
                  <p className="text-xs text-gray-400">{activeConfig.description}</p>
                </div>
                {activeData?.status === 'active' && (
                  <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-xs text-blue-300">Processing</span>
                  </div>
                )}
                {activeData?.status === 'complete' && (
                  <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
                    <span className="text-green-400">✓</span>
                    <span className="text-xs text-green-300">Complete</span>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Thinking Section */}
              {parsedThinking.raw && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🧠</span>
                    <h4 className="text-sm font-semibold text-gray-300">Agent Reasoning</h4>
                  </div>
                  <ThinkingBlock thinking={parsedThinking} isActive={activeData?.status === 'active'} />
                </div>
              )}

              {/* Result Section */}
              {parsedResult && activeData?.status === 'complete' && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">📋</span>
                    <h4 className="text-sm font-semibold text-gray-300">Results</h4>
                  </div>
                  <ResultBlock result={parsedResult} agent={activeTab} />
                </div>
              )}

              {/* Loading state when no thinking yet */}
              {!parsedThinking.raw && activeData?.status === 'active' && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center animate-pulse">
                      <span className="text-2xl">{activeConfig.icon}</span>
                    </div>
                    <p className="text-sm text-gray-400">Agent is analyzing...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Chunk Progress (for large files) */}
      {chunkProgress && chunkProgress.totalChunks > 1 && (
        <div className="px-4 py-2 bg-purple-500/10 border-t border-purple-500/20">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-purple-400">📦</span>
              <span className="text-xs font-medium text-purple-300">
                Large File Mode: Processing in chunks
              </span>
            </div>
            <span className="text-xs text-purple-400">
              {chunkProgress.estimatedTokens && `~${chunkProgress.estimatedTokens.toLocaleString()} tokens`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-purple-900/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                style={{
                  width: `${(chunkProgress.currentChunk / chunkProgress.totalChunks) * 100}%`
                }}
              />
            </div>
            <span className="text-xs text-purple-300 font-medium min-w-[60px] text-right">
              {chunkProgress.currentChunk}/{chunkProgress.totalChunks} chunks
            </span>
          </div>
          {chunkProgress.chunkLines && (
            <div className="text-xs text-purple-400/70 mt-1">
              Currently processing lines {chunkProgress.chunkLines}
            </div>
          )}
        </div>
      )}

      {/* Progress Bar */}
      <div className="px-4 py-3 bg-black/30 border-t border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Progress</span>
          <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-500"
              style={{
                width: `${(startedAgents.filter(a => agentData.current[a]?.status === 'complete').length / AGENT_ORDER.length) * 100}%`
              }}
            />
          </div>
          <span className="text-xs text-gray-500">
            {startedAgents.filter(a => agentData.current[a]?.status === 'complete').length}/{AGENT_ORDER.length}
          </span>
        </div>
      </div>
    </div>
  );
}
