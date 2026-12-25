import { Trash2, Tag, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function ExpenseItem({ expense, onDelete }) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#1F2833]/45 hover:bg-[#1F2833]/75 border border-[var(--border)] hover:border-[#45A29E]/45 transition-all duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#66FCF1]/10 border border-[#45A29E]/40 flex items-center justify-center text-[#66FCF1] shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white truncate">{expense.title}</p>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-[#C5C6C7]/75">
            <span className="text-[#C5C6C7] font-medium">{expense.category}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#45A29E]" />
              {formatDate(expense.date)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-[#66FCF1]">
          {formatCurrency(expense.amount)}
        </span>
        {onDelete && (
          <button
            onClick={() => onDelete(expense.id)}
            className="p-1.5 rounded-lg text-[#C5C6C7] hover:text-red-400 hover:bg-[#0B0C10]/60 transition-colors duration-200"
            aria-label="Delete expense"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

