import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

interface GlossaryEntry {
  term: string;
  definition: string;
}

const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Baulk',
    definition:
      'Defensive discards tossed into the opponent’s crib that are unlikely to combine into fifteens or runs (such as King–9 or Queen–8).',
  },
  {
    term: 'Box / Crib',
    definition:
      'The extra 4-card bonus hand formed from two discarded cards from each player. It belongs strictly to the dealer for that round and is counted last.',
  },
  {
    term: 'Cut (Starter Card)',
    definition:
      'After discarding, the non-dealer cuts the deck to turn one shared face-up card. Every player uses the starter to count their hand and crib.',
  },
  {
    term: 'Dead Hole',
    definition:
      'Informal name for hole 120—just one single point away from winning the game on hole 121.',
  },
  {
    term: 'Double Pair Royal',
    definition:
      'Four cards of the same rank played consecutively during pegging or held together in a hand, scoring 12 points (six pairs).',
  },
  {
    term: 'Double Run',
    definition:
      'A run containing one pair, counted once for each copy of the duplicated rank. A double run of 3 scores 8 points (6 for runs + 2 for the pair).',
  },
  {
    term: 'Double Skunk',
    definition:
      'Winning at 121 before your opponent crosses hole 61 (also called a backdoor or double-skunk victory).',
  },
  {
    term: 'Fifteen',
    definition:
      'Any combination of two or more cards whose point values add up to exactly 15, worth 2 points during both pegging and the show.',
  },
  {
    term: 'First Count',
    definition:
      'The significant endgame advantage held by the non-dealer (pone), who counts their hand before the dealer can count either their hand or crib.',
  },
  {
    term: 'Flush',
    definition:
      'Four cards of the same suit in a hand score 4 points (5 if the starter also matches). In the crib, only a 5-card flush scores (5 points).',
  },
  {
    term: 'Go',
    definition:
      'Called during pegging when a player has no card that keeps the running count at 31 or below. Whoever plays the final legal card under 31 scores 1 point.',
  },
  {
    term: 'His Heels (Two for His Heels)',
    definition:
      'When the turned starter card is a Jack, the dealer immediately pegs 2 points before pegging begins.',
  },
  {
    term: 'His Nobs (One for His Nobs)',
    definition:
      'Holding the Jack of the same suit as the starter card in your hand or crib, worth 1 bonus point during the show.',
  },
  {
    term: 'Muggins',
    definition:
      'An optional rule where players count their own hands manually. Any points overlooked and left unclaimed can be claimed by the opponent.',
  },
  {
    term: 'Nineteen',
    definition:
      'Traditional nickname for a hand worth 0 points, because 19 is impossible to score in a single Cribbage hand.',
  },
  {
    term: 'Pair Royal',
    definition:
      'Three cards of the same rank played consecutively during pegging or held in a hand, worth 6 points (three distinct pairs).',
  },
  {
    term: 'Pegging (The Play)',
    definition:
      'The active play phase before the show where players alternate playing cards to a running count of 31 and score immediately on the board.',
  },
  {
    term: 'Pone',
    definition:
      'Traditional name for the non-dealer. The pone cuts for the starter, leads the first card in pegging, and counts their hand first during the show.',
  },
  {
    term: 'Run',
    definition:
      'Three or more consecutive ranks (Ace is always low). During pegging, runs count in any order as long as no duplicate or gap breaks the sequence.',
  },
  {
    term: 'Skunk',
    definition:
      'Reaching 121 points before your opponent passes hole 91—traditionally counted as two game wins on the board.',
  },
  {
    term: 'Street',
    definition:
      'A 30-hole straightaway section on a traditional wooden cribbage board (four streets total make up holes 1 through 120, plus hole 121 to finish).',
  },
  {
    term: 'Thirty-One',
    definition:
      'Hitting a running count of exactly 31 during pegging. Scores 2 points immediately and resets the count to zero (no extra Go point).',
  },
];

export const GlossaryPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) || entry.definition.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Terms &amp; table language</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
          Cribbage Glossary
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-3 max-w-2xl">
          From centuries-old parlor terms like <em>Pone</em> and <em>His Nobs</em> to everyday pegging slang, search every key Cribbage definition here.
        </p>

        <div className="relative mt-6 max-w-md">
          <Search className="w-4 h-4 text-[#cfc6b3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms (e.g., Nobs, Skunk, Muggins)…"
            aria-label="Search glossary terms"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-black/25 border border-white/15 text-sm text-[#fdf8ef] placeholder:text-[#a89d86] focus:outline-none focus:border-[#d4af37] transition-colors"
          />
        </div>
      </header>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#cfc6b3]">
          No glossary terms matched &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <dl className="divide-y divide-white/10 mt-4">
          {filtered.map((entry) => (
            <div key={entry.term} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
              <dt className="sm:col-span-4 font-display text-lg font-semibold text-[#e6c968]">
                {entry.term}
              </dt>
              <dd className="sm:col-span-8 text-sm sm:text-[15px] text-[#e4dcc9] leading-relaxed">
                {entry.definition}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};
