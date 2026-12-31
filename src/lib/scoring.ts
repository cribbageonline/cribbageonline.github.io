import { cardLabel, pipValue, sortHand } from './cards';
import type {
  Card,
  DiscardEvaluation,
  HandScoreBreakdown,
  PeggingScoreResult,
  ScoreItem,
} from './types';

/**
 * Exact Cribbage scoring for a 4-card hand (or crib) plus shared Starter card.
 * Emits itemized ScoreItems with the exact cardIds responsible for highlighting.
 */
export function scoreHand(
  hand: Card[],
  starter: Card,
  isCrib: boolean
): HandScoreBreakdown {
  const all = [...hand, starter];
  const sorted = sortHand(all);
  const items: ScoreItem[] = [];

  // 1. Fifteens: all distinct subsets of the 5 cards whose pip values sum to 15
  const n = sorted.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    let sum = 0;
    const subset: Card[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        sum += pipValue(sorted[i].rank);
        subset.push(sorted[i]);
      }
    }
    if (sum === 15) {
      items.push({
        id: `15-${subset.map((c) => c.id).join('-')}`,
        category: 'fifteen',
        label: `15 for 2 (${subset.map(cardLabel).join(' + ')})`,
        points: 2,
        cardIds: subset.map((c) => c.id),
      });
    }
  }

  // 2. Pairs: all distinct 2-card combinations with matching rank
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (sorted[i].rank === sorted[j].rank) {
        items.push({
          id: `pair-${sorted[i].id}-${sorted[j].id}`,
          category: 'pair',
          label: `Pair for 2 (${cardLabel(sorted[i])}, ${cardLabel(sorted[j])})`,
          points: 2,
          cardIds: [sorted[i].id, sorted[j].id],
        });
      }
    }
  }

  // 3. Runs: longest consecutive sequence length >= 3, emitted per distinct card combination
  const byRank = new Map<number, Card[]>();
  for (const card of sorted) {
    const bucket = byRank.get(card.rank) ?? [];
    bucket.push(card);
    byRank.set(card.rank, bucket);
  }
  const uniqueRanks = Array.from(byRank.keys()).sort((a, b) => a - b);

  let bestLen = 0;
  const maxSequences: number[][] = [];

  let i = 0;
  while (i < uniqueRanks.length) {
    let j = i;
    while (j + 1 < uniqueRanks.length && uniqueRanks[j + 1] === uniqueRanks[j] + 1) {
      j++;
    }
    const seq = uniqueRanks.slice(i, j + 1);
    if (seq.length >= 3) {
      if (seq.length > bestLen) {
        bestLen = seq.length;
        maxSequences.length = 0;
        maxSequences.push(seq);
      } else if (seq.length === bestLen) {
        maxSequences.push(seq);
      }
    }
    i = j + 1;
  }

  const expandCombos = (seq: number[]): Card[][] => {
    let combos: Card[][] = [[]];
    for (const r of seq) {
      const cardsOfRank = byRank.get(r) ?? [];
      const next: Card[][] = [];
      for (const combo of combos) {
        for (const c of cardsOfRank) {
          next.push([...combo, c]);
        }
      }
      combos = next;
    }
    return combos;
  };

  for (const seq of maxSequences) {
    const combos = expandCombos(seq);
    for (const combo of combos) {
      items.push({
        id: `run-${combo.map((c) => c.id).join('-')}`,
        category: 'run',
        label: `Run of ${seq.length} for ${seq.length} (${combo.map(cardLabel).join('–')})`,
        points: seq.length,
        cardIds: combo.map((c) => c.id),
      });
    }
  }

  // 4. Flush: 4-card hand flush (+4) or 5-card hand flush (+5); crib ONLY counts 5-card flush (+5)
  let hasFlush = false;
  if (hand.length === 4) {
    const firstSuit = hand[0].suit;
    const handSuited = hand.every((c) => c.suit === firstSuit);
    const starterMatches = starter.suit === firstSuit;
    if (isCrib) {
      if (handSuited && starterMatches) {
        hasFlush = true;
        items.push({
          id: `flush-5-crib-${firstSuit}`,
          category: 'flush',
          label: `Five-card crib flush for 5`,
          points: 5,
          cardIds: [...hand, starter].map((c) => c.id),
        });
      }
    } else {
      if (handSuited && starterMatches) {
        hasFlush = true;
        items.push({
          id: `flush-5-${firstSuit}`,
          category: 'flush',
          label: `Five-card flush for 5`,
          points: 5,
          cardIds: [...hand, starter].map((c) => c.id),
        });
      } else if (handSuited) {
        hasFlush = true;
        items.push({
          id: `flush-4-${firstSuit}`,
          category: 'flush',
          label: `Four-card flush for 4`,
          points: 4,
          cardIds: hand.map((c) => c.id),
        });
      }
    }
  }

  // 5. His Nobs: Jack in hand matching the Starter's suit (+1)
  let hasNobs = false;
  const nobsCard = hand.find((c) => c.rank === 11 && c.suit === starter.suit);
  if (nobsCard) {
    hasNobs = true;
    items.push({
      id: `nobs-${nobsCard.id}`,
      category: 'nobs',
      label: `His Nobs for 1 (${cardLabel(nobsCard)} matches ${cardLabel(starter)})`,
      points: 1,
      cardIds: [nobsCard.id, starter.id],
    });
  }

  const total = items.reduce((acc, item) => acc + item.points, 0);
  return { total, items, hasFlush, hasNobs };
}

/**
 * Fast numeric-only hand scorer used for exact 46-starter EV calculation.
 */
export function scoreHandFast(hand: Card[], starter: Card, isCrib: boolean): number {
  const c0 = hand[0];
  const c1 = hand[1];
  const c2 = hand[2];
  const c3 = hand[3];
  const c4 = starter;

  const p0 = c0.rank >= 10 ? 10 : c0.rank;
  const p1 = c1.rank >= 10 ? 10 : c1.rank;
  const p2 = c2.rank >= 10 ? 10 : c2.rank;
  const p3 = c3.rank >= 10 ? 10 : c3.rank;
  const p4 = c4.rank >= 10 ? 10 : c4.rank;
  const pips = [p0, p1, p2, p3, p4];

  let total = 0;

  // Fifteens (31 non-empty subsets, skip singletons since max pip is 10)
  for (let i = 0; i < 5; i++) {
    const si = pips[i];
    for (let j = i + 1; j < 5; j++) {
      const sij = si + pips[j];
      if (sij === 15) total += 2;
      else if (sij < 15) {
        for (let k = j + 1; k < 5; k++) {
          const sijk = sij + pips[k];
          if (sijk === 15) total += 2;
          else if (sijk < 15) {
            for (let l = k + 1; l < 5; l++) {
              const sijkl = sijk + pips[l];
              if (sijkl === 15) total += 2;
              else if (sijkl < 15) {
                for (let m = l + 1; m < 5; m++) {
                  if (sijkl + pips[m] === 15) total += 2;
                }
              }
            }
          }
        }
      }
    }
  }

  // Pairs + Runs using rank counts array (1..13)
  const counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  counts[c0.rank]++;
  counts[c1.rank]++;
  counts[c2.rank]++;
  counts[c3.rank]++;
  counts[c4.rank]++;

  for (let r = 1; r <= 13; r++) {
    const cnt = counts[r];
    if (cnt === 2) total += 2;
    else if (cnt === 3) total += 6;
    else if (cnt === 4) total += 12;
  }

  // Runs
  let bestRunLen = 0;
  let bestRunPts = 0;
  let curLen = 0;
  let curMult = 1;
  for (let r = 1; r <= 14; r++) {
    const cnt = r <= 13 ? counts[r] : 0;
    if (cnt > 0) {
      curLen++;
      curMult *= cnt;
    } else {
      if (curLen >= 3 && curLen > bestRunLen) {
        bestRunLen = curLen;
        bestRunPts = curLen * curMult;
      }
      curLen = 0;
      curMult = 1;
    }
  }
  total += bestRunPts;

  // Flush
  const fs = c0.suit;
  if (c1.suit === fs && c2.suit === fs && c3.suit === fs) {
    if (c4.suit === fs) total += 5;
    else if (!isCrib) total += 4;
  }

  // His Nobs
  const ss = c4.suit;
  if (
    (c0.rank === 11 && c0.suit === ss) ||
    (c1.rank === 11 && c1.suit === ss) ||
    (c2.rank === 11 && c2.suit === ss) ||
    (c3.rank === 11 && c3.suit === ss)
  ) {
    total += 1;
  }

  return total;
}

/**
 * Exact pegging score when playing `newCard` onto `existingSeries` (current count <= 31 series).
 * `newCount` is the running count AFTER `newCard` is played.
 */
export function scorePegging(
  existingSeries: Card[],
  newCard: Card,
  newCount: number
): PeggingScoreResult {
  const pile = [...existingSeries, newCard];
  let points = 0;
  const reasons: string[] = [];
  let isFifteen = false;
  let isThirtyOne = false;
  let pairCount = 0;
  let runLength = 0;

  if (newCount === 15) {
    points += 2;
    isFifteen = true;
    reasons.push('15 for 2');
  } else if (newCount === 31) {
    points += 2;
    isThirtyOne = true;
    reasons.push('31 for 2');
  }

  // Pairs from the end of the pile
  let matching = 1;
  for (let i = pile.length - 2; i >= 0; i--) {
    if (pile[i].rank === newCard.rank) {
      matching++;
    } else {
      break;
    }
  }
  if (matching === 2) {
    points += 2;
    pairCount = 2;
    reasons.push('Pair for 2');
  } else if (matching === 3) {
    points += 6;
    pairCount = 3;
    reasons.push('Pair royal for 6');
  } else if (matching === 4) {
    points += 12;
    pairCount = 4;
    reasons.push('Double pair royal for 12');
  }

  // Runs from the end of the pile (longest valid suffix length >= 3, any order)
  for (let len = pile.length; len >= 3; len--) {
    const slice = pile.slice(pile.length - len);
    const ranks = slice.map((c) => c.rank).sort((a, b) => a - b);
    let consecutive = true;
    for (let k = 1; k < ranks.length; k++) {
      if (ranks[k] !== ranks[k - 1] + 1) {
        consecutive = false;
        break;
      }
    }
    if (consecutive) {
      points += len;
      runLength = len;
      reasons.push(`Run of ${len} for ${len}`);
      break;
    }
  }

  return { points, reasons, isFifteen, isThirtyOne, pairCount, runLength };
}

/**
 * Heuristic expected value adjustment for discarding 2 cards into the crib.
 * Positive when it's your crib, negative when it's the opponent's crib.
 */
export function estimateCribValue(a: Card, b: Card): number {
  const pA = pipValue(a.rank);
  const pB = pipValue(b.rank);
  const diff = Math.abs(a.rank - b.rank);
  let val = 2.0; // baseline average crib value contribution

  // Pair in crib is very strong
  if (a.rank === b.rank) {
    val += 2.2;
    if (a.rank === 5) val += 2.5;
  }

  // Sum to 15 is strong
  if (pA + pB === 15) {
    val += 2.1;
  }

  // Single 5s are the strongest crib cards
  if (a.rank === 5) val += 1.65;
  if (b.rank === 5) val += 1.65;

  // Adjacent / near-adjacent cards build runs
  if (diff === 1) {
    val += 0.9;
    // 2-3, 3-4, 6-7, 7-8 are particularly strong connectors
    if (
      (a.rank >= 2 && a.rank <= 4 && b.rank >= 2 && b.rank <= 4) ||
      (a.rank >= 6 && a.rank <= 8 && b.rank >= 6 && b.rank <= 8)
    ) {
      val += 0.45;
    }
  } else if (diff === 2) {
    val += 0.45;
  }

  // Same suit helps crib flush (rare 5-card only) slightly
  if (a.suit === b.suit) {
    val += 0.25;
  }

  // Jack carries Nobs potential (~25% if starter matches)
  if (a.rank === 11) val += 0.35;
  if (b.rank === 11) val += 0.35;

  // High isolated cards (K, Q) and distant gaps (e.g. K-3, Q-4) are weaker
  if (diff >= 5 && pA + pB !== 15 && a.rank !== 5 && b.rank !== 5) {
    val -= 0.5;
  }
  if (a.rank === 13) val -= 0.35;
  if (b.rank === 13) val -= 0.35;

  return Math.max(0.2, val);
}

/**
 * Evaluates all 15 possible 2-card discards from a 6-card hand using exact EV
 * across all unseen starter cards (46 cards when only your hand is known).
 */
export function evaluateAllDiscards(
  hand6: Card[],
  isMyCrib: boolean,
  unseenCards: Card[]
): DiscardEvaluation[] {
  const results: DiscardEvaluation[] = [];
  const n = hand6.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const discard: [Card, Card] = [hand6[i], hand6[j]];
      const keepList: Card[] = [];
      for (let k = 0; k < n; k++) {
        if (k !== i && k !== j) keepList.push(hand6[k]);
      }
      const keep = keepList as [Card, Card, Card, Card];

      let sum = 0;
      let minScore = 99;
      let maxScore = 0;
      for (const starter of unseenCards) {
        const sc = scoreHandFast(keep, starter, false);
        sum += sc;
        if (sc < minScore) minScore = sc;
        if (sc > maxScore) maxScore = sc;
      }
      const expectedHand = unseenCards.length > 0 ? sum / unseenCards.length : 0;
      const cribBase = estimateCribValue(discard[0], discard[1]);
      // Offset crib average nicely so totalEV balances hand vs crib
      const cribAdjustment = isMyCrib ? cribBase : -cribBase;
      results.push({
        discard,
        keep,
        expectedHand,
        cribAdjustment,
        totalEV: expectedHand + cribAdjustment,
        minScore: minScore === 99 ? 0 : minScore,
        maxScore,
      });
    }
  }

  results.sort((a, b) => b.totalEV - a.totalEV);
  return results;
}

/**
 * Compute concise summary label for a breakdown (e.g. "Two 15s, Pair, Run of 3").
 */
export function formatBreakdownSummary(breakdown: HandScoreBreakdown): string {
  if (breakdown.total === 0) return 'Nineteen (zero points)';
  const counts = {
    fifteen: 0,
    pair: 0,
    run: 0,
    flush: 0,
    nobs: 0,
  };
  for (const item of breakdown.items) {
    counts[item.category]++;
  }
  const parts: string[] = [];
  if (counts.fifteen > 0) parts.push(`${counts.fifteen} fifteen${counts.fifteen > 1 ? 's' : ''}`);
  if (counts.pair > 0) parts.push(`${counts.pair} pair${counts.pair > 1 ? 's' : ''}`);
  if (counts.run > 0) {
    const runPts = breakdown.items
      .filter((it) => it.category === 'run')
      .reduce((acc, it) => acc + it.points, 0);
    parts.push(`${counts.run > 1 ? `${counts.run} runs` : 'run'} (+${runPts})`);
  }
  if (counts.flush > 0) parts.push('flush');
  if (counts.nobs > 0) parts.push('His Nobs');
  return parts.join(', ');
}
