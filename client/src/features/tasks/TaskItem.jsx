import { Calendar, Trash2, Edit3, Check } from 'lucide-react';
import Badge from '../../components/common/Badge.jsx';
import { formatRelativeDate } from '../../utils/formatters.js';

export default function TaskItem({ task, onToggleComplete, onEdit, onDelete }) {
  const priorityVariant = {
    high: 'danger',
    medium: 'warning',
    low: 'info',
  }[task.priority || 'medium'];

  return (
    <div
      className={`group flex items-start justify-between p-4 rounded-xl border transition-all duration-200 ${
        task.completed
          ? 'bg-[#0B0C10]/45 border-[var(--border)] opacity-60'
          : 'bg-[#1F2833]/45 hover:bg-[#1F2833]/75 border-[var(--border)] hover:border-[#45A29E]/45'
      }`}
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Completion checkbox */}
        <button
          onClick={() => onToggleComplete(task.id)}
          className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-colors duration-200 shrink-0 ${
            task.completed
              ? 'bg-[#66FCF1] border-[#66FCF1] text-[#0B0C10]'
              : 'border-[#45A29E]/60 hover:border-[#66FCF1] bg-[#0B0C10]/60'
          }`}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.completed && <Check className="w-3.5 h-3.5" />}
        </button>

        {/* Task Details */}
        <div className="flex-1 min-w-0 pr-2">
          <p
            className={`text-sm font-medium tracking-tight truncate ${
              task.completed ? 'line-through text-[#C5C6C7]/50' : 'text-white'
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="text-xs text-[#C5C6C7]/75 mt-0.5 line-clamp-1">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge variant={priorityVariant}>
              {task.priority || 'Medium'}
            </Badge>

            {task.category && (
              <span className="text-[11px] text-[#C5C6C7] bg-[#0B0C10]/60 px-2 py-0.5 rounded-md border border-[var(--border)]">
                {task.category}
              </span>
            )}

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#C5C6C7]/75">
                <Calendar className="w-3 h-3 text-[#45A29E]" />
                {formatRelativeDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action controls */}
      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-[#C5C6C7] hover:text-[#66FCF1] hover:bg-[#0B0C10]/60 transition-colors duration-200"
            aria-label="Edit task"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg text-[#C5C6C7] hover:text-red-400 hover:bg-[#0B0C10]/60 transition-colors duration-200"
            aria-label="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

