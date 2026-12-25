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
    <div className={`bg-[#1F2833]/50 backdrop-blur-md border border-[var(--border)] rounded-2xl shadow-xl shadow-black/30 ${className}`}>
      {(title || action) && (
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          {title && <h3 className="text-base font-semibold text-white tracking-tight">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'px-6 py-4'}>
        {children}
      </div>
    </div>
  );
}
