import React, { useMemo, useState } from 'react';
import { Check, Copy, Shuffle } from 'lucide-react';
import { PlayingCard } from '../components/PlayingCard';
import {
  cardLabel,
  createDeck,
  getUnseenCards,
  shuffleDeck,
  sortHand,
} from '../lib/cards';
import { evaluateAllDiscards } from '../lib/scoring';
import {
  loadDailyProgress,
  saveDailyProgress,
  type DailyPuzzleProgress,
} from '../lib/storage';
import type { Card, RouteId } from '../lib/types';

interface DailyPuzzlePageProps {
  onNavigate: (route: RouteId, opts?: { restart?: boolean }) => void;
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Deterministic seeded PRNG (Mulberry32) so every US visitor gets the same Daily Puzzle */
function seededShuffle(cards: Card[], seedStr: string): Card[] {
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const rand = () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeDailyPuzzle(dateKey: string): { hand6: Card[]; isMyCrib: boolean } {
  const shuffled = seededShuffle(createDeck(), `cribbage-parlor-${dateKey}`);
  const hashNum = dateKey.split('-').reduce((acc, s) => acc + Number(s), 0);
  return {
    hand6: sortHand(shuffled.slice(0, 6)),
    isMyCrib: hashNum % 2 === 0,
  };
}

function sameDiscardPair(a: [Card, Card], ids: string[]): boolean {
  if (ids.length !== 2) return false;
  return ids.includes(a[0].id) && ids.includes(a[1].id);
}

export const DailyPuzzlePage: React.FC<DailyPuzzlePageProps> = ({ onNavigate }) => {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [mode, setMode] = useState<'daily' | 'practice'>('daily');
  const [practicePuzzle, setPracticePuzzle] = useState<{ hand6: Card[]; isMyCrib: boolean }>(() => {
    const d = shuffleDeck(createDeck());
    return { hand6: sortHand(d.slice(0, 6)), isMyCrib: Math.random() < 0.5 };
  });
  const [progress, setProgress] = useState<DailyPuzzleProgress>(() => loadDailyProgress());
  const [copied, setCopied] = useState(false);

  const dailyPuzzle = useMemo(() => makeDailyPuzzle(todayKey), [todayKey]);
  const activePuzzle = mode === 'daily' ? dailyPuzzle : practicePuzzle;

  const alreadySolvedDaily =
    mode === 'daily' && progress.lastSolvedDate === todayKey && progress.lastPickedIds.length === 2;

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    progress.lastSolvedDate === todayKey ? progress.lastPickedIds : []
  );
  const [practiceSubmittedIds, setPracticeSubmittedIds] = useState<string[] | null>(null);

  const evals = useMemo(() => {
    const unseen = getUnseenCards(activePuzzle.hand6);
    return evaluateAllDiscards(activePuzzle.hand6, activePuzzle.isMyCrib, unseen);
  }, [activePuzzle.hand6, activePuzzle.isMyCrib]);

  const submittedIds = mode === 'daily'
    ? alreadySolvedDaily
      ? progress.lastPickedIds
      : null
    : practiceSubmittedIds;

  const userRankIdx = useMemo(() => {
    if (!submittedIds) return -1;
    return evals.findIndex((e) => sameDiscardPair(e.discard, submittedIds));
  }, [evals, submittedIds]);

  const userEval = userRankIdx >= 0 ? evals[userRankIdx] : null;
  const bestEval = evals[0];
  const evDelta = userEval ? bestEval.totalEV - userEval.totalEV : 0;

  const toggleCard = (cardId: string) => {
    if (submittedIds) return;
    setSelectedIds((prev) => {
      if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
      if (prev.length >= 2) return [prev[1], cardId];
      return [...prev, cardId];
    });
  };

  const handleSubmit = () => {
    if (selectedIds.length !== 2) return;
    if (mode === 'practice') {
      setPracticeSubmittedIds(selectedIds);
      return;
    }

    const rankIdx = evals.findIndex((e) => sameDiscardPair(e.discard, selectedIds));
    const picked = evals[rankIdx];
    const delta = Math.max(0, bestEval.totalEV - picked.totalEV);
    const isOptimal = rankIdx === 0;
    const yesterday = getYesterdayKey();
    const nextStreak =
      progress.lastSolvedDate === yesterday ? progress.streak + 1 : 1;

    const updated: DailyPuzzleProgress = {
      lastSolvedDate: todayKey,
      lastPickedIds: selectedIds,
      lastRank: rankIdx + 1,
      lastEvDelta: Number(delta.toFixed(2)),
      streak: nextStreak,
      bestStreak: Math.max(progress.bestStreak, nextStreak),
      totalSolved: progress.totalSolved + 1,
      optimalSolved: progress.optimalSolved + (isOptimal ? 1 : 0),
    };
    saveDailyProgress(updated);
    setProgress(updated);
  };

  const handleNewPractice = () => {
    const d = shuffleDeck(createDeck());
    setPracticePuzzle({ hand6: sortHand(d.slice(0, 6)), isMyCrib: Math.random() < 0.5 });
    setSelectedIds([]);
    setPracticeSubmittedIds(null);
    setMode('practice');
    setCopied(false);
  };

  const handleShare = async () => {
    if (!userEval) return;
    const label =
      mode === 'daily' ? `Daily Cribbage Puzzle (${todayKey})` : 'Cribbage Discard Practice';
    const text = `${label}\nRanked #${userRankIdx + 1} of 15 (${evDelta < 0.01 ? 'Optimal EV!' : `-${evDelta.toFixed(2)} EV`})\nStreak: ${progress.streak} · cribbageparlor`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  return (
    <article className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-medium text-[#e6c968]">
            Exact 46-Starter Expected Value Challenge · {mode === 'daily' ? todayKey : 'Practice Hand'}
          </div>
          <div className="flex items-center gap-4 text-xs text-[#c8c1b1] font-mono-tabular">
            <span>Streak: <strong className="text-[#e6c968]">{progress.streak}</strong></span>
            <span>Best: <strong className="text-[#f6f1e6]">{progress.bestStreak}</strong></span>
            <span>Optimal: <strong className="text-[#f6f1e6]">{progress.optimalSolved}/{progress.totalSolved}</strong></span>
          </div>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6] leading-tight">
          Daily Cribbage Discard Puzzle
        </h1>
        <p className="text-base text-[#c8c1b1] leading-relaxed max-w-2xl">
          Choose the two cards to discard into the crib. Our engine grades all
          15 possible discards across all 46 unseen starter cards using exact
          expected value plus crib synergy.
        </p>

        {/* Mode switch */}
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#061c12] border border-[#d4af37]/25">
          <button
            type="button"
            onClick={() => {
              setMode('daily');
              setSelectedIds(progress.lastSolvedDate === todayKey ? progress.lastPickedIds : []);
              setCopied(false);
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              mode === 'daily' ? 'bg-[#d4af37] text-[#18100a]' : 'text-[#c8c1b1] hover:text-[#f6f1e6]'
            }`}
          >
            Today’s Puzzle
          </button>
          <button
            type="button"
            onClick={handleNewPractice}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              mode === 'practice' ? 'bg-[#d4af37] text-[#18100a]' : 'text-[#c8c1b1] hover:text-[#f6f1e6]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Practice Hand
          </button>
        </div>
      </header>

      {/* Puzzle Table */}
      <section className="baize-surface rounded-2xl border border-[#d4af37]/25 p-6 sm:p-8 shadow-[0_18px_44px_rgba(0,0,0,0.42)] space-y-6">
        <div className="text-center space-y-1">
          <div className="text-xs font-medium text-[#e6c968]">
            {activePuzzle.isMyCrib ? 'YOUR Crib (keep points flowing to the box)' : 'OPPONENT’S Crib (play baulk & protect the box)'}
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#f6f1e6]">
            {submittedIds ? 'Puzzle Graded' : 'Select 2 Cards to Discard'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {activePuzzle.hand6.map((card) => {
            const isSelected = submittedIds
              ? submittedIds.includes(card.id)
              : selectedIds.includes(card.id);
            const isOptimalCard =
              Boolean(submittedIds) &&
              bestEval.discard.some((c) => c.id === card.id);
            return (
              <div key={card.id} className="flex flex-col items-center gap-1.5">
                <PlayingCard
                  card={card}
                  size="lg"
                  interactive={!submittedIds}
                  selected={isSelected}
                  highlighted={isOptimalCard}
                  onClick={() => toggleCard(card.id)}
                />
                <span className="h-4 text-[11px] font-medium text-[#e6c968]">
                  {submittedIds
                    ? isOptimalCard && isSelected
                      ? 'Best pick'
                      : isOptimalCard
                        ? 'Optimal'
                        : isSelected
                          ? 'Your pick'
                          : ''
                    : isSelected
                      ? 'Discard'
                      : ''}
                </span>
              </div>
            );
          })}
        </div>

        {!submittedIds ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={selectedIds.length !== 2}
              className="px-7 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] disabled:bg-[#d4af37]/30 disabled:text-[#f6f1e6]/50 text-[#18100a] text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Lock In Discard ({selectedIds.length}/2)
            </button>
          </div>
        ) : (
          userEval && (
            <div className="rounded-xl walnut-panel p-5 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#d4af37]/20 pb-3">
                <div>
                  <div className="font-display text-2xl font-semibold text-[#e6c968]">
                    {userRankIdx === 0
                      ? 'Exact Optimal Discard (#1 of 15)'
                      : `Ranked #${userRankIdx + 1} of 15`}
                  </div>
                  <p className="text-xs text-[#c8c1b1] mt-1">
                    You discarded <strong className="text-[#f6f1e6]">{userEval.discard.map(cardLabel).join(' & ')}</strong>{' '}
                    (Total EV {userEval.totalEV.toFixed(2)} pts
                    {evDelta > 0.01 ? `, ${evDelta.toFixed(2)} below optimal` : ''}).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-xs font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Share Score'}
                  </button>
                  <button
                    type="button"
                    onClick={handleNewPractice}
                    className="px-4 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Next Practice
                  </button>
                </div>
              </div>

              {/* Top 3 Discards Comparison Table */}
              <div>
                <h3 className="text-xs font-medium text-[#c8c1b1] mb-2">
                  Top 3 Discards (Across 46 Unseen Starter Cards)
                </h3>
                <div className="overflow-x-auto border-y border-[#d4af37]/15">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-[#c8c1b1] border-b border-[#d4af37]/15">
                      <tr>
                        <th className="py-2 pr-3 font-medium">Rank</th>
                        <th className="py-2 pr-3 font-medium">Discard</th>
                        <th className="py-2 pr-3 font-medium text-right">Hand EV</th>
                        <th className="py-2 pr-3 font-medium text-right">Crib</th>
                        <th className="py-2 pr-3 font-medium text-right">Min–Max</th>
                        <th className="py-2 font-medium text-right">Total EV</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#d4af37]/10 text-[#f6f1e6]">
                      {evals.slice(0, 3).map((row, idx) => {
                        const isMine = sameDiscardPair(row.discard, submittedIds);
                        return (
                          <tr key={idx} className={isMine ? 'bg-[#d4af37]/12' : ''}>
                            <td className="py-2.5 pr-3 font-mono-tabular text-[#e6c968]">
                              #{idx + 1}
                            </td>
                            <td className="py-2.5 pr-3 font-mono-tabular font-semibold">
                              {row.discard.map(cardLabel).join(' & ')}
                              {isMine && <span className="ml-2 text-[11px] font-sans font-normal text-[#e6c968]">(you)</span>}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono-tabular">
                              {row.expectedHand.toFixed(2)}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono-tabular text-[#c8c1b1]">
                              {row.cribAdjustment >= 0 ? '+' : ''}
                              {row.cribAdjustment.toFixed(2)}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono-tabular text-[#c8c1b1]">
                              {row.minScore}–{row.maxScore}
                            </td>
                            <td className="py-2.5 text-right font-mono-tabular font-semibold text-[#e6c968]">
                              {row.totalEV.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[#c8c1b1] border-t border-[#d4af37]/20 pt-6">
        <span>Come back tomorrow for a brand-new Daily Discard Puzzle.</span>
        <button
          type="button"
          onClick={() => onNavigate('play', { restart: true })}
          className="text-[#e6c968] hover:text-[#f6f1e6] border-b border-[#d4af37]/60 cursor-pointer"
        >
          Play a full game to 121
        </button>
      </div>
    </article>
  );
};
