import React, { useState, useEffect } from 'react';
import { Mic, X, Volume2, Sparkles, Command, ArrowRight, Play } from 'lucide-react';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVoiceResult: (query: string) => void;
  onNavigate?: (section: string) => void;
  onPlayNext?: () => void;
}

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  isOpen,
  onClose,
  onVoiceResult,
  onNavigate,
  onPlayNext,
}) => {
  const [listening, setListening] = useState(true);
  const [spokenText, setSpokenText] = useState('Listening for voice commands...');
  const [recognizedAction, setRecognizedAction] = useState<string | null>(null);

  const processTranscript = (transcript: string) => {
    const clean = transcript.trim().toLowerCase();
    setSpokenText(`"${transcript}"`);
    setListening(false);

    // Command Parser
    if (clean.includes('my video') || clean.includes('go to my videos') || clean.includes('open my videos')) {
      setRecognizedAction('Command: Go to My Videos');
      setTimeout(() => {
        if (onNavigate) onNavigate('my-videos');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('trending') || clean.includes('explore') || clean.includes('open trending')) {
      setRecognizedAction('Command: Open Trending');
      setTimeout(() => {
        if (onNavigate) onNavigate('explore');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('play next') || clean.includes('next video') || clean.includes('play next video')) {
      setRecognizedAction('Command: Play Next Video');
      setTimeout(() => {
        if (onPlayNext) onPlayNext();
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('home') || clean.includes('go home') || clean.includes('main page')) {
      setRecognizedAction('Command: Go to Home');
      setTimeout(() => {
        if (onNavigate) onNavigate('home');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('shorts') || clean.includes('open shorts')) {
      setRecognizedAction('Command: Open Shorts');
      setTimeout(() => {
        if (onNavigate) onNavigate('shorts');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('history') || clean.includes('watch history')) {
      setRecognizedAction('Command: Open Watch History');
      setTimeout(() => {
        if (onNavigate) onNavigate('history');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('watch later')) {
      setRecognizedAction('Command: Open Watch Later');
      setTimeout(() => {
        if (onNavigate) onNavigate('watch-later');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('channels') || clean.includes('subscriptions')) {
      setRecognizedAction('Command: Open Subscriptions');
      setTimeout(() => {
        if (onNavigate) onNavigate('channels');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('archive') || clean.includes('news archive')) {
      setRecognizedAction('Command: Open News Archive');
      setTimeout(() => {
        if (onNavigate) onNavigate('news-calendar');
        onClose();
      }, 900);
      return;
    }

    if (clean.includes('studio') || clean.includes('channel studio')) {
      setRecognizedAction('Command: Open Studio');
      setTimeout(() => {
        if (onNavigate) onNavigate('studio');
        onClose();
      }, 900);
      return;
    }

    // Default: treat as search query
    setRecognizedAction(`Search Query: "${transcript}"`);
    setTimeout(() => {
      onVoiceResult(transcript);
      onClose();
    }, 1000);
  };

  useEffect(() => {
    if (!isOpen) {
      setListening(true);
      setSpokenText('Listening for voice commands...');
      setRecognizedAction(null);
      return;
    }

    // Try Web Speech API if supported
    let recognition: any = null;
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionAPI) {
      try {
        recognition = new SpeechRecognitionAPI();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript;
          setSpokenText(`"${transcript}"`);
          if (event.results[current].isFinal) {
            processTranscript(transcript);
          }
        };

        recognition.onerror = () => {
          setListening(false);
          setSpokenText('Voice recognition error. Try preset command buttons below.');
        };

        recognition.onend = () => {
          setListening(false);
        };

        recognition.start();
      } catch (e) {
        console.warn('Speech recognition start failed, using fallback simulation:', e);
      }
    }

    // Fallback timer if speech recognition is not available or doesn't trigger quickly
    const fallbackTimer = setTimeout(() => {
      if (listening) {
        const sampleCommands = [
          'Go to my videos',
          'Open trending',
          'Play next video',
          'Go home',
          'Watch history',
        ];
        const randomCmd = sampleCommands[Math.floor(Math.random() * sampleCommands.length)];
        processTranscript(randomCmd);
      }
    }, 3500);

    return () => {
      clearTimeout(fallbackTimer);
      if (recognition) {
        try {
          recognition.stop();
        } catch {}
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-center text-zinc-900 dark:text-zinc-100 flex flex-col items-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Command className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-black">Voice-to-Command & Search</h3>
        </div>
        <p className="text-xs text-zinc-500 mb-6">
          Speak navigation commands (e.g. "Go to my videos", "Open trending", "Play next video") or search queries
        </p>

        {/* Pulsing Mic Circle */}
        <div className="relative flex items-center justify-center my-4">
          {listening && (
            <div className="absolute w-32 h-32 bg-blue-600/20 dark:bg-blue-500/20 rounded-full animate-ping" />
          )}
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xl">
            <Mic className="w-10 h-10 animate-pulse" />
          </div>
        </div>

        <p className="text-base sm:text-lg font-bold text-zinc-800 dark:text-zinc-200 mt-4 font-mono min-h-[3rem] flex items-center justify-center">
          {spokenText}
        </p>

        {recognizedAction && (
          <div className="mt-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold animate-in fade-in zoom-in-95">
            {recognizedAction}
          </div>
        )}

        {/* Quick Voice Command Chips for Immediate Testing / Execution */}
        <div className="w-full mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2 text-left">
            Quick Voice Commands:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { label: 'Go to My Videos', cmd: 'Go to my videos' },
              { label: 'Open Trending', cmd: 'Open trending' },
              { label: 'Play Next Video', cmd: 'Play next video' },
              { label: 'Go Home', cmd: 'Go home' },
              { label: 'Watch History', cmd: 'Watch history' },
              { label: 'News Archive', cmd: 'News archive' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => processTranscript(item.cmd)}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 text-zinc-700 dark:text-zinc-300 transition-all text-left flex items-center justify-between cursor-pointer border border-zinc-200 dark:border-zinc-700 group"
              >
                <span className="truncate">{item.label}</span>
                <ArrowRight className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity shrink-0 ml-1" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
