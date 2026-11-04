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
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-accent-600 to-indigo-400 flex items-center justify-center text-white shrink-0 shadow-md shadow-accent-500/15">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isAssistant
            ? 'bg-dark-800/80 border border-dark-700/60 text-gray-200'
            : 'bg-accent-600 text-white shadow-md shadow-accent-600/20'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>

        {/* Confirmation Action Buttons for Destructive Intents */}
        {message.requiresConfirmation && !message.resolved && (
          <div className="mt-3 pt-2.5 border-t border-dark-700/60 flex items-center gap-2">
            <button
              onClick={() => message.onConfirm?.(message)}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-medium text-white shadow-md shadow-red-600/20 transition-colors flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Confirm Delete</span>
            </button>
            <button
              onClick={() => message.onCancel?.(message)}
              className="px-3 py-1.5 rounded-lg bg-dark-700 hover:bg-dark-600 text-xs font-medium text-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="flex items-center justify-end mt-1.5 gap-1.5">
          <span
            className={`text-[10px] ${
              isAssistant ? 'text-gray-400' : 'text-accent-200'
            }`}
          >
            {message.timestamp ? formatTime(message.timestamp) : 'Just now'}
          </span>
        </div>
      </div>

      {!isAssistant && (
        <div className="w-8 h-8 rounded-xl bg-dark-800 border border-dark-700 flex items-center justify-center text-gray-300 shrink-0">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
