import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/content';

export const GlossaryPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <article className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-4">
        <div className="text-xs font-medium text-[#e6c968]">
          A–Z Parlor Dictionary · {GLOSSARY_ENTRIES.length} Essential Terms
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6]">
          Cribbage Glossary
        </h1>
        <p className="text-base text-[#c8c1b1] leading-relaxed max-w-2xl">
          Search classic English parlor vocabulary from Baulk and Box to His
          Nobs, Nineteen, Pair Royal, and Street.
        </p>

        <div className="relative max-w-md pt-2">
          <Search
            className="w-4 h-4 text-[#c8c1b1] absolute left-3.5 top-1/2 -translate-y-1/2 mt-1 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter terms or definitions…"
            aria-label="Search Cribbage glossary"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#061c12] border border-[#d4af37]/30 text-sm text-[#f6f1e6] placeholder:text-[#c8c1b1]/60 focus:outline-none focus:border-[#e6c968]"
          />
        </div>
      </header>

      {filtered.length === 0 ? (
        <p className="text-sm text-[#c8c1b1] py-8 border-t border-[#d4af37]/20">
          No terms matched “{query}”. Try searching for “flush”, “go”, “crib”, or
          “skunk”.
        </p>
      ) : (
        <dl className="border-t border-[#d4af37]/20 divide-y divide-[#d4af37]/14">
          {filtered.map((entry) => (
            <div
              key={entry.term}
              className="py-5 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6 items-baseline"
            >
              <dt className="font-display text-lg font-semibold text-[#e6c968]">
                {entry.term}
              </dt>
              <dd className="text-sm leading-relaxed text-[#c8c1b1]">
                {entry.definition}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
};
