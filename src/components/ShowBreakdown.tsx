import React, { useMemo, useState } from 'react';
import { ActiveShowState } from '../game/types';
import { PlayingCard } from './PlayingCard';

interface ShowBreakdownProps {
  show: ActiveShowState;
  onSubmitClaim: (claimed: number) => void;
  onContinue: () => void;
  continueLabel: string;
  isGameWinning?: boolean;
}

const VALID_SCORES = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 28, 29,
];

export const ShowBreakdown: React.FC<ShowBreakdownProps> = ({
  show,
  onSubmitClaim,
  onContinue,
  continueLabel,
  isGameWinning = false,
}) => {
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [claimInput, setClaimInput] = useState<number>(0);

  const activeHighlightIds = useMemo(() => {
    if (show.awaitingClaim || !hoveredItemId) return new Set<string>();
    const found = show.result.items.find((i) => i.id === hoveredItemId);
    return new Set(found ? found.cardIds : []);
  }, [hoveredItemId, show.awaitingClaim, show.result.items]);

  const anyHighlighted = activeHighlightIds.size > 0;

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl bg-[#0e2d21]/95 border border-[#d4af37]/35 shadow-[0_18px_46px_rgba(0,0,0,0.55)] p-5 sm:p-6 animate-card-enter">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/10">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#fdf8ef]">
            {show.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#cfc6b3] mt-0.5">
            {show.awaitingClaim
              ? 'Count the hand plus starter card, then enter your total.'
              : show.isCrib
                ? 'Crib flush requires all 5 cards to share the same suit.'
                : 'Select or hover any scoring line below to highlight the cards.'}
          </p>
        </div>

        {!show.awaitingClaim && (
          <div className="flex items-baseline gap-1.5 shrink-0">
            <span className="text-xs text-[#cfc6b3]">Total</span>
            <span className="font-mono text-3xl font-semibold text-[#e6c968] tabular-nums">
              {show.result.total}
            </span>
            <span className="text-xs text-[#cfc6b3]">
              {show.result.total === 1 ? 'pt' : 'pts'}
            </span>
          </div>
        )}
      </div>

      {/* Cards Row: 4 Hand/Crib cards + Starter card */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 py-5">
        <div className="flex items-center gap-2 sm:gap-3">
          {show.handCards.map((card) => (
            <PlayingCard
              key={card.id}
              card={card}
              size="lg"
              highlighted={activeHighlightIds.has(card.id)}
              dimmed={anyHighlighted && !activeHighlightIds.has(card.id)}
            />
          ))}
        </div>

        <div className="h-16 w-px bg-[#d4af37]/30 mx-1 hidden sm:block" aria-hidden="true" />

        <div className="flex flex-col items-center gap-1">
          <PlayingCard
            card={show.starter}
            size="lg"
            starterBadge
            highlighted={activeHighlightIds.has(show.starter.id)}
            dimmed={anyHighlighted && !activeHighlightIds.has(show.starter.id)}
          />
          <span className="text-[11px] text-[#e6c968]/90 font-medium">Starter</span>
        </div>
      </div>

      {/* Muggins Manual Counting Input */}
      {show.awaitingClaim ? (
        <div className="pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-sm text-[#e8e0cf]">Your claimed total:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setClaimInput((v) => Math.max(0, v - 1))}
                aria-label="Decrease claimed score"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-[#fdf8ef] font-mono text-lg transition-colors"
              >
                −
              </button>
              <span className="w-12 text-center font-mono text-2xl font-semibold text-[#e6c968] tabular-nums">
                {claimInput}
              </span>
              <button
                type="button"
                onClick={() => setClaimInput((v) => Math.min(29, v + 1))}
                aria-label="Increase claimed score"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-[#fdf8ef] font-mono text-lg transition-colors"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5 mb-5">
            {VALID_SCORES.map((val) => {
              const active = claimInput === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setClaimInput(val)}
                  className={`h-9 rounded-md font-mono text-xs sm:text-sm tabular-nums transition-colors ${
                    active
                      ? 'bg-[#d4af37] text-[#1a1308] font-semibold'
                      : 'bg-white/8 text-[#f2e8d5] hover:bg-white/16'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onSubmitClaim(claimInput)}
              className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
            >
              Claim {claimInput} {claimInput === 1 ? 'Point' : 'Points'}
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-3 border-t border-white/10">
          {show.mugginsOutcome && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-black/25 border border-[#d4af37]/30 text-sm text-[#f5ebd4]">
              {show.mugginsOutcome.message}
            </div>
          )}

          {show.result.items.length === 0 ? (
            <div className="py-3 text-sm text-[#cfc6b3] text-center">
              Nineteen! (Zero points in this hand — no combination of cards scores 19.)
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 mb-5">
              {show.result.items.map((item) => {
                const isActive = hoveredItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHoveredItemId(item.id)}
                    onMouseLeave={() => setHoveredItemId(null)}
                    onFocus={() => setHoveredItemId(item.id)}
                    onBlur={() => setHoveredItemId(null)}
                    onClick={() => setHoveredItemId((curr) => (curr === item.id ? null : item.id))}
                    className={`px-3 py-1.5 rounded-md text-xs sm:text-sm transition-colors flex items-center gap-2 ${
                      isActive
                        ? 'bg-[#d4af37] text-[#1a1308] font-medium'
                        : 'bg-white/8 text-[#f2e8d5] hover:bg-white/14'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        isActive ? 'text-[#1a1308]' : 'text-[#e6c968]'
                      }`}
                    >
                      +{item.points}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#bcae94]">
              {isGameWinning ? 'Winning score reached.' : 'Press Space or Enter to continue.'}
            </span>
            <button
              type="button"
              onClick={onContinue}
              className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
            >
              {continueLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
