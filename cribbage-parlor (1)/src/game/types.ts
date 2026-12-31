export type Suit = 'S' | 'H' | 'D' | 'C';

export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type PlayerId = 'player' | 'cpu';

export type Difficulty = 'relaxed' | 'standard' | 'expert';

export type GamePhase =
  | 'TITLE_MENU'
  | 'CUT_FOR_DEAL'
  | 'DISCARD'
  | 'CUT_STARTER'
  | 'PEGGING'
  | 'SHOW_NON_DEALER'
  | 'SHOW_DEALER'
  | 'SHOW_CRIB'
  | 'ROUND_COMPLETE'
  | 'GAME_OVER';

export type ScoreCategory =
  | 'fifteen'
  | 'pair'
  | 'pair_royal'
  | 'double_pair_royal'
  | 'run'
  | 'flush'
  | 'nobs'
  | 'heels'
  | 'thirty_one'
  | 'go'
  | 'last_card';

export interface ScoreBreakdownItem {
  id: string;
  category: ScoreCategory;
  label: string;
  points: number;
  cardIds: string[];
}

export interface HandScoreResult {
  total: number;
  items: ScoreBreakdownItem[];
}

export interface PeggingEntry {
  card: Card;
  playedBy: PlayerId;
  runningCount: number;
  pointsAwarded: number;
  reason?: string;
}

export interface PegState {
  front: number;
  back: number;
}

export interface ScoreEvent {
  id: number;
  player: PlayerId;
  points: number;
  label: string;
}

export interface RoundSummary {
  roundNumber: number;
  dealer: PlayerId;
  playerPegging: number;
  cpuPegging: number;
  playerHand: number;
  cpuHand: number;
  cribPoints: number;
  cribOwner: PlayerId;
  heelsPoints: number;
  heelsOwner: PlayerId | null;
}

export interface MatchRecord {
  id: string;
  date: string;
  difficulty: Difficulty;
  playerScore: number;
  cpuScore: number;
  won: boolean;
  skunk: boolean;
  doubleSkunk: boolean;
  rounds: number;
  highestHand: number;
  mugginsMode: boolean;
}

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  skunksGiven: number;
  skunksReceived: number;
  doubleSkunksGiven: number;
  doubleSkunksReceived: number;
  highestHand: number;
  highestCrib: number;
  mostPeggingInRound: number;
  currentStreak: number;
  bestStreak: number;
  history: MatchRecord[];
}

export interface UserPreferences {
  difficulty: Difficulty;
  mugginsMode: boolean;
  soundEnabled: boolean;
  showCardHints: boolean;
}

export interface ActiveShowState {
  target: 'non_dealer_hand' | 'dealer_hand' | 'crib';
  owner: PlayerId;
  title: string;
  handCards: Card[];
  starter: Card;
  isCrib: boolean;
  result: HandScoreResult;
  // Muggins manual claim tracking (only when player owns hand & muggins mode is on)
  awaitingClaim: boolean;
  claimedScore?: number;
  mugginsOutcome?: {
    claimed: number;
    actual: number;
    deltaStolen: number;
    message: string;
  };
}

export interface PeggingLogItem {
  id: number;
  round: number;
  text: string;
  player?: PlayerId;
  points?: number;
}
