'use client';

import { useState, useRef, useEffect } from 'react';

interface VoiceExplanationProps {
  code: string;
}

const VOICES = [
  { id: 'Kore', label: 'Kore', description: 'Warm, professional' },
  { id: 'Puck', label: 'Puck', description: 'Friendly, casual' },
  { id: 'Charon', label: 'Charon', description: 'Deep, authoritative' },
  { id: 'Fenrir', label: 'Fenrir', description: 'Clear, energetic' },
  { id: 'Aoede', label: 'Aoede', description: 'Soft, calm' },
];

type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export function VoiceExplanation({ code }: VoiceExplanationProps) {
  const [state, setState] = useState<PlaybackState>('idle');
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [explanation, setExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showVoiceSelect, setShowVoiceSelect] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Cleanup audio URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const generateExplanation = async () => {
    setState('loading');
    setError(null);
    setExplanation(null);

    try {
      const response = await fetch('/api/explain-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, voice: selectedVoice }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate explanation');
      }

      const data = await response.json();
      setExplanation(data.explanation);

      // Convert base64 to audio blob
      const audioBytes = atob(data.audio.data);
      const audioArray = new Uint8Array(audioBytes.length);
      for (let i = 0; i < audioBytes.length; i++) {
        audioArray[i] = audioBytes.charCodeAt(i);
      }
      const audioBlob = new Blob([audioArray], { type: 'audio/wav' });

      // Cleanup previous audio URL
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      // Create new audio URL
      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      // Create and play audio
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => setState('playing');
      audio.onpause = () => setState('paused');
      audio.onended = () => {
        setState('idle');
        setProgress(0);
      };
      audio.onerror = () => {
        setState('error');
        setError('Failed to play audio');
      };
      audio.ontimeupdate = () => {
        if (audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      await audio.play();
    } catch (err) {
      console.error('Voice explanation error:', err);
      setState('error');
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (state === 'playing') {
      audioRef.current.pause();
    } else if (state === 'paused') {
      audioRef.current.play();
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setState('idle');
    setProgress(0);
  };

  const handleClick = () => {
    if (state === 'idle' || state === 'error') {
      generateExplanation();
    } else if (state === 'playing' || state === 'paused') {
      togglePlayPause();
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        {/* Main Button */}
        <button
          onClick={handleClick}
          disabled={state === 'loading'}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm transition-all ${
            state === 'loading'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-wait'
              : state === 'playing'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : state === 'paused'
              ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
              : state === 'error'
              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
              : 'bg-white/5 text-gray-400 hover:text-white border border-white/10 hover:border-white/20'
          }`}
        >
          {state === 'loading' ? (
            <>
              <div className="w-3 h-3 border-2 border-amber-300 border-t-transparent rounded-full animate-spin" />
              <span>Generating...</span>
            </>
          ) : state === 'playing' ? (
            <>
              <span className="text-lg">⏸</span>
              <span>Pause</span>
            </>
          ) : state === 'paused' ? (
            <>
              <span className="text-lg">▶</span>
              <span>Resume</span>
            </>
          ) : (
            <>
              <span className="text-lg">🔊</span>
              <span>Explain</span>
            </>
          )}
        </button>

        {/* Stop Button (when playing or paused) */}
        {(state === 'playing' || state === 'paused') && (
          <button
            onClick={stopAudio}
            className="px-2 py-1.5 rounded-lg text-sm bg-white/5 text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
            title="Stop"
          >
            ⏹
          </button>
        )}

        {/* Voice Selector */}
        <div className="relative">
          <button
            onClick={() => setShowVoiceSelect(!showVoiceSelect)}
            disabled={state === 'loading' || state === 'playing'}
            className="px-2 py-1.5 rounded-lg text-sm bg-white/5 text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-all disabled:opacity-50"
            title="Select voice"
          >
            🎙
          </button>

          {showVoiceSelect && (
            <div className="absolute right-0 top-full mt-1 w-48 p-2 rounded-lg bg-gray-900 border border-white/10 shadow-xl z-50">
              <div className="text-xs text-gray-500 mb-2 px-2">Select Voice</div>
              {VOICES.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => {
                    setSelectedVoice(voice.id);
                    setShowVoiceSelect(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedVoice === voice.id
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <div className="font-medium">{voice.label}</div>
                  <div className="text-xs text-gray-500">{voice.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {(state === 'playing' || state === 'paused') && (
        <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Error Display */}
      {state === 'error' && error && (
        <div className="absolute top-full mt-2 left-0 right-0 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Explanation Text (shown when available) */}
      {explanation && (state === 'playing' || state === 'paused' || state === 'idle') && (
        <div className="absolute top-full mt-3 left-0 min-w-[300px] max-w-md p-3 rounded-lg bg-gray-900/95 border border-white/10 shadow-xl z-40">
          <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
            <span>📝</span> Transcript
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{explanation}</p>
        </div>
      )}
    </div>
  );
}
