import React from 'react';
import { ASSETS } from '../assets';

/**
 * Custom editorial close-up illustration of glossy crimson and antique brass pegs
 * seated along the curved end of a dark American walnut cribbage board.
 */
export const PeggingIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#d4af37]/25 bg-[#1b100b] aspect-[4/3] shadow-[0_14px_30px_rgba(0,0,0,0.42)] ${className}`}
    >
      <svg
        viewBox="0 0 640 480"
        className="w-full h-full block"
        role="img"
        aria-label="Macro illustration of crimson and brass pegs inserted into curved walnut cribbage board holes"
      >
        <defs>
          <radialGradient id="macroLamp" cx="45%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#1e6143" />
            <stop offset="55%" stopColor="#0f3d2a" />
            <stop offset="100%" stopColor="#061b12" />
          </radialGradient>
          <pattern id="macroWalnut" patternUnits="userSpaceOnUse" width="640" height="480">
            <image href={ASSETS.walnutWood} width="640" height="480" preserveAspectRatio="xMidYMid slice" />
          </pattern>
          <linearGradient id="brassShaft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7a5e14" />
            <stop offset="35%" stopColor="#f0d57a" />
            <stop offset="68%" stopColor="#c49b26" />
            <stop offset="100%" stopColor="#614a0f" />
          </linearGradient>
          <linearGradient id="crimsonShaft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#590c0c" />
            <stop offset="35%" stopColor="#ef4444" />
            <stop offset="65%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#4a0707" />
          </linearGradient>
          <radialGradient id="brassTop" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff0b3" />
            <stop offset="55%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#6b5212" />
          </radialGradient>
          <radialGradient id="crimsonTop" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="55%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#4a0808" />
          </radialGradient>
          <filter id="softCast" x="-40%" y="-40%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Emerald baize backdrop */}
        <rect width="640" height="480" fill="url(#macroLamp)" />

        {/* Soft cast shadow of curved walnut board */}
        <path
          d="M -40 165 L 405 165 A 135 135 0 0 1 405 435 L -40 435 Z"
          fill="#000000"
          opacity="0.52"
          filter="url(#softCast)"
          transform="translate(10, 18)"
        />

        {/* Curved walnut board slab */}
        <path
          d="M -40 155 L 395 155 A 135 135 0 0 1 395 425 L -40 425 Z"
          fill="url(#macroWalnut)"
          stroke="#6b442a"
          strokeWidth="3"
        />
        {/* Brass inlay curve */}
        <path
          d="M -40 175 L 390 175 A 115 115 0 0 1 390 405 L -40 405"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
          strokeOpacity="0.58"
        />

        {/* Curved lane divider */}
        <path
          d="M -40 290 L 385 290"
          fill="none"
          stroke="#d4af37"
          strokeWidth="1.2"
          strokeOpacity="0.32"
        />

        {/* Drilled holes along upper track & curve */}
        {[
          [80, 212], [140, 212], [200, 212], [260, 212], [320, 212],
          [80, 250], [140, 250], [200, 250], [260, 250], [320, 250],
          [385, 216], [440, 240], [468, 290], [440, 340], [385, 364],
          [320, 368], [260, 368], [200, 368], [140, 368], [80, 368],
          [320, 330], [260, 330], [200, 330], [140, 330], [80, 330],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <ellipse cx={cx} cy={cy} rx="11" ry="8" fill="#090402" stroke="#5a3b26" strokeWidth="1.4" />
            <ellipse cx={cx} cy={cy + 1.5} rx="8" ry="5" fill="#030101" />
          </g>
        ))}

        {/* Brass street divider mark */}
        <line x1="230" y1="192" x2="230" y2="270" stroke="#e6c968" strokeWidth="2.2" strokeOpacity="0.58" />
        <line x1="230" y1="312" x2="230" y2="390" stroke="#e6c968" strokeWidth="2.2" strokeOpacity="0.58" />

        {/* Peg 1: Back crimson peg */}
        <g transform="translate(140, 212)">
          <ellipse cx="14" cy="4" rx="22" ry="9" fill="#000000" opacity="0.4" />
          <path d="M -8 0 L -11 -78 L 11 -78 L 8 0 Z" fill="url(#crimsonShaft)" />
          <ellipse cx="0" cy="-78" rx="14" ry="8.5" fill="url(#crimsonTop)" />
          <ellipse cx="0" cy="-84" rx="12" ry="7" fill="url(#crimsonTop)" />
        </g>

        {/* Peg 2: Front crimson peg leading the turn */}
        <g transform="translate(320, 212)">
          <ellipse cx="16" cy="5" rx="25" ry="10" fill="#000000" opacity="0.45" />
          <path d="M -9 0 L -12 -96 L 12 -96 L 9 0 Z" fill="url(#crimsonShaft)" />
          <ellipse cx="0" cy="-96" rx="15" ry="9" fill="url(#crimsonTop)" />
          <ellipse cx="0" cy="-104" rx="13" ry="7.5" fill="url(#crimsonTop)" />
        </g>

        {/* Peg 3: Brass peg curving past 60 */}
        <g transform="translate(440, 240)">
          <ellipse cx="16" cy="5" rx="24" ry="9.5" fill="#000000" opacity="0.42" />
          <path d="M -8.5 0 L -11.5 -88 L 11.5 -88 L 8.5 0 Z" fill="url(#brassShaft)" />
          <ellipse cx="0" cy="-88" rx="14.5" ry="8.5" fill="url(#brassTop)" />
          <ellipse cx="0" cy="-95" rx="12.5" ry="7" fill="url(#brassTop)" />
        </g>

        {/* Peg 4: Back brass peg */}
        <g transform="translate(260, 250)">
          <ellipse cx="14" cy="4" rx="22" ry="8.5" fill="#000000" opacity="0.38" />
          <path d="M -8 0 L -10.5 -74 L 10.5 -74 L 8 0 Z" fill="url(#brassShaft)" />
          <ellipse cx="0" cy="-74" rx="13.5" ry="8" fill="url(#brassTop)" />
          <ellipse cx="0" cy="-80" rx="11.5" ry="6.5" fill="url(#brassTop)" />
        </g>
      </svg>
    </div>
  );
};
