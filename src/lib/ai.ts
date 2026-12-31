import { getUnseenCards, pipValue } from './cards';
import { evaluateAllDiscards, scorePegging } from './scoring';
import type { Card, Difficulty } from './types';

/**
 * Chooses 2 cards for the CPU to discard into the crib.
 */
export function chooseCpuDiscard(
  hand6: Card[],
  isCpuCrib: boolean,
  difficulty: Difficulty,
  cpuScore: number,
  playerScore: number
): [Card, Card] {
  const unseen = getUnseenCards(hand6);
  const evals = evaluateAllDiscards(hand6, isCpuCrib, unseen);

  if (difficulty === 'relaxed') {
    // Pick from top 6 with gentle randomness so relaxed feels friendly & human
    const pool = evals.slice(0, Math.min(6, evals.length));
    const idx = Math.floor(Math.random() * pool.length);
    return pool[idx].discard;
  }

  if (difficulty === 'standard') {
    // Strong EV pick with occasional tiny jitter between nearly-tied lines
    const best = evals[0];
    const close = evals.filter((e) => best.totalEV - e.totalEV <= 0.45);
    return close[Math.floor(Math.random() * close.length)].discard;
  }

  // Expert: exact 46-starter EV + endgame awareness
  const cpuNearWin = cpuScore >= 108;
  const playerNearWin = playerScore >= 108;

  let bestChoice = evals[0];
  let bestAdjusted = -999;

  for (const e of evals) {
    let score = e.totalEV;
    const [d0, d1] = e.discard;
    const p0 = pipValue(d0.rank);
    const p1 = pipValue(d1.rank);

    // Extra defense against opponent's crib in tight endgames
    if (!isCpuCrib && playerNearWin) {
      if (d0.rank === 5 || d1.rank === 5) score -= 1.2;
      if (p0 + p1 === 15) score -= 1.0;
      if (d0.rank === d1.rank) score -= 0.8;
    }

    // If CPU is very close to 121 and counting first (not dealer), prioritize safe low pegging cards (A/2/3/4)
    if (cpuNearWin && !isCpuCrib) {
      const lowKeep = e.keep.filter((c) => c.rank <= 4).length;
      score += lowKeep * 0.25;
    }

    // Subtle preference to avoid discarding a lone 5 to player's crib even if slightly higher hand EV
    if (!isCpuCrib && (d0.rank === 5 || d1.rank === 5) && e.expectedHand < 10) {
      score -= 0.35;
    }

    if (score > bestAdjusted) {
      bestAdjusted = score;
      bestChoice = e;
    }
  }

  return bestChoice.discard;
}

/**
 * Chooses a legal pegging card for the CPU opponent.
 */
export function chooseCpuPeggingCard(
  legalCards: Card[],
  currentSeries: Card[],
  currentCount: number,
  difficulty: Difficulty,
  cpuRemainingHand: Card[],
  cpuScore: number
): Card {
  if (legalCards.length === 1) return legalCards[0];

  if (difficulty === 'relaxed') {
    // Mostly greedy if points available, otherwise random legal
    const scoring = legalCards
      .map((card) => ({
        card,
        pts: scorePegging(currentSeries, card, currentCount + pipValue(card.rank)).points,
      }))
      .sort((a, b) => b.pts - a.pts);

    if (scoring[0].pts > 0 && Math.random() < 0.75) {
      return scoring[0].card;
    }
    return legalCards[Math.floor(Math.random() * legalCards.length)];
  }

  const isLeading = currentSeries.length === 0;
  const nearWin = cpuScore >= 110;

  let bestCard = legalCards[0];
  let bestUtility = -999;

  for (const card of legalCards) {
    const pv = pipValue(card.rank);
    const nextCount = currentCount + pv;
    const peg = scorePegging(currentSeries, card, nextCount);
    let utility = peg.points * 3.0;

    // Immediate win bonus
    if (cpuScore + peg.points >= 121) {
      return card;
    }

    if (isLeading) {
      // Classic Cribbage leading theory
      if (card.rank === 5) {
        utility -= difficulty === 'expert' ? 6.0 : 3.5; // Never lead a 5
      } else if (card.rank === 4) {
        utility += 1.9; // Safe lead (cannot make 15 with a 10)
      } else if (card.rank === 3) {
        utility += 1.5;
      } else if (card.rank === 2) {
        utility += 1.2;
      } else if (card.rank === 1) {
        utility += 0.8;
      } else if (card.rank >= 6 && card.rank <= 9) {
        utility -= 0.4;
      }

      // Bonus for leading a pair when holding a backup card of same rank (bait pair royal)
      const sameRankCount = cpuRemainingHand.filter((c) => c.rank === card.rank).length;
      if (sameRankCount >= 2 && card.rank <= 4) {
        utility += difficulty === 'expert' ? 2.2 : 1.0;
      }

      // Save A/2 for late Go/31 on expert when we have higher safe leads
      if (difficulty === 'expert' && (card.rank === 1 || card.rank === 2) && cpuRemainingHand.some((c) => c.rank === 3 || c.rank === 4)) {
        utility -= 0.9;
      }
    } else {
      // Defensive count traps
      if (nextCount === 5) utility -= difficulty === 'expert' ? 4.2 : 2.2;
      if (nextCount === 11) utility -= difficulty === 'expert' ? 3.5 : 1.8;
      if (nextCount === 21) utility -= difficulty === 'expert' ? 4.8 : 2.4;

      // Avoid setting up easy 31 with a 10
      if (nextCount >= 22 && nextCount <= 28) {
        utility += 0.4;
      }
      if (nextCount === 29 || nextCount === 30) {
        utility += 0.7; // Likely forces a Go
      }

      // Avoid leaving a 2-card run setup when opponent can easily score 3 or 4
      if (difficulty === 'expert' && currentSeries.length >= 1) {
        const last = currentSeries[currentSeries.length - 1];
        const gap = Math.abs(last.rank - card.rank);
        if (gap === 1 && peg.runLength === 0 && nextCount <= 20) {
          utility -= 1.5;
        }
        if (gap === 2 && peg.runLength === 0 && nextCount <= 20) {
          utility -= 0.8;
        }
      }

      // Save Aces and 2s for endgame Go / 31 plays
      if (difficulty === 'expert' && (card.rank === 1 || card.rank === 2) && peg.points === 0 && nextCount < 25) {
        utility -= 1.1;
      }

      // Keep a backup 10-card if near win or mid-count
      if (nearWin && peg.points > 0) {
        utility += 1.5;
      }
    }

    // Small tie-break randomness on standard
    if (difficulty === 'standard') {
      utility += Math.random() * 0.45;
    } else {
      utility += Math.random() * 0.05;
    }

    if (utility > bestUtility) {
      bestUtility = utility;
      bestCard = card;
    }
  }

  return bestCard;
}
