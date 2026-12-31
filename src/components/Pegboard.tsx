import React from 'react';
import { DOUBLE_SKUNK_THRESHOLD, SKUNK_THRESHOLD, WINNING_SCORE } from '../game/cribbage';
import { PegState, PlayerId } from '../game/types';

interface PegboardProps {
  playerPegs: PegState;
  cpuPegs: PegState;
  dealer: PlayerId;
  lastScorer?: { player: PlayerId; points: number; label: string } | null;
  playerPeggingTotal?: number;
  cpuPeggingTotal?: number;
}

interface HoleCoord {
  x: number;
  y: number;
}

/**
 * Generates coordinates for a classic two-row switchback cribbage board:
 * - Track goes left-to-right for holes 1..60 on the upper lane
 * - Sweeps smoothly down and returns right-to-left for holes 61..120 on the lower lane
 * - Hole 0 sits just left of hole 1 (start peg slot)
 * - Hole 121 sits at the left end of the return lane (Finish hole)
 */
function getHoleCoord(hole: number, lane: 'player' | 'cpu'): HoleCoord {
  const clamped = Math.max(0, Math.min(WINNING_SCORE, hole));
  const startX = 76;
  const endX = 1094;
  const playableWidth = endX - startX;
  const stepX = playableWidth / 59; // 60 holes per row (indices 0..59)

  // Slight extra gap every 5 holes like a real parlor cribbage board!
  const groupOffset = (col: number) => Math.floor(col / 5) * 3.5 - 20;

  const upperCenterY = 38;
  const lowerCenterY = 98;
  const laneDelta = lane === 'player' ? -8.5 : 8.5;

  if (clamped === 0) {
    return { x: 42, y: upperCenterY + laneDelta };
  }

  if (clamped === WINNING_SCORE) {
    return { x: 40, y: lowerCenterY };
  }

  if (clamped <= 60) {
    const col = clamped - 1;
    const x = startX + col * stepX * 0.94 + groupOffset(col) + 20;
    return { x, y: upperCenterY + laneDelta };
  }

  // Return lane 61..120 goes right-to-left
  const colFromRight = clamped - 61; // 0 => right end (hole 61), 59 => left end (hole 120)
  const mirroredCol = 59 - colFromRight;
  const x = startX + mirroredCol * stepX * 0.94 + groupOffset(mirroredCol) + 20;
  return { x, y: lowerCenterY - laneDelta };
}

function getStreetLabelCoord(hole: number): { x: number; y: number } {
  const p = getHoleCoord(hole, 'player');
  const c = getHoleCoord(hole, 'cpu');
  const midY = (p.y + c.y) / 2;
  return { x: p.x, y: hole <= 60 ? midY - 21 : midY + 26 };
}

export const Pegboard: React.FC<PegboardProps> = ({
  playerPegs,
  cpuPegs,
  dealer,
  lastScorer,
}) => {
  const holes = Array.from({ length: 120 }, (_, i) => i + 1);
  const labelHoles = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120];

  const pFront = getHoleCoord(playerPegs.front, 'player');
  const pBack = getHoleCoord(playerPegs.back, 'player');
  const cFront = getHoleCoord(cpuPegs.front, 'cpu');
  const cBack = getHoleCoord(cpuPegs.back, 'cpu');

  const doubleSkunkPos = getHoleCoord(DOUBLE_SKUNK_THRESHOLD, 'player');
  const skunkPos = getHoleCoord(SKUNK_THRESHOLD, 'player');

  return (
    <section
      aria-label="Cribbage Pegboard"
      className="w-full walnut-board-bg rounded-xl border border-[#7c563a]/60 shadow-[0_12px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,232,192,0.18)] px-3 py-2 sm:px-4 sm:py-2.5"
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Player Score Plaque */}
        <div className="shrink-0 min-w-[74px] sm:min-w-[96px] flex flex-col">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#f2e8d5]/85">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[#dc2626] ring-1 ring-[#fca5a5]/70 shadow-sm shrink-0"
            />
            <span className="whitespace-nowrap">You</span>
            {dealer === 'player' && (
              <span className="text-[#e6c968] text-[10px] whitespace-nowrap">· D</span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[26px] leading-tight font-mono font-semibold text-[#fdf8ef] tabular-nums">
              {playerPegs.front}
            </span>
            <span className="text-[11px] font-mono text-[#d6c2a5]/70 tabular-nums">/121</span>
          </div>
          <span className="text-[10px] text-[#e6c968] min-h-[14px] leading-tight truncate max-w-[96px]">
            {lastScorer?.player === 'player' ? `+${lastScorer.points} pegged` : '\u00A0'}
          </span>
        </div>

        {/* Classic 121-Hole Wooden SVG Track */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <svg
            viewBox="0 0 1132 136"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Cribbage pegboard: You have ${playerPegs.front} points, Computer has ${cpuPegs.front} points. First to 121 wins.`}
          >
            <defs>
              <radialGradient id="pegRedGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ff7b7b" />
                <stop offset="48%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </radialGradient>
              <radialGradient id="pegIvoryGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="52%" stopColor="#e5dcc8" />
                <stop offset="100%" stopColor="#9d8e75" />
              </radialGradient>
              <radialGradient id="finishGold" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#1b110c" />
                <stop offset="68%" stopColor="#382317" />
                <stop offset="100%" stopColor="#d4af37" />
              </radialGradient>
              <filter id="pegShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="1.4" stdDeviation="1.3" floodColor="#000000" floodOpacity="0.65" />
              </filter>
            </defs>

            {/* Inlaid brass groove border */}
            <rect
              x="6"
              y="6"
              width="1120"
              height="124"
              rx="18"
              fill="rgba(18, 9, 5, 0.24)"
              stroke="rgba(212, 175, 55, 0.28)"
              strokeWidth="1.2"
            />

            {/* Subtle serpentine brass divider curve connecting 60 -> 61 */}
            <path
              d="M 1066 38 C 1104 38, 1104 98, 1066 98"
              fill="none"
              stroke="rgba(212, 175, 55, 0.26)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Start slots */}
            <line
              x1="58"
              y1="20"
              x2="58"
              y2="56"
              stroke="rgba(212, 175, 55, 0.3)"
              strokeWidth="1"
            />
            <text
              x="42"
              y="18"
              textAnchor="middle"
              fill="rgba(235, 214, 176, 0.65)"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              Start
            </text>
            <circle cx={42} cy={38 - 8.5} r={3.6} fill="#160c07" stroke="rgba(212,175,55,0.28)" strokeWidth="0.7" />
            <circle cx={42} cy={38 + 8.5} r={3.6} fill="#160c07" stroke="rgba(212,175,55,0.28)" strokeWidth="0.7" />

            {/* Double Skunk line at 61 & Skunk line at 91 */}
            <line
              x1={doubleSkunkPos.x + 8}
              y1="78"
              x2={doubleSkunkPos.x + 8}
              y2="117"
              stroke="rgba(212, 175, 55, 0.55)"
              strokeWidth="1.3"
            />
            <line
              x1={skunkPos.x + 8}
              y1="78"
              x2={skunkPos.x + 8}
              y2="117"
              stroke="rgba(212, 175, 55, 0.72)"
              strokeWidth="1.6"
            />
            <text
              x={skunkPos.x + 8}
              y="74"
              textAnchor="middle"
              fill="rgba(230, 201, 104, 0.85)"
              fontSize="8.5"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Skunk (91)
            </text>

            {/* Center hairline divider between upper and lower lane */}
            <line
              x1="70"
              y1="68"
              x2="1046"
              y2="68"
              stroke="rgba(212, 175, 55, 0.16)"
              strokeWidth="1"
            />

            {/* 5-hole street separators */}
            {labelHoles.map((h) => {
              const p = getHoleCoord(h, 'player');
              const c = getHoleCoord(h, 'cpu');
              const topY = Math.min(p.y, c.y) - 5;
              const botY = Math.max(p.y, c.y) + 5;
              const offsetX = h <= 60 ? 6.5 : -6.5;
              if (h === 60 || h === 120) return null;
              return (
                <line
                  key={`sep-${h}`}
                  x1={p.x + offsetX}
                  y1={topY}
                  x2={p.x + offsetX}
                  y2={botY}
                  stroke="rgba(212, 175, 55, 0.2)"
                  strokeWidth="0.9"
                />
              );
            })}

            {/* Recessed Holes (Player & CPU) */}
            {holes.map((h) => {
              const pCoord = getHoleCoord(h, 'player');
              const cCoord = getHoleCoord(h, 'cpu');
              return (
                <g key={h}>
                  <circle
                    cx={pCoord.x}
                    cy={pCoord.y}
                    r={3.5}
                    fill="#140b06"
                    stroke="rgba(212, 175, 55, 0.2)"
                    strokeWidth="0.65"
                  />
                  <circle
                    cx={cCoord.x}
                    cy={cCoord.y}
                    r={3.5}
                    fill="#140b06"
                    stroke="rgba(212, 175, 55, 0.2)"
                    strokeWidth="0.65"
                  />
                </g>
              );
            })}

            {/* Finish Hole 121 */}
            <circle
              cx={40}
              cy={98}
              r={7.5}
              fill="url(#finishGold)"
              stroke="#e6c968"
              strokeWidth="1.8"
            />
            <text
              x="40"
              y="120"
              textAnchor="middle"
              fill="#e6c968"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              121
            </text>

            {/* Numeric street markings every 5 holes */}
            {labelHoles.map((h) => {
              const pos = getStreetLabelCoord(h);
              const isSkunkNeighbor = h === 90;
              return (
                <text
                  key={`lbl-${h}`}
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  fill={isSkunkNeighbor ? '#e6c968' : 'rgba(235, 214, 176, 0.68)'}
                  fontSize="8.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {h}
                </text>
              );
            })}

            {/* Back Pegs (smaller, softer sheen showing previous score) */}
            <g
              style={{
                transform: `translate(${pBack.x}px, ${pBack.y}px)`,
                transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              filter="url(#pegShadow)"
            >
              <circle r="4.9" fill="url(#pegRedGrad)" opacity="0.78" stroke="#fecaca" strokeWidth="0.7" />
              <title>You — Back peg: {playerPegs.back}</title>
            </g>

            <g
              style={{
                transform: `translate(${cBack.x}px, ${cBack.y}px)`,
                transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              filter="url(#pegShadow)"
            >
              <circle r="4.9" fill="url(#pegIvoryGrad)" opacity="0.78" stroke="#ffffff" strokeWidth="0.7" />
              <title>CPU — Back peg: {cpuPegs.back}</title>
            </g>

            {/* Front Pegs (gleaming active leader pegs) */}
            <g
              style={{
                transform: `translate(${pFront.x}px, ${pFront.y}px)`,
                transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              filter="url(#pegShadow)"
            >
              <circle r="6.2" fill="url(#pegRedGrad)" stroke="#fef2f2" strokeWidth="1.1" />
              <circle cx="-1.6" cy="-1.6" r="1.4" fill="rgba(255,255,255,0.65)" />
              <title>You — Score: {playerPegs.front}</title>
            </g>

            <g
              style={{
                transform: `translate(${cFront.x}px, ${cFront.y}px)`,
                transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              filter="url(#pegShadow)"
            >
              <circle r="6.2" fill="url(#pegIvoryGrad)" stroke="#fffdf7" strokeWidth="1.1" />
              <circle cx="-1.6" cy="-1.6" r="1.4" fill="rgba(255,255,255,0.85)" />
              <title>CPU — Score: {cpuPegs.front}</title>
            </g>
          </svg>
        </div>

        {/* CPU Score Plaque */}
        <div className="shrink-0 min-w-[74px] sm:min-w-[96px] flex flex-col items-end">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#f2e8d5]/85">
            {dealer === 'cpu' && (
              <span className="text-[#e6c968] text-[10px] whitespace-nowrap">D ·</span>
            )}
            <span className="whitespace-nowrap">CPU</span>
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[#e5dcc8] ring-1 ring-white/70 shadow-sm shrink-0"
            />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[26px] leading-tight font-mono font-semibold text-[#fdf8ef] tabular-nums">
              {cpuPegs.front}
            </span>
            <span className="text-[11px] font-mono text-[#d6c2a5]/70 tabular-nums">/121</span>
          </div>
          <span className="text-[10px] text-[#e6c968] min-h-[14px] leading-tight truncate max-w-[96px] text-right">
            {lastScorer?.player === 'cpu' ? `+${lastScorer.points} pegged` : '\u00A0'}
          </span>
        </div>
      </div>
    </section>
  );
};
