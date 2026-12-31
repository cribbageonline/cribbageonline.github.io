import { MatchRecord, PlayerStats, UserPreferences } from './types';

const STATS_KEY = 'cribbage_parlor_stats_v1';
const PREFS_KEY = 'cribbage_parlor_prefs_v1';

export const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  skunksGiven: 0,
  skunksReceived: 0,
  doubleSkunksGiven: 0,
  doubleSkunksReceived: 0,
  highestHand: 0,
  highestCrib: 0,
  mostPeggingInRound: 0,
  currentStreak: 0,
  bestStreak: 0,
  history: [],
};

export const DEFAULT_PREFS: UserPreferences = {
  difficulty: 'standard',
  mugginsMode: false,
  soundEnabled: true,
  showCardHints: true,
};

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, history: [] };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { ...DEFAULT_STATS, history: [] };
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota/storage errors
  }
}

export function resetStats(): PlayerStats {
  const empty = { ...DEFAULT_STATS, history: [] };
  saveStats(empty);
  return empty;
}

export function recordMatchStats(
  stats: PlayerStats,
  record: MatchRecord,
  maxHand: number,
  maxCrib: number,
  maxPeggingRound: number
): PlayerStats {
  const next: PlayerStats = {
    ...stats,
    gamesPlayed: stats.gamesPlayed + 1,
    wins: stats.wins + (record.won ? 1 : 0),
    losses: stats.losses + (record.won ? 0 : 1),
    skunksGiven: stats.skunksGiven + (record.won && record.skunk ? 1 : 0),
    skunksReceived: stats.skunksReceived + (!record.won && record.skunk ? 1 : 0),
    doubleSkunksGiven: stats.doubleSkunksGiven + (record.won && record.doubleSkunk ? 1 : 0),
    doubleSkunksReceived: stats.doubleSkunksReceived + (!record.won && record.doubleSkunk ? 1 : 0),
    highestHand: Math.max(stats.highestHand, maxHand),
    highestCrib: Math.max(stats.highestCrib, maxCrib),
    mostPeggingInRound: Math.max(stats.mostPeggingInRound, maxPeggingRound),
    currentStreak: record.won ? stats.currentStreak + 1 : 0,
    bestStreak: record.won ? Math.max(stats.bestStreak, stats.currentStreak + 1) : stats.bestStreak,
    history: [record, ...stats.history].slice(0, 25),
  };
  saveStats(next);
  return next;
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
