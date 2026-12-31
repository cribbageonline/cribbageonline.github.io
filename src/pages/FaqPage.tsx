import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';
import type { RouteId } from '../lib/types';

interface FaqPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <article className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-12">
      <header className="space-y-4">
        <div className="text-xs font-medium text-[#e6c968]">
          Rules, Scoring &amp; Fair Play
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6]">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#c8c1b1] leading-relaxed max-w-2xl">
          Everything you might ask about scoring rules, Muggins mode, shuffling
          fairness, and saving your match record locally.
        </p>
      </header>

      <div className="border-t border-[#d4af37]/20 divide-y divide-[#d4af37]/15">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                aria-expanded={open}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <span className="font-display text-lg sm:text-xl font-medium text-[#f6f1e6] group-hover:text-[#e6c968] transition-colors">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#d4af37] shrink-0 transition-transform duration-150 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <p className="pb-6 text-sm sm:text-base leading-relaxed text-[#c8c1b1] max-w-3xl">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#d4af37]/20">
        <p className="text-sm text-[#c8c1b1]">
          Still have a rules question or spotted an edge case?
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-sm font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors cursor-pointer"
          >
            Send Feedback
          </button>
          <button
            type="button"
            onClick={() => onNavigate('play', { restart: true })}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Play Now
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
