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
            <div className="absolute w-36 h-36 rounded-full bg-rose-500/20 animate-ping" />
            <div className="absolute w-48 h-48 rounded-full bg-rose-500/10 animate-pulse" />
          </>
        )}

        {/* Pulsing ambient rings when speaking */}
        {isSpeaking && (
          <>
            <div className="absolute w-36 h-36 rounded-full bg-[#66FCF1]/20 animate-ping" />
            <div className="absolute w-48 h-48 rounded-full bg-[#45A29E]/15 animate-pulse" />
          </>
        )}

        {/* Processing spinning ring */}
        {isProcessing && (
          <div className="absolute w-36 h-36 rounded-full border-2 border-dashed border-[#66FCF1]/70 animate-spin" />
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
          className={`relative z-10 w-24 h-24 rounded-3xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
            isListening
              ? 'bg-rose-500 text-white shadow-[0_0_32px_rgba(244,63,94,0.38)] scale-105 ring-2 ring-rose-400/50'
              : isProcessing
              ? 'bg-[#1F2833] text-[#66FCF1] border border-[#66FCF1]/50 shadow-[0_0_24px_rgba(102,252,241,0.16)] cursor-not-allowed'
              : isSpeaking
              ? 'bg-[#66FCF1] text-[#0B0C10] shadow-[0_0_32px_rgba(102,252,241,0.32)] hover:scale-105 ring-2 ring-[#66FCF1]/40'
              : 'bg-[#1F2833]/80 text-[#66FCF1] border border-[#45A29E]/70 hover:border-[#66FCF1] hover:bg-[#66FCF1]/10 hover:scale-105 shadow-[0_0_28px_rgba(102,252,241,0.14)]'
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
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase ${
            isListening
              ? 'bg-rose-950/50 text-rose-300 border border-rose-500/40'
              : isProcessing
              ? 'bg-[#1F2833]/90 text-[#66FCF1] border border-[#45A29E]/50'
              : isSpeaking
              ? 'bg-[#66FCF1]/15 text-[#66FCF1] border border-[#66FCF1]/40'
              : 'bg-[#0B0C10]/80 text-[#C5C6C7] border border-[var(--border)]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isListening
                ? 'bg-rose-400 animate-ping'
                : isProcessing
                ? 'bg-[#66FCF1] animate-pulse'
                : isSpeaking
                ? 'bg-[#66FCF1] animate-ping'
                : 'bg-[#66FCF1]'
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
      <div className="flex items-center justify-center gap-1.5 h-10 px-6 py-2 rounded-2xl bg-[#0B0C10]/70 border border-[var(--border)]">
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
                ? 'bg-rose-400 animate-pulse'
                : isSpeaking
                ? 'bg-[#66FCF1] animate-pulse'
                : isProcessing
                ? 'bg-[#45A29E] animate-bounce'
                : 'bg-[#45A29E]/55'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
