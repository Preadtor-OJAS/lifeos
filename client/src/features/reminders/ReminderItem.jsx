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
          ? 'bg-dark-900/40 border-dark-800/60 opacity-60'
          : 'bg-dark-800/40 hover:bg-dark-800/80 border-dark-700/50 hover:border-dark-600'
      }`}
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <button
          onClick={() => onToggleComplete?.(id)}
          className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
            isCompleted
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'border-dark-500 hover:border-emerald-400 bg-dark-700/50'
          }`}
          aria-label={isCompleted ? 'Mark incomplete' : 'Mark completed'}
        >
          {isCompleted && <Check className="w-3.5 h-3.5" />}
        </button>

        <div className="flex-1 min-w-0 pr-2">
          <p
            className={`text-sm font-medium tracking-tight truncate ${
              isCompleted ? 'line-through text-gray-500' : 'text-gray-100'
            }`}
          >
            {reminder.title}
          </p>

          {reminder.description && (
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
              {reminder.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            {reminder.category && (
              <Badge variant="default">{reminder.category}</Badge>
            )}

            {displayDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                <Calendar className="w-3 h-3 text-gray-500" />
                {formatRelativeDate(displayDate)}
              </span>
            )}

            {displayTime && (
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                <Clock className="w-3 h-3 text-gray-500" />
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
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-dark-700 transition-colors"
            aria-label="Delete reminder"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
