import React from 'react';
import { DAILY_KEY, PREFERENCES_KEY, STATS_KEY } from '../lib/storage';

export const PrivacyPage: React.FC = () => (
  <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-8">
    <header className="space-y-3 border-b border-[#d4af37]/20 pb-6">
      <div className="text-xs font-medium text-[#e6c968]">Legal &amp; Privacy</div>
      <h1 className="font-display text-4xl font-semibold text-[#f6f1e6]">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#c8c1b1]">Plain-English summary · No tracking</p>
    </header>

    <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#c8c1b1]">
      <p>
        Cribbage Parlor is built to be played privately without creating an
        account. We do not collect your name, email address, location, gameplay
        telemetry, or advertising identifiers.
      </p>
      <p>
        All game preferences (AI difficulty, Muggins mode, and sound mute state),
        your personal career match record, and your Daily Discard Puzzle streak
        remain solely inside your own web browser’s local storage. Clearing your
        browser data or clicking “Reset Career Record” inside the Record modal
        removes your match history permanently.
      </p>
      <p>
        We do not embed third-party analytics trackers, social share widgets, or
        advertising networks. The only external network request made by the page
        is loading display and body fonts (Fraunces, DM Sans, and IBM Plex Mono)
        from Google Fonts.
      </p>
    </div>
  </article>
);

export const TermsPage: React.FC = () => (
  <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-8">
    <header className="space-y-3 border-b border-[#d4af37]/20 pb-6">
      <div className="text-xs font-medium text-[#e6c968]">Legal &amp; Privacy</div>
      <h1 className="font-display text-4xl font-semibold text-[#f6f1e6]">
        Terms of Use
      </h1>
      <p className="text-sm text-[#c8c1b1]">Plain-English summary</p>
    </header>

    <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#c8c1b1]">
      <p>
        Cribbage Parlor is offered free of charge for personal, recreational
        play and learning. No real-money wagering, prizes, or gambling features
        are included or permitted.
      </p>
      <p>
        All rules, calculators, strategy guides, and scoring explanations are
        provided for educational enjoyment. While we take great care to
        implement traditional 6-card Cribbage scoring accurately, the site is
        provided “as is” without warranties of any kind.
      </p>
      <p>
        You may freely enjoy and share links to Cribbage Parlor, provided you do
        not misrepresent the source or attempt to disrupt service for other
        visitors.
      </p>
    </div>
  </article>
);

export const CookiesPage: React.FC = () => (
  <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-8">
    <header className="space-y-3 border-b border-[#d4af37]/20 pb-6">
      <div className="text-xs font-medium text-[#e6c968]">Legal &amp; Privacy</div>
      <h1 className="font-display text-4xl font-semibold text-[#f6f1e6]">
        Cookie &amp; Storage Notice
      </h1>
      <p className="text-sm text-[#c8c1b1]">Zero tracking cookies · Three local keys</p>
    </header>

    <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#c8c1b1]">
      <p>
        Cribbage Parlor sets <strong className="text-[#f6f1e6]">no HTTP cookies</strong>{' '}
        for tracking, advertising, or analytics. Instead, it saves your settings
        and progress strictly on your device using three browser{' '}
        <code>localStorage</code> keys:
      </p>

      <div className="border-y border-[#d4af37]/20 divide-y divide-[#d4af37]/14 text-sm">
        <div className="py-4 space-y-1">
          <div className="font-mono-tabular text-[#e6c968] font-medium">
            {PREFERENCES_KEY}
          </div>
          <p className="text-[#c8c1b1] text-xs sm:text-sm">
            Remembers your chosen AI strength (Relaxed, Standard, or Expert),
            Muggins mode preference (On/Off), and sound mute setting.
          </p>
        </div>
        <div className="py-4 space-y-1">
          <div className="font-mono-tabular text-[#e6c968] font-medium">
            {STATS_KEY}
          </div>
          <p className="text-[#c8c1b1] text-xs sm:text-sm">
            Stores your local career totals (games played, wins, losses, skunks,
            double skunks, streaks, highest hand, highest crib, best pegging
            round) and your last 25 completed matches.
          </p>
        </div>
        <div className="py-4 space-y-1">
          <div className="font-mono-tabular text-[#e6c968] font-medium">
            {DAILY_KEY}
          </div>
          <p className="text-[#c8c1b1] text-xs sm:text-sm">
            Tracks your Daily Cribbage Discard Puzzle completion for the day,
            your current/best streak, and optimal discard count.
          </p>
        </div>
      </div>

      <p>
        You may delete these keys anytime via your browser’s site storage
        settings, or reset your career match record directly inside the Record
        modal on the Play table.
      </p>
    </div>
  </article>
);
