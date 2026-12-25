/**
 * Reusable Button component — dark theme.
 *
 * @param {object} props
 * @param {'primary' | 'secondary' | 'danger' | 'ghost'} [props.variant='primary']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {boolean} [props.disabled=false]
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  children,
  className = '',
  ...rest
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#66FCF1]/40 focus:ring-offset-2 focus:ring-offset-[#0B0C10] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-[#66FCF1] text-[#0B0C10] font-semibold hover:bg-[#7cfdf4] hover:shadow-[0_0_20px_rgba(102,252,241,0.28)]',
    secondary: 'bg-transparent text-white border border-[#45A29E]/80 hover:border-[#66FCF1] hover:bg-[#66FCF1]/10 hover:shadow-[0_0_16px_rgba(102,252,241,0.14)]',
    danger: 'bg-red-950/30 text-red-400 border border-red-500/30 hover:bg-red-500/15 hover:border-red-400/50',
    ghost: 'text-[#C5C6C7] hover:text-white hover:bg-[#1F2833]/70',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
