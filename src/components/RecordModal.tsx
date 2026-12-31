import React, { useEffect, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import type { CareerStats } from '../lib/types';

interface RecordModalProps {
  open: boolean;
  stats: CareerStats;
  onClose: () => void;
  onReset: () => void;
}

export const RecordModal: React.FC<RecordModalProps> = ({
  open,
  stats,
  onClose,
  onReset,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const winRate =
    stats.gamesPlayed > 0
      ? `${Math.round((stats.wins / stats.gamesPlayed) * 100)}%`
      : '—';

  const summaryMetrics = [
    { label: 'Games Played', value: stats.gamesPlayed },
    { label: 'Wins / Losses', value: `${stats.wins}–${stats.losses}` },
    { label: 'Win Rate', value: winRate },
    { label: 'Current Streak', value: stats.currentStreak },
    { label: 'Best Streak', value: stats.bestStreak },
    { label: 'Highest Hand', value: stats.highestHand || '—' },
    { label: 'Highest Crib', value: stats.highestCrib || '—' },
    { label: 'Best Pegging Round', value: stats.bestPeggingRound || '—' },
    { label: 'Skunks Given', value: stats.skunksGiven },
    { label: 'Skunks Received', value: stats.skunksReceived },
    { label: 'Double Skunks Given', value: stats.doubleSkunksGiven },
    { label: 'Double Skunks Taken', value: stats.doubleSkunksReceived },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl walnut-panel shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af37]/20">
          <div>
            <h2
              id="record-modal-title"
              className="font-display text-2xl font-semibold text-[#f6f1e6]"
            >
              Parlor Record
            </h2>
            <p className="text-xs text-[#c8c1b1] mt-0.5">
              Stored locally in your browser · Last 25 matches retained
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close record modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#c8c1b1] hover:text-[#f6f1e6] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {/* Metrics grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-5">
            {summaryMetrics.map((m) => (
              <div key={m.label} className="border-b border-[#d4af37]/15 pb-3">
                <div className="text-xs text-[#c8c1b1]">{m.label}</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#f6f1e6] mt-1">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          {/* Match history */}
          <div>
            <h3 className="font-display text-lg font-semibold text-[#f6f1e6] mb-3">
              Recent Matches
            </h3>
            {stats.history.length === 0 ? (
              <p className="text-sm text-[#c8c1b1] py-6 border-y border-[#d4af37]/15">
                No completed matches yet. Finish a game to 121 points to record
                your first result here.
              </p>
            ) : (
              <div className="overflow-x-auto border-y border-[#d4af37]/18">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#c8c1b1] border-b border-[#d4af37]/15">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Date</th>
                      <th className="py-2.5 pr-4 font-medium">Result</th>
                      <th className="py-2.5 pr-4 font-medium">Score</th>
                      <th className="py-2.5 pr-4 font-medium">Opponent</th>
                      <th className="py-2.5 pr-4 font-medium">Rounds</th>
                      <th className="py-2.5 font-medium">High Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d4af37]/10">
                    {stats.history.map((match) => (
                      <tr key={match.id} className="text-[#f6f1e6]">
                        <td className="py-2.5 pr-4 text-xs text-[#c8c1b1] whitespace-nowrap font-mono-tabular">
                          {match.date}
                        </td>
                        <td
                          className={`py-2.5 pr-4 whitespace-nowrap font-medium ${
                            match.winner === 'player'
                              ? 'text-[#e6c968]'
                              : 'text-[#c8c1b1]'
                          }`}
                        >
                          {match.outcome}
                        </td>
                        <td className="py-2.5 pr-4 font-mono-tabular whitespace-nowrap">
                          {match.playerScore} – {match.cpuScore}
                        </td>
                        <td className="py-2.5 pr-4 capitalize text-[#c8c1b1] whitespace-nowrap">
                          {match.difficulty}
                          {match.muggins ? ' · Muggins' : ''}
                        </td>
                        <td className="py-2.5 pr-4 font-mono-tabular text-[#c8c1b1]">
                          {match.rounds}
                        </td>
                        <td className="py-2.5 font-mono-tabular">
                          {match.highestHand}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 border-t border-[#d4af37]/20 flex flex-wrap items-center justify-between gap-3 bg-[#1c100b]/80">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 text-xs text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Career Record
            </button>
          ) : (
            <div className="flex items-center gap-3 text-xs">
              <span className="text-[#e6c968]">Clear all saved stats?</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-md bg-[#b91c1c] hover:bg-[#991b1b] text-[#fcf9f2] font-medium cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md text-[#c8c1b1] hover:text-[#f6f1e6] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
