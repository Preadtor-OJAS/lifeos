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
        <label className="block text-sm font-medium text-gray-300">{label}</label>
      )}
      <select
        className={`w-full px-4 py-2.5 bg-dark-700/50 border rounded-xl text-gray-100 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 appearance-none ${
          error ? 'border-red-500/50' : 'border-dark-600'
        }`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

