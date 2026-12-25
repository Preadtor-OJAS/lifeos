/**
 * Reusable Input component — dark theme.
 */
export default function Input({
  label,
  type = 'text',
  className = '',
  error,
  ...rest
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-[#C5C6C7]">{label}</label>
      )}
      <input
        type={type}
        className={`w-full px-4 py-2.5 bg-[#0B0C10]/70 border rounded-xl text-white placeholder-[#C5C6C7]/45 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#66FCF1]/20 focus:border-[#66FCF1] ${
          error ? 'border-red-500/50' : 'border-[rgba(197,198,199,0.16)]'
        }`}
        {...rest}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

