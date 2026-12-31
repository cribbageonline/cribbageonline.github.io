import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SiteRoute } from '../../game/seo';

interface FaqPageProps {
  onPlayNow: () => void;
  onNavigate: (route: SiteRoute) => void;
}

const FAQS = [
  {
    q: 'Is Cribbage Parlor completely free?',
    a: 'Yes. Every game mode, difficulty level, hint feature, and strategy guide is free to use in your browser with no accounts, downloads, or microtransactions.',
  },
  {
    q: 'How many points do you need to win a game of Cribbage?',
    a: 'Standard full-board Cribbage ends the instant a player reaches 121 points. Finishing before the opponent reaches 91 is a skunk; finishing before 61 is a double skunk.',
  },
  {
    q: 'What is the highest possible score in one Cribbage hand?',
    a: '29 points: hold three fives and a Jack matching the suit of the fourth five cut as the starter card. That scores 16 for eight fifteens, 12 for four fives, and 1 for His Nobs.',
  },
  {
    q: 'Why is a zero-point hand called "nineteen"?',
    a: 'No valid 5-card Cribbage hand can ever add up to exactly 19 points (nor 25, 26, or 27). Players traditionally announce a zero-point hand by calling "nineteen."',
  },
  {
    q: 'Can I get a 4-card flush in the crib?',
    a: 'No. A 4-card flush scores 4 points only in a regular hand. In the crib, all 5 cards (all 4 crib cards plus the starter card) must match the same suit to score 5 points.',
  },
  {
    q: 'How does optional Muggins mode work?',
    a: 'When Muggins is switched on, you manually count your own hands and cribs during the Show before revealing the breakdown. If you claim fewer points than the hand is actually worth, the computer calls Muggins and pegs the difference. If you claim too high, you receive only the true hand value.',
  },
  {
    q: 'How strong is the computer opponent?',
    a: 'Expert evaluates all 15 possible two-card discards against all 46 unseen starter cards using exact expected-value math combined with crib potential heuristics and defensive pegging. Standard plays close to optimal with slight variety, and Relaxed offers a gentler pace for learning.',
  },
  {
    q: 'Where are my win/loss record and high scores saved?',
    a: 'Everything is saved locally in your own browser using localStorage. We do not store personal accounts or send your gameplay history to an external server. Clearing your browser storage resets your ledger.',
  },
  {
    q: 'Does Cribbage Parlor work on phones and tablets?',
    a: 'Yes. The wooden pegboard, cards, guides, and navigation adapt cleanly to mobile and tablet viewports as well as desktop monitors.',
  },
  {
    q: 'Are shuffles genuinely random and fair?',
    a: 'Yes. Every hand uses a fresh standard 52-card deck shuffled with the Fisher–Yates algorithm directly on your device—no rigged cuts or rubber-banding.',
  },
];

export const FaqPage: React.FC<FaqPageProps> = ({ onPlayNow, onNavigate }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Help &amp; quick answers</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-3">
          Everything you need to know about Cribbage rules, scoring edge cases, and playing on Cribbage Parlor.
        </p>
      </header>

      <div className="divide-y divide-white/10 mt-2">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left group"
              >
                <span className="font-display text-lg font-medium text-[#fdf8ef] group-hover:text-[#e6c968] transition-colors">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#e6c968] shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="pb-5 pr-8 text-sm sm:text-[15px] text-[#d4c9b2] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#cfc6b3]">
          Still have a question or found a bug?{' '}
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('contact');
            }}
            className="text-[#e6c968] hover:underline underline-offset-4"
          >
            Send us a message
          </a>
          .
        </p>
        <button
          type="button"
          onClick={onPlayNow}
          className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
        >
          Play Cribbage
        </button>
      </div>
    </div>
  );
};
