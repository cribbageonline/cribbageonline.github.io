export type Suit = 'S' | 'H' | 'D' | 'C';

export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type PlayerId = 'player' | 'cpu';

export type Difficulty = 'relaxed' | 'standard' | 'expert';

export type RouteId =
  | 'home'
  | 'play'
  | 'calculator'
  | 'daily-puzzle'
  | 'cheat-sheet'
  | 'how-to-play'
  | 'strategy'
  | 'glossary'
  | 'faq'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'cookies';

export type ScoreCategory =
  | 'fifteen'
  | 'pair'
  | 'run'
  | 'flush'
  | 'nobs';

export interface ScoreItem {
  id: string;
  category: ScoreCategory;
  label: string;
  points: number;
  cardIds: string[];
}

export interface HandScoreBreakdown {
  total: number;
  items: ScoreItem[];
  hasFlush: boolean;
  hasNobs: boolean;
}

export interface PeggingPlay {
  player: PlayerId;
  card: Card;
  countAfter: number;
  points: number;
  reasons: string[];
  sequenceNumber: number;
}

export interface PeggingScoreResult {
  points: number;
  reasons: string[];
  isFifteen: boolean;
  isThirtyOne: boolean;
  pairCount: number;
  runLength: number;
}

export type GamePhase =
  | 'CUT_DEAL'
  | 'DISCARD'
  | 'CUT_STARTER'
  | 'PEGGING'
  | 'SHOW'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type ShowStage = 'NON_DEALER_HAND' | 'DEALER_HAND' | 'CRIB';

export interface RoundScores {
  roundNumber: number;
  dealer: PlayerId;
  playerHeels: number;
  cpuHeels: number;
  playerPegging: number;
  cpuPegging: number;
  playerHand: number;
  cpuHand: number;
  playerCrib: number;
  cpuCrib: number;
  playerMugginsLost: number;
  cpuMugginsGained: number;
  playerTotalAfter: number;
  cpuTotalAfter: number;
}

export interface MatchRecord {
  id: string;
  date: string;
  winner: PlayerId;
  playerScore: number;
  cpuScore: number;
  difficulty: Difficulty;
  muggins: boolean;
  outcome: 'Win' | 'Skunk Win' | 'Double Skunk Win' | 'Loss' | 'Skunk Loss' | 'Double Skunk Loss';
  rounds: number;
  highestHand: number;
}

export interface Preferences {
  difficulty: Difficulty;
  muggins: boolean;
  muted: boolean;
}

export interface CareerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  skunksGiven: number;
  skunksReceived: number;
  doubleSkunksGiven: number;
  doubleSkunksReceived: number;
  highestHand: number;
  highestCrib: number;
  bestPeggingRound: number;
  currentStreak: number;
  bestStreak: number;
  history: MatchRecord[];
}

export interface DiscardEvaluation {
  discard: [Card, Card];
  keep: [Card, Card, Card, Card];
  expectedHand: number;
  cribAdjustment: number;
  totalEV: number;
  minScore: number;
  maxScore: number;
}
