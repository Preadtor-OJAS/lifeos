/**
 * Reusable Select component — dark theme.
 */
export default function Select({
  label,
  options = [],
  className = '',
  error,
  ...rest
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-[#C5C6C7]">{label}</label>
      )}
      <select
        className={`w-full px-4 py-2.5 bg-[#0B0C10]/70 border rounded-xl text-white text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#66FCF1]/20 focus:border-[#66FCF1] appearance-none cursor-pointer ${
          error ? 'border-red-500/50' : 'border-[rgba(197,198,199,0.16)]'
        }`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#141920] text-white">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

