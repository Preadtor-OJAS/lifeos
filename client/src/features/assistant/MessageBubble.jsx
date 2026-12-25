import { Sparkles, User, AlertTriangle } from 'lucide-react';
import { formatTime } from '../../utils/formatters.js';

/**
 * MessageBubble for assistant conversation view.
 */
export default function MessageBubble({ message }) {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex gap-3 ${isAssistant ? 'justify-start' : 'justify-end'} mb-4`}>
      {isAssistant && (
        <div className="w-8 h-8 rounded-xl bg-[#1F2833] border border-[#45A29E]/50 flex items-center justify-center text-[#66FCF1] shrink-0 shadow-[0_0_14px_rgba(102,252,241,0.12)]">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isAssistant
            ? 'bg-[#0B0C10]/70 border border-[var(--border)] text-white'
            : 'bg-[#66FCF1] text-[#0B0C10] font-medium shadow-[0_0_20px_rgba(102,252,241,0.15)]'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>

        {/* Confirmation Action Buttons for Destructive Intents */}
        {message.requiresConfirmation && !message.resolved && (
          <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center gap-2">
            <button
              onClick={() => message.onConfirm?.(message)}
              className="px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-500 text-xs font-medium text-white transition-colors duration-200 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Confirm Delete</span>
            </button>
            <button
              onClick={() => message.onCancel?.(message)}
              className="px-3 py-1.5 rounded-lg bg-[#1F2833] hover:bg-[#2a3441] border border-[var(--border)] text-xs font-medium text-[#C5C6C7] transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="flex items-center justify-end mt-1.5 gap-1.5">
          <span
            className={`text-[10px] ${
              isAssistant ? 'text-[#C5C6C7]/65' : 'text-[#0B0C10]/65 font-semibold'
            }`}
          >
            {message.timestamp ? formatTime(message.timestamp) : 'Just now'}
          </span>
        </div>
      </div>

      {!isAssistant && (
        <div className="w-8 h-8 rounded-xl bg-[#1F2833] border border-[var(--border)] flex items-center justify-center text-[#C5C6C7] shrink-0">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
