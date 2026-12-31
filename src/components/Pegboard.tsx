import React, { useMemo } from 'react';
import { ASSETS } from '../assets';
import type { PlayerId } from '../lib/types';

interface PegboardProps {
  playerScore: number;
  playerPrevScore: number;
  cpuScore: number;
  cpuPrevScore: number;
  dealer: PlayerId;
  lastPegDelta?: { player: PlayerId; points: number; label: string; id: number } | null;
}

interface Point {
  x: number;
  y: number;
}

const BOARD_W = 1040;
const BOARD_H = 196;

/**
 * Computes exact SVG coordinates for holes 0 (start), 1..60 (upper left-to-right),
 * 61..120 (lower right-to-left), and 121 (gold-ringed finish hole at the left end).
 */
function getHoleCoord(hole: number, lane: 'player' | 'cpu'): Point {
  const clamped = Math.max(0, Math.min(121, hole));
  const laneOffset = lane === 'player' ? -13 : 13;

  // Starting staging holes (hole 0)
  if (clamped === 0) {
    return { x: 46, y: 66 + laneOffset };
  }

  // Finish hole 121 sits between the two ends on the left in brass splendor
  if (clamped === 121) {
    return { x: 46, y: 132 + (lane === 'player' ? -10 : 10) };
  }

  const startX = 96;
  const endX = 946;
  const spanX = endX - startX; // 850px across 12 groups of 5

  // Insert extra breathing room every 5 holes for brass street dividers
  const posAlongTrack = (indexInSixty: number): number => {
    const groupIdx = Math.floor(indexInSixty / 5); // 0..11
    const inGroup = indexInSixty % 5; // 0..4
    const groupWidth = spanX / 12; // ~70.83
    const innerStep = (groupWidth - 11) / 4; // 11px gap between 5-hole streets
    return groupIdx * groupWidth + inGroup * innerStep + 3;
  };

  if (clamped >= 1 && clamped <= 60) {
    const idx = clamped - 1;
    return {
      x: startX + posAlongTrack(idx),
      y: 66 + laneOffset,
    };
  }

  // 61..120 runs right-to-left on lower lane
  const idx = clamped - 61;
  return {
    x: endX - posAlongTrack(idx),
    y: 132 + laneOffset,
  };
}

export const Pegboard: React.FC<PegboardProps> = ({
  playerScore,
  playerPrevScore,
  cpuScore,
  cpuPrevScore,
  dealer,
  lastPegDelta,
}) => {
  const holes = useMemo(() => {
    const upper: number[] = [];
    const lower: number[] = [];
    for (let h = 1; h <= 60; h++) upper.push(h);
    for (let h = 61; h <= 120; h++) lower.push(h);
    return { upper, lower };
  }, []);

  const streetLabelsTop = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  const streetLabelsBottom = [65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120];

  const pFront = getHoleCoord(playerScore, 'player');
  const pBack = getHoleCoord(playerPrevScore, 'player');
  const cFront = getHoleCoord(cpuScore, 'cpu');
  const cBack = getHoleCoord(cpuPrevScore, 'cpu');

  const doubleSkunkX = (getHoleCoord(60, 'player').x + getHoleCoord(61, 'player').x) / 2;
  const skunkPos61 = getHoleCoord(61, 'player').x;
  const skunkPos91 = getHoleCoord(91, 'player').x;

  // Divider X positions after every 5 holes
  const topDividers = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(
    (h) => (getHoleCoord(h, 'player').x + getHoleCoord(h + 1, 'player').x) / 2
  );
  const bottomDividers = [65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115].map(
    (h) => (getHoleCoord(h, 'player').x + getHoleCoord(h + 1, 'player').x) / 2
  );

  return (
    <div className="w-full flex flex-col lg:flex-row items-stretch gap-3">
      {/* Player Score Plaque */}
      <div
        className={`flex lg:flex-col justify-between lg:justify-center items-center px-4 py-2.5 lg:w-36 shrink-0 rounded-xl walnut-panel transition-colors ${
          dealer === 'player' ? 'ring-1 ring-[#d4af37]/55' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-[#b91c1c] ring-1 ring-[#f6f1e6]/50 shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-medium tracking-wide text-[#f6f1e6]">
            You
          </span>
          {dealer === 'player' && (
            <span className="text-[11px] text-[#e6c968] font-medium ml-1">
              · Dealer
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2 lg:mt-1">
          <span className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
            {playerScore}
          </span>
          <span className="font-mono-tabular text-xs text-[#c8c1b1]">/121</span>
        </div>
        <div className="hidden lg:block h-5 mt-0.5">
          {lastPegDelta && lastPegDelta.player === 'player' && lastPegDelta.points > 0 && (
            <span
              key={lastPegDelta.id}
              className="inline-block font-mono-tabular text-xs text-[#e6c968] animate-score-pop"
            >
              +{lastPegDelta.points} pegged
            </span>
          )}
        </div>
      </div>

      {/* Main Walnut Switchback Pegboard SVG */}
      <div className="flex-1 min-w-0 rounded-xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.52)] border border-[#d4af37]/30 bg-[#23140e]">
        <svg
          viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
          className="w-full h-auto block"
          role="img"
          aria-label={`Cribbage pegboard: You have ${playerScore} points, CPU has ${cpuScore} points`}
        >
          <defs>
            <pattern
              id="walnutGrainPattern"
              patternUnits="userSpaceOnUse"
              width={BOARD_W}
              height={BOARD_H}
            >
              <image
                href={ASSETS.walnutWood}
                x="0"
                y="0"
                width={BOARD_W}
                height={BOARD_H}
                preserveAspectRatio="xMidYMid slice"
              />
            </pattern>
            <linearGradient id="boardBevel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,235,205,0.16)" />
              <stop offset="12%" stopColor="rgba(255,235,205,0)" />
              <stop offset="86%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
            </linearGradient>
            <linearGradient id="brassInlay" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#a68522" />
              <stop offset="50%" stopColor="#e6c968" />
              <stop offset="100%" stopColor="#a68522" />
            </linearGradient>
            <radialGradient id="pegCrimson" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#6b1010" />
            </radialGradient>
            <radialGradient id="pegIvory" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="60%" stopColor="#e5dcc8" />
              <stop offset="100%" stopColor="#9c917c" />
            </radialGradient>
            <radialGradient id="finishGold" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f5de89" />
              <stop offset="65%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#856918" />
            </radialGradient>
            <filter id="pegShadow" x="-60%" y="-60%" width="220%" height="220%">
              <feDropShadow dx="0" dy="2" stdDeviation="1.4" floodColor="#000000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* Oiled Walnut Body */}
          <rect x="0" y="0" width={BOARD_W} height={BOARD_H} fill="url(#walnutGrainPattern)" />
          <rect x="0" y="0" width={BOARD_W} height={BOARD_H} fill="rgba(18, 9, 5, 0.24)" />
          <rect x="0" y="0" width={BOARD_W} height={BOARD_H} fill="url(#boardBevel)" />

          {/* Subtle brass pinstripe router groove */}
          <rect
            x="10"
            y="10"
            width={BOARD_W - 20}
            height={BOARD_H - 20}
            rx="12"
            fill="none"
            stroke="url(#brassInlay)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Switchback brass channel track guiding 1..60 -> curved turn -> 61..120 */}
          <path
            d={`M ${getHoleCoord(1, 'player').x - 10} 66 L ${getHoleCoord(60, 'player').x + 12} 66 A 33 33 0 0 1 ${getHoleCoord(61, 'player').x + 12} 132 L ${getHoleCoord(120, 'player').x - 10} 132`}
            fill="none"
            stroke="#0e0704"
            strokeOpacity="0.34"
            strokeWidth="44"
            strokeLinecap="round"
          />
          <path
            d={`M ${getHoleCoord(1, 'player').x - 10} 66 L ${getHoleCoord(60, 'player').x + 12} 66 A 33 33 0 0 1 ${getHoleCoord(61, 'player').x + 12} 132 L ${getHoleCoord(120, 'player').x - 10} 132`}
            fill="none"
            stroke="#d4af37"
            strokeOpacity="0.32"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Brass 5-hole street dividers */}
          {topDividers.map((x, idx) => (
            <line
              key={`td-${idx}`}
              x1={x}
              y1={46}
              x2={x}
              y2={86}
              stroke="#d4af37"
              strokeOpacity="0.48"
              strokeWidth="1"
            />
          ))}
          {bottomDividers.map((x, idx) => (
            <line
              key={`bd-${idx}`}
              x1={x}
              y1={112}
              x2={x}
              y2={152}
              stroke="#d4af37"
              strokeOpacity="0.48"
              strokeWidth="1"
            />
          ))}

          {/* Double Skunk line at 61 & Skunk line at 91 */}
          <line
            x1={skunkPos61 + 7}
            y1={108}
            x2={skunkPos61 + 7}
            y2={156}
            stroke="#e6c968"
            strokeWidth="1.8"
          />
          <text
            x={Math.min(BOARD_W - 72, doubleSkunkX + 12)}
            y={174}
            textAnchor="end"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
            fill="#e6c968"
            opacity="0.92"
          >
            2× SKUNK (61)
          </text>

          <line
            x1={skunkPos91 + 7}
            y1={108}
            x2={skunkPos91 + 7}
            y2={156}
            stroke="#e6c968"
            strokeWidth="1.8"
          />
          <text
            x={skunkPos91 + 6}
            y={174}
            textAnchor="middle"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
            fill="#e6c968"
            opacity="0.92"
          >
            SKUNK (91)
          </text>

          {/* Street numeric labels */}
          {streetLabelsTop.map((num) => {
            const p = getHoleCoord(num, 'player');
            return (
              <text
                key={`sl-t-${num}`}
                x={p.x}
                y={34}
                textAnchor="middle"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill="#e5dcc8"
                opacity="0.72"
              >
                {num}
              </text>
            );
          })}
          {streetLabelsBottom.map((num) => {
            const p = getHoleCoord(num, 'cpu');
            if (num === 90) return null;
            return (
              <text
                key={`sl-b-${num}`}
                x={p.x}
                y={174}
                textAnchor="middle"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill="#e5dcc8"
                opacity="0.72"
              >
                {num}
              </text>
            );
          })}

          {/* Start Staging Holes (0) */}
          <text
            x={46}
            y={34}
            textAnchor="middle"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
            fill="#c8c1b1"
            opacity="0.78"
          >
            START
          </text>
          <circle cx={46} cy={66 - 13} r={4.2} fill="#0d0603" stroke="#7c5b43" strokeWidth="0.9" />
          <circle cx={46} cy={66 + 13} r={4.2} fill="#0d0603" stroke="#7c5b43" strokeWidth="0.9" />

          {/* Gold-ringed Finish Hole (121) */}
          <circle cx={46} cy={132} r={16} fill="#140a06" stroke="url(#finishGold)" strokeWidth="2.2" />
          <circle cx={46} cy={132} r={6.5} fill="#080402" stroke="#d4af37" strokeOpacity="0.65" strokeWidth="1" />
          <text
            x={46}
            y={174}
            textAnchor="middle"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
            fill="#e6c968"
          >
            121
          </text>

          {/* Upper Track Holes (1..60) */}
          {holes.upper.map((h) => {
            const pp = getHoleCoord(h, 'player');
            const cp = getHoleCoord(h, 'cpu');
            return (
              <g key={`u-${h}`}>
                <circle cx={pp.x} cy={pp.y} r={3.6} fill="#0a0503" stroke="#634632" strokeWidth="0.65" />
                <circle cx={cp.x} cy={cp.y} r={3.6} fill="#0a0503" stroke="#634632" strokeWidth="0.65" />
              </g>
            );
          })}

          {/* Lower Track Holes (61..120) */}
          {holes.lower.map((h) => {
            const pp = getHoleCoord(h, 'player');
            const cp = getHoleCoord(h, 'cpu');
            return (
              <g key={`l-${h}`}>
                <circle cx={pp.x} cy={pp.y} r={3.6} fill="#0a0503" stroke="#634632" strokeWidth="0.65" />
                <circle cx={cp.x} cy={cp.y} r={3.6} fill="#0a0503" stroke="#634632" strokeWidth="0.65" />
              </g>
            );
          })}

          {/* CPU Back & Front Pegs (Ivory) */}
          <g
            className="peg-marker"
            style={{ transform: `translate(${cBack.x}px, ${cBack.y}px)` }}
            filter="url(#pegShadow)"
          >
            <circle cx="0" cy="0" r="6" fill="url(#pegIvory)" stroke="#5c5342" strokeWidth="0.9" opacity="0.72" />
            <circle cx="-1.5" cy="-1.5" r="1.6" fill="#ffffff" opacity="0.7" />
          </g>
          <g
            className="peg-marker"
            style={{ transform: `translate(${cFront.x}px, ${cFront.y}px)` }}
            filter="url(#pegShadow)"
          >
            <circle cx="0" cy="0" r="7" fill="url(#pegIvory)" stroke="#3d352a" strokeWidth="1.1" />
            <circle cx="-1.8" cy="-1.8" r="2" fill="#ffffff" opacity="0.82" />
          </g>

          {/* Player Back & Front Pegs (Crimson) */}
          <g
            className="peg-marker"
            style={{ transform: `translate(${pBack.x}px, ${pBack.y}px)` }}
            filter="url(#pegShadow)"
          >
            <circle cx="0" cy="0" r="6" fill="url(#pegCrimson)" stroke="#4a0909" strokeWidth="0.9" opacity="0.76" />
            <circle cx="-1.5" cy="-1.5" r="1.6" fill="#fecaca" opacity="0.7" />
          </g>
          <g
            className="peg-marker"
            style={{ transform: `translate(${pFront.x}px, ${pFront.y}px)` }}
            filter="url(#pegShadow)"
          >
            <circle cx="0" cy="0" r="7" fill="url(#pegCrimson)" stroke="#2e0505" strokeWidth="1.1" />
            <circle cx="-1.8" cy="-1.8" r="2" fill="#fee2e2" opacity="0.85" />
          </g>
        </svg>
      </div>

      {/* CPU Score Plaque */}
      <div
        className={`flex lg:flex-col justify-between lg:justify-center items-center px-4 py-2.5 lg:w-36 shrink-0 rounded-xl walnut-panel transition-colors ${
          dealer === 'cpu' ? 'ring-1 ring-[#d4af37]/55' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-[#e5dcc8] ring-1 ring-[#18181b]/40 shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-medium tracking-wide text-[#f6f1e6]">
            CPU
          </span>
          {dealer === 'cpu' && (
            <span className="text-[11px] text-[#e6c968] font-medium ml-1">
              · Dealer
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2 lg:mt-1">
          <span className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
            {cpuScore}
          </span>
          <span className="font-mono-tabular text-xs text-[#c8c1b1]">/121</span>
        </div>
        <div className="hidden lg:block h-5 mt-0.5">
          {lastPegDelta && lastPegDelta.player === 'cpu' && lastPegDelta.points > 0 && (
            <span
              key={lastPegDelta.id}
              className="inline-block font-mono-tabular text-xs text-[#e5dcc8] animate-score-pop"
            >
              +{lastPegDelta.points} pegged
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
