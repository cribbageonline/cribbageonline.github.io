import type { CareerStats, MatchRecord, Preferences } from './types';

export const PREFERENCES_KEY = 'cribbage_parlor_preferences';
export const STATS_KEY = 'cribbage_parlor_stats';
export const DAILY_KEY = 'cribbage_parlor_daily';

export interface DailyPuzzleProgress {
  lastSolvedDate: string | null;
  lastPickedIds: string[];
  lastRank: number | null;
  lastEvDelta: number | null;
  streak: number;
  bestStreak: number;
  totalSolved: number;
  optimalSolved: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  difficulty: 'standard',
  muggins: false,
  muted: false,
};

export const DEFAULT_STATS: CareerStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  skunksGiven: 0,
  skunksReceived: 0,
  doubleSkunksGiven: 0,
  doubleSkunksReceived: 0,
  highestHand: 0,
  highestCrib: 0,
  bestPeggingRound: 0,
  currentStreak: 0,
  bestStreak: 0,
  history: [],
};

export const DEFAULT_DAILY_PROGRESS: DailyPuzzleProgress = {
  lastSolvedDate: null,
  lastPickedIds: [],
  lastRank: null,
  lastEvDelta: null,
  streak: 0,
  bestStreak: 0,
  totalSolved: 0,
  optimalSolved: 0,
};

export function loadPreferences(): Preferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      difficulty:
        parsed.difficulty === 'relaxed' ||
        parsed.difficulty === 'standard' ||
        parsed.difficulty === 'expert'
          ? parsed.difficulty
          : 'standard',
      muggins: typeof parsed.muggins === 'boolean' ? parsed.muggins : false,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: Preferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadStats(): CareerStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<CareerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 25) : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: CareerStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STATS_KEY,
      JSON.stringify({
        ...stats,
        history: stats.history.slice(0, 25),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetStats(): CareerStats {
  saveStats(DEFAULT_STATS);
  return { ...DEFAULT_STATS, history: [] };
}

export function recordMatchOutcome(
  current: CareerStats,
  record: MatchRecord,
  bestCribThisMatch: number,
  bestPeggingThisMatch: number
): CareerStats {
  const isWin = record.winner === 'player';
  const nextStreak = isWin ? current.currentStreak + 1 : 0;

  const updated: CareerStats = {
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + (isWin ? 1 : 0),
    losses: current.losses + (isWin ? 0 : 1),
    skunksGiven: current.skunksGiven + (record.outcome === 'Skunk Win' ? 1 : 0),
    skunksReceived: current.skunksReceived + (record.outcome === 'Skunk Loss' ? 1 : 0),
    doubleSkunksGiven: current.doubleSkunksGiven + (record.outcome === 'Double Skunk Win' ? 1 : 0),
    doubleSkunksReceived:
      current.doubleSkunksReceived + (record.outcome === 'Double Skunk Loss' ? 1 : 0),
    highestHand: Math.max(current.highestHand, record.highestHand),
    highestCrib: Math.max(current.highestCrib, bestCribThisMatch),
    bestPeggingRound: Math.max(current.bestPeggingRound, bestPeggingThisMatch),
    currentStreak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    history: [record, ...current.history].slice(0, 25),
  };

  saveStats(updated);
  return updated;
}

export function loadDailyProgress(): DailyPuzzleProgress {
  if (typeof window === 'undefined') return DEFAULT_DAILY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(DAILY_KEY);
    if (!raw) return DEFAULT_DAILY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<DailyPuzzleProgress>;
    return {
      ...DEFAULT_DAILY_PROGRESS,
      ...parsed,
      lastPickedIds: Array.isArray(parsed.lastPickedIds) ? parsed.lastPickedIds : [],
    };
  } catch {
    return DEFAULT_DAILY_PROGRESS;
  }
}

export function saveDailyProgress(progress: DailyPuzzleProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
