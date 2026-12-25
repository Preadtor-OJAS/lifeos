import { Inbox } from 'lucide-react';

/**
 * Empty state placeholder.
 */
export default function EmptyState({ icon: Icon = Inbox, title, message, children }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#1F2833]/55 border border-[#45A29E]/50 shadow-[0_0_24px_rgba(102,252,241,0.12)] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-[#66FCF1]" />
      </div>
      <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
      {message && <p className="text-sm text-[#C5C6C7]/75 max-w-sm">{message}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

