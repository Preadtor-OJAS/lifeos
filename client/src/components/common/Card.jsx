/**
 * Reusable Card component — dark theme with glass effect.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 * @param {string} [props.title]
 * @param {React.ReactNode} [props.action] - Optional action element in the header.
 * @param {boolean} [props.noPadding] - Remove body padding.
 */
export default function Card({ children, className = '', title, action, noPadding = false }) {
  return (
    <div className={`bg-dark-800/60 backdrop-blur-sm border border-dark-700/50 rounded-2xl ${className}`}>
      {(title || action) && (
        <div className="px-6 py-4 border-b border-dark-700/50 flex items-center justify-between">
          {title && <h3 className="text-base font-semibold text-gray-100">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'px-6 py-4'}>
        {children}
      </div>
    </div>
  );
}
