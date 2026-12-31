import heroParlorImg from '../../assets/images/cribbage_hero_parlor_1798712496554.jpg';
import howToPlayDealImg from '../../assets/images/cribbage_how_to_play_deal_1798713091972.jpg';
import perfectHand29Img from '../../assets/images/cribbage_perfect_hand_29_1798713093132.jpg';
import React from 'react';
import { SiteRoute } from '../../game/seo';
import { PlayerStats } from '../../game/types';

interface HomePageProps {
  stats: PlayerStats;
  onPlayNow: () => void;
  onNavigate: (route: SiteRoute) => void;
}

const FEATURES = [
  {
    num: '01',
    title: 'Authentic 121-Hole Walnut Pegboard',
    body: 'Track every point on a classic switchback wooden board featuring dual front and back pegs, 5-hole brass dividers, a double-skunk line at 61, and a skunk line at 91.',
  },
  {
    num: '02',
    title: 'Three Smart Computer Opponents',
    body: 'Practice freely on Relaxed, enjoy balanced parlor games on Standard, or challenge Expert—powered by exact 46-card expected value discard math and defensive pegging.',
  },
  {
    num: '03',
    title: 'Interactive Hand & Crib Breakdowns',
    body: 'During the Show, hover or tap any scoring combination—fifteens, pairs, double runs, flushes, or His Nobs—to illuminate the exact cards responsible on the table.',
  },
  {
    num: '04',
    title: 'Optional Muggins & Discard Hints',
    body: 'Turn on classic manual counting (Muggins) to sharpen your eye or request an instant expected-value discard suggestion while learning what to toss into the crib.',
  },
  {
    num: '05',
    title: 'Keyboard Controls & Subtle Sound',
    body: 'Play effortlessly with mouse, touch, or keyboard shortcuts (1–6 to select cards, Space or Enter to advance) paired with synthesized felt slides and wooden peg clicks.',
  },
  {
    num: '06',
    title: 'Private Career Ledger',
    body: 'No login required. Your wins, losses, skunks given, double skunks, highest hand, highest crib, and best winning streak stay saved right inside your own browser.',
  },
];

const QUICK_STEPS = [
  {
    step: '01. Cut & Deal',
    text: 'Both players cut a card—lowest deals first. Each receives 6 cards and discards 2 face-down to form the dealer’s 4-card crib.',
  },
  {
    step: '02. Turn the Starter',
    text: 'The non-dealer cuts the deck to reveal the shared starter card. Turn up a Jack and the dealer immediately pegs 2 points (His Heels).',
  },
  {
    step: '03. Peg to Thirty-One',
    text: 'Alternate playing cards to reach up to 31, scoring on the fly for 15, 31, pairs, trips, runs of 3 or more, and Go / last card.',
  },
  {
    step: '04. Show & Count',
    text: 'Count strictly in order: non-dealer’s hand, dealer’s hand, then dealer’s crib. First player to reach 121 stops play immediately and wins.',
  },
];

const FAQ_PREVIEW = [
  {
    q: 'Is Cribbage Parlor completely free to play?',
    a: 'Yes. You can play unlimited matches in your browser with no signup, no downloads, and no coins or paywalls.',
  },
  {
    q: 'What is the highest possible score in one hand?',
    a: 'The legendary 29-point hand: three fives and a Jack matching the suit of the fourth five turned as the starter card.',
  },
  {
    q: 'Why do players say "19" for a zero-point hand?',
    a: 'It is mathematically impossible to score 19 points in a single Cribbage hand, so players traditionally call zero points "nineteen."',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ stats, onPlayNow, onNavigate }) => {
  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm text-[#e6c968] tracking-wide mb-3">
              Classic two-player card &amp; pegboard game
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.06] tracking-tight text-[#fdf8ef] [text-wrap:balance]">
              Play Classic Cribbage Online — Free &amp; Unhurried
            </h1>
            <p className="text-[15px] sm:text-base text-[#dcd2bf] leading-relaxed mt-5 max-w-xl">
              Step into a quiet green-felt parlor built around a handcrafted 121-hole walnut pegboard. Cut for the deal, peg to thirty-one, practice high-scoring discards, and master every rule from His Heels to the 29-point hand.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPlayNow}
                className="px-7 py-3 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm sm:text-base font-semibold hover:bg-[#e6c968] transition-colors shadow-[0_10px_24px_rgba(0,0,0,0.38)] whitespace-nowrap"
              >
                Play Cribbage Now
              </button>
              <a
                href="#how-to-play"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('how-to-play');
                }}
                className="text-sm text-[#e5dac4] hover:text-[#e6c968] underline underline-offset-4 decoration-white/25 hover:decoration-[#e6c968]/60 transition-colors py-2 whitespace-nowrap"
              >
                Read how to play
              </a>
            </div>

            <div className="mt-9 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#cfc6b3] tabular-nums">
              <span>
                Your record <strong className="font-mono text-[#fdf8ef]">{stats.wins}–{stats.losses}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                High hand <strong className="font-mono text-[#fdf8ef]">{stats.highestHand}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Skunks <strong className="font-mono text-[#fdf8ef]">{stats.skunksGiven}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>No signup needed</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#d4af37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.55)] min-h-[280px] lg:min-h-[440px] bg-[#182f23]">
            <img
              src={heroParlorImg}
              alt="Handcrafted walnut wooden cribbage board with brass and crimson pegs beside playing cards on green baize felt"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081d14]/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-[#f6f1e6]">
              <div>
                <div className="font-display text-lg font-medium">First to 121 Wins</div>
                <div className="text-xs text-[#dfd5c1]">Complete pegging, crib flush, and His Nobs</div>
              </div>
              <div className="font-mono text-xs text-[#e6c968] tabular-nums shrink-0">
                Skunk &lt; 91
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT'S INSIDE THIS GAME */}
      <section className="border-t border-white/10 bg-black/15">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Inside the game</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
              Everything Needed for Authentic Cribbage
            </h2>
            <p className="text-sm sm:text-base text-[#d4c9b2] leading-relaxed mt-3">
              Every traditional rule of two-player six-card Cribbage is implemented accurately, paired with quiet visual tools that make learning and sharp play equally enjoyable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 mt-12">
            {FEATURES.map((f) => (
              <div key={f.num} className="border-t border-[#d4af37]/25 pt-5">
                <span className="font-mono text-xs text-[#e6c968] tabular-nums">{f.num}</span>
                <h3 className="font-display text-xl font-semibold text-[#fdf8ef] mt-2">
                  {f.title}
                </h3>
                <p className="text-sm text-[#d4c9b2] leading-relaxed mt-2">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW TO PLAY AT A GLANCE */}
      <section className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#d4af37]/25 shadow-[0_20px_50px_rgba(0,0,0,0.45)] bg-[#142c21] aspect-[4/3]">
                <img
                  src={howToPlayDealImg}
                  alt="Overhead view of a cribbage deal on green felt showing player hand, wooden board, starter Jack, and crib stack"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Step-by-step overview</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
                How to Play Cribbage in Four Simple Phases
              </h2>

              <div className="mt-7 space-y-5">
                {QUICK_STEPS.map((item) => (
                  <div key={item.step} className="pb-4 border-b border-white/10 last:border-b-0">
                    <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">
                      {item.step}
                    </h3>
                    <p className="text-sm text-[#d4c9b2] leading-relaxed mt-1">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <a
                  href="#how-to-play"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('how-to-play');
                  }}
                  className="text-sm font-medium text-[#e6c968] hover:underline underline-offset-4"
                >
                  Open the complete rules &amp; scoring chart →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW TO ACHIEVE HIGH SCORES / THE 29-POINT HAND */}
      <section className="border-t border-white/10 bg-black/15">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Achieve higher scores</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
                Chasing Big Hands — From 16-Point Double Runs to the Legendary 29
              </h2>
              <p className="text-sm sm:text-base text-[#d4c9b2] leading-relaxed mt-4">
                Every Cribbage player dreams of the perfect 29-point hand: holding three fives and the Jack matching the suit of the fourth five cut as the starter card. The odds are roughly 1 in 216,580 deals, yet understanding <em>why</em> it scores 29 unlocks how to score big on every hand.
              </p>

              <div className="mt-6 border-t border-white/10 divide-y divide-white/10 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <span className="text-[#e8e0cf]">Four 5s + Jack (eight combinations totaling 15)</span>
                  <span className="font-mono text-[#e6c968] tabular-nums">+16</span>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <span className="text-[#e8e0cf]">Four 5s of a kind (six pairs)</span>
                  <span className="font-mono text-[#e6c968] tabular-nums">+12</span>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <span className="text-[#e8e0cf]">His Nobs (J♣ matching starter 5♣ suit)</span>
                  <span className="font-mono text-[#e6c968] tabular-nums">+1</span>
                </div>
                <div className="flex justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-[#fdf8ef]">Perfect hand total</span>
                  <span className="font-mono text-[#e6c968] tabular-nums">29 pts</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-5 text-sm">
                <a
                  href="#strategy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('strategy');
                  }}
                  className="font-medium text-[#e6c968] hover:underline underline-offset-4"
                >
                  Explore winning strategy →
                </a>
                <a
                  href="#glossary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('glossary');
                  }}
                  className="text-[#d9d0bd] hover:text-[#fdf8ef] hover:underline underline-offset-4"
                >
                  Browse the glossary
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-2xl overflow-hidden border border-[#d4af37]/30 shadow-[0_20px_50px_rgba(0,0,0,0.45)] bg-[#142c21] aspect-[4/3]">
                <img
                  src={perfectHand29Img}
                  alt="Perfect 29-point Cribbage hand showing three fives (hearts, diamonds, spades), Jack of clubs, and five of clubs starter card"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ PREVIEW + FINAL CTA */}
      <section className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Common questions</p>
              <h2 className="font-display text-3xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
                Quick Answers Before You Deal
              </h2>
              <p className="text-sm text-[#d4c9b2] mt-3 leading-relaxed">
                New to the crib or wondering how our scoring engine works? Browse the full FAQ anytime.
              </p>
              <a
                href="#faq"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('faq');
                }}
                className="inline-block mt-5 text-sm font-medium text-[#e6c968] hover:underline underline-offset-4"
              >
                Read all frequently asked questions →
              </a>
            </div>

            <div className="lg:col-span-7 divide-y divide-white/10">
              {FAQ_PREVIEW.map((item) => (
                <div key={item.q} className="py-5 first:pt-0">
                  <h3 className="font-display text-lg font-semibold text-[#fdf8ef]">
                    {item.q}
                  </h3>
                  <p className="text-sm text-[#d4c9b2] leading-relaxed mt-1.5">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 rounded-2xl border border-[#d4af37]/30 bg-[#0d2d20] px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef]">
                Ready to Peg to 121?
              </h2>
              <p className="text-sm sm:text-base text-[#d4c9b2] mt-1.5 max-w-xl">
                Cut the deck right now—no account, no timer pressure, just classic Cribbage at your own pace.
              </p>
            </div>
            <button
              type="button"
              onClick={onPlayNow}
              className="px-7 py-3 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm sm:text-base font-semibold hover:bg-[#e6c968] transition-colors shrink-0 whitespace-nowrap"
            >
              Start a Free Game
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
