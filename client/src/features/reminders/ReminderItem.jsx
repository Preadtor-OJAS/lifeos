import { Calendar, Clock, Trash2, Check } from 'lucide-react';
import Badge from '../../components/common/Badge.jsx';
import { formatRelativeDate } from '../../utils/formatters.js';

export default function ReminderItem({ reminder, onToggleComplete, onDelete }) {
  const isCompleted = reminder.status === 'completed' || reminder.completed;
  const id = reminder._id || reminder.id;

  const displayDate = reminder.dateTime || reminder.date;
  const displayTime = reminder.dateTime
    ? new Date(reminder.dateTime).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      })
    : reminder.time;

  return (
    <div
      className={`group flex items-start justify-between p-4 rounded-xl border transition-all duration-200 ${
        isCompleted
          ? 'bg-[#0B0C10]/45 border-[var(--border)] opacity-60'
          : 'bg-[#1F2833]/45 hover:bg-[#1F2833]/75 border-[var(--border)] hover:border-[#45A29E]/45'
      }`}
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <button
          onClick={() => onToggleComplete?.(id)}
          className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-colors duration-200 shrink-0 ${
            isCompleted
              ? 'bg-[#66FCF1] border-[#66FCF1] text-[#0B0C10]'
              : 'border-[#45A29E]/60 hover:border-[#66FCF1] bg-[#0B0C10]/60'
          }`}
          aria-label={isCompleted ? 'Mark incomplete' : 'Mark completed'}
        >
          {isCompleted && <Check className="w-3.5 h-3.5" />}
        </button>

        <div className="flex-1 min-w-0 pr-2">
          <p
            className={`text-sm font-medium tracking-tight truncate ${
              isCompleted ? 'line-through text-[#C5C6C7]/50' : 'text-white'
            }`}
          >
            {reminder.title}
          </p>

          {reminder.description && (
            <p className="text-xs text-[#C5C6C7]/75 mt-0.5 line-clamp-1">
              {reminder.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            {reminder.category && (
              <Badge variant="primary">{reminder.category}</Badge>
            )}

            {displayDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#C5C6C7]/80">
                <Calendar className="w-3 h-3 text-[#45A29E]" />
                {formatRelativeDate(displayDate)}
              </span>
            )}

            {displayTime && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#C5C6C7]/80">
                <Clock className="w-3 h-3 text-[#45A29E]" />
                {displayTime}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
        {onDelete && (
          <button
            onClick={() => onDelete(id)}
            className="p-1.5 rounded-lg text-[#C5C6C7] hover:text-red-400 hover:bg-[#0B0C10]/60 transition-colors duration-200"
            aria-label="Delete reminder"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
