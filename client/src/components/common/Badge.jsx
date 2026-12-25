/**
 * Badge component for status/category indicators.
 */
export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-[#1F2833]/80 text-[#C5C6C7] border-[var(--border)]',
    primary: 'bg-[#66FCF1]/10 text-[#66FCF1] border-[#45A29E]/50',
    success: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    warning: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    danger: 'bg-red-500/10 text-red-300 border-red-500/30',
    info: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

