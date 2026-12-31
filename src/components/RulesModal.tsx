import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto parlor-scroll rounded-2xl bg-[#102b20] border border-[#d4af37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-6 sm:p-8 text-[#f6f1e6]"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#d4af37]/20">
          <div>
            <h2 id="rules-title" className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef]">
              Cribbage Rules &amp; Scoring
            </h2>
            <p className="text-sm text-[#cfc6b3] mt-1">
              First player to peg 121 points wins. Finishing before the opponent reaches 91 is a skunk (61 is a double skunk).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules"
            className="p-2 rounded-lg text-[#d6c9ae] hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 mt-6 text-sm leading-relaxed text-[#e8e0cf]">
          <section>
            <h3 className="font-display text-lg font-semibold text-[#e6c968] mb-2">
              1. Deal &amp; The Crib
            </h3>
            <p>
              Each player receives 6 cards and discards 2 face-down to form the dealer&rsquo;s <strong>crib</strong> (a 4-card bonus hand). The non-dealer cuts the deck to reveal the <strong>starter card</strong>. If the starter is a Jack, the dealer pegs <strong>2 points (His Heels)</strong> immediately.
            </p>
          </section>

          <section>
            <h3 className="font-display text-lg font-semibold text-[#e6c968] mb-2">
              2. The Play (Pegging to 31)
            </h3>
            <p className="mb-3">
              Face cards (J, Q, K) count as <strong>10</strong>; Aces count as <strong>1</strong>. Starting with the non-dealer, players alternate playing cards to reach up to 31 without going over. If you cannot play legally, say <strong>Go</strong>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 border-t border-white/10 pt-3">
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Count hits 15 or 31</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+2</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Pair (2 matching ranks)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+2</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Pair royal (3 of a kind)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+6</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Double pair royal (4 of a kind)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+12</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Run of 3+ (any order)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+1 per card</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Go / Last card (&lt; 31)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+1</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-display text-lg font-semibold text-[#e6c968] mb-2">
              3. The Show (Counting Hands)
            </h3>
            <p className="mb-3">
              Hands are counted strictly in order: <strong>non-dealer&rsquo;s hand</strong>, then <strong>dealer&rsquo;s hand</strong>, then the <strong>crib</strong>. Every hand uses the shared starter card. Counting stops immediately if a player reaches 121.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 border-t border-white/10 pt-3">
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Each combination totaling 15</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+2</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Each matching pair</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+2</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Runs (longest consecutive)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+1 per card</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>4-card hand flush (5 w/ starter)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+4 / +5</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>Crib flush (all 5 same suit only)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+5</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                <span>His Nobs (Jack matching starter suit)</span>
                <span className="font-mono text-[#e6c968] tabular-nums">+1</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-display text-lg font-semibold text-[#e6c968] mb-2">
              Optional Muggins Mode
            </h3>
            <p>
              Enable <strong>Muggins</strong> before or during a game to count your own hands manually. If you undercount, your opponent calls &ldquo;Muggins!&rdquo; and pegs the missed points. If you overcount, you receive only the true value of the hand.
            </p>
          </section>
        </div>

        <div className="mt-7 pt-4 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
          >
            Back to Table
          </button>
        </div>
      </div>
    </div>
  );
};
