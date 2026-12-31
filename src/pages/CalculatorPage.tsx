import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Shuffle } from 'lucide-react';
import { PlayingCard } from '../components/PlayingCard';
import {
  cardLabel,
  createDeck,
  isRedSuit,
  makeCard,
  RANK_LABEL,
  RANKS,
  shuffleDeck,
  SUIT_SYMBOL,
  SUITS,
} from '../lib/cards';
import { formatBreakdownSummary, scoreHand } from '../lib/scoring';
import type { Card, RouteId } from '../lib/types';

interface CalculatorPageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

const PRESETS: Array<{ label: string; hand: Card[]; starter: Card; isCrib?: boolean }> = [
  {
    label: '29 Hand',
    hand: [makeCard(5, 'H'), makeCard(5, 'D'), makeCard(5, 'S'), makeCard(11, 'C')],
    starter: makeCard(5, 'C'),
  },
  {
    label: '28 Hand',
    hand: [makeCard(5, 'H'), makeCard(5, 'D'), makeCard(5, 'S'), makeCard(10, 'C')],
    starter: makeCard(5, 'C'),
  },
  {
    label: '24 Hand',
    hand: [makeCard(6, 'H'), makeCard(7, 'C'), makeCard(7, 'D'), makeCard(8, 'S')],
    starter: makeCard(8, 'H'),
  },
  {
    label: '21 Hand',
    hand: [makeCard(7, 'H'), makeCard(7, 'D'), makeCard(7, 'S'), makeCard(8, 'C')],
    starter: makeCard(9, 'H'),
  },
  {
    label: 'Crib Flush Check',
    hand: [makeCard(2, 'H'), makeCard(4, 'H'), makeCard(8, 'H'), makeCard(12, 'H')],
    starter: makeCard(10, 'C'),
    isCrib: true,
  },
  {
    label: '19 (Zero)',
    hand: [makeCard(1, 'H'), makeCard(3, 'C'), makeCard(7, 'D'), makeCard(9, 'S')],
    starter: makeCard(12, 'C'),
  },
];

export const CalculatorPage: React.FC<CalculatorPageProps> = ({ onNavigate }) => {
  const [handCards, setHandCards] = useState<Card[]>(PRESETS[2].hand);
  const [starterCard, setStarterCard] = useState<Card | null>(PRESETS[2].starter);
  const [isCrib, setIsCrib] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const deck = useMemo(() => createDeck(), []);

  const selectedIds = useMemo(() => {
    const set = new Set(handCards.map((c) => c.id));
    if (starterCard) set.add(starterCard.id);
    return set;
  }, [handCards, starterCard]);

  const breakdown = useMemo(() => {
    if (handCards.length !== 4 || !starterCard) return null;
    return scoreHand(handCards, starterCard, isCrib);
  }, [handCards, starterCard, isCrib]);

  const activeIds = useMemo(() => {
    const id = hoveredId || pinnedId;
    if (!breakdown || !id) return new Set<string>();
    const found = breakdown.items.find((it) => it.id === id);
    return new Set(found ? found.cardIds : []);
  }, [breakdown, hoveredId, pinnedId]);

  const handleToggleCard = (card: Card) => {
    setHoveredId(null);
    setPinnedId(null);
    setCopied(false);

    if (starterCard?.id === card.id) {
      setStarterCard(null);
      return;
    }
    if (handCards.some((c) => c.id === card.id)) {
      setHandCards((prev) => prev.filter((c) => c.id !== card.id));
      return;
    }
    if (handCards.length < 4) {
      setHandCards((prev) => [...prev, card]);
      return;
    }
    if (!starterCard) {
      setStarterCard(card);
    }
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setHandCards(preset.hand);
    setStarterCard(preset.starter);
    setIsCrib(Boolean(preset.isCrib));
    setHoveredId(null);
    setPinnedId(null);
    setCopied(false);
  };

  const handleRandom = () => {
    const d = shuffleDeck(deck);
    setHandCards(d.slice(0, 4));
    setStarterCard(d[4]);
    setHoveredId(null);
    setPinnedId(null);
    setCopied(false);
  };

  const handleClear = () => {
    setHandCards([]);
    setStarterCard(null);
    setHoveredId(null);
    setPinnedId(null);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!breakdown || !starterCard) return;
    const text = `Cribbage Hand (${isCrib ? 'Crib' : 'Hand'}): ${handCards
      .map(cardLabel)
      .join(' ')} + ${cardLabel(starterCard)} starter = ${breakdown.total} pts (${formatBreakdownSummary(breakdown)}) — Cribbage Parlor`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in sandbox fallback ignored gracefully
    }
  };

  return (
    <article className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 max-w-3xl">
        <div className="text-xs font-medium text-[#e6c968]">
          Instant Scoring Tool · Hand or Crib
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6] leading-tight">
          Cribbage Hand Calculator
        </h1>
        <p className="text-base text-[#c8c1b1] leading-relaxed">
          Select four hand cards and one starter card from the deck below to
          calculate the exact Cribbage score, including every 15, pair, run,
          flush, and His Nobs.
        </p>
      </header>

      {/* Preset Row + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#d4af37]/20">
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg bg-[#061c12] border border-[#d4af37]/25 hover:border-[#e6c968] text-xs font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors whitespace-nowrap cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Hand vs Crib Toggle */}
          <div
            role="group"
            aria-label="Score as hand or crib"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#061c12] border border-[#d4af37]/25"
          >
            <button
              type="button"
              onClick={() => setIsCrib(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                !isCrib ? 'bg-[#d4af37] text-[#18100a]' : 'text-[#c8c1b1] hover:text-[#f6f1e6]'
              }`}
            >
              Hand
            </button>
            <button
              type="button"
              onClick={() => setIsCrib(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                isCrib ? 'bg-[#d4af37] text-[#18100a]' : 'text-[#c8c1b1] hover:text-[#f6f1e6]'
              }`}
            >
              Crib
            </button>
          </div>

          <button
            type="button"
            onClick={handleRandom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/25 bg-[#061c12] text-xs font-medium text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/25 bg-[#061c12] text-xs font-medium text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Live Table Output */}
      <section className="baize-surface rounded-2xl border border-[#d4af37]/25 p-6 sm:p-8 shadow-[0_18px_44px_rgba(0,0,0,0.42)] space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {Array.from({ length: 4 }, (_, i) => {
            const card = handCards[i];
            return (
              <div key={card ? card.id : `slot-${i}`} className="flex flex-col items-center gap-1.5">
                {card ? (
                  <PlayingCard
                    card={card}
                    size="lg"
                    interactive
                    highlighted={activeIds.has(card.id)}
                    onClick={() => handleToggleCard(card)}
                    ariaLabel={`Remove ${cardLabel(card)} from hand`}
                  />
                ) : (
                  <div className="w-[76px] h-[110px] sm:w-[92px] sm:h-[132px] rounded-xl border border-dashed border-[#d4af37]/40 flex items-center justify-center text-xs text-[#c8c1b1]/70">
                    Hand {i + 1}
                  </div>
                )}
                <span className="text-[11px] text-[#c8c1b1]">
                  {card ? cardLabel(card) : 'Empty'}
                </span>
              </div>
            );
          })}

          <div className="w-px h-24 bg-[#d4af37]/30 mx-1 hidden sm:block" aria-hidden="true" />

          <div className="flex flex-col items-center gap-1.5">
            {starterCard ? (
              <PlayingCard
                card={starterCard}
                size="lg"
                interactive
                highlighted={activeIds.has(starterCard.id)}
                onClick={() => handleToggleCard(starterCard)}
                ariaLabel={`Remove starter ${cardLabel(starterCard)}`}
              />
            ) : (
              <div className="w-[76px] h-[110px] sm:w-[92px] sm:h-[132px] rounded-xl border border-dashed border-[#e6c968]/55 flex items-center justify-center text-xs text-[#e6c968]/80">
                Starter
              </div>
            )}
            <span className="text-[11px] text-[#e6c968]">
              {starterCard ? `Starter · ${cardLabel(starterCard)}` : 'Cut card'}
            </span>
          </div>
        </div>

        {/* Itemized breakdown */}
        {breakdown ? (
          <div className="max-w-3xl mx-auto rounded-xl walnut-panel p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#d4af37]/20 pb-3">
              <div>
                <div className="text-xs text-[#c8c1b1]">
                  Scored as {isCrib ? 'Crib (5-card flush only)' : 'Player Hand'} ·{' '}
                  {formatBreakdownSummary(breakdown)}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#c8c1b1] hover:text-[#e6c968] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#e6c968]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Result'}
                </button>
                <span className="font-mono-tabular text-3xl font-semibold text-[#e6c968]">
                  {breakdown.total} pts
                </span>
              </div>
            </div>

            {breakdown.items.length === 0 ? (
              <p className="text-sm text-[#c8c1b1] py-2">
                No fifteens, pairs, runs, flushes, or His Nobs — “Nineteen” (0 points).
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-[#c8c1b1]">
                  Hover or tap any line to highlight the exact cards above.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {breakdown.items.map((item) => {
                    const active = hoveredId === item.id || pinnedId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setPinnedId((cur) => (cur === item.id ? null : item.id))}
                        className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#d4af37]/25 text-[#f6f1e6] ring-1 ring-[#e6c968]'
                            : 'bg-[#082418]/70 text-[#f6f1e6] hover:bg-[#165239]/55'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                          +{item.points}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center text-sm text-[#c8c1b1]">
            Pick {Math.max(0, 4 - handCards.length)} more hand card
            {4 - handCards.length === 1 ? '' : 's'}
            {!starterCard ? ' and 1 starter card' : ''} from the deck below.
          </p>
        )}
      </section>

      {/* Full 52-Card Interactive Matrix */}
      <section className="rounded-2xl walnut-panel p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#c8c1b1]">
          <span>Click cards to add or remove · Click any card above to clear it</span>
          <span className="font-mono-tabular">{handCards.length}/4 hand · {starterCard ? 1 : 0}/1 starter</span>
        </div>

        <div className="space-y-2.5 overflow-x-auto pb-1">
          {SUITS.map((suit) => {
            const red = isRedSuit(suit);
            return (
              <div key={suit} className="flex items-center gap-1.5 min-w-[680px]">
                <span
                  className="w-7 text-center text-lg font-serif shrink-0"
                  style={{ color: red ? '#f87171' : '#e5dcc8' }}
                  aria-hidden="true"
                >
                  {SUIT_SYMBOL[suit]}
                </span>
                <div className="grid grid-cols-13 gap-1.5 flex-1">
                  {RANKS.map((rank) => {
                    const card = makeCard(rank, suit);
                    const isHand = handCards.some((c) => c.id === card.id);
                    const isStarter = starterCard?.id === card.id;
                    const disabled = !isHand && !isStarter && selectedIds.size >= 5;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleToggleCard(card)}
                        className={`py-2 rounded-md text-xs font-semibold font-mono-tabular transition-all cursor-pointer border ${
                          isStarter
                            ? 'bg-[#d4af37] text-[#18100a] border-[#f5de89] ring-1 ring-[#e6c968]'
                            : isHand
                              ? 'bg-[#fcf9f2] text-[#18181b] border-[#e6c968] ring-2 ring-[#d4af37]'
                              : disabled
                                ? 'bg-[#082418]/40 text-[#c8c1b1]/35 border-transparent cursor-not-allowed'
                                : 'bg-[#fcf9f2]/92 hover:bg-[#fcf9f2] border-[#c9bfa7]/70 hover:-translate-y-0.5'
                        }`}
                        style={
                          !isStarter && !isHand && !disabled
                            ? { color: red ? '#b91c1c' : '#18181b' }
                            : undefined
                        }
                        aria-label={`${RANK_LABEL[rank]} of ${suit}${isStarter ? ' (starter)' : isHand ? ' (in hand)' : ''}`}
                      >
                        {RANK_LABEL[rank]}
                        <span className="ml-0.5 text-[10px]">{SUIT_SYMBOL[suit]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SEO Helpful Notes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#d4af37]/20 pt-8 text-sm leading-relaxed text-[#c8c1b1]">
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#f6f1e6]">
            Hand vs. Crib Flush Rule
          </h2>
          <p>
            Toggle between <strong className="text-[#f6f1e6]">Hand</strong> and{' '}
            <strong className="text-[#f6f1e6]">Crib</strong> above to test
            Cribbage’s most common scoring disagreement. Four cards of the same
            suit earn 4 points in a player’s hand, while a crib only scores a
            flush when all five cards (including the starter) match suit.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#f6f1e6]">
            Practice With Real Hands
          </h2>
          <p>
            Want to test your counting speed under live table pressure? Turn on{' '}
            <strong className="text-[#f6f1e6]">Muggins Mode</strong> on the game
            table or sharpen your discarding with today’s{' '}
            <button
              type="button"
              onClick={() => onNavigate('daily-puzzle')}
              className="text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 cursor-pointer"
            >
              Daily Discard Puzzle
            </button>
            .
          </p>
        </div>
      </section>
    </article>
  );
};
