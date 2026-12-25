import { Loader2 } from 'lucide-react';

/**
 * Loading state placeholder.
 */
export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Loader2 className="w-8 h-8 text-[#66FCF1] animate-spin mb-3" />
      <p className="text-sm text-[#C5C6C7] font-medium">{message}</p>
    </div>
  );
}

