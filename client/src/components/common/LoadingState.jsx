import { Loader2 } from 'lucide-react';

/**
 * Loading state placeholder.
 */
export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Loader2 className="w-8 h-8 text-accent-500 animate-spin mb-3" />
      <p className="text-sm text-gray-400 font-medium">{message}</p>
    </div>
  );
}

