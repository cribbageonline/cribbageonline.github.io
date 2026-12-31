import React from 'react';
import { SiteRoute } from '../../game/seo';

interface LegalPageProps {
  onNavigate: (route: SiteRoute) => void;
}

const UPDATED = 'December 31, 2026';

export const PrivacyPage: React.FC<LegalPageProps> = ({ onNavigate }) => (
  <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
    <header className="pb-6 border-b border-[#d4af37]/25">
      <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Legal · Updated {UPDATED}</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef]">
        Privacy Policy
      </h1>
    </header>
    <div className="space-y-6 mt-8 text-sm sm:text-[15px] leading-relaxed text-[#e4dcc9]">
      <p>
        Cribbage Parlor is built to be played privately without user accounts or invasive tracking. This policy explains what information is (and is not) handled when you visit this site.
      </p>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          1. Information We Collect
        </h2>
        <p className="text-[#d4c9b2]">
          We do not require registration, passwords, or payment details. Gameplay runs completely in your browser, and we do not transmit your hands, scores, or browsing habits to third-party analytics servers.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          2. Local Browser Storage
        </h2>
        <p className="text-[#d4c9b2]">
          To remember your difficulty preference, sound setting, Muggins mode choice, and match record between visits, Cribbage Parlor stores small JSON records in your browser’s <code className="font-mono text-[#e6c968]">localStorage</code>. You can clear your game history anytime inside the Record modal or via your browser settings. See our{' '}
          <a
            href="#cookies"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('cookies');
            }}
            className="text-[#e6c968] hover:underline underline-offset-4"
          >
            Cookie &amp; Storage Notice
          </a>
          .
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          3. Third-Party Resources
        </h2>
        <p className="text-[#d4c9b2]">
          Typography files may be loaded from Google Fonts. No behavioral advertising pixels or social tracking SDKs are embedded on the game table.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          4. Contact
        </h2>
        <p className="text-[#d4c9b2]">
          Questions about this policy can be sent through our{' '}
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="text-[#e6c968] hover:underline underline-offset-4"
          >
            Contact page
          </a>
          .
        </p>
      </section>
    </div>
  </article>
);

export const TermsPage: React.FC<LegalPageProps> = ({ onNavigate }) => (
  <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
    <header className="pb-6 border-b border-[#d4af37]/25">
      <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Legal · Updated {UPDATED}</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef]">
        Terms of Use
      </h1>
    </header>
    <div className="space-y-6 mt-8 text-sm sm:text-[15px] leading-relaxed text-[#e4dcc9]">
      <p>
        By accessing or playing Cribbage Parlor, you agree to these simple, plain-English terms.
      </p>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          1. Personal, Non-Commercial Play
        </h2>
        <p className="text-[#d4c9b2]">
          Cribbage Parlor is provided free of charge for entertainment and learning. No real-money wagering, gambling, or cash prizes are offered or implied on this website.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          2. Content &amp; Fair Use
        </h2>
        <p className="text-[#d4c9b2]">
          The classic rules of Cribbage belong to the public domain. The visual design, editorial guides, artwork, and software powering Cribbage Parlor may not be redistributed or resold as a separate commercial product without permission.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          3. Availability &amp; Disclaimers
        </h2>
        <p className="text-[#d4c9b2]">
          The website is offered &ldquo;as is&rdquo; without warranties of uninterrupted availability. Because match history is stored locally in your browser, clearing site data may permanently delete saved records.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-[#fdf8ef] mb-2">
          4. Updates
        </h2>
        <p className="text-[#d4c9b2]">
          We may update these terms as new features are introduced. Questions? Visit our{' '}
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="text-[#e6c968] hover:underline underline-offset-4"
          >
            Contact page
          </a>
          .
        </p>
      </section>
    </div>
  </article>
);

export const CookiesPage: React.FC<LegalPageProps> = ({ onNavigate }) => (
  <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
    <header className="pb-6 border-b border-[#d4af37]/25">
      <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Legal · Updated {UPDATED}</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef]">
        Cookie &amp; Local Storage Notice
      </h1>
    </header>
    <div className="space-y-6 mt-8 text-sm sm:text-[15px] leading-relaxed text-[#e4dcc9]">
      <p>
        Cribbage Parlor does not set advertising or cross-site tracking cookies. Instead, we use two essential browser <code className="font-mono text-[#e6c968]">localStorage</code> keys strictly to make your experience smoother:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#d4af37]/35 text-left text-[#e6c968]">
              <th className="py-2.5 pr-4 font-semibold">Storage Key</th>
              <th className="py-2.5 pr-4 font-semibold">Purpose</th>
              <th className="py-2.5 font-semibold">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            <tr>
              <td className="py-2.5 pr-4 font-mono text-xs text-[#fdf8ef]">cribbage_parlor_prefs_v1</td>
              <td className="py-2.5 pr-4 text-[#d4c9b2]">Saves difficulty level, sound setting, and Muggins toggle</td>
              <td className="py-2.5 text-[#d4c9b2]">Until cleared</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-mono text-xs text-[#fdf8ef]">cribbage_parlor_stats_v1</td>
              <td className="py-2.5 pr-4 text-[#d4c9b2]">Stores wins, losses, skunks, high hand, and recent matches</td>
              <td className="py-2.5 text-[#d4c9b2]">Until cleared</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-[#d4c9b2]">
        You can erase saved stats anytime using the <strong>Reset Record</strong> button inside the game’s Record modal, or clear site storage in your browser preferences. Related:{' '}
        <a
          href="#privacy"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('privacy');
          }}
          className="text-[#e6c968] hover:underline underline-offset-4"
        >
          Privacy Policy
        </a>
        .
      </p>
    </div>
  </article>
);
