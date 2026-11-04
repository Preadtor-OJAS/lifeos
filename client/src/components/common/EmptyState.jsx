import { Inbox } from 'lucide-react';

/**
 * Empty state placeholder.
 */
export default function EmptyState({ icon: Icon = Inbox, title, message, children }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-dark-700/50 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-gray-500" />
      </div>
      <h3 className="text-base font-medium text-gray-300 mb-1">{title}</h3>
      {message && <p className="text-sm text-gray-500 max-w-sm">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

