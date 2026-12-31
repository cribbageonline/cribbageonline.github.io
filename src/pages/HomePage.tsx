import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { ASSETS } from '../assets';
import { FAQ_ITEMS, HOME_FEATURES } from '../data/content';
import type { RouteId } from '../lib/types';

interface HomePageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

const FOUR_STEPS = [
  {
    num: '01',
    title: 'Cut for First Deal',
    body: 'Each player draws one card from the spread. Lower card (Ace low) deals first and claims the opening crib.',
  },
  {
    num: '02',
    title: 'Discard to the Crib',
    body: 'From six dealt cards, lay two into the dealer’s crib. Your four remaining cards become both your pegging and Show hand.',
  },
  {
    num: '03',
    title: 'Peg to Thirty-One',
    body: 'Alternate playing cards up to 31, pegging immediately for fifteens, thirty-ones, pairs, consecutive runs, and Go.',
  },
  {
    num: '04',
    title: 'Count the Show',
    body: 'Score strictly in order—non-dealer’s hand, dealer’s hand, and crib—using the shared starter card. First to 121 wins instantly.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-20 sm:space-y-24 pb-20">
      {/* Hero Split Section */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center gap-6">
            <div className="text-xs font-medium tracking-wide text-[#e6c968]">
              Classic Two-Player Card Game · Free · First to 121
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#f6f1e6]">
              Quiet English Cribbage, on Walnut and Baize
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#c8c1b1] max-w-xl">
              Deal a thoughtful match against a three-strength computer
              opponent on a classic 121-hole switchback pegboard. Every fifteen,
              run, flush, and His Nobs is scored with transparent card
              highlights—no accounts, no clutter, no rush.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('play', { restart: true })}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Play Free Now
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('how-to-play')}
                className="px-6 py-3 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-sm font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors whitespace-nowrap cursor-pointer"
              >
                Read the Rules
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#d4af37]/25 bg-[#1b100b] shadow-[0_22px_50px_rgba(0,0,0,0.48)]">
              <img
                src={ASSETS.heroTabletop}
                alt="Walnut cribbage board with brass and crimson pegs beside cream playing cards on emerald felt"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Inside the Game: 6-item feature grid */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#f6f1e6]">
            Inside the Game
          </h2>
          <p className="text-base text-[#c8c1b1] mt-3 leading-relaxed">
            Built for players who appreciate authentic tabletop rhythm, sharp
            expected-value play, and clean typography over distracting chrome.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 border-t border-[#d4af37]/20 pt-10">
          {HOME_FEATURES.map((feature, idx) => (
            <div key={feature.title} className="space-y-2.5 pb-6 border-b border-[#d4af37]/14">
              <div className="font-mono-tabular text-xs text-[#e6c968]">
                0{idx + 1}
              </div>
              <h3 className="font-display text-xl font-semibold text-[#f6f1e6]">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#c8c1b1]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Essential Tools & Quick References */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="rounded-2xl walnut-panel p-7 sm:p-10 space-y-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
              Tools for Serious Players
            </h2>
            <p className="text-sm sm:text-base text-[#c8c1b1] mt-2 leading-relaxed">
              Check tricky hands at game night, sharpen your discards daily, or
              print a crisp one-page rules card for your kitchen table.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#d4af37]/20 pt-7">
            <div className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#f6f1e6]">
                  Hand &amp; Crib Calculator
                </h3>
                <p className="text-sm text-[#c8c1b1] leading-relaxed">
                  Pick any four cards and a starter to verify 15s, pairs, runs,
                  flushes, and crib flush rules with interactive highlights.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
                >
                  Open Hand Calculator
                </button>
              </div>
            </div>

            <div className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#f6f1e6]">
                  Daily Discard Puzzle
                </h3>
                <p className="text-sm text-[#c8c1b1] leading-relaxed">
                  A fresh six-card puzzle every day, graded across all 46 unseen
                  starters to track your expected value streak.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('daily-puzzle')}
                  className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
                >
                  Solve Today’s Puzzle
                </button>
              </div>
            </div>

            <div className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#f6f1e6]">
                  Printable Cheat Sheet
                </h3>
                <p className="text-sm text-[#c8c1b1] leading-relaxed">
                  A clean, ink-friendly one-page reference card with pegging,
                  Show scoring, famous hands, and Theory of 26 milestones.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('cheat-sheet')}
                  className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
                >
                  Open Printable Sheet
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How to Play at a Glance: 4 steps + deal photo */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-[#d4af37]/25 bg-[#0e2e20] shadow-[0_18px_40px_rgba(0,0,0,0.42)]">
              <img
                src={ASSETS.howToPlayDeal}
                alt="Overhead flat-lay of a fanned Cribbage hand, four-card face-down crib, starter Jack, and walnut pegboard"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center gap-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#f6f1e6]">
                How to Play at a Glance
              </h2>
              <p className="text-sm sm:text-base text-[#c8c1b1] mt-2 leading-relaxed">
                Every round moves cleanly through four classic phases from cut
                to Show.
              </p>
            </div>

            <div className="space-y-5">
              {FOUR_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="grid grid-cols-[auto_1fr] gap-4 pb-4 border-b border-[#d4af37]/14 last:border-b-0"
                >
                  <span className="font-mono-tabular text-sm font-semibold text-[#e6c968] pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#f6f1e6]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#c8c1b1] mt-1 leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('how-to-play')}
                className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
              >
                Explore full scoring rules &amp; 24-point example
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Perfect 29-Point Hand & High Scores */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center gap-6">
            <div>
              <div className="text-xs font-medium text-[#e6c968] mb-2">
                Odds: 1 in 216,580 hands
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#f6f1e6]">
                The Legendary 29-Point Hand
              </h2>
              <p className="text-base text-[#c8c1b1] mt-3 leading-relaxed">
                Three fives and the Jack of the fourth suit, paired with the
                matching Five turned as the starter card, creates the highest
                possible score in Cribbage.
              </p>
            </div>

            <div className="border-y border-[#d4af37]/20 divide-y divide-[#d4af37]/12 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <span className="text-[#c8c1b1]">Eight 15s (four 5+J and four 5+5+5)</span>
                <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                  +16
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-[#c8c1b1]">Four Fives (six distinct pairs)</span>
                <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                  +12
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-[#c8c1b1]">His Nobs (J♣ matches 5♣ starter)</span>
                <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                  +1
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4 font-semibold text-[#f6f1e6]">
                <span>Total Perfect Hand</span>
                <span className="font-mono-tabular text-[#e6c968]">29</span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('strategy')}
                className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
              >
                Study discard matrices &amp; high-score strategy
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-[#d4af37]/25 bg-[#1b100b] shadow-[0_18px_40px_rgba(0,0,0,0.42)]">
              <img
                src={ASSETS.perfect29Hand}
                alt="Close-up of the perfect 29-point Cribbage hand: Five of Hearts, Five of Diamonds, Five of Spades, Jack of Clubs, and Five of Clubs starter"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#c8c1b1] mt-2">
              Quick answers before you cut for deal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="text-sm font-medium text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 pb-0.5 transition-colors cursor-pointer"
          >
            View all 10 questions
          </button>
        </div>

        <div className="border-t border-[#d4af37]/20 divide-y divide-[#d4af37]/15">
          {FAQ_ITEMS.slice(0, 4).map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  aria-expanded={open}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-display text-lg font-medium text-[#f6f1e6] group-hover:text-[#e6c968] transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#d4af37] shrink-0 transition-transform duration-150 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="pb-5 text-sm leading-relaxed text-[#c8c1b1] max-w-3xl">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="rounded-2xl walnut-panel p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#f6f1e6]">
              Ready to Cut for Deal?
            </h2>
            <p className="text-sm sm:text-base text-[#c8c1b1] leading-relaxed">
              The table is set, the brass pegs are polished, and the deck is
              freshly shuffled.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
          >
            Start a Free Game
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
