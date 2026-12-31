import React, { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ASSETS } from '../assets';
import { PlayingCard } from '../components/PlayingCard';
import { makeCard } from '../lib/cards';
import { scoreHand } from '../lib/scoring';
import type { RouteId } from '../lib/types';

interface HowToPlayPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

const EXAMPLE_HAND = [
  makeCard(6, 'H'),
  makeCard(7, 'C'),
  makeCard(7, 'D'),
  makeCard(8, 'S'),
];
const EXAMPLE_STARTER = makeCard(8, 'H');

export const HowToPlayPage: React.FC<HowToPlayPageProps> = ({ onNavigate }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const exampleBreakdown = useMemo(
    () => scoreHand(EXAMPLE_HAND, EXAMPLE_STARTER, false),
    []
  );

  const activeIds = useMemo(() => {
    const id = hoveredId || pinnedId;
    if (!id) return new Set<string>();
    const found = exampleBreakdown.items.find((it) => it.id === id);
    return new Set(found ? found.cardIds : []);
  }, [exampleBreakdown.items, hoveredId, pinnedId]);

  return (
    <article className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      {/* Page Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-medium text-[#e6c968]">
            Complete Rules Reference · Classic 6-Card Cribbage
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6] leading-tight">
            How to Play Cribbage
          </h1>
          <p className="text-base leading-relaxed text-[#c8c1b1]">
            Two players race around a 121-hole wooden pegboard by making
            fifteens, pairs, runs, and flushes—first during the lively play to
            31, then in the Show.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#d4af37]/25 shadow-[0_14px_32px_rgba(0,0,0,0.42)]">
            <img
              src={ASSETS.howToPlayDeal}
              alt="Overhead view of a classic Cribbage deal with crib, starter Jack, and board"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </header>

      {/* Card Values & Order of Play */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-[#d4af37]/20 pt-10">
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#f6f1e6]">
            Card Values
          </h2>
          <p className="text-sm leading-relaxed text-[#c8c1b1]">
            Cribbage uses a standard 52-card deck. For counting to 15 and 31:
          </p>
          <div className="border-y border-[#d4af37]/18 divide-y divide-[#d4af37]/12 text-sm">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#f6f1e6]">Ace (A)</span>
              <span className="font-mono-tabular text-[#e6c968]">1 (always low)</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#f6f1e6]">Number cards (2–10)</span>
              <span className="font-mono-tabular text-[#e6c968]">Face value</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#f6f1e6]">Jack, Queen, King (J, Q, K)</span>
              <span className="font-mono-tabular text-[#e6c968]">10 each</span>
            </div>
          </div>
          <p className="text-xs text-[#c8c1b1]">
            For runs and cutting, ranks stay strictly in order: A-2-3-4-5-6-7-8-9-10-J-Q-K (runs never wrap from K to A).
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#f6f1e6]">
            Cut, Deal &amp; His Heels
          </h2>
          <ol className="space-y-3 text-sm leading-relaxed text-[#c8c1b1]">
            <li>
              <strong className="text-[#f6f1e6]">1. Cut for deal:</strong> Each
              player draws one card. Lower rank deals first; ties re-cut. The
              deal alternates every round.
            </li>
            <li>
              <strong className="text-[#f6f1e6]">2. Deal 6 &amp; discard 2:</strong>{' '}
              Deal six cards each, starting with the non-dealer (pone). Both
              players discard two cards face-down to form the dealer’s 4-card crib.
            </li>
            <li>
              <strong className="text-[#f6f1e6]">3. Cut for starter:</strong> The
              non-dealer cuts the remaining 40-card deck to turn one shared
              starter card. If it is a Jack, the dealer immediately pegs{' '}
              <span className="text-[#e6c968] font-medium">+2 (“His Heels”)</span>.
            </li>
          </ol>
        </div>
      </section>

      {/* Pegging Scoring Table */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
          Pegging Scoring (The Play to 31)
        </h2>
        <p className="text-sm text-[#c8c1b1] max-w-3xl leading-relaxed">
          Non-dealer leads first. Players alternate laying cards while calling
          the running total without exceeding 31. Points are pegged immediately
          when each card hits the table.
        </p>
        <div className="overflow-x-auto border-y border-[#d4af37]/20">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#c8c1b1] border-b border-[#d4af37]/15">
              <tr>
                <th className="py-3 pr-4 font-medium">Play</th>
                <th className="py-3 pr-4 font-medium">Rule</th>
                <th className="py-3 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d4af37]/12 text-[#f6f1e6]">
              <tr>
                <td className="py-3 pr-4 font-medium">Fifteen</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Bring the running count to exactly 15.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+2</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Thirty-One</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Bring the count to exactly 31 (count resets; no extra Go point).</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+2</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Pair</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Match the rank of the immediately preceding card.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+2</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Pair Royal</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Three consecutive cards of the same rank.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+6</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Double Pair Royal</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Four consecutive cards of the same rank.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+12</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Run of 3 or more</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Last 3+ cards form consecutive ranks in any order without duplicates.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">1 per card</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Go / Last Card</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Last card played under 31 when opponent cannot play legally.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+1</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Show Scoring Table */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
          The Show Scoring Table
        </h2>
        <p className="text-sm text-[#c8c1b1] max-w-3xl leading-relaxed">
          Count strictly in order: <strong className="text-[#f6f1e6]">non-dealer’s hand</strong>,{' '}
          <strong className="text-[#f6f1e6]">dealer’s hand</strong>, then{' '}
          <strong className="text-[#f6f1e6]">dealer’s crib</strong>. The starter
          card counts with every hand, and the game stops immediately if any
          count reaches 121.
        </p>
        <div className="overflow-x-auto border-y border-[#d4af37]/20">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#c8c1b1] border-b border-[#d4af37]/15">
              <tr>
                <th className="py-3 pr-4 font-medium">Combination</th>
                <th className="py-3 pr-4 font-medium">Details</th>
                <th className="py-3 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d4af37]/12 text-[#f6f1e6]">
              <tr>
                <td className="py-3 pr-4 font-medium">Fifteen</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Each distinct subset of cards summing to 15.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+2 each</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Pair</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Two of a kind (+2), three (+6), four (+12).</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+2 each</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Run</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Longest consecutive sequence of 3+ cards, multiplied for duplicate ranks.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">1 per card</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Flush (Hand)</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">All 4 hand cards share one suit (+4), or all 5 with starter (+5).</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+4 / +5</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Flush (Crib Rule)</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">A 4-card flush does NOT score in the crib—only all 5 cards matching.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+5 only</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">His Nobs</td>
                <td className="py-3 pr-4 text-[#c8c1b1]">Jack in hand or crib matching the starter card’s suit.</td>
                <td className="py-3 text-right font-mono-tabular text-[#e6c968]">+1</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Live 24-Point Example Hand */}
      <section className="rounded-2xl baize-surface border border-[#d4af37]/28 p-6 sm:p-8 space-y-6 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-[#e6c968] mb-1">
              Interactive Breakdown
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
              Live 24-Point Example Hand
            </h2>
          </div>
          <div className="font-mono-tabular text-3xl font-semibold text-[#e6c968]">
            {exampleBreakdown.total} pts
          </div>
        </div>

        <p className="text-sm text-[#c8c1b1] max-w-2xl">
          Here is the classic double-double run: 6♥, 7♣, 7♦, 8♠ with the 8♥
          starter. Hover or tap any scoring line below to illuminate the exact
          cards contributing to those points.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 py-2">
          {EXAMPLE_HAND.map((card) => (
            <PlayingCard
              key={card.id}
              card={card}
              size="lg"
              highlighted={activeIds.has(card.id)}
            />
          ))}
          <div className="w-px h-24 bg-[#d4af37]/30 mx-1 hidden sm:block" aria-hidden="true" />
          <div className="flex flex-col items-center gap-1.5">
            <PlayingCard
              card={EXAMPLE_STARTER}
              size="lg"
              highlighted={activeIds.has(EXAMPLE_STARTER.id)}
            />
            <span className="text-[11px] text-[#e6c968]">Starter</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {exampleBreakdown.items.map((item) => {
            const isActive = hoveredId === item.id || pinnedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setPinnedId((cur) => (cur === item.id ? null : item.id))}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#d4af37]/25 text-[#f6f1e6] ring-1 ring-[#e6c968]'
                    : 'bg-[#082418]/75 text-[#f6f1e6] hover:bg-[#165239]/60'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                  +{item.points}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Try It at the Table
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </article>
  );
};
