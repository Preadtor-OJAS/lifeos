import { Mic, MicOff, Loader2, Volume2, Square } from 'lucide-react';

/**
 * VoiceVisualizer component.
 * Displays interactive microphone state with visual waveforms for:
 * 'idle' | 'listening' | 'processing' | 'speaking'
 */
export default function VoiceVisualizer({
  state = 'idle',
  statusLabel = null,
  onToggleMic,
  onStopSpeaking,
}) {
  const isListening = state === 'listening';
  const isProcessing = state === 'processing';
  const isSpeaking = state === 'speaking';

  const handleClick = () => {
    if (isSpeaking && onStopSpeaking) {
      onStopSpeaking();
    } else {
      onToggleMic();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      {/* Central Interactive Mic Button with state rings */}
      <div className="relative flex items-center justify-center mb-6">
        {/* Pulsing ambient rings when listening */}
        {isListening && (
          <>
            <div className="absolute w-36 h-36 rounded-full bg-red-500/20 animate-ping" />
            <div className="absolute w-48 h-48 rounded-full bg-red-500/10 animate-pulse" />
          </>
        )}

        {/* Pulsing ambient rings when speaking */}
        {isSpeaking && (
          <>
            <div className="absolute w-36 h-36 rounded-full bg-emerald-500/20 animate-ping" />
            <div className="absolute w-48 h-48 rounded-full bg-emerald-500/10 animate-pulse" />
          </>
        )}

        {/* Processing spinning ring */}
        {isProcessing && (
          <div className="absolute w-36 h-36 rounded-full border-2 border-dashed border-accent-400 animate-spin" />
        )}

        <button
          onClick={handleClick}
          disabled={isProcessing}
          aria-label={
            isSpeaking
              ? 'Stop speaking'
              : isListening
              ? 'Stop listening'
              : isProcessing
              ? 'Processing speech...'
              : 'Start voice input'
          }
          className={`relative z-10 w-24 h-24 rounded-3xl flex items-center justify-center transition-all duration-300 shadow-2xl ${
            isListening
              ? 'bg-red-500 text-white shadow-red-500/40 scale-105 ring-4 ring-red-500/30'
              : isProcessing
              ? 'bg-accent-600 text-white shadow-accent-500/30 cursor-not-allowed'
              : isSpeaking
              ? 'bg-emerald-600 text-white shadow-emerald-500/40 hover:scale-105 ring-4 ring-emerald-500/30'
              : 'bg-gradient-to-tr from-accent-600 to-indigo-500 text-white hover:scale-105 shadow-accent-500/25 ring-4 ring-accent-500/20'
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-10 h-10 animate-spin" />
          ) : isListening ? (
            <MicOff className="w-10 h-10 animate-pulse" />
          ) : isSpeaking ? (
            <Volume2 className="w-10 h-10 animate-bounce" />
          ) : (
            <Mic className="w-10 h-10" />
          )}
        </button>
      </div>

      {/* State Label */}
      <div className="mb-4">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase ${
            isListening
              ? 'bg-red-500/15 text-red-400 border border-red-500/30'
              : isProcessing
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              : isSpeaking
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-dark-800 text-gray-400 border border-dark-700'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isListening
                ? 'bg-red-400 animate-ping'
                : isProcessing
                ? 'bg-amber-400 animate-pulse'
                : isSpeaking
                ? 'bg-emerald-400 animate-ping'
                : 'bg-gray-500'
            }`}
          />
          {statusLabel ||
            (isListening
              ? 'Listening (Speak now)...'
              : isProcessing
              ? 'Understanding...'
              : isSpeaking
              ? 'Speaking (Click to Stop)'
              : 'Tap to Speak')}
        </span>
      </div>

      {/* Waveform Visualization */}
      <div className="flex items-center justify-center gap-1 h-10 px-6 py-2 rounded-2xl bg-dark-800/40 border border-dark-700/30">
        {[4, 8, 14, 22, 16, 26, 32, 18, 12, 28, 20, 10, 6].map((height, i) => (
          <span
            key={i}
            style={{
              height: isListening
                ? `${Math.max(6, height * (i % 2 === 0 ? 1.2 : 0.7))}px`
                : isSpeaking
                ? `${Math.max(6, height * 0.9)}px`
                : isProcessing
                ? '12px'
                : '4px',
              transition: 'height 0.15s ease',
            }}
            className={`w-1 rounded-full ${
              isListening
                ? 'bg-red-400 animate-pulse'
                : isSpeaking
                ? 'bg-emerald-400 animate-pulse'
                : isProcessing
                ? 'bg-amber-400 animate-bounce'
                : 'bg-dark-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
