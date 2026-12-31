import { Card, HandScoreResult, Rank, ScoreBreakdownItem, Suit } from './types';

export const WINNING_SCORE = 121;
export const SKUNK_THRESHOLD = 91;
export const DOUBLE_SKUNK_THRESHOLD = 61;

export const SUITS: Suit[] = ['S', 'H', 'D', 'C'];
export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

export function rankLabel(rank: Rank): string {
  switch (rank) {
    case 1:
      return 'A';
    case 11:
      return 'J';
    case 12:
      return 'Q';
    case 13:
      return 'K';
    default:
      return String(rank);
  }
}

export function rankName(rank: Rank): string {
  switch (rank) {
    case 1:
      return 'Ace';
    case 11:
      return 'Jack';
    case 12:
      return 'Queen';
    case 13:
      return 'King';
    default:
      return String(rank);
  }
}

export function suitSymbol(suit: Suit): string {
  switch (suit) {
    case 'S':
      return '♠';
    case 'H':
      return '♥';
    case 'D':
      return '♦';
    case 'C':
      return '♣';
  }
}

export function suitName(suit: Suit): string {
  switch (suit) {
    case 'S':
      return 'Spades';
    case 'H':
      return 'Hearts';
    case 'D':
      return 'Diamonds';
    case 'C':
      return 'Clubs';
  }
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'H' || suit === 'D';
}

export function cardValue(card: Card): number {
  return card.rank >= 10 ? 10 : card.rank;
}

export function cardShort(card: Card): string {
  return `${rankLabel(card.rank)}${suitSymbol(card.suit)}`;
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sortCards(cards: Card[]): Card[] {
  const suitOrder: Record<Suit, number> = { S: 0, H: 1, C: 2, D: 3 };
  return [...cards].sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    return suitOrder[a.suit] - suitOrder[b.suit];
  });
}

/**
 * Score a newly played card during Pegging (The Play).
 * `sequenceCards` is the list of cards played in the current 31-count sequence INCLUDING the new card.
 */
export function scorePeggingPlay(
  sequenceCards: Card[],
  runningCount: number
): { points: number; items: ScoreBreakdownItem[]; summary: string } {
  const items: ScoreBreakdownItem[] = [];
  const lastCard = sequenceCards[sequenceCards.length - 1];
  let idx = 0;

  // 15 or 31
  if (runningCount === 15) {
    items.push({
      id: `peg-15-${idx++}`,
      category: 'fifteen',
      label: 'Fifteen for 2',
      points: 2,
      cardIds: sequenceCards.map((c) => c.id),
    });
  } else if (runningCount === 31) {
    items.push({
      id: `peg-31-${idx++}`,
      category: 'thirty_one',
      label: 'Thirty-one for 2',
      points: 2,
      cardIds: sequenceCards.map((c) => c.id),
    });
  }

  // Pairs / Pair Royal (3) / Double Pair Royal (4)
  let matchCount = 1;
  for (let i = sequenceCards.length - 2; i >= 0; i--) {
    if (sequenceCards[i].rank === lastCard.rank) {
      matchCount++;
    } else {
      break;
    }
  }
  if (matchCount >= 2) {
    const matchedIds = sequenceCards.slice(sequenceCards.length - matchCount).map((c) => c.id);
    if (matchCount === 2) {
      items.push({
        id: `peg-pair-${idx++}`,
        category: 'pair',
        label: `Pair of ${rankLabel(lastCard.rank)}s`,
        points: 2,
        cardIds: matchedIds,
      });
    } else if (matchCount === 3) {
      items.push({
        id: `peg-trips-${idx++}`,
        category: 'pair_royal',
        label: `Pair royal (${rankLabel(lastCard.rank)}s)`,
        points: 6,
        cardIds: matchedIds,
      });
    } else if (matchCount >= 4) {
      items.push({
        id: `peg-quads-${idx++}`,
        category: 'double_pair_royal',
        label: `Double pair royal (${rankLabel(lastCard.rank)}s)`,
        points: 12,
        cardIds: matchedIds,
      });
    }
  }

  // Runs of 3+ at the end of the sequence (any order, no duplicates)
  let longestRunLen = 0;
  const n = sequenceCards.length;
  for (let len = n; len >= 3; len--) {
    const slice = sequenceCards.slice(n - len);
    const ranks = slice.map((c) => c.rank).sort((a, b) => a - b);
    let consecutive = true;
    for (let i = 1; i < ranks.length; i++) {
      if (ranks[i] !== ranks[i - 1] + 1) {
        consecutive = false;
        break;
      }
    }
    if (consecutive) {
      longestRunLen = len;
      break;
    }
  }
  if (longestRunLen >= 3) {
    const runCards = sequenceCards.slice(n - longestRunLen);
    items.push({
      id: `peg-run-${idx++}`,
      category: 'run',
      label: `Run of ${longestRunLen}`,
      points: longestRunLen,
      cardIds: runCards.map((c) => c.id),
    });
  }

  const points = items.reduce((sum, item) => sum + item.points, 0);
  const summary = items.map((i) => i.label).join(' + ');
  return { points, items, summary };
}

/**
 * Fully authentic Cribbage Show scorer (Hand or Crib).
 * Returns exact point total plus every individual scoring combination with cardIds for UI highlighting.
 */
export function scoreHand(
  handCards: Card[],
  starter: Card,
  isCrib = false
): HandScoreResult {
  const allCards = [...handCards, starter];
  const items: ScoreBreakdownItem[] = [];
  let itemId = 0;

  // 1. Fifteens (all subsets of length >= 2 summing to 15)
  const n = allCards.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    let sum = 0;
    const subset: Card[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        sum += cardValue(allCards[i]);
        subset.push(allCards[i]);
      }
    }
    if (subset.length >= 2 && sum === 15) {
      const sorted = sortCards(subset);
      items.push({
        id: `15-${itemId++}`,
        category: 'fifteen',
        label: `15 for 2 (${sorted.map((c) => rankLabel(c.rank)).join(' + ')})`,
        points: 2,
        cardIds: sorted.map((c) => c.id),
      });
    }
  }

  // 2. Pairs (every matching pair of cards)
  const rankGroups = new Map<Rank, Card[]>();
  for (const card of allCards) {
    const group = rankGroups.get(card.rank) ?? [];
    group.push(card);
    rankGroups.set(card.rank, group);
  }
  for (const [rank, cards] of rankGroups.entries()) {
    if (cards.length === 2) {
      items.push({
        id: `pair-${itemId++}`,
        category: 'pair',
        label: `Pair of ${rankLabel(rank)}s`,
        points: 2,
        cardIds: cards.map((c) => c.id),
      });
    } else if (cards.length === 3) {
      items.push({
        id: `trips-${itemId++}`,
        category: 'pair_royal',
        label: `Three ${rankLabel(rank)}s (3 pairs)`,
        points: 6,
        cardIds: cards.map((c) => c.id),
      });
    } else if (cards.length === 4) {
      items.push({
        id: `quads-${itemId++}`,
        category: 'double_pair_royal',
        label: `Four ${rankLabel(rank)}s (6 pairs)`,
        points: 12,
        cardIds: cards.map((c) => c.id),
      });
    }
  }

  // 3. Runs (longest consecutive unique rank span >= 3, multiplied by rank multiplicity)
  const uniqueRanks = Array.from(rankGroups.keys()).sort((a, b) => a - b);
  let bestRunRanges: Rank[][] = [];
  let maxLen = 0;

  let currentRange: Rank[] = [];
  for (let i = 0; i < uniqueRanks.length; i++) {
    if (currentRange.length === 0 || uniqueRanks[i] === currentRange[currentRange.length - 1] + 1) {
      currentRange.push(uniqueRanks[i]);
    } else {
      if (currentRange.length >= 3) {
        if (currentRange.length > maxLen) {
          maxLen = currentRange.length;
          bestRunRanges = [currentRange];
        } else if (currentRange.length === maxLen) {
          bestRunRanges.push(currentRange);
        }
      }
      currentRange = [uniqueRanks[i]];
    }
  }
  if (currentRange.length >= 3) {
    if (currentRange.length > maxLen) {
      maxLen = currentRange.length;
      bestRunRanges = [currentRange];
    } else if (currentRange.length === maxLen) {
      bestRunRanges.push(currentRange);
    }
  }

  for (const range of bestRunRanges) {
    // Expand cartesian product so double/triple/double-double runs are itemized cleanly
    const expand = (idx: number, acc: Card[]): Card[][] => {
      if (idx === range.length) return [acc];
      const candidates = rankGroups.get(range[idx]) ?? [];
      const out: Card[][] = [];
      for (const c of candidates) {
        out.push(...expand(idx + 1, [...acc, c]));
      }
      return out;
    };
    const combinations = expand(0, []);
    for (const combo of combinations) {
      items.push({
        id: `run-${itemId++}`,
        category: 'run',
        label: `Run of ${range.length} (${combo.map((c) => rankLabel(c.rank)).join('-')})`,
        points: range.length,
        cardIds: combo.map((c) => c.id),
      });
    }
  }

  // 4. Flush
  if (handCards.length === 4) {
    const firstSuit = handCards[0].suit;
    const allHandMatch = handCards.every((c) => c.suit === firstSuit);
    if (allHandMatch) {
      const starterMatches = starter.suit === firstSuit;
      if (isCrib) {
        if (starterMatches) {
          items.push({
            id: `flush-${itemId++}`,
            category: 'flush',
            label: `5-card crib flush (${suitSymbol(firstSuit)})`,
            points: 5,
            cardIds: allCards.map((c) => c.id),
          });
        }
      } else {
        if (starterMatches) {
          items.push({
            id: `flush-${itemId++}`,
            category: 'flush',
            label: `5-card flush (${suitSymbol(firstSuit)})`,
            points: 5,
            cardIds: allCards.map((c) => c.id),
          });
        } else {
          items.push({
            id: `flush-${itemId++}`,
            category: 'flush',
            label: `4-card flush (${suitSymbol(firstSuit)})`,
            points: 4,
            cardIds: handCards.map((c) => c.id),
          });
        }
      }
    }
  }

  // 5. His Nobs (Jack in hand matching Starter suit)
  const nobsCard = handCards.find((c) => c.rank === 11 && c.suit === starter.suit);
  if (nobsCard) {
    items.push({
      id: `nobs-${itemId++}`,
      category: 'nobs',
      label: `His Nobs (${cardShort(nobsCard)})`,
      points: 1,
      cardIds: [nobsCard.id, starter.id],
    });
  }

  const total = items.reduce((sum, item) => sum + item.points, 0);
  return { total, items };
}

/**
 * Fast numeric-only hand score for AI expected value simulations (no object/string allocation).
 */
export function fastScoreHand(hand: Card[], starter: Card, isCrib = false): number {
  const c0 = hand[0], c1 = hand[1], c2 = hand[2], c3 = hand[3], c4 = starter;
  const v0 = c0.rank >= 10 ? 10 : c0.rank;
  const v1 = c1.rank >= 10 ? 10 : c1.rank;
  const v2 = c2.rank >= 10 ? 10 : c2.rank;
  const v3 = c3.rank >= 10 ? 10 : c3.rank;
  const v4 = c4.rank >= 10 ? 10 : c4.rank;

  let score = 0;

  // Fifteens — check all 26 subsets of size >= 2
  const vals = [v0, v1, v2, v3, v4];
  for (let mask = 3; mask < 32; mask++) {
    // skip single bits (1, 2, 4, 8, 16)
    if ((mask & (mask - 1)) === 0) continue;
    let s = 0;
    if (mask & 1) s += vals[0];
    if (mask & 2) s += vals[1];
    if (mask & 4) s += vals[2];
    if (mask & 8) s += vals[3];
    if (mask & 16) s += vals[4];
    if (s === 15) score += 2;
  }

  // Rank counts for pairs & runs
  const counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  counts[c0.rank]++;
  counts[c1.rank]++;
  counts[c2.rank]++;
  counts[c3.rank]++;
  counts[c4.rank]++;

  // Pairs
  for (let r = 1; r <= 13; r++) {
    const cnt = counts[r];
    if (cnt === 2) score += 2;
    else if (cnt === 3) score += 6;
    else if (cnt === 4) score += 12;
  }

  // Runs
  let runLen = 0;
  let runMult = 1;
  for (let r = 1; r <= 13; r++) {
    const cnt = counts[r];
    if (cnt > 0) {
      runLen++;
      runMult *= cnt;
    } else {
      if (runLen >= 3) score += runLen * runMult;
      runLen = 0;
      runMult = 1;
    }
  }
  if (runLen >= 3) score += runLen * runMult;

  // Flush
  const s0 = c0.suit;
  if (c1.suit === s0 && c2.suit === s0 && c3.suit === s0) {
    if (c4.suit === s0) score += 5;
    else if (!isCrib) score += 4;
  }

  // His Nobs
  const stSuit = c4.suit;
  if (
    (c0.rank === 11 && c0.suit === stSuit) ||
    (c1.rank === 11 && c1.suit === stSuit) ||
    (c2.rank === 11 && c2.suit === stSuit) ||
    (c3.rank === 11 && c3.suit === stSuit)
  ) {
    score += 1;
  }

  return score;
}

export function getLegalPeggingCards(hand: Card[], runningCount: number): Card[] {
  return hand.filter((c) => runningCount + cardValue(c) <= 31);
}
