'use client';

import { useState, useCallback } from 'react';
import CodeEditor from '@/components/CodeEditor';
import DiffViewer from '@/components/DiffViewer';
import ControlPanel from '@/components/ControlPanel';
import AnalysisPanel from '@/components/AnalysisPanel';
import ProgressStepper from '@/components/ProgressStepper';
import AgentThinkingPanel, { AgentMessage } from '@/components/AgentThinkingPanel';
import { PipelineStage, AnalysisResult, VerificationResult } from '@/types';

type ViewMode = 'editor' | 'diff';
type PanelMode = 'analysis' | 'agents';

export default function Home() {
  // State
  const [inputCode, setInputCode] = useState('');
  const [formattedCode, setFormattedCode] = useState('');
  const [refactoredCode, setRefactoredCode] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [thinking, setThinking] = useState('');
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('editor');
  const [panelMode, setPanelMode] = useState<PanelMode>('agents');

  // Multi-agent state
  const [agentMessages, setAgentMessages] = useState<AgentMessage[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  const [useMultiAgent, setUseMultiAgent] = useState(true);

  // Reset results
  const resetResults = useCallback(() => {
    setFormattedCode('');
    setRefactoredCode('');
    setAnalysis(null);
    setVerification(null);
    setThinking('');
    setError('');
    setStage('idle');
    setViewMode('editor');
    setAgentMessages([]);
    setCurrentAgent(null);
  }, []);

  // Load sample code
  const handleLoadSample = useCallback(async () => {
    try {
      const response = await fetch('/samples/obfuscated/level3-shopping.js');
      const code = await response.text();
      setInputCode(code);
      resetResults();
    } catch (err) {
      console.error('Failed to load sample:', err);
    }
  }, [resetResults]);

  // Full reset
  const handleReset = useCallback(() => {
    setInputCode('');
    resetResults();
  }, [resetResults]);

  // Export refactored code
  const handleExport = useCallback(() => {
    if (!refactoredCode) return;

    const blob = new Blob([refactoredCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deobfuscated-code.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [refactoredCode]);

  // Multi-agent deobfuscation pipeline
  const handleMultiAgentDeobfuscate = useCallback(async () => {
    if (!inputCode.trim()) return;

    try {
      resetResults();
      setStage('analyzing');
      setPanelMode('agents');

      const response = await fetch('/api/deobfuscate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inputCode }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Deobfuscation failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const message: AgentMessage = JSON.parse(line.slice(6));

                // Update current agent
                if (message.type === 'start') {
                  setCurrentAgent(message.agent);
                  // Map agent to stage
                  if (message.agent === 'detective') setStage('analyzing');
                  if (message.agent === 'decoder' || message.agent === 'renamer') setStage('refactoring');
                  if (message.agent === 'simplifier' || message.agent === 'documenter') setStage('refactoring');
                }

                if (message.type === 'complete' && message.agent !== 'pipeline') {
                  setCurrentAgent(null);
                }

                // Add message to stream
                setAgentMessages((prev) => [...prev, message]);

                // Handle pipeline completion
                if (message.agent === 'pipeline' && message.type === 'complete') {
                  const result = JSON.parse(message.content);
                  setFormattedCode(result.formattedCode);
                  setRefactoredCode(result.finalCode);
                  setStage('complete');
                  setViewMode('diff');

                  // Convert detective result to analysis format
                  if (result.detectiveResult) {
                    setAnalysis({
                      summary: `Detected ${result.detectiveResult.patterns?.length || 0} obfuscation patterns. Complexity: ${result.detectiveResult.complexity || 'unknown'}`,
                      architecture: {
                        components: result.detectiveResult.strategy || [],
                        modules: [],
                        classes: [],
                      },
                      obfuscationPatterns: {
                        variableMangling: result.detectiveResult.patterns?.some((p: { name: string }) => p.name.toLowerCase().includes('variable')) || false,
                        stringEncoding: result.detectiveResult.patterns?.some((p: { name: string }) => p.name.toLowerCase().includes('string')) || false,
                        controlFlowFlattening: result.detectiveResult.patterns?.some((p: { name: string }) => p.name.toLowerCase().includes('control')) || false,
                        deadCodeInjection: result.detectiveResult.patterns?.some((p: { name: string }) => p.name.toLowerCase().includes('dead')) || false,
                        otherPatterns: result.detectiveResult.patterns?.map((p: { name: string }) => p.name) || [],
                      },
                      keyFunctions: [],
                      dependencies: [],
                    });
                  }
                }

                // Handle errors
                if (message.type === 'error') {
                  throw new Error(message.content);
                }
              } catch (e) {
                if (e instanceof SyntaxError) {
                  // Ignore JSON parse errors for incomplete chunks
                } else {
                  throw e;
                }
              }
            }
          }
        }
      }
    } catch (err) {
      console.error('Pipeline error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setStage('error');
      setCurrentAgent(null);
    }
  }, [inputCode, resetResults]);

  // Legacy single-agent deobfuscation
  const handleLegacyDeobfuscate = useCallback(async () => {
    if (!inputCode.trim()) return;

    try {
      resetResults();
      setPanelMode('analysis');

      setStage('formatting');
      setThinking('Formatting code with Prettier...');

      await new Promise((resolve) => setTimeout(resolve, 300));

      setStage('analyzing');
      setThinking('Analyzing code structure and identifying obfuscation patterns...');

      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inputCode }),
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const analyzeData = await analyzeResponse.json();
      setFormattedCode(analyzeData.formattedCode);
      setAnalysis(analyzeData.analysis);
      setThinking('Analysis complete. Starting refactoring...');

      setStage('refactoring');
      setThinking('Transforming obfuscated code into readable form...');

      const refactorResponse = await fetch('/api/refactor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: analyzeData.formattedCode,
          analysis: analyzeData.analysis,
        }),
      });

      if (!refactorResponse.ok) {
        const errorData = await refactorResponse.json();
        throw new Error(errorData.message || 'Refactoring failed');
      }

      const reader = refactorResponse.body?.getReader();
      const decoder = new TextDecoder();
      let refactored = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.chunk) {
                  refactored += data.chunk;
                  setRefactoredCode(refactored);
                }
                if (data.done) break;
                if (data.error) throw new Error(data.error);
              } catch {
                // Ignore JSON parse errors
              }
            }
          }
        }
      }

      setRefactoredCode(refactored);
      setThinking('Refactoring complete. Verifying behavior preservation...');

      setStage('verifying');

      const verifyResponse = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalCode: analyzeData.formattedCode,
          refactoredCode: refactored,
        }),
      });

      if (!verifyResponse.ok) {
        const errorData = await verifyResponse.json();
        throw new Error(errorData.message || 'Verification failed');
      }

      const verifyData = await verifyResponse.json();
      setVerification(verifyData.verification);

      setStage('complete');
      setThinking('');
      setViewMode('diff');
    } catch (err) {
      console.error('Pipeline error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setStage('error');
      setThinking('');
    }
  }, [inputCode, resetResults]);

  const handleDeobfuscate = useMultiAgent ? handleMultiAgentDeobfuscate : handleLegacyDeobfuscate;

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏛️</span>
            <div>
              <h1 className="text-xl font-bold gradient-text">CodeArchaeologist</h1>
              <p className="text-xs text-gray-500">AI-Powered JavaScript Deobfuscator</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Multi-agent toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs text-gray-400">Multi-Agent</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={useMultiAgent}
                  onChange={(e) => setUseMultiAgent(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </div>
            </label>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              Powered by <span className="text-blue-400">Gemini 3</span>
            </span>
          </div>
        </div>
      </header>

      {/* Progress Stepper */}
      <ProgressStepper currentStage={stage} />

      {/* Error Display */}
      {error && (
        <div className="container mx-auto px-4 py-2">
          <div className="bg-red-900/30 border border-red-700/50 text-red-300 px-4 py-3 rounded-lg text-sm">
            <strong>Error:</strong> {error}
          </div>
        </div>
      )}

      {/* Control Panel */}
      <div className="container mx-auto px-4 py-4">
        <ControlPanel
          onDeobfuscate={handleDeobfuscate}
          onReset={handleReset}
          onExport={handleExport}
          onLoadSample={handleLoadSample}
          stage={stage}
          hasCode={inputCode.trim().length > 0}
          hasResult={refactoredCode.length > 0}
        />
      </div>

      {/* View Mode Toggle */}
      <div className="container mx-auto px-4 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('editor')}
            className={`px-4 py-2 text-sm rounded-lg transition-all ${
              viewMode === 'editor'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Editor View
          </button>
          <button
            onClick={() => setViewMode('diff')}
            disabled={!refactoredCode}
            className={`px-4 py-2 text-sm rounded-lg transition-all ${
              viewMode === 'diff'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white disabled:opacity-50'
            }`}
          >
            Diff View
          </button>

          <div className="flex-1" />

          {/* Panel Mode Toggle */}
          <button
            onClick={() => setPanelMode('agents')}
            className={`px-4 py-2 text-sm rounded-lg transition-all ${
              panelMode === 'agents'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            🤖 Agent Thinking
          </button>
          <button
            onClick={() => setPanelMode('analysis')}
            className={`px-4 py-2 text-sm rounded-lg transition-all ${
              panelMode === 'analysis'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            📊 Analysis
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 container mx-auto px-4 pb-6">
        <div className="h-[calc(100vh-320px)] grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Editor / Diff Area */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {viewMode === 'editor' ? (
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Input Editor */}
                <div className="flex flex-col">
                  <div className="text-xs font-medium text-gray-400 mb-2 px-1">
                    Input (Obfuscated Code)
                  </div>
                  <div className="flex-1">
                    <CodeEditor
                      value={inputCode}
                      onChange={setInputCode}
                      placeholder="// Paste your obfuscated JavaScript code here..."
                    />
                  </div>
                </div>

                {/* Output Editor */}
                <div className="flex flex-col">
                  <div className="text-xs font-medium text-gray-400 mb-2 px-1">
                    Output (Deobfuscated Code)
                  </div>
                  <div className="flex-1">
                    <CodeEditor
                      value={refactoredCode}
                      readOnly
                      placeholder="// Deobfuscated code will appear here..."
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1">
                <div className="text-xs font-medium text-gray-400 mb-2 px-1">
                  Side-by-Side Comparison
                </div>
                <div className="h-[calc(100%-24px)]">
                  <DiffViewer
                    originalCode={formattedCode || inputCode}
                    refactoredCode={refactoredCode}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Agent Thinking or Analysis */}
          <div className="flex flex-col">
            <div className="text-xs font-medium text-gray-400 mb-2 px-1">
              {panelMode === 'agents' ? '🤖 Multi-Agent Thinking' : '📊 Analysis & Insights'}
            </div>
            <div className="flex-1">
              {panelMode === 'agents' ? (
                <AgentThinkingPanel
                  messages={agentMessages}
                  currentAgent={currentAgent}
                />
              ) : (
                <AnalysisPanel
                  analysis={analysis}
                  verification={verification}
                  thinking={thinking}
                  isAnalyzing={['formatting', 'analyzing', 'refactoring', 'verifying'].includes(stage)}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-xs text-gray-500">
          Built with Next.js & Gemini 3 API | Multi-Agent Deobfuscation Pipeline | CodeArchaeologist
        </div>
      </footer>
    </main>
  );
}
