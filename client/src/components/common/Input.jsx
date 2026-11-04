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
        <label className="block text-sm font-medium text-gray-300">{label}</label>
      )}
      <input
        type={type}
        className={`w-full px-4 py-2.5 bg-dark-700/50 border rounded-xl text-gray-100 placeholder-gray-500 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 ${
          error ? 'border-red-500/50' : 'border-dark-600'
        }`}
        {...rest}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

