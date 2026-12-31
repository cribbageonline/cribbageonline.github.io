import aboutParlorSceneImg from '../../assets/images/cribbage_about_parlor_scene_1798713093428.jpg';
import React from 'react';
import { SiteRoute } from '../../game/seo';

interface AboutPageProps {
  onPlayNow: () => void;
  onNavigate: (route: SiteRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onPlayNow, onNavigate }) => {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">About Cribbage Parlor</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] leading-tight [text-wrap:balance]">
          Built for Quiet, Authentic Card Play
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-4 max-w-2xl">
          Cribbage has endured since the 17th century because it balances warmth, rhythm, and sharp math. Cribbage Parlor brings that classic tabletop feeling to the browser without clutter, timers, or distractions.
        </p>
      </header>

      <figure className="my-10">
        <div className="rounded-2xl overflow-hidden border border-[#d4af37]/25 aspect-[16/9] bg-[#142c21]">
          <img
            src={aboutParlorSceneImg}
            alt="Quiet wood-paneled parlor library table with an emerald felt cribbage table, walnut board, brass banker lamp, and card deck"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <figcaption className="text-xs text-[#bcae94] mt-2.5">
          Inspired by classic wooden parlor tables, emerald baize felt, and unhurried evening games.
        </figcaption>
      </figure>

      <div className="space-y-10 text-[15px] leading-relaxed text-[#e4dcc9]">
        <section>
          <h2 className="font-display text-2xl font-semibold text-[#fdf8ef] mb-3">
            Our Craft &amp; Principles
          </h2>
          <p>
            Too many online card games bury the table under flashing pop-ups, artificial energy meters, and unreadable tiny cards. We set out to build the opposite: a legible, tactile parlor table that honors the traditional game.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-5 border-t border-white/10">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#e6c968]">Fair Shuffling</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Every deal draws from a fresh 52-card deck shuffled using the unbiased Fisher–Yates algorithm directly in your browser.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#e6c968]">Real Rules</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                Exact scoring order, instant 121-point stops, crib flush rules, His Heels, His Nobs, out-of-order pegging runs, and optional Muggins.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#e6c968]">Privacy First</h3>
              <p className="text-sm text-[#d4c9b2] mt-1.5">
                No account creation or personal tracking. Your preferences and match history stay exclusively on your own device.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#fdf8ef] mb-3">
            A Brief History of Cribbage
          </h2>
          <p>
            Cribbage is widely credited to English poet and courtier <strong>Sir John Suckling</strong> in the early 1600s, who adapted an earlier Tudor game called <em>Noddy</em> by adding the shared crib and expanding the counting board. Over four centuries it traveled the globe via sailors, families, and clubs, remaining one of the rare card games where players still keep score with wooden pegs instead of pen and paper.
          </p>
        </section>

        <section className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-5 text-sm">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('contact');
              }}
              className="text-[#e6c968] hover:underline underline-offset-4"
            >
              Contact &amp; Feedback
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="text-[#d9d0bd] hover:text-[#fdf8ef] hover:underline underline-offset-4"
            >
              Privacy Policy
            </a>
          </div>
          <button
            type="button"
            onClick={onPlayNow}
            className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
          >
            Play a Hand
          </button>
        </section>
      </div>
    </article>
  );
};
