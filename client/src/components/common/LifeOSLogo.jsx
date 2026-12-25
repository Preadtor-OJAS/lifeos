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
            <stop offset="0%" stopColor="#1F2833" />
            <stop offset="100%" stopColor="#0B0C10" />
          </linearGradient>

          {/* Primary Orbit Gradient (White → Electric Cyan → Muted Cyan) */}
          <linearGradient id="lifeos-orbit-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#66FCF1" />
            <stop offset="100%" stopColor="#45A29E" />
          </linearGradient>

          {/* Secondary Orbit Gradient (Cool Grey → Secondary Cyan) */}
          <linearGradient id="lifeos-orbit-secondary" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C5C6C7" />
            <stop offset="100%" stopColor="#45A29E" />
          </linearGradient>

          {/* Central Core Glow */}
          <radialGradient id="lifeos-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#66FCF1" />
            <stop offset="100%" stopColor="#45A29E" stopOpacity="0" />
          </radialGradient>

          {/* Outer Border Stroke Gradient */}
          <linearGradient id="lifeos-border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C5C6C7" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#45A29E" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Squircle Base */}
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
          stroke="#45A29E"
          strokeWidth="1"
          strokeDasharray="2 2"
          strokeOpacity="0.5"
        />

        {/* Primary Elliptical Orbit */}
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

        {/* Counter Orbit */}
        <ellipse
          cx="20"
          cy="20"
          rx="13.5"
          ry="6.5"
          transform="rotate(40 20 20)"
          stroke="url(#lifeos-orbit-secondary)"
          strokeWidth="1.3"
          strokeOpacity="0.8"
          strokeDasharray="18 4"
        />

        {/* Node 1: Top (Tasks - Electric Cyan) */}
        <circle cx="20" cy="9" r="2.3" fill="#66FCF1" />
        <circle cx="20" cy="9" r="3.9" stroke="#66FCF1" strokeWidth="0.7" strokeOpacity="0.4" />

        {/* Node 2: Bottom-Right (Expenses - Muted Cyan) */}
        <circle cx="31" cy="26" r="2.1" fill="#45A29E" />
        <circle cx="31" cy="26" r="3.5" stroke="#45A29E" strokeWidth="0.7" strokeOpacity="0.4" />

        {/* Node 3: Bottom-Left (Reminders - Crisp White) */}
        <circle cx="9" cy="26" r="2.1" fill="#FFFFFF" />
        <circle cx="9" cy="26" r="3.5" stroke="#C5C6C7" strokeWidth="0.7" strokeOpacity="0.35" />

        {/* Central Intelligent Core */}
        <circle cx="20" cy="20" r="5" fill="url(#lifeos-core-glow)" />
        <circle cx="20" cy="20" r="2.5" fill="#FFFFFF" />
        <circle cx="20" cy="20" r="1.1" fill="#0B0C10" />
      </svg>

      {showWordmark && (
        <div>
          <span className="text-lg font-bold tracking-tight text-white flex items-center">
            Life<span className="text-[#66FCF1]">OS</span>
          </span>
          <span className="block text-[10px] text-[#C5C6C7]/75 font-medium tracking-wider uppercase">
            AI Personal Assistant
          </span>
        </div>
      )}
    </div>
  );
}
