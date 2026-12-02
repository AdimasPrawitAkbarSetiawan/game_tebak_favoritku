import { Trophy } from 'lucide-react';
import type { Player } from '../types/game';
import {
  getGuessAccuracyPercent,
  getGuessedCorrectlyAsStarPercent,
  sortPlayersByScore,
} from '../utils/gameLogic';

interface ScoreboardProps {
  players: Player[];
  roundDeltaMap?: Record<string, number>;
  title?: string;
  compact?: boolean;
  showDetailedStats?: boolean;
}

const RANK_BADGES = ['🥇', '🥈', '🥉'];

export function Scoreboard({
  players,
  roundDeltaMap,
  title = 'Papan Skor Sementara',
  compact = false,
  showDetailedStats = false,
}: ScoreboardProps) {
  const sorted = sortPlayersByScore(players);

  return (
    <div className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-4 sm:p-5 shadow-lg shadow-pink-100/60">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Trophy className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
        </div>
        <span className="text-xs font-semibold text-slate-400">{players.length} pemain</span>
      </div>

      <div className="space-y-2.5">
        {sorted.map((player, index) => {
          const delta = roundDeltaMap?.[player.id] ?? 0;
          const isLeader = index === 0 && player.score > 0;
          const guessPct = getGuessAccuracyPercent(player);
          const asStarPct = getGuessedCorrectlyAsStarPercent(player);

          return (
            <div
              key={player.id}
              className={`rounded-2xl border px-3 py-2.5 transition ${
                isLeader
                  ? 'border-amber-200 bg-gradient-to-r from-amber-50/90 to-pink-50/80'
                  : 'border-pink-100/70 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center text-sm font-extrabold text-slate-500">
                    {index < 3 ? (
                      <span className="text-lg">{RANK_BADGES[index]}</span>
                    ) : (
                      <span>#{index + 1}</span>
                    )}
                  </div>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${player.color} text-base shadow-sm`}
                  >
                    {player.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-slate-900">{player.name}</p>
                      {player.bestStreak >= 2 && (
                        <span className="shrink-0 rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-700">
                          🔥 {player.bestStreak}x
                        </span>
                      )}
                    </div>
                    {!compact && !showDetailedStats && (
                      <p className="text-[11px] text-slate-500">
                        Tebak benar {guessPct}% ({player.correctGuesses}/{player.totalGuesses})
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {delta > 0 && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                      +{delta}
                    </span>
                  )}
                  <div className="rounded-xl bg-pink-100/80 px-3 py-1 text-sm font-extrabold text-pink-700">
                    {player.score} <span className="text-[11px] font-semibold">pts</span>
                  </div>
                </div>
              </div>

              {showDetailedStats && (
                <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-pink-100/80 pt-2 text-[11px]">
                  <div className="rounded-xl bg-pink-50/70 px-2.5 py-1.5">
                    <span className="block text-slate-500">Tebakan benar</span>
                    <span className="font-extrabold text-pink-700">
                      {guessPct}%{' '}
                      <span className="font-semibold text-slate-500">
                        ({player.correctGuesses}/{player.totalGuesses})
                      </span>
                    </span>
                  </div>
                  <div className="rounded-xl bg-violet-50/70 px-2.5 py-1.5">
                    <span className="block text-slate-500">Ditebak benar (Bintang)</span>
                    <span className="font-extrabold text-violet-700">
                      {asStarPct}%{' '}
                      <span className="font-semibold text-slate-500">
                        ({player.correctGuessesReceivedAsStar}/{player.guessesReceivedAsStar})
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
