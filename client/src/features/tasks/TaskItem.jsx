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
          ? 'bg-dark-900/40 border-dark-800/60 opacity-60'
          : 'bg-dark-800/40 hover:bg-dark-800/80 border-dark-700/50 hover:border-dark-600'
      }`}
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Completion checkbox */}
        <button
          onClick={() => onToggleComplete(task.id)}
          className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
            task.completed
              ? 'bg-accent-500 border-accent-500 text-white'
              : 'border-dark-500 hover:border-accent-400 bg-dark-700/50'
          }`}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.completed && <Check className="w-3.5 h-3.5" />}
        </button>

        {/* Task Details */}
        <div className="flex-1 min-w-0 pr-2">
          <p
            className={`text-sm font-medium tracking-tight truncate ${
              task.completed ? 'line-through text-gray-500' : 'text-gray-100'
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge variant={priorityVariant}>
              {task.priority || 'Medium'}
            </Badge>

            {task.category && (
              <span className="text-[11px] text-gray-400 bg-dark-700/40 px-2 py-0.5 rounded-md border border-dark-600/30">
                {task.category}
              </span>
            )}

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                <Calendar className="w-3 h-3 text-gray-400" />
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
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-dark-700 transition-colors"
            aria-label="Edit task"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-dark-700 transition-colors"
            aria-label="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

