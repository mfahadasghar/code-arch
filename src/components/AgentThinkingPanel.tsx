'use client';

import React, { useState, useEffect, useRef } from 'react';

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
  tester: {
    name: 'Tester',
    icon: '🧪',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    description: 'Generating test cases',
  },
  executor: {
    name: 'Executor',
    icon: '⚡',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    description: 'Verifying behavior',
  },
  corrector: {
    name: 'Corrector',
    icon: '🔄',
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-500/30',
    description: 'Self-correcting code',
  },
};

const AGENT_ORDER = ['formatter', 'detective', 'decoder', 'renamer', 'tester', 'executor', 'corrector'];

interface ParsedThinking {
  sections: { title: string; content: string; type: 'observation' | 'analysis' | 'action' | 'finding' }[];
  raw: string;
}

function parseThinkingContent(content: string): ParsedThinking {
  const sections: ParsedThinking['sections'] = [];

  // Clean thinking tags from content
  const cleanedContent = cleanThinkingContent(content);

  // Try to extract structured sections from thinking
  const lines = cleanedContent.split('\n');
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
  if (sections.length === 0 && cleanedContent.trim()) {
    sections.push({ title: 'Thinking', content: cleanedContent.trim(), type: 'analysis' });
  }

  return { sections, raw: cleanedContent };
}

interface ParsedResult {
  patterns?: { name: string; confidence: number; description: string; locations?: string[] }[];
  complexity?: string;
  strategy?: string[];
  decodedStrings?: { original: string; decoded: string; encoding?: string }[];
  renames?: { original: string; suggested: string; reason: string; confidence?: number }[];
  simplifications?: { type: string; description: string; before?: string; after?: string }[];
  documentation?: { target: string; type: string; description: string }[];
  summary?: string;
  raw: string;
  // Tester agent results
  testCases?: { id: string; name: string; description: string; input: string }[];
  coverage?: { functions: string[]; branches: string[]; edgeCases: string[] };
  // Executor agent results
  comparison?: {
    behaviorMatch: boolean;
    differences: string[];
    confidenceScore: number;
    originalResult?: { success: boolean; output: string[]; executionTime: number };
    deobfuscatedResult?: { success: boolean; output: string[]; executionTime: number };
  };
  testResults?: { testCase: { name: string }; passed: boolean; mismatch?: { description: string } }[];
  verified?: boolean;
  recommendations?: string[];
  // Corrector agent results
  correctedCode?: string;
  changesApplied?: string[];
  confidence?: number;
}

function parseResultContent(content: string): ParsedResult {
  try {
    const parsed = JSON.parse(content);
    return { ...parsed, raw: content };
  } catch {
    return { raw: content };
  }
}

// Strip thinking tags and clean up content
function cleanThinkingContent(text: string): string {
  return text
    // Remove all variations of thinking tags
    .replace(/<\/?thinking[^>]*>/gi, '')  // <thinking>, </thinking>, <thinking ...>
    .replace(/<thinking\s*/gi, '')         // <thinking (incomplete)
    .replace(/<\/thinking\s*/gi, '')       // </thinking (incomplete)
    .replace(/<\\thinking[^>]*/gi, '')     // <\thinking (escaped backslash)
    .replace(/\s*<\/thinking\s*$/gi, '')   // </thinking at end
    .replace(/^\s*thinking>\s*/gi, '')     // thinking> at start (if < was cut off)
    .replace(/\s*\/thinking>\s*/gi, '')    // /thinking> (if < was cut off)
    .replace(/^\s*\n/, '')                 // Remove leading empty lines
    .trim();
}

// Simple markdown renderer for thinking content
function renderMarkdown(text: string): React.ReactNode[] {
  // First clean the text of any thinking tags
  const cleanedText = cleanThinkingContent(text);
  const elements: React.ReactNode[] = [];

  // Split into lines for list handling
  const lines = cleanedText.split('\n');
  let currentListItems: string[] = [];
  let listType: 'ol' | 'ul' | null = null;
  let keyCounter = 0;

  const flushList = () => {
    if (currentListItems.length > 0 && listType) {
      const ListTag = listType;
      elements.push(
        <ListTag key={`list-${keyCounter++}`} className={`${listType === 'ol' ? 'list-decimal' : 'list-disc'} ml-4 my-2 space-y-1`}>
          {currentListItems.map((item, i) => (
            <li key={i} className="text-gray-300">{renderInlineMarkdown(item)}</li>
          ))}
        </ListTag>
      );
      currentListItems = [];
      listType = null;
    }
  };

  for (const line of lines) {
    // Check for numbered list (1. 2. etc)
    const olMatch = line.match(/^\s*(\d+)\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        flushList();
        listType = 'ol';
      }
      currentListItems.push(olMatch[2]);
      continue;
    }

    // Check for bullet list (- or *)
    const ulMatch = line.match(/^\s*[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        flushList();
        listType = 'ul';
      }
      currentListItems.push(ulMatch[1]);
      continue;
    }

    // Not a list item - flush any pending list
    flushList();

    // Empty line
    if (!line.trim()) {
      elements.push(<br key={`br-${keyCounter++}`} />);
      continue;
    }

    // Regular paragraph
    elements.push(
      <span key={`p-${keyCounter++}`} className="block mb-1">
        {renderInlineMarkdown(line)}
      </span>
    );
  }

  // Flush any remaining list
  flushList();

  return elements;
}

// Render inline markdown (bold, italic, code)
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  let remaining = text;
  let keyCounter = 0;

  while (remaining.length > 0) {
    // Bold: **text** or __text__
    const boldMatch = remaining.match(/^([\s\S]*?)\*\*(.+?)\*\*/) || remaining.match(/^([\s\S]*?)__(.+?)__/);
    if (boldMatch) {
      if (boldMatch[1]) {
        elements.push(<span key={`t-${keyCounter++}`}>{boldMatch[1]}</span>);
      }
      elements.push(<strong key={`b-${keyCounter++}`} className="font-semibold text-white">{boldMatch[2]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    // Inline code: `code` (check before italic to avoid conflicts)
    const codeMatch = remaining.match(/^([\s\S]*?)`([^`]+)`/);
    if (codeMatch) {
      if (codeMatch[1]) {
        elements.push(<span key={`t-${keyCounter++}`}>{codeMatch[1]}</span>);
      }
      elements.push(
        <code key={`c-${keyCounter++}`} className="px-1.5 py-0.5 bg-gray-700/50 text-pink-300 rounded text-xs font-mono">
          {codeMatch[2]}
        </code>
      );
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    // Italic: *text* (but not **)
    const italicMatch = remaining.match(/^([\s\S]*?)\*([^*]+)\*/);
    if (italicMatch && !italicMatch[1].endsWith('*')) {
      if (italicMatch[1]) {
        elements.push(<span key={`t-${keyCounter++}`}>{italicMatch[1]}</span>);
      }
      elements.push(<em key={`i-${keyCounter++}`} className="italic text-gray-200">{italicMatch[2]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    // No more matches - add rest as plain text
    elements.push(<span key={`t-${keyCounter++}`}>{remaining}</span>);
    break;
  }

  return elements;
}

function TypewriterText({ text, isActive, onComplete }: { text: string; isActive: boolean; onComplete?: () => void }) {
  // Clean the text first
  const cleanedText = cleanThinkingContent(text);
  const [displayedLength, setDisplayedLength] = useState(0);
  const prevTextRef = useRef(cleanedText);

  useEffect(() => {
    // If text grew, we need to animate the new portion
    if (cleanedText.length > prevTextRef.current.length) {
      // Start from where we were
      const startFrom = Math.min(displayedLength, prevTextRef.current.length);
      setDisplayedLength(startFrom);
    }
    prevTextRef.current = cleanedText;
  }, [cleanedText, displayedLength]);

  useEffect(() => {
    if (displayedLength < cleanedText.length) {
      // Typing speed: faster for longer texts, with some randomness for natural feel
      const baseSpeed = 5; // ms per character (faster for better UX)
      const variance = Math.random() * 8; // 0-8ms random variance
      const speed = baseSpeed + variance;

      const timer = setTimeout(() => {
        // Type multiple characters at once for longer texts
        const charsToAdd = cleanedText.length > 500 ? 4 : cleanedText.length > 200 ? 3 : 2;
        setDisplayedLength(prev => Math.min(prev + charsToAdd, cleanedText.length));
      }, speed);

      return () => clearTimeout(timer);
    } else if (onComplete && displayedLength >= cleanedText.length) {
      onComplete();
    }
  }, [displayedLength, cleanedText, onComplete]);

  const displayedText = cleanedText.slice(0, displayedLength);
  const showCursor = isActive && displayedLength < cleanedText.length;

  return (
    <span className="inline">
      {renderMarkdown(displayedText)}
      {showCursor && (
        <span className="inline-block w-2 h-4 bg-white/70 ml-0.5 animate-pulse align-middle" />
      )}
      {isActive && displayedLength >= cleanedText.length && (
        <span className="inline-block w-2 h-4 bg-white/50 ml-0.5 animate-pulse align-middle" />
      )}
    </span>
  );
}

function ThinkingBlock({ thinking, isActive, skipAnimation }: { thinking: ParsedThinking; isActive: boolean; skipAnimation?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [isExpanded, setIsExpanded] = useState(true);

  // Auto-scroll when content changes (only when expanded)
  useEffect(() => {
    if (scrollRef.current && isExpanded) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thinking.raw, completedSections, isExpanded]);

  // Reset completed sections when thinking changes significantly
  useEffect(() => {
    if (thinking.sections.length === 0) {
      setCompletedSections(new Set());
    }
  }, [thinking.sections.length]);

  // Auto-expand when active
  useEffect(() => {
    if (isActive) {
      setIsExpanded(true);
    }
  }, [isActive]);

  const typeConfig = {
    observation: { icon: '👁️', color: 'border-l-blue-400', bg: 'bg-blue-500/5' },
    analysis: { icon: '🧠', color: 'border-l-purple-400', bg: 'bg-purple-500/5' },
    action: { icon: '⚡', color: 'border-l-yellow-400', bg: 'bg-yellow-500/5' },
    finding: { icon: '💡', color: 'border-l-green-400', bg: 'bg-green-500/5' },
  };

  const handleSectionComplete = (index: number) => {
    setCompletedSections(prev => {
      const newSet = new Set(Array.from(prev));
      newSet.add(index);
      return newSet;
    });
  };

  // Calculate summary for collapsed state
  const getSummary = () => {
    if (thinking.sections.length === 0) return 'Thinking...';
    const firstSection = thinking.sections[0];
    const preview = firstSection.content.substring(0, 80);
    return preview + (firstSection.content.length > 80 ? '...' : '');
  };

  return (
    <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 overflow-hidden">
      {/* Collapsible Header - Google-style */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-purple-500/10 transition-colors"
      >
        {/* Sparkle icon with animation when active */}
        <div className={`relative ${isActive ? 'animate-pulse' : ''}`}>
          <svg
            className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'text-purple-500/70'}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L13.09 8.26L19 9L13.09 9.74L12 16L10.91 9.74L5 9L10.91 8.26L12 2Z" />
            <path d="M18 14L18.62 17.38L22 18L18.62 18.62L18 22L17.38 18.62L14 18L17.38 17.38L18 14Z" opacity="0.7" />
            <path d="M6 14L6.47 16.53L9 17L6.47 17.47L6 20L5.53 17.47L3 17L5.53 16.53L6 14Z" opacity="0.5" />
          </svg>
          {isActive && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-purple-400 rounded-full animate-ping" />
          )}
        </div>

        <span className={`font-medium ${isActive ? 'text-purple-300' : 'text-purple-400/80'}`}>
          {isActive ? 'Thinking...' : 'Thought process'}
        </span>

        {/* Collapsed preview */}
        {!isExpanded && !isActive && (
          <span className="text-sm text-gray-500 truncate flex-1 text-left ml-2">
            {getSummary()}
          </span>
        )}

        {/* Expand/collapse chevron */}
        <svg
          className={`w-5 h-5 text-purple-400/60 transition-transform duration-200 ml-auto ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expandable Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div ref={scrollRef} className="px-4 pb-4 space-y-3 max-h-[400px] overflow-y-auto">
          {thinking.sections.map((section, i) => {
            const config = typeConfig[section.type];
            const isLastSection = i === thinking.sections.length - 1;
            // Skip animation if explicitly told to, or if section was already completed
            const shouldAnimate = !skipAnimation && (isActive || !completedSections.has(i));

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
                <div className="text-sm text-gray-300 leading-relaxed">
                  {shouldAnimate ? (
                    <TypewriterText
                      text={section.content}
                      isActive={isActive && isLastSection}
                      onComplete={() => handleSectionComplete(i)}
                    />
                  ) : (
                    renderMarkdown(section.content)
                  )}
                </div>
              </div>
            );
          })}
          {thinking.sections.length === 0 && isActive && (
            <div className="flex items-center gap-2 text-gray-400 py-2">
              <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-sm">Processing...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultBlock({ result, agent }: { result: ParsedResult; agent: string }) {
  // Ensure patterns is an array
  const patterns = Array.isArray(result.patterns) ? result.patterns : [];

  // Detective results
  if (agent === 'detective' && patterns.length > 0) {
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
            Detected Patterns ({patterns.length})
          </h4>
          <div className="space-y-2">
            {patterns.map((pattern, i) => (
              <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-white">{pattern.name}</span>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${pattern.confidence || 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{pattern.confidence || 0}%</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">{pattern.description || ''}</p>
                {Array.isArray(pattern.locations) && pattern.locations.length > 0 && (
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
  if (agent === 'decoder' && result.decodedStrings && result.decodedStrings.length > 0) {
    return (
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Decoded Strings ({result.decodedStrings.length})
        </h4>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {result.decodedStrings.map((item, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <code className="px-2 py-1 bg-red-500/10 text-red-300 rounded max-w-[200px] truncate">
                  {item.original}
                </code>
                <span className="text-gray-500">→</span>
                <code className="px-2 py-1 bg-green-500/10 text-green-300 rounded">
                  {item.decoded}
                </code>
                {item.encoding && (
                  <span className="px-2 py-0.5 bg-gray-700/50 text-gray-400 rounded text-xs">
                    {item.encoding}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Decoder fallback - no encoded strings found
  if (agent === 'decoder') {
    return (
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
        <p className="text-sm text-gray-300 flex items-center gap-2">
          <span>✓</span>
          {result.decodedStrings?.length === 0
            ? 'No encoded strings found to decode'
            : 'Strings decoded successfully'}
        </p>
      </div>
    );
  }

  // Renamer results
  if (agent === 'renamer' && result.renames && result.renames.length > 0) {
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
                <code className="px-2 py-1 bg-purple-500/10 text-purple-300 rounded text-xs">{item.suggested}</code>
                {item.confidence && (
                  <span className="text-xs text-gray-500">({item.confidence}%)</span>
                )}
              </div>
              <p className="text-xs text-gray-500">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Simplifier results
  if (agent === 'simplifier' && result.simplifications && result.simplifications.length > 0) {
    return (
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Simplifications Applied ({result.simplifications.length})
        </h4>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {result.simplifications.map((item, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-orange-500/10 text-orange-300 rounded text-xs font-medium">
                  {item.type}
                </span>
              </div>
              <p className="text-xs text-gray-300 mb-2">{item.description}</p>
              {item.before && item.after && (
                <div className="flex items-center gap-2 text-xs">
                  <code className="px-2 py-1 bg-red-500/10 text-red-300 rounded max-w-[150px] truncate">
                    {item.before}
                  </code>
                  <span className="text-gray-500">→</span>
                  <code className="px-2 py-1 bg-green-500/10 text-green-300 rounded max-w-[150px] truncate">
                    {item.after}
                  </code>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Documenter results
  if (agent === 'documenter') {
    return (
      <div className="space-y-4">
        {result.summary && (
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Code Summary</h4>
            <p className="text-sm text-gray-300">{result.summary}</p>
          </div>
        )}
        {result.documentation && result.documentation.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Documentation Added ({result.documentation.length})
            </h4>
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {result.documentation.map((item, i) => (
                <div key={i} className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 rounded text-xs">{item.target}</code>
                    <span className="text-xs text-gray-500">({item.type})</span>
                  </div>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {!result.summary && (!result.documentation || result.documentation.length === 0) && (
          <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
            <p className="text-sm text-green-300 flex items-center gap-2">
              <span>✓</span>
              Documentation added to code
            </p>
          </div>
        )}
      </div>
    );
  }

  // Tester results
  if (agent === 'tester' && result.testCases && result.testCases.length > 0) {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Generated Test Cases ({result.testCases.length})
          </h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {result.testCases.map((test, i) => (
              <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-amber-400">🧪</span>
                  <span className="font-medium text-sm text-white">{test.name}</span>
                </div>
                <p className="text-xs text-gray-400 mb-2">{test.description}</p>
                <pre className="text-xs bg-gray-900/50 p-2 rounded text-gray-300 overflow-x-auto">
                  {test.input}
                </pre>
              </div>
            ))}
          </div>
        </div>
        {result.coverage && (
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <span className="text-xs text-gray-500">Functions</span>
              <p className="text-sm text-white">{result.coverage.functions?.length || 0}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <span className="text-xs text-gray-500">Branches</span>
              <p className="text-sm text-white">{result.coverage.branches?.length || 0}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-2 border border-gray-700/50">
              <span className="text-xs text-gray-500">Edge Cases</span>
              <p className="text-sm text-white">{result.coverage.edgeCases?.length || 0}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Executor results
  if (agent === 'executor') {
    const comparison = result.comparison;
    const verified = result.verified;

    return (
      <div className="space-y-4">
        {/* Verification Status */}
        <div className={`p-4 rounded-lg border ${
          verified
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : comparison?.behaviorMatch
              ? 'bg-yellow-500/10 border-yellow-500/30'
              : 'bg-red-500/10 border-red-500/30'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xl">{verified ? '✅' : comparison?.behaviorMatch ? '⚠️' : '❌'}</span>
            <span className={`font-medium ${
              verified ? 'text-emerald-300' : comparison?.behaviorMatch ? 'text-yellow-300' : 'text-red-300'
            }`}>
              {result.summary || (verified ? 'Behavior Verified' : 'Verification Issues Detected')}
            </span>
            {comparison?.confidenceScore !== undefined && (
              <span className="ml-auto text-sm opacity-80">
                Confidence: {comparison.confidenceScore}%
              </span>
            )}
          </div>
        </div>

        {/* Execution Comparison */}
        {comparison?.originalResult && comparison?.deobfuscatedResult && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-amber-400">Original</span>
                <span className={`ml-auto text-xs px-2 py-0.5 rounded ${
                  comparison.originalResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {comparison.originalResult.success ? 'Success' : 'Error'}
                </span>
              </div>
              <div className="text-xs text-gray-400">
                {comparison.originalResult.output.length > 0 ? (
                  <pre className="bg-gray-900/50 p-2 rounded overflow-x-auto max-h-24">
                    {comparison.originalResult.output.join('\n')}
                  </pre>
                ) : (
                  <span className="italic">No output</span>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {comparison.originalResult.executionTime}ms
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-400">Deobfuscated</span>
                <span className={`ml-auto text-xs px-2 py-0.5 rounded ${
                  comparison.deobfuscatedResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {comparison.deobfuscatedResult.success ? 'Success' : 'Error'}
                </span>
              </div>
              <div className="text-xs text-gray-400">
                {comparison.deobfuscatedResult.output.length > 0 ? (
                  <pre className="bg-gray-900/50 p-2 rounded overflow-x-auto max-h-24">
                    {comparison.deobfuscatedResult.output.join('\n')}
                  </pre>
                ) : (
                  <span className="italic">No output</span>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {comparison.deobfuscatedResult.executionTime}ms
              </div>
            </div>
          </div>
        )}

        {/* Differences */}
        {comparison?.differences && comparison.differences.length > 0 && (
          <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/30">
            <h4 className="text-yellow-400 font-medium mb-2 flex items-center gap-2">
              <span>⚠️</span> Differences Found
            </h4>
            <ul className="space-y-1 text-xs text-yellow-200/80">
              {comparison.differences.map((diff, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-yellow-400 mt-0.5">•</span>
                  <span className="font-mono">{diff}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Test Results Summary */}
        {result.testResults && result.testResults.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Test Results ({result.testResults.filter(t => t.passed).length}/{result.testResults.length} passed)
            </h4>
            <div className="space-y-1">
              {result.testResults.map((test, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className={test.passed ? 'text-emerald-400' : 'text-red-400'}>
                    {test.passed ? '✓' : '✗'}
                  </span>
                  <span className="text-gray-300">{test.testCase.name}</span>
                  {test.mismatch && (
                    <span className="text-xs text-red-400/70 ml-auto">{test.mismatch.description}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {result.recommendations && result.recommendations.length > 0 && (
          <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/30">
            <h4 className="text-blue-400 font-medium mb-2">Recommendations</h4>
            <ul className="space-y-1 text-xs text-blue-200/80">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-blue-400">→</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Corrector results
  if (agent === 'corrector') {
    return (
      <div className="space-y-4">
        {/* Correction Summary */}
        <div className={`p-4 rounded-lg border ${
          result.confidence && result.confidence >= 80
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : result.confidence && result.confidence >= 50
              ? 'bg-yellow-500/10 border-yellow-500/30'
              : 'bg-red-500/10 border-red-500/30'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xl">🔄</span>
            <span className="font-medium text-white">Code Corrected</span>
            {result.confidence !== undefined && (
              <span className={`ml-auto px-2 py-0.5 rounded text-xs ${
                result.confidence >= 80 ? 'bg-emerald-500/20 text-emerald-300' :
                result.confidence >= 50 ? 'bg-yellow-500/20 text-yellow-300' :
                'bg-red-500/20 text-red-300'
              }`}>
                {result.confidence}% confidence
              </span>
            )}
          </div>
        </div>

        {/* Changes Applied */}
        {result.changesApplied && result.changesApplied.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Changes Applied ({result.changesApplied.length})
            </h4>
            <div className="space-y-1">
              {result.changesApplied.map((change, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-rose-400">•</span>
                  <span className="text-gray-300">{change}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Summary fallback for other agents
  if (result.summary) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Summary</h4>
        <p className="text-sm text-gray-300">{result.summary}</p>
      </div>
    );
  }

  // Fallback - show completion message
  return (
    <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
      <p className="text-sm text-green-300 flex items-center gap-2">
        <span>✓</span>
        Agent completed successfully
      </p>
    </div>
  );
}

export default function AgentThinkingPanel({ messages, currentAgent }: AgentThinkingPanelProps) {
  const [activeTab, setActiveTab] = useState<string>('formatter');
  const [completedAgents, setCompletedAgents] = useState<Set<string>>(new Set());
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Track agent data using refs to avoid re-render loops
  const agentData = useRef<Record<string, { thinking: string; result: string; status: 'pending' | 'active' | 'complete' }>>({});
  const chunkProgressRef = useRef<ChunkProgress | null>(null);

  // Track which agents have been viewed (to skip animation on revisit)
  const viewedAgents = useRef<Set<string>>(new Set());

  // Track which agents have had their results shown (to avoid re-scrolling)
  const resultsShownFor = useRef<Set<string>>(new Set());

  // Process messages and track completed agents
  useEffect(() => {
    let hasNewCompletion = false;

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
        if (agentData.current[msg.agent].status !== 'complete') {
          hasNewCompletion = true;
        }
        agentData.current[msg.agent].status = 'complete';
      }
    });

    // Update completed agents state (triggers re-render for scroll effect)
    if (hasNewCompletion) {
      const completed = AGENT_ORDER.filter(
        agent => agentData.current[agent]?.status === 'complete'
      );
      setCompletedAgents(new Set(completed));
    }
  }, [messages]);

  // Get chunk progress for rendering
  const chunkProgress = chunkProgressRef.current;

  // Auto-switch to current agent's tab
  useEffect(() => {
    if (currentAgent && AGENT_ORDER.includes(currentAgent)) {
      setActiveTab(currentAgent);
    }
  }, [currentAgent]);

  // Mark current tab as viewed when switching
  useEffect(() => {
    if (activeTab && agentData.current[activeTab]?.status !== 'pending') {
      // Small delay to let animation start before marking as viewed
      const timer = setTimeout(() => {
        viewedAgents.current.add(activeTab);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  // Determine if we should animate for this agent
  const shouldAnimateAgent = (agent: string): boolean => {
    // Always animate if it's the current active agent
    if (agent === currentAgent) return true;

    // Don't animate if already viewed and not currently active
    if (viewedAgents.current.has(agent) && agent !== currentAgent) return false;

    return true;
  };

  // Auto-scroll to results when an agent completes
  useEffect(() => {
    const activeData = agentData.current[activeTab];

    // Check if this agent just completed and we haven't shown results yet
    if (
      activeData?.status === 'complete' &&
      activeData?.result &&
      !resultsShownFor.current.has(activeTab)
    ) {
      // Mark as shown
      resultsShownFor.current.add(activeTab);

      // Scroll to results after a brief delay (let the UI update)
      const scrollTimer = setTimeout(() => {
        if (resultsRef.current && contentScrollRef.current) {
          // Calculate the position to scroll to
          const containerRect = contentScrollRef.current.getBoundingClientRect();
          const resultsRect = resultsRef.current.getBoundingClientRect();
          const scrollOffset = resultsRect.top - containerRect.top + contentScrollRef.current.scrollTop - 20;

          contentScrollRef.current.scrollTo({
            top: scrollOffset,
            behavior: 'smooth'
          });
        }
      }, 500);

      return () => clearTimeout(scrollTimer);
    }
  }, [activeTab, completedAgents]); // Re-run when completedAgents changes

  // Get agents that have started
  const startedAgents = AGENT_ORDER.filter(
    (agent) => agentData.current[agent]?.status === 'active' || agentData.current[agent]?.status === 'complete'
  );

  const activeConfig = AGENT_CONFIG[activeTab];
  const activeData = agentData.current[activeTab];
  const parsedThinking = activeData ? parseThinkingContent(activeData.thinking) : { sections: [], raw: '' };
  const parsedResult = activeData?.result ? parseResultContent(activeData.result) : null;

  return (
    <div className="flex flex-col bg-[#0d0d12] min-h-[200px] max-h-full">
      {/* Tabs */}
      <div className="flex border-b border-white/10 bg-black/30 overflow-x-auto flex-shrink-0">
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
      <div className="flex-1 overflow-hidden min-h-0">
        {startedAgents.length === 0 ? (
          // Empty state
          <div className="py-12 flex items-center justify-center">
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
          <div className="flex flex-col">
            {/* Agent Header */}
            <div className={`px-5 py-4 ${activeConfig.bgColor} border-b ${activeConfig.borderColor} flex-shrink-0`}>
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
            <div ref={contentScrollRef} className="overflow-y-auto p-5 space-y-4 max-h-[500px]">
              {/* Thinking Section */}
              {parsedThinking.raw && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🧠</span>
                    <h4 className="text-sm font-semibold text-gray-300">Agent Reasoning</h4>
                  </div>
                  <ThinkingBlock
                    thinking={parsedThinking}
                    isActive={activeData?.status === 'active'}
                    skipAnimation={!shouldAnimateAgent(activeTab)}
                  />
                </div>
              )}

              {/* Result Section */}
              {parsedResult && activeData?.status === 'complete' && (
                <div ref={resultsRef}>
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
