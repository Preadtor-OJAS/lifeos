/**
 * LifeOSLogo Component
 * Premium geometric mark featuring an intelligent core, interconnected neural nodes, and planetary orbit.
 */

export default function LifeOSLogo({ size = 36, className = '', showWordmark = false }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 hover:scale-105"
      >
        <defs>
          {/* Background Squircle Gradient */}
          <linearGradient id="lifeos-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Primary Orbit Gradient */}
          <linearGradient id="lifeos-orbit-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>

          {/* Secondary Orbit Gradient */}
          <linearGradient id="lifeos-orbit-secondary" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>

          {/* Central Core Glow */}
          <radialGradient id="lifeos-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#c7d2fe" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>

          {/* Outer Border Stroke Gradient */}
          <linearGradient id="lifeos-border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#312e81" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Squircle Base with Glow Shadow */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill="url(#lifeos-bg)"
          stroke="url(#lifeos-border)"
          strokeWidth="1.2"
        />

        {/* Ambient Neural Connector Web */}
        <path
          d="M20 9 L20 20 L9 26 M20 20 L31 26"
          stroke="#4f46e5"
          strokeWidth="1"
          strokeDasharray="2 2"
          strokeOpacity="0.6"
        />

        {/* Primary Elliptical Orbit (Tilted 35 deg) */}
        <ellipse
          cx="20"
          cy="20"
          rx="13.5"
          ry="6.5"
          transform="rotate(-30 20 20)"
          stroke="url(#lifeos-orbit-primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Counter Orbit (Tilted -45 deg) */}
        <ellipse
          cx="20"
          cy="20"
          rx="13.5"
          ry="6.5"
          transform="rotate(40 20 20)"
          stroke="url(#lifeos-orbit-secondary)"
          strokeWidth="1.3"
          strokeOpacity="0.75"
          strokeDasharray="18 4"
        />

        {/* Node 1: Top (Tasks - Indigo) */}
        <circle cx="20" cy="9" r="2.4" fill="#818cf8" />
        <circle cx="20" cy="9" r="4" stroke="#818cf8" strokeWidth="0.8" strokeOpacity="0.4" />

        {/* Node 2: Bottom-Right (Expenses - Electric Cyan Accent) */}
        <circle cx="31" cy="26" r="2.2" fill="#06b6d4" />
        <circle cx="31" cy="26" r="3.6" stroke="#06b6d4" strokeWidth="0.8" strokeOpacity="0.4" />

        {/* Node 3: Bottom-Left (Reminders - Violet Accent) */}
        <circle cx="9" cy="26" r="2.2" fill="#a855f7" />
        <circle cx="9" cy="26" r="3.6" stroke="#a855f7" strokeWidth="0.8" strokeOpacity="0.4" />

        {/* Central Intelligent Core (Radiant Star & Node) */}
        <circle cx="20" cy="20" r="5" fill="url(#lifeos-core-glow)" />
        <circle cx="20" cy="20" r="2.5" fill="#ffffff" />
        <circle cx="20" cy="20" r="1.2" fill="#6366f1" />
      </svg>

      {showWordmark && (
        <div>
          <span className="text-lg font-bold tracking-tight text-white flex items-center">
            Life<span className="text-accent-400">OS</span>
          </span>
          <span className="block text-[10px] text-gray-400 font-medium tracking-wide uppercase">
            AI Personal Assistant
          </span>
        </div>
      )}
    </div>
  );
}
