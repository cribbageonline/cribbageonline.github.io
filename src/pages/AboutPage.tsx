import React from 'react';
import { ASSETS } from '../assets';
import type { RouteId } from '../lib/types';

interface AboutPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <article className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-14">
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs font-medium text-[#e6c968]">
          About Cribbage Parlor
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6] leading-tight">
          Built for Quiet, Honest Card Play
        </h1>
        <p className="text-base leading-relaxed text-[#c8c1b1]">
          Cribbage Parlor brings the calm focus of a wood-paneled English study
          table directly to your browser—free from intrusive pop-ups, accounts,
          or noisy gimmicks.
        </p>
      </header>

      <div className="rounded-2xl overflow-hidden border border-[#d4af37]/25 shadow-[0_20px_48px_rgba(0,0,0,0.48)]">
        <img
          src={ASSETS.aboutParlorScene}
          alt="Quiet English wood-paneled library study with emerald felt card table, walnut cribbage board, and brass banker lamp"
          referrerPolicy="no-referrer"
          className="w-full h-auto object-cover aspect-[16/9]"
        />
      </div>

      {/* Craft Principles */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#d4af37]/20 pt-10">
        <div className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#e6c968]">
            Fair Shuffling
          </h2>
          <p className="text-sm leading-relaxed text-[#c8c1b1]">
            Every round runs an unbiased Fisher-Yates shuffle backed by
            cryptographic browser randomness (<code>getRandomValues</code>) with
            rejection sampling—never scripted drama or rigged cuts.
          </p>
        </div>
        <div className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#e6c968]">
            Real Rules
          </h2>
          <p className="text-sm leading-relaxed text-[#c8c1b1]">
            From alternating deals and His Heels to the 5-card-only crib flush,
            mutual Go resets, instant 121 wins, and optional Muggins counting,
            every rule follows classic English play to the letter.
          </p>
        </div>
        <div className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#e6c968]">
            Privacy First
          </h2>
          <p className="text-sm leading-relaxed text-[#c8c1b1]">
            There are no user accounts, no tracking pixels, and no ad networks.
            Only your preferences and career match record live locally inside
            your own browser.
          </p>
        </div>
      </section>

      {/* Brief History */}
      <section className="max-w-3xl space-y-4 border-t border-[#d4af37]/20 pt-10">
        <h2 className="font-display text-3xl font-semibold text-[#f6f1e6]">
          A Brief History of Cribbage
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#c8c1b1]">
          Cribbage was created in the early 17th century by the English poet and
          courtier Sir John Suckling, evolving from an older game called Noddy.
          Suckling introduced the signature wooden pegboard to keep score and
          invented the dealer’s crib—giving both players a reason to weigh every
          discard carefully.
        </p>
        <p className="text-sm sm:text-base leading-relaxed text-[#c8c1b1]">
          Nearly four centuries later, the rules remain remarkably unchanged: a
          compact balance of arithmetic, memory, probability, and table
          etiquette played comfortably over tea or late-evening conversation.
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Sit Down at the Table
          </button>
        </div>
      </section>
    </article>
  );
};
