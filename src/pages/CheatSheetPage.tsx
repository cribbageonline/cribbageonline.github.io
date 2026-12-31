import React from 'react';
import { Printer } from 'lucide-react';
import { FAMOUS_HANDS } from '../data/content';
import type { RouteId } from '../lib/types';

interface CheatSheetPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

export const CheatSheetPage: React.FC<CheatSheetPageProps> = ({ onNavigate }) => {
  return (
    <article className="print-sheet max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d4af37]/25 pb-5">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#e6c968] print-accent">
            Cribbage Parlor · One-Page Quick Reference
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#f6f1e6]">
            Cribbage Scoring Cheat Sheet
          </h1>
          <p className="text-xs sm:text-sm text-[#c8c1b1]">
            First to 121 points · Skunk at 91 · Double Skunk at 61 · Ace always low
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print Cheat Sheet
        </button>
      </header>

      {/* Top 2-column Scoring Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#e6c968] print-accent">
            1. Pegging (Play to 31)
          </h2>
          <table className="w-full text-xs sm:text-sm border-y border-[#d4af37]/20">
            <tbody className="divide-y divide-[#d4af37]/12">
              <tr>
                <td className="py-2 pr-3 font-medium">His Heels (Starter Jack)</td>
                <td className="py-2 text-right font-mono-tabular">+2 dealer</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Count hits 15</td>
                <td className="py-2 text-right font-mono-tabular">+2</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Count hits 31 (no Go point)</td>
                <td className="py-2 text-right font-mono-tabular">+2</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Pair (2 of a kind)</td>
                <td className="py-2 text-right font-mono-tabular">+2</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Pair Royal (3 of a kind)</td>
                <td className="py-2 text-right font-mono-tabular">+6</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Double Pair Royal (4 of a kind)</td>
                <td className="py-2 text-right font-mono-tabular">+12</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Run of 3+ (any order)</td>
                <td className="py-2 text-right font-mono-tabular">1 / card</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Go / Last card under 31</td>
                <td className="py-2 text-right font-mono-tabular">+1</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#e6c968] print-accent">
            2. The Show (Hand &amp; Crib)
          </h2>
          <table className="w-full text-xs sm:text-sm border-y border-[#d4af37]/20">
            <tbody className="divide-y divide-[#d4af37]/12">
              <tr>
                <td className="py-2 pr-3 font-medium">Any combo summing to 15</td>
                <td className="py-2 text-right font-mono-tabular">+2 each</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Pair / 3-kind / 4-kind</td>
                <td className="py-2 text-right font-mono-tabular">+2 / +6 / +12</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Run of 3, 4, or 5</td>
                <td className="py-2 text-right font-mono-tabular">+3 / +4 / +5</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Double run (e.g. 4-5-5-6)</td>
                <td className="py-2 text-right font-mono-tabular">8 (3s) / 10 (4s)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Triple run (e.g. 4-4-4-5-6)</td>
                <td className="py-2 text-right font-mono-tabular">15</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Quadruple run (e.g. 6-7-7-8-8)</td>
                <td className="py-2 text-right font-mono-tabular">16 (+15s = 24)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Hand flush (4 / 5 suited)</td>
                <td className="py-2 text-right font-mono-tabular">+4 / +5</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Crib flush (5 suited ONLY)</td>
                <td className="py-2 text-right font-mono-tabular">+5 only</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">His Nobs (J matches starter suit)</td>
                <td className="py-2 text-right font-mono-tabular">+1</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      {/* Order of Play + Key Rules */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#d4af37]/20 pt-6">
        <div className="space-y-2 text-xs sm:text-sm text-[#c8c1b1] leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#e6c968] print-accent">
            3. Order of Play Each Round
          </h2>
          <ol className="space-y-1.5 list-decimal list-inside">
            <li>Deal 6 cards each, alternating (non-dealer first).</li>
            <li>Both players discard 2 cards to the dealer’s crib.</li>
            <li>Non-dealer cuts the starter card (+2 if Jack).</li>
            <li>Non-dealer leads Pegging to 31 (reset after 31 or Go).</li>
            <li>Count strictly in order: Non-dealer Hand → Dealer Hand → Crib.</li>
          </ol>
        </div>

        <div className="space-y-2 text-xs sm:text-sm text-[#c8c1b1] leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#e6c968] print-accent">
            4. Card Values &amp; Theory of 26
          </h2>
          <p>
            <strong className="text-[#f6f1e6]">Values:</strong> A = 1 · 2–10 = face value · J/Q/K = 10.
            Impossible Show scores: <strong>19, 25, 26, 27</strong>.
          </p>
          <p>
            <strong className="text-[#f6f1e6]">Par Holes:</strong> End of Deal 1 (Pone) = 17 ·
            Deal 2 (Dealer) = 43 · Deal 3 = 69 · Deal 4 = 95.
          </p>
          <p>
            <strong className="text-[#f6f1e6]">Top Leads:</strong> Never lead a 5. Prefer 4, 3, or a paired low card. Avoid leaving counts at 5, 11, or 21.
          </p>
        </div>
      </section>

      {/* Famous High Hands compact strip */}
      <section className="space-y-2 border-t border-[#d4af37]/20 pt-6">
        <h2 className="font-display text-xl font-semibold text-[#e6c968] print-accent">
          5. Benchmark High-Scoring Hands
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
          {FAMOUS_HANDS.map((h) => (
            <div key={h.score} className="py-1.5 border-b border-[#d4af37]/12">
              <strong className="text-[#f6f1e6]">{h.score}:</strong>{' '}
              <span className="font-mono-tabular text-[#c8c1b1]">{h.cards}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-[#d4af37]/20 pt-6 text-sm text-[#c8c1b1]">
        <span>Tip: Use your browser print dialog to save as a one-page PDF.</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 cursor-pointer"
          >
            Hand Calculator
          </button>
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="px-5 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] font-semibold transition-colors cursor-pointer"
          >
            Play Now
          </button>
        </div>
      </div>
    </article>
  );
};
