import {
  cardValue,
  createDeck,
  fastScoreHand,
  getLegalPeggingCards,
  scorePeggingPlay,
} from './cribbage';
import { Card, Difficulty } from './types';

/**
 * Estimates the crib value contribution of discarding two specific cards.
 * Positive value favors the owner of the crib.
 */
function estimateCribPotential(a: Card, b: Card): number {
  const va = cardValue(a);
  const vb = cardValue(b);
  let value = 4.2; // Baseline average cribbage crib is roughly 4.2–4.8

  // 5s are famously the strongest crib cards
  if (a.rank === 5) value += 1.55;
  if (b.rank === 5) value += 1.55;

  // Pair in crib guarantees at least 2 points
  if (a.rank === b.rank) {
    value += a.rank === 5 ? 2.4 : 1.75;
  }

  // Direct 15 sum guarantees at least 2 points
  if (va + vb === 15) {
    value += 2.05;
  }

  // Connected cards (especially 7-8, 2-3, 6-7, 3-4) make strong runs/15s
  const diff = Math.abs(a.rank - b.rank);
  if (diff === 1) {
    value += 0.95;
    if ((a.rank === 7 && b.rank === 8) || (a.rank === 8 && b.rank === 7)) value += 0.8;
    if ((a.rank === 2 && b.rank === 3) || (a.rank === 3 && b.rank === 2)) value += 0.65;
  } else if (diff === 2) {
    value += 0.45;
  }

  // 7 and 8 / 6 and 9 / 4 and A synergy
  if (va + vb === 5) value += 0.6; // Any 10-value card makes 15

  // Suited cards give small flush/nobs bonus
  if (a.suit === b.suit) {
    value += 0.25;
  }

  // Jacks give nobs chance
  if (a.rank === 11) value += 0.22;
  if (b.rank === 11) value += 0.22;

  // King and Queen / Ace tend to score less flexibly than mid cards (unless paired/suited/15)
  if ((a.rank === 13 || b.rank === 13) && diff > 2) value -= 0.2;
  if ((a.rank === 1 || b.rank === 1) && diff > 2) value -= 0.15;

  return value;
}

export interface DiscardEvaluation {
  discard: [Card, Card];
  keep: Card[];
  avgHand: number;
  cribAdjust: number;
  netValue: number;
}

/**
 * Evaluates all 15 possible 2-card discards from a 6-card hand.
 */
export function evaluateDiscards(hand6: Card[], isMyCrib: boolean): DiscardEvaluation[] {
  const handIds = new Set(hand6.map((c) => c.id));
  const unseen = createDeck().filter((c) => !handIds.has(c.id));
  const results: DiscardEvaluation[] = [];

  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      const discard: [Card, Card] = [hand6[i], hand6[j]];
      const keep: Card[] = [];
      for (let k = 0; k < 6; k++) {
        if (k !== i && k !== j) keep.push(hand6[k]);
      }

      // Exact expected hand value across all 46 unseen starter cards
      let totalHand = 0;
      for (let u = 0; u < unseen.length; u++) {
        totalHand += fastScoreHand(keep, unseen[u], false);
      }
      const avgHand = totalHand / unseen.length;
      const cribEst = estimateCribPotential(discard[0], discard[1]);
      const cribAdjust = isMyCrib ? cribEst * 0.85 : -cribEst * 0.85;

      results.push({
        discard,
        keep,
        avgHand,
        cribAdjust,
        netValue: avgHand + cribAdjust,
      });
    }
  }

  return results.sort((a, b) => b.netValue - a.netValue);
}

/**
 * Choose 2 cards for the AI to discard to the crib.
 */
export function chooseCpuDiscard(
  hand6: Card[],
  isCpuCrib: boolean,
  difficulty: Difficulty
): [Card, Card] {
  const evaluated = evaluateDiscards(hand6, isCpuCrib);

  if (difficulty === 'expert') {
    return evaluated[0].discard;
  }

  if (difficulty === 'standard') {
    // Mostly optimal, occasionally picks 2nd best if close
    if (evaluated.length > 1 && Math.random() < 0.18 && evaluated[0].netValue - evaluated[1].netValue < 1.2) {
      return evaluated[1].discard;
    }
    return evaluated[0].discard;
  }

  // Relaxed: picks randomly among the top 4-5 reasonable plays
  const topPool = evaluated.slice(0, Math.min(5, evaluated.length));
  return topPool[Math.floor(Math.random() * topPool.length)].discard;
}

/**
 * Choose the best card for the AI to play during Pegging.
 */
export function chooseCpuPeggingCard(
  hand: Card[],
  sequenceCards: Card[],
  runningCount: number,
  cpuScore: number,
  playerScore: number,
  difficulty: Difficulty
): Card | null {
  const legal = getLegalPeggingCards(hand, runningCount);
  if (legal.length === 0) return null;
  if (legal.length === 1) return legal[0];

  if (difficulty === 'relaxed') {
    // Prefer immediate points, otherwise mostly random legal card
    const scoringMoves = legal
      .map((card) => ({
        card,
        pts: scorePeggingPlay([...sequenceCards, card], runningCount + cardValue(card)).points,
      }))
      .sort((a, b) => b.pts - a.pts);

    if (scoringMoves[0].pts > 0 && Math.random() < 0.65) {
      return scoringMoves[0].card;
    }
    return legal[Math.floor(Math.random() * legal.length)];
  }

  const endgame = cpuScore >= 113 || playerScore >= 113;

  const scored = legal.map((card) => {
    const newCount = runningCount + cardValue(card);
    const immediate = scorePeggingPlay([...sequenceCards, card], newCount).points;
    let utility = immediate * 4.5;

    // Leading (count === 0)
    if (runningCount === 0) {
      // Never lead a 5 if avoidable
      if (cardValue(card) === 5) utility -= 5.0;
      // Prefer leading 4 or lower (can't be hit for 15 with a 10)
      if (cardValue(card) <= 4) utility += 1.4;
      // Slight preference to lead from a pair in remaining hand
      const sameRankCount = hand.filter((c) => c.rank === card.rank).length;
      if (sameRankCount >= 2 && cardValue(card) !== 5) utility += 1.3;
      // Avoid leading Aces too eagerly when saving for 31 (slight preference)
      if (card.rank === 1 && hand.length > 2) utility -= 0.4;
    } else {
      // Defensive count awareness: avoid handing opponent easy 15 or 31
      if (newCount === 5) utility -= 4.2;
      if (newCount === 21) utility -= 3.8;
      if (newCount === 11) utility -= 1.2;
      if (newCount === 10 || newCount === 20) utility -= 0.4;

      // High counts near 31 squeeze the opponent
      if (newCount >= 27 && newCount <= 30) utility += 1.6;
      if (newCount === 31) utility += 2.2;
      if (newCount === 15) utility += 1.5;

      // Save small cards (A, 2, 3, 4) for late count / Go / 31 when not scoring
      if (immediate === 0 && card.rank <= 4 && hand.length >= 2) {
        utility -= 0.65;
      }

      // Avoid setting up a dangerous run on 2 adjacent cards
      if (sequenceCards.length === 1 && immediate === 0) {
        const diff = Math.abs(sequenceCards[0].rank - card.rank);
        if (diff === 1 || diff === 2) utility -= 0.9;
      }
    }

    // Immediate winning move takes absolute priority!
    if (cpuScore + immediate >= 121) {
      utility += 1000;
    }

    // Expert adds slight caution when opponent is on the doorstep
    if (difficulty === 'expert' && endgame && cpuScore + immediate < 121) {
      if (newCount === 5 || newCount === 21) utility -= 2.5;
      if (newCount >= 26) utility += 1.0;
    }

    // Tiny deterministic-feeling tiebreaker variance on standard
    if (difficulty === 'standard') {
      utility += Math.random() * 0.6;
    }

    return { card, utility };
  });

  scored.sort((a, b) => b.utility - a.utility);
  return scored[0].card;
}
