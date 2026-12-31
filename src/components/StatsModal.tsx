import React from 'react';
import { Trash2, X } from 'lucide-react';
import { PlayerStats } from '../game/types';

interface StatsModalProps {
  open: boolean;
  stats: PlayerStats;
  onReset: () => void;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ open, stats, onReset, onClose }) => {
  if (!open) return null;

  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stats-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto parlor-scroll rounded-2xl bg-[#102b20] border border-[#d4af37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-6 sm:p-8 text-[#f6f1e6]"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#d4af37]/20">
          <div>
            <h2 id="stats-title" className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef]">
              Parlor Record
            </h2>
            <p className="text-sm text-[#cfc6b3] mt-1">
              Saved locally in this browser across sessions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics"
            className="p-2 rounded-lg text-[#d6c9ae] hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-6 border-b border-white/10">
          <div>
            <div className="text-xs text-[#cfc6b3]">Record</div>
            <div className="text-2xl font-mono font-semibold text-[#fdf8ef] tabular-nums mt-1">
              {stats.wins}–{stats.losses}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#cfc6b3]">Win Rate</div>
            <div className="text-2xl font-mono font-semibold text-[#e6c968] tabular-nums mt-1">
              {winRate}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#cfc6b3]">Current Streak</div>
            <div className="text-2xl font-mono font-semibold text-[#fdf8ef] tabular-nums mt-1">
              {stats.currentStreak}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#cfc6b3]">Best Streak</div>
            <div className="text-2xl font-mono font-semibold text-[#fdf8ef] tabular-nums mt-1">
              {stats.bestStreak}
            </div>
          </div>
        </div>

        {/* Secondary milestones */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 py-5 border-b border-white/10 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Highest hand</span>
            <span className="font-mono font-medium text-[#fdf8ef] tabular-nums">{stats.highestHand}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Highest crib</span>
            <span className="font-mono font-medium text-[#fdf8ef] tabular-nums">{stats.highestCrib}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Top pegging round</span>
            <span className="font-mono font-medium text-[#fdf8ef] tabular-nums">{stats.mostPeggingInRound}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Skunks given</span>
            <span className="font-mono font-medium text-[#e6c968] tabular-nums">{stats.skunksGiven}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Skunks received</span>
            <span className="font-mono font-medium text-[#fdf8ef] tabular-nums">{stats.skunksReceived}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#cfc6b3]">Double skunks</span>
            <span className="font-mono font-medium text-[#fdf8ef] tabular-nums">
              {stats.doubleSkunksGiven} / {stats.doubleSkunksReceived}
            </span>
          </div>
        </div>

        {/* Recent match history */}
        <div className="mt-5">
          <h3 className="text-sm font-medium text-[#e6c968] mb-3">Recent Matches</h3>
          {stats.history.length === 0 ? (
            <p className="text-sm text-[#cfc6b3]/80 py-4">
              Finish a game to start building your match ledger.
            </p>
          ) : (
            <div className="divide-y divide-white/10 text-sm">
              {stats.history.slice(0, 8).map((match) => (
                <div key={match.id} className="flex items-center justify-between gap-4 py-2.5">
                  <div className="min-w-0">
                    <span className={`font-medium ${match.won ? 'text-[#e6c968]' : 'text-[#e5d9c4]'}`}>
                      {match.won ? 'Win' : 'Loss'}
                      {match.doubleSkunk ? ' · Double Skunk' : match.skunk ? ' · Skunk' : ''}
                    </span>
                    <span className="text-xs text-[#bcae94] ml-2 capitalize">
                      {match.difficulty} · {match.rounds} hands{match.mugginsMode ? ' · Muggins' : ''}
                    </span>
                  </div>
                  <div className="font-mono text-[#fdf8ef] tabular-nums whitespace-nowrap shrink-0">
                    {match.playerScore} – {match.cpuScore}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          {stats.gamesPlayed > 0 ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs text-[#cfc6b3] hover:text-red-300 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Record
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
