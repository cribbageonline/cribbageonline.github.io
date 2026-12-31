import type { Card, Rank, Suit } from './types';

export const SUITS: readonly Suit[] = ['S', 'H', 'D', 'C'] as const;
export const RANKS: readonly Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export const SUIT_SYMBOL: Record<Suit, string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
};

export const SUIT_NAME: Record<Suit, string> = {
  S: 'Spades',
  H: 'Hearts',
  D: 'Diamonds',
  C: 'Clubs',
};

export const RANK_LABEL: Record<Rank, string> = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
};

export const RANK_NAME: Record<Rank, string> = {
  1: 'Ace',
  2: 'Two',
  3: 'Three',
  4: 'Four',
  5: 'Five',
  6: 'Six',
  7: 'Seven',
  8: 'Eight',
  9: 'Nine',
  10: 'Ten',
  11: 'Jack',
  12: 'Queen',
  13: 'King',
};

export function isRedSuit(suit: Suit): boolean {
  return suit === 'H' || suit === 'D';
}

export function pipValue(rank: Rank): number {
  return rank >= 10 ? 10 : rank;
}

export function cardLabel(card: Card): string {
  return `${RANK_LABEL[card.rank]}${SUIT_SYMBOL[card.suit]}`;
}

export function cardFullName(card: Card): string {
  return `${RANK_NAME[card.rank]} of ${SUIT_NAME[card.suit]}`;
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${RANK_LABEL[rank]}${suit}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

/**
 * Unbiased Fisher-Yates shuffle backed by crypto.getRandomValues when available.
 */
export function shuffleDeck(input: Card[]): Card[] {
  const deck = [...input];
  const cryptoObj = typeof window !== 'undefined' ? window.crypto : undefined;

  for (let i = deck.length - 1; i > 0; i--) {
    let j: number;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
      const limit = Math.floor(0xffffffff / (i + 1)) * (i + 1);
      const buf = new Uint32Array(1);
      let r: number;
      do {
        cryptoObj.getRandomValues(buf);
        r = buf[0];
      } while (r >= limit);
      j = r % (i + 1);
    } else {
      j = Math.floor(Math.random() * (i + 1));
    }
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

export function sortHand(cards: Card[]): Card[] {
  const suitOrder: Record<Suit, number> = { S: 0, H: 1, D: 2, C: 3 };
  return [...cards].sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    return suitOrder[a.suit] - suitOrder[b.suit];
  });
}

export function getUnseenCards(knownCards: Card[]): Card[] {
  const knownIds = new Set(knownCards.map((c) => c.id));
  return createDeck().filter((c) => !knownIds.has(c.id));
}

export function makeCard(rank: Rank, suit: Suit): Card {
  return {
    id: `${RANK_LABEL[rank]}${suit}`,
    suit,
    rank,
  };
}
