import { Trash2, Tag, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function ExpenseItem({ expense, onDelete }) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-dark-800/40 hover:bg-dark-800/80 border border-dark-700/50 hover:border-dark-600 transition-all duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-accent-500/10 border border-accent-500/20 flex items-center justify-center text-accent-400 shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-100 truncate">{expense.title}</p>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
            <span className="text-gray-300 font-medium">{expense.category}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-gray-500" />
              {formatDate(expense.date)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-gray-100">
          {formatCurrency(expense.amount)}
        </span>
        {onDelete && (
          <button
            onClick={() => onDelete(expense.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-dark-700 transition-colors"
            aria-label="Delete expense"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

