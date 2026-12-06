export default function RobotMascot({ size = 56, animate = false, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animate ? 'animate-float-slow' : ''} ${className}`}
      aria-label="MeetFlow AI Robot Mascot"
    >
      <defs>
        <radialGradient id="mf-body-grad" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="45%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>
        <linearGradient id="mf-head-grad" x1="20" y1="22" x2="100" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="55%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
        <linearGradient id="mf-visor-grad" x1="30" y1="42" x2="90" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="mf-gloss" x1="32" y1="43" x2="65" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="mf-shadow" x="10" y="10" width="100" height="106" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#1D4ED8" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Soft floor shadow */}
      <ellipse cx="60" cy="109" rx="28" ry="6" fill="#3B82F6" fillOpacity="0.16" />

      <g filter="url(#mf-shadow)">
        {/* Antenna stem & glowing orb */}
        <rect x="57" y="13" width="6" height="14" rx="3" fill="#60A5FA" />
        <circle cx="60" cy="12" r="6" fill="#38BDF8" />
        <circle cx="58" cy="10" r="2" fill="#FFFFFF" fillOpacity="0.85" />

        {/* Ear pods */}
        <rect x="16" y="47" width="10" height="22" rx="5" fill="url(#mf-body-grad)" />
        <rect x="94" y="47" width="10" height="22" rx="5" fill="url(#mf-body-grad)" />

        {/* Main 3D rounded head */}
        <rect x="23" y="25" width="74" height="58" rx="22" fill="url(#mf-head-grad)" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Visor */}
        <rect x="31" y="39" width="58" height="32" rx="14" fill="url(#mf-visor-grad)" />
        <path d="M35 43C43 40 77 40 85 43C85 47 72 51 54 51C39 51 35 47 35 43Z" fill="url(#mf-gloss)" />

        {/* Friendly glowing eyes */}
        <circle cx="46" cy="54" r="5.5" fill="#38BDF8" />
        <circle cx="44.5" cy="52" r="2" fill="#E0F2FE" />
        <circle cx="74" cy="54" r="5.5" fill="#38BDF8" />
        <circle cx="72.5" cy="52" r="2" fill="#E0F2FE" />

        {/* Warm smile */}
        <path d="M53 62C56 65 64 65 67 62" stroke="#7DD3FC" strokeWidth="2.6" strokeLinecap="round" />

        {/* Compact body */}
        <rect x="36" y="85" width="48" height="19" rx="9.5" fill="url(#mf-body-grad)" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="60" cy="94.5" r="4" fill="#BAE6FD" />
      </g>
    </svg>
  );
}
