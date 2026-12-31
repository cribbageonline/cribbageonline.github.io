import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ASSETS } from '../assets';
import { PeggingIllustration } from '../components/PeggingIllustration';
import {
  DISCARD_MATRIX_OPP_CRIB,
  DISCARD_MATRIX_OWN_CRIB,
  FAMOUS_HANDS,
} from '../data/content';
import type { RouteId } from '../lib/types';

interface StrategyPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

export const StrategyPage: React.FC<StrategyPageProps> = ({ onNavigate }) => {
  return (
    <article className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs font-medium text-[#e6c968]">
          Winning Principles &amp; Expected Value
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6] leading-tight">
          High-Score Cribbage Strategy
        </h1>
        <p className="text-base leading-relaxed text-[#c8c1b1]">
          Skilled Cribbage separates itself in three places: choosing the right
          two discards, refusing to hand away free pegging points, and knowing
          when to play defense past hole 91.
        </p>
      </header>

      {/* Two-card discard matrix */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
          The 2-Card Discard Matrix
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-xl walnut-panel p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#e6c968]">
              When It Is Your Crib
            </h3>
            <p className="text-xs text-[#c8c1b1]">
              Build synergy—your two discards score alongside two unknown cards
              from your opponent and the starter.
            </p>
            <div className="divide-y divide-[#d4af37]/14 text-sm">
              {DISCARD_MATRIX_OWN_CRIB.map((row) => (
                <div key={row.cards} className="py-3 space-y-1">
                  <div className="font-mono-tabular font-semibold text-[#f6f1e6]">
                    {row.cards}
                  </div>
                  <p className="text-xs text-[#c8c1b1] leading-relaxed">
                    {row.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl walnut-panel p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#f6f1e6]">
              When It Is Your Opponent’s Crib
            </h3>
            <p className="text-xs text-[#c8c1b1]">
              Play baulk—widen the rank gap, break suits, and never gift fives
              unless keeping a monster hand.
            </p>
            <div className="divide-y divide-[#d4af37]/14 text-sm">
              {DISCARD_MATRIX_OPP_CRIB.map((row) => (
                <div key={row.cards} className="py-3 space-y-1">
                  <div className="font-mono-tabular font-semibold text-[#f6f1e6]">
                    {row.cards}
                  </div>
                  <p className="text-xs text-[#c8c1b1] leading-relaxed">
                    {row.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pegging Offense & Defense with close-up pegboard illustration */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
            Pegging Offense &amp; Defense
          </h2>
          <ul className="space-y-4 text-sm leading-relaxed text-[#c8c1b1]">
            <li>
              <strong className="text-[#f6f1e6]">Never lead a 5.</strong> Ten-value
              cards make up nearly a third of the deck (16 of 52), so leading a 5
              invites an immediate 15 for 2.
            </li>
            <li>
              <strong className="text-[#f6f1e6]">Lead from pairs of low cards.</strong>{' '}
              Leading a 4 when holding a second 4 lets you trap an opponent’s
              pair for a 6-point pair royal—while keeping the count safe from
              15 on a 10.
            </li>
            <li>
              <strong className="text-[#f6f1e6]">Avoid counts of 5, 11, and 21.</strong>{' '}
              Leaving 5 or 21 gifts a 15 or 31 to any ten-card; leaving 11 lets
              your opponent score 15 with any 4.
            </li>
            <li>
              <strong className="text-[#f6f1e6]">Save Aces and 2s for late Go.</strong>{' '}
              Low cards steal extra Go and 31 points at the end of every series
              and are priceless in close endgames.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6">
          <PeggingIllustration />
        </div>
      </section>

      {/* Famous High-Scoring Hands with 29-hand photo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="rounded-xl overflow-hidden border border-[#d4af37]/25 shadow-[0_14px_32px_rgba(0,0,0,0.42)]">
            <img
              src={ASSETS.perfect29Hand}
              alt="Perfect 29-point Cribbage hand of three fives, Jack of Clubs, and Five of Clubs starter"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover aspect-[4/3]"
            />
          </div>
          <p className="text-xs text-[#c8c1b1] mt-3 leading-relaxed">
            The 29-point hand: three 5s and the Jack matching the cut 5.
            Remember 19, 25, 26, and 27 are all mathematically impossible.
          </p>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
          <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
            Famous High-Scoring Hands
          </h2>
          <div className="border-t border-[#d4af37]/20 divide-y divide-[#d4af37]/14">
            {FAMOUS_HANDS.map((hand) => (
              <div key={hand.score} className="py-4 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-semibold text-[#e6c968]">
                    {hand.score}
                  </span>
                  <span className="font-mono-tabular text-xs text-[#f6f1e6]">
                    {hand.cards}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#c8c1b1] leading-relaxed">
                  {hand.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Theory of 26 / Endgame */}
      <section className="rounded-2xl walnut-panel p-7 sm:p-10 space-y-5">
        <div className="text-xs font-medium text-[#e6c968]">Endgame Framework</div>
        <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
          The Theory of 26
        </h2>
        <p className="text-sm sm:text-base text-[#c8c1b1] leading-relaxed max-w-3xl">
          Across a full deal, the dealer averages roughly 16 points (pegging,
          hand, and crib combined) while the non-dealer averages about 10—a
          total pace of <strong className="text-[#f6f1e6]">26 points per pair of deals</strong>.
          Track your seat on each street to decide whether to play pure
          offense or lock down defense:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-[#d4af37]/20 pt-5 text-sm">
          <div>
            <div className="font-mono-tabular text-xl font-semibold text-[#e6c968]">17</div>
            <div className="text-xs text-[#c8c1b1] mt-1">End of Deal 1 (Pone)</div>
          </div>
          <div>
            <div className="font-mono-tabular text-xl font-semibold text-[#e6c968]">43</div>
            <div className="text-xs text-[#c8c1b1] mt-1">End of Deal 2 (Dealer)</div>
          </div>
          <div>
            <div className="font-mono-tabular text-xl font-semibold text-[#e6c968]">69</div>
            <div className="text-xs text-[#c8c1b1] mt-1">End of Deal 3 (Mid-board)</div>
          </div>
          <div>
            <div className="font-mono-tabular text-xl font-semibold text-[#e6c968]">95</div>
            <div className="text-xs text-[#c8c1b1] mt-1">End of Deal 4 (Final stretch)</div>
          </div>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Test Strategy Against Expert AI
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </article>
  );
};
