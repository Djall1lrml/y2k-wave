export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 600 600" className="hero-svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="hv-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffffff" />
            <stop offset=".35" stop-color="#c0c0c0" />
            <stop offset=".6" stop-color="#808080" />
            <stop offset="1" stop-color="#ffffff" />
          </linearGradient>
          <radialGradient id="hv-orb" cx=".35" cy=".3" r=".8">
            <stop offset="0" stop-color="#ffffff" />
            <stop offset=".45" stop-color="#c0c0c0" />
            <stop offset="1" stop-color="#4a4a4a" />
          </radialGradient>
          <pattern id="hv-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#808080" strokeWidth="1" opacity=".3" />
          </pattern>
        </defs>

        <rect width="600" height="600" fill="#f5f5f5" />
        <rect width="600" height="600" fill="url(#hv-grid)" />

        {/* chrome waves */}
        <path d="M0 400 Q75 320 150 400 T300 400 T450 400 T600 400" fill="none" stroke="url(#hv-chrome)" strokeWidth="14" />
        <path d="M0 440 Q75 360 150 440 T300 440 T450 440 T600 440" fill="none" stroke="#808080" strokeWidth="3" opacity=".6" />
        <path d="M0 470 Q75 390 150 470 T300 470 T450 470 T600 470" fill="none" stroke="#c0c0c0" strokeWidth="2" opacity=".6" />

        {/* orb */}
        <circle cx="300" cy="250" r="150" fill="none" stroke="#808080" strokeWidth="2" strokeDasharray="4 10" />
        <circle cx="300" cy="250" r="120" fill="url(#hv-orb)" stroke="#808080" strokeWidth="2" />
        <text x="300" y="268" textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontSize="48" fill="#000">Y2K</text>

        {/* labels and timestamp */}
        <text x="36" y="64" fontFamily="JetBrains Mono, Courier New, monospace" fontSize="18" fill="#4a4a4a">FIG.02 / WAVE SERIES</text>
        <text x="560" y="64" textAnchor="end" fontFamily="Arial, sans-serif" fontSize="30" fill="#000">★</text>
        <rect x="36" y="520" width="200" height="44" fill="#000" />
        <text x="136" y="549" textAnchor="middle" fontFamily="JetBrains Mono, Courier New, monospace" fontSize="20" fill="#ffffff">23:59:59</text>
        <text x="564" y="130" textAnchor="end" fontFamily="Arial, sans-serif" fontSize="22" fill="#808080">✦</text>
      </svg>
    </div>
  );
}