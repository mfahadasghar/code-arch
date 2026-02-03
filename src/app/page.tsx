'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import AgentThinkingPanel, { AgentMessage } from '@/components/AgentThinkingPanel';
import { VerificationBadge } from '@/components/VerificationBadge';
import { ExecutionPanel } from '@/components/ExecutionPanel';
import { VoiceExplanation } from '@/components/VoiceExplanation';
import { AnalysisResult, VerificationStatus, VerificationReport } from '@/types';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-900/50 text-gray-500">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
        Loading editor...
      </div>
    </div>
  ),
});

type AppState = 'input' | 'processing' | 'complete';

const PROCESSING_MESSAGES = [
  "AI Agents Working",
  "Heating up neurons",
  "Cooking registers",
  "Unscrambling spaghetti code",
  "Decrypting ancient secrets",
  "Teaching robots to read",
  "Bribing the compiler",
  "Asking ChatGPT for help (jk)",
  "Reversing the irreversible",
  "Making sense of chaos",
  "Untangling digital knots",
  "Consulting the code oracle",
  "Performing binary magic",
  "Excavating buried logic",
  "Translating alien syntax",
  "Caffeinating the AI",
  "Summoning code wizards",
  "Debugging the matrix",
  "Whispering to variables",
  "Negotiating with semicolons",
  "Feeding the algorithm",
  "Waking up lazy functions",
  "Polishing rusty logic",
  "Herding wild pointers",
  "Taming recursive beasts",
  "Assembling the Avengers",
  "Reading the ancient scrolls",
  "Spinning up hamster wheels",
  "Consulting Stack Overflow",
  "Sacrificing to the code gods",
  "Downloading more RAM",
  "Turning it off and on again",
  "Blaming the previous dev",
  "Finding Waldo in the code",
  "Reverse engineering chaos",
  "Decoding the Da Vinci Code",
  "Asking nicely",
  "Thinking really hard",
  "Pretending to understand",
  "Making coffee for the CPU",
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>('input');
  const [inputCode, setInputCode] = useState('');
  const [deobfuscatedCode, setDeobfuscatedCode] = useState('');
  const [agentMessages, setAgentMessages] = useState<AgentMessage[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [processingMessage, setProcessingMessage] = useState(PROCESSING_MESSAGES[0]);
  const [dots, setDots] = useState('');
  // Verification state
  const [enableVerification, setEnableVerification] = useState(false);
  const [useBrowserVerification, setUseBrowserVerification] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('skipped');
  const [verificationReport, setVerificationReport] = useState<VerificationReport | null>(null);
  const [showExecution, setShowExecution] = useState(false);

  // Animate processing message and dots
  useEffect(() => {
    if (appState !== 'processing') return;

    // Dots animation - cycles every 500ms
    const dotsInterval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);

    // Message rotation - random message every 7-10 seconds
    const getRandomMessage = () => {
      const randomIndex = Math.floor(Math.random() * PROCESSING_MESSAGES.length);
      return PROCESSING_MESSAGES[randomIndex];
    };

    const scheduleNextMessage = () => {
      const delay = 7000 + Math.random() * 3000; // 7-10 seconds
      return setTimeout(() => {
        setProcessingMessage(getRandomMessage());
        messageTimeoutRef = scheduleNextMessage();
      }, delay);
    };

    let messageTimeoutRef = scheduleNextMessage();

    return () => {
      clearInterval(dotsInterval);
      clearTimeout(messageTimeoutRef);
    };
  }, [appState]);

  const resetAll = useCallback(() => {
    setAppState('input');
    setInputCode('');
    setDeobfuscatedCode('');
    setAgentMessages([]);
    setCurrentAgent(null);
    setError('');
    setShowAnalysis(false);
    setAnalysis(null);
    setVerificationStatus('skipped');
    setVerificationReport(null);
    setShowExecution(false);
  }, []);

  const handleDeobfuscate = useCallback(async () => {
    if (!inputCode.trim()) return;

    try {
      setAppState('processing');
      setAgentMessages([]);
      setError('');
      setVerificationStatus(enableVerification ? 'running' : 'skipped');
      setVerificationReport(null);

      const response = await fetch('/api/deobfuscate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inputCode, enableVerification, useBrowserVerification }),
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

                if (message.type === 'start') {
                  setCurrentAgent(message.agent);
                }

                if (message.type === 'complete' && message.agent !== 'pipeline') {
                  setCurrentAgent(null);
                }

                setAgentMessages((prev) => [...prev, message]);

                if (message.agent === 'pipeline' && message.type === 'complete') {
                  const result = JSON.parse(message.content);
                  // Use finalCode, or fallback to formattedCode, or original code
                  const outputCode = result.finalCode || result.formattedCode || result.originalCode || '// No output generated';
                  console.log('Deobfuscation complete, code length:', outputCode.length);
                  setDeobfuscatedCode(outputCode);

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

                  // Handle verification results
                  if (result.verification) {
                    setVerificationStatus(result.verification.status as VerificationStatus);
                    setVerificationReport(result.verification.report);
                  } else {
                    setVerificationStatus('skipped');
                  }

                  setAppState('complete');
                }

                if (message.type === 'error') {
                  throw new Error(message.content);
                }
              } catch (e) {
                if (!(e instanceof SyntaxError)) {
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
      setAppState('input');
    }
  }, [inputCode, enableVerification, useBrowserVerification]);

  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!deobfuscatedCode) return;
    try {
      await navigator.clipboard.writeText(deobfuscatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [deobfuscatedCode]);

  const handleExport = useCallback(() => {
    if (!deobfuscatedCode) return;
    const blob = new Blob([deobfuscatedCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deobfuscated-code.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [deobfuscatedCode]);

  const loadSample = useCallback(async (level: string) => {
    try {
      const response = await fetch(`/samples/obfuscated/${level}.js`);
      const code = await response.text();
      setInputCode(code);
    } catch (err) {
      console.error('Failed to load sample:', err);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Gradient Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/10 to-pink-900/20 pointer-events-none" />
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzIwMjAzMCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30 pointer-events-none" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-xl bg-black/20">
          <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-xl border border-white/20">
                {"</>"}
              </div>
              <h1 className="text-xl font-semibold text-white">
                CodeArchaeologist
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-white/10">
                <span className="text-sm text-gray-300">Powered by </span>
                <span className="text-sm font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Gemini</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {/* INPUT STATE */}
          {appState === 'input' && (
            <div className="flex-1 flex flex-col items-center justify-center p-6">
              <div className="w-full max-w-5xl">
                {/* Hero Text */}
                <div className="text-center mb-8">
                  <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                    Decode the Unreadable
                  </h2>
                  <p className="text-gray-400 text-lg">
                    Paste obfuscated JavaScript and watch our AI agents reverse-engineer it
                  </p>
                </div>

                {/* Error Display */}
                {error && (
                  <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">⚠️</span>
                      <span>{error}</span>
                    </div>
                  </div>
                )}

                {/* Code Input */}
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity" />
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-gray-900/80 backdrop-blur-xl">
                    <div className="h-[400px]">
                      <MonacoEditor
                        height="100%"
                        language="javascript"
                        value={inputCode}
                        onChange={(v) => setInputCode(v || '')}
                        theme="vs-dark"
                        options={{
                          minimap: { enabled: false },
                          fontSize: 14,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                          wordWrap: 'on',
                          padding: { top: 20 },
                          placeholder: '// Paste your obfuscated JavaScript code here...'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col items-center gap-4">
                  {/* Verification Toggle */}
                  <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-xl bg-gray-800/50 border border-gray-700/50">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={enableVerification}
                          onChange={(e) => setEnableVerification(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`w-11 h-6 rounded-full transition-colors ${
                          enableVerification ? 'bg-emerald-500' : 'bg-gray-600'
                        }`}>
                          <div className={`absolute w-5 h-5 rounded-full bg-white top-0.5 transition-transform ${
                            enableVerification ? 'translate-x-[22px]' : 'translate-x-0.5'
                          }`} />
                        </div>
                      </div>
                      <span className="text-sm text-gray-300">Enable Verification</span>
                      <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        Action Era
                      </span>
                    </label>
                    <div className="text-xs text-gray-500 max-w-xs">
                      Run tests to verify behavior matches original code
                    </div>
                  </div>

                  {/* Browser Verification Toggle (only shown when verification is enabled) */}
                  {enableVerification && (
                    <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-800/50 border border-gray-700/50">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={useBrowserVerification}
                            onChange={(e) => setUseBrowserVerification(e.target.checked)}
                            className="sr-only"
                          />
                          <div className={`w-11 h-6 rounded-full transition-colors ${
                            useBrowserVerification ? 'bg-blue-500' : 'bg-gray-600'
                          }`}>
                            <div className={`absolute w-5 h-5 rounded-full bg-white top-0.5 transition-transform ${
                              useBrowserVerification ? 'translate-x-[22px]' : 'translate-x-0.5'
                            }`} />
                          </div>
                        </div>
                        <span className="text-sm text-gray-300">Browser Verification</span>
                        <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/30">
                          Puppeteer
                        </span>
                      </label>
                      <div className="text-xs text-gray-500 max-w-xs">
                        Use real Chrome browser for more accurate verification
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                      onClick={handleDeobfuscate}
                      disabled={!inputCode.trim()}
                      className="group relative px-8 py-4 rounded-xl font-semibold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl" />
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                      <span className="relative flex items-center gap-2 text-white">
                        <span>🔓</span>
                        <span>Deobfuscate Code</span>
                        {enableVerification && <span className="text-emerald-300">+ Verify</span>}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Sample Loader */}
                <div className="mt-8 text-center">
                  <p className="text-gray-500 text-sm mb-3">Or try a sample:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[
                      { id: 'level1-greeting', label: 'Level 1 - Easy' },
                      { id: 'level2-validator', label: 'Level 2 - Medium' },
                      { id: 'level3-shopping', label: 'Level 3 - Hard' },
                      { id: 'level4-crypto', label: 'Level 4 - Expert' },
                      { id: 'level5-eventbus', label: 'Level 5 - Extreme' },
                    ].map((sample) => (
                      <button
                        key={sample.id}
                        onClick={() => loadSample(sample.id)}
                        className="px-4 py-2 rounded-lg text-sm bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 hover:text-white transition-all"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROCESSING STATE */}
          {appState === 'processing' && (
            <div className="flex-1 flex flex-col p-6 items-center justify-start">
              <div className="max-w-5xl w-full">
                {/* Processing Header */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-purple-500/10 border border-purple-500/30">
                    <div className="w-3 h-3 rounded-full bg-purple-400 animate-pulse" />
                    <span className="text-purple-300 font-medium min-w-[200px]">
                      {processingMessage}<span className="inline-block w-6 text-left">{dots}</span>
                    </span>
                  </div>
                </div>

                {/* Agent Thinking Panel */}
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-lg opacity-20" />
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-gray-900/80 backdrop-blur-xl">
                    <AgentThinkingPanel
                      messages={agentMessages}
                      currentAgent={currentAgent}
                    />
                  </div>
                </div>

                {/* Cancel Button */}
                <div className="mt-6 text-center">
                  <button
                    onClick={resetAll}
                    className="px-6 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* COMPLETE STATE */}
          {appState === 'complete' && (
            <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col overflow-hidden">
                {/* Success Header with Stats */}
                <div className="text-center mb-4 flex-shrink-0">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-green-500/10 border border-green-500/30">
                      <span className="text-green-400 text-xl">✓</span>
                      <span className="text-green-300 font-medium">Deobfuscation Complete</span>
                    </div>
                    {verificationStatus !== 'skipped' && (
                      <VerificationBadge
                        status={verificationStatus}
                        confidenceScore={verificationReport?.finalComparison?.confidenceScore}
                        attempts={verificationReport?.attempts?.length}
                      />
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-center gap-6 flex-wrap">
                    {/* Line Reduction */}
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <span className="text-blue-400">📉</span>
                      <span className="text-sm text-gray-300">
                        <span className="text-blue-300 font-semibold">{inputCode.split('\n').length}</span>
                        <span className="text-gray-500 mx-1">→</span>
                        <span className="text-green-300 font-semibold">{deobfuscatedCode.split('\n').length}</span>
                        <span className="text-gray-400 ml-1">lines</span>
                        {inputCode.split('\n').length > deobfuscatedCode.split('\n').length && (
                          <span className="text-green-400 ml-2">
                            ({Math.round((1 - deobfuscatedCode.split('\n').length / inputCode.split('\n').length) * 100)}% smaller)
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Patterns Detected */}
                    {analysis && (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <span className="text-purple-400">🔍</span>
                        <span className="text-sm text-gray-300">
                          <span className="text-purple-300 font-semibold">
                            {analysis.obfuscationPatterns.otherPatterns.length}
                          </span>
                          <span className="text-gray-400 ml-1">patterns detected</span>
                        </span>
                      </div>
                    )}

                    {/* Complexity */}
                    {analysis && (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <span className="text-orange-400">⚡</span>
                        <span className="text-sm text-gray-300">
                          <span className="text-orange-300 font-semibold capitalize">
                            {analysis.summary.includes('high') ? 'High' :
                             analysis.summary.includes('extreme') ? 'Extreme' :
                             analysis.summary.includes('medium') ? 'Medium' : 'Low'}
                          </span>
                          <span className="text-gray-400 ml-1">complexity</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Result Display */}
                <div className="flex-1 relative group overflow-hidden" style={{ minHeight: '400px' }}>
                  <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl blur-lg opacity-20" />
                  <div className="relative h-full rounded-2xl overflow-hidden border border-white/10 bg-gray-900/80 backdrop-blur-xl flex flex-col">
                    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-black/20 flex-shrink-0">
                      <span className="text-sm font-medium text-gray-300">Deobfuscated Code</span>
                      <div className="flex items-center gap-2">
                        {verificationStatus !== 'skipped' && verificationReport && (
                          <button
                            onClick={() => setShowExecution(!showExecution)}
                            className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                              showExecution
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                            }`}
                          >
                            ⚡ Execution
                          </button>
                        )}
                        <button
                          onClick={() => setShowAnalysis(!showAnalysis)}
                          className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                            showAnalysis
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                          }`}
                        >
                          📊 Analysis
                        </button>
                        <button
                          onClick={handleCopy}
                          className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                            copied
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                              : 'bg-white/5 text-gray-400 hover:text-white border border-white/10 hover:border-white/20'
                          }`}
                        >
                          {copied ? '✓ Copied!' : '📋 Copy'}
                        </button>
                        <button
                          onClick={handleExport}
                          className="px-4 py-1.5 rounded-lg text-sm bg-white/5 text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
                        >
                          💾 Export
                        </button>
                        <VoiceExplanation code={deobfuscatedCode} />
                      </div>
                    </div>

                    <div className="flex-1 flex overflow-hidden">
                      {/* Code Editor */}
                      <div className={`${(showAnalysis || showExecution) ? 'w-2/3' : 'w-full'} transition-all overflow-hidden`}>
                        <MonacoEditor
                          height="calc(100vh - 280px)"
                          language="javascript"
                          value={deobfuscatedCode}
                          theme="vs-dark"
                          options={{
                            readOnly: true,
                            minimap: { enabled: false },
                            fontSize: 14,
                            lineNumbers: 'on',
                            scrollBeyondLastLine: false,
                            wordWrap: 'on',
                            padding: { top: 16 },
                          }}
                        />
                      </div>

                      {/* Execution Panel */}
                      {showExecution && verificationReport && (
                        <div className="w-1/3 border-l border-white/10 p-4 overflow-y-auto bg-black/20" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                          <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                            <span>⚡</span> Execution Verification
                          </h3>
                          <ExecutionPanel
                            comparison={verificationReport.finalComparison}
                            testResults={verificationReport.testResults}
                          />

                          {/* Correction Attempts */}
                          {verificationReport.attempts && verificationReport.attempts.length > 0 && (
                            <div className="mt-4">
                              <h4 className="text-xs font-medium text-gray-400 mb-2">Correction Attempts ({verificationReport.attempts.length})</h4>
                              <div className="space-y-2">
                                {verificationReport.attempts.map((attempt, i) => (
                                  <div key={i} className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs">
                                    <div className="flex items-center gap-2 text-rose-300 mb-1">
                                      <span>🔄</span>
                                      <span>Attempt {attempt.attemptNumber}</span>
                                      <span className="ml-auto text-gray-500">
                                        {attempt.behaviorComparison.confidenceScore}%
                                      </span>
                                    </div>
                                    <div className="text-gray-400 text-xs">
                                      {attempt.behaviorComparison.differences.slice(0, 2).map((d, j) => (
                                        <div key={j} className="truncate">• {d}</div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Recommendations */}
                          {verificationReport.recommendations && verificationReport.recommendations.length > 0 && (
                            <div className="mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                              <h4 className="text-xs font-medium text-blue-400 mb-2">Recommendations</h4>
                              <ul className="space-y-1">
                                {verificationReport.recommendations.map((rec, i) => (
                                  <li key={i} className="text-xs text-blue-200/80 flex items-start gap-2">
                                    <span className="text-blue-400">→</span>
                                    <span>{rec}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Analysis Panel */}
                      {showAnalysis && analysis && !showExecution && (
                        <div className="w-1/3 border-l border-white/10 p-4 overflow-y-auto bg-black/20" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                          <h3 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                            <span>📊</span> Analysis Report
                          </h3>

                          <div className="space-y-4">
                            <div>
                              <h4 className="text-xs font-medium text-gray-400 mb-1">Summary</h4>
                              <p className="text-sm text-gray-300">{analysis.summary}</p>
                            </div>

                            <div>
                              <h4 className="text-xs font-medium text-gray-400 mb-2">Detected Patterns</h4>
                              <div className="space-y-1">
                                {[
                                  { key: 'variableMangling', label: 'Variable Mangling' },
                                  { key: 'stringEncoding', label: 'String Encoding' },
                                  { key: 'controlFlowFlattening', label: 'Control Flow Flattening' },
                                  { key: 'deadCodeInjection', label: 'Dead Code Injection' },
                                ].map((pattern) => (
                                  <div
                                    key={pattern.key}
                                    className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 ${
                                      analysis.obfuscationPatterns[pattern.key as keyof typeof analysis.obfuscationPatterns]
                                        ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                                        : 'bg-gray-800/50 text-gray-500 border border-gray-700/50'
                                    }`}
                                  >
                                    <span>{analysis.obfuscationPatterns[pattern.key as keyof typeof analysis.obfuscationPatterns] ? '✓' : '○'}</span>
                                    <span>{pattern.label}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {analysis.obfuscationPatterns.otherPatterns.length > 0 && (
                              <div>
                                <h4 className="text-xs font-medium text-gray-400 mb-2">Other Patterns</h4>
                                <div className="flex flex-wrap gap-1">
                                  {analysis.obfuscationPatterns.otherPatterns.map((p, i) => (
                                    <span key={i} className="px-2 py-1 rounded text-xs bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                      {p}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {analysis.architecture.components.length > 0 && (
                              <div>
                                <h4 className="text-xs font-medium text-gray-400 mb-2">Deobfuscation Strategy</h4>
                                <ol className="space-y-1">
                                  {analysis.architecture.components.map((step, i) => (
                                    <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                                      <span className="text-purple-400">{i + 1}.</span>
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex items-center justify-center gap-4">
                  <button
                    onClick={resetAll}
                    className="px-6 py-3 rounded-xl font-medium bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 hover:text-white transition-all"
                  >
                    ← Deobfuscate Another
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 py-4">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-sm text-gray-500">
            <span>CodeArchaeologist</span>
            <span>Built with Next.js & Google AI Studio</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
