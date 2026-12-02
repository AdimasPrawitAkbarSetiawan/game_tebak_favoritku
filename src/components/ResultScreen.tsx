import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Heart,
  Sparkles,
  Star,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type { Player, TurnResult } from '../types/game';
import { getChemistryMeta, getGuesserStarChemistry } from '../utils/gameLogic';
import { sound } from '../utils/sound';
import { CelebrationOverlay } from './CelebrationOverlay';
import { Scoreboard } from './Scoreboard';

interface ResultScreenProps {
  result: TurnResult;
  players: Player[];
  sessionResults: TurnResult[];
  totalRounds: number;
  totalTurns: number;
  isFinalTurn: boolean;
  showGuessDetails: boolean;
  onNext: () => void;
}

export function ResultScreen({
  result,
  players,
  sessionResults,
  totalRounds,
  totalTurns,
  isFinalTurn,
  showGuessDetails,
  onNext,
}: ResultScreenProps) {
  const anyCorrect = result.guesses.some((g) => g.isCorrect);
  const [countdown, setCountdown] = useState(3);
  const [revealed, setRevealed] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Dramatic suspense countdown before revealing the true answer
  useEffect(() => {
    setRevealed(false);
    setCountdown(3);
    setShowCelebration(false);
    sound.playSuspenseDrumroll();

    const t1 = window.setTimeout(() => setCountdown(2), 550);
    const t2 = window.setTimeout(() => setCountdown(1), 1100);
    const t3 = window.setTimeout(() => {
      setRevealed(true);
    }, 1650);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [result.turnNumber]);

  // Trigger reveal sound & celebration once revealed
  useEffect(() => {
    if (!revealed) return;
    const anyoneOnFire = result.guesses.some((g) => g.streakAfterTurn >= 2);
    if (anyCorrect) {
      sound.playCorrectReveal();
      setShowCelebration(true);
      const streakTimer = anyoneOnFire
        ? window.setTimeout(() => sound.playStreakBonus(), 420)
        : undefined;
      const timer = window.setTimeout(() => setShowCelebration(false), 3000);
      return () => {
        window.clearTimeout(timer);
        if (streakTimer) window.clearTimeout(streakTimer);
      };
    } else {
      sound.playMysteriousReveal();
    }
  }, [revealed, anyCorrect, result.guesses]);

  const roundDeltaMap: Record<string, number> = {
    [result.starPlayerId]: result.starPointsEarned,
  };
  result.guesses.forEach((g) => {
    roundDeltaMap[g.playerId] = g.pointsEarned;
  });

  if (!revealed) {
    return (
      <div className="flex min-h-[70dvh] items-center justify-center animate-pop-in">
        <div className="w-full rounded-[2rem] bg-gradient-to-br from-pink-500 via-fuchsia-500 to-amber-400 p-8 text-center text-white shadow-2xl shadow-pink-300/60 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur-sm">
            🥁 Semua Tebakan Sudah Masuk!
          </span>

          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white/25 text-5xl font-extrabold shadow-inner animate-bounce backdrop-blur-sm">
            {countdown}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold">
              Membuka Jawaban Asli {result.starPlayerName}...
            </h1>
            <p className="text-sm text-pink-50">
              &ldquo;{result.question.text}&rdquo;
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/25 px-4 py-2 text-xs font-extrabold text-white hover:bg-white/35 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Buka Sekarang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pop-in">
      <CelebrationOverlay active={showCelebration} mode="hearts" />

      {/* Dramatic Answer Reveal Card */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 p-5 sm:p-6 text-white shadow-xl shadow-pink-300/50 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
            Putaran {result.roundNumber}/{totalRounds} • Giliran {result.turnNumber}/{totalTurns}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {result.twist && (
              <span className="rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-amber-950">
                {result.twist.emoji} {result.twist.title}
              </span>
            )}
            <span className="rounded-full bg-amber-300/30 px-3 py-1 text-xs font-bold text-amber-50">
              {anyCorrect ? '💖 Ada yang Peka!' : '🕵️‍♀️ Misterius Banget!'}
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-pink-50 leading-relaxed">
          &ldquo;{result.question.text}&rdquo;
        </p>

        <div className="rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-pink-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>Jawaban Asli {result.starPlayerName}</span>
          </div>
          <p className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
            ✨ {result.correctOptionText}
          </p>
        </div>

        {/* Star Point Result */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/18 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl">{result.starPlayerAvatar}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{result.starPlayerName} (Bintang)</p>
              <p className="text-xs text-pink-50">
                {result.starWasMysterious
                  ? 'Minimal 1 orang salah tebak — tetap misterius!'
                  : 'Semua menebak benar — gampang banget ditebak!'}
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-xl px-3 py-1.5 text-sm font-extrabold ${
              result.starPointsEarned > 0
                ? 'bg-amber-300 text-amber-950'
                : 'bg-white/20 text-white'
            }`}
          >
            +{result.starPointsEarned} pts
          </span>
        </div>
      </section>

      {/* Guesses Breakdown */}
      <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-pink-500" />
            <h2 className="text-base font-bold text-slate-900">Hasil Tebakan</h2>
          </div>
          {!showGuessDetails && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
              <EyeOff className="h-3 w-3" />
              Detail disembunyikan
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {result.guesses.map((guess) => {
            const player = players.find((p) => p.id === guess.playerId);
            const chem = getGuesserStarChemistry(
              guess.playerId,
              result.starPlayerId,
              sessionResults,
            );
            const displayPercent = chem.hasReverseDirection
              ? chem.mutualPercent
              : chem.directPercent;
            const chemMeta = getChemistryMeta(displayPercent);

            return (
              <div
                key={guess.playerId}
                className={`rounded-2xl border-2 p-3.5 transition space-y-2.5 ${
                  guess.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-100 bg-rose-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                        player?.color ?? 'from-pink-400 to-rose-500'
                      } text-base`}
                    >
                      {player?.avatar ?? '💖'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {guess.playerName}
                        </p>
                        {guess.isFirstCorrect && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                            <Zap className="h-3 w-3 fill-amber-700 text-amber-700" />
                            Pertama Benar!
                          </span>
                        )}
                        {guess.streakAfterTurn >= 2 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            🔥 Streak {guess.streakAfterTurn}x!
                          </span>
                        )}
                      </div>
                      {guess.timedOut ? (
                        <p className="text-xs font-semibold text-rose-600">Waktu habis! ⏰</p>
                      ) : showGuessDetails ? (
                        <p className="truncate text-xs text-slate-600">
                          Menebak: <strong>{guess.selectedOptionText}</strong>
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500">
                          {guess.isCorrect ? 'Tebakan tepat sasaran!' : 'Belum tepat kali ini'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {guess.isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-2.5 py-1 text-xs font-extrabold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />+{guess.pointsEarned}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-600">
                        <XCircle className="h-3.5 w-3.5" />0
                      </span>
                    )}
                  </div>
                </div>

                {/* Chemistry Indicator with the Star */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/85 border border-pink-100/80 px-3 py-1.5 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Heart className="h-3.5 w-3.5 fill-pink-500 text-pink-500 shrink-0" />
                    <span>
                      Chemistry dgn <strong className="text-slate-800">{result.starPlayerName}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-slate-400">
                      ({chem.hasReverseDirection
                        ? `${chem.mutualCorrect}/${chem.mutualTotal} saling tebak`
                        : `${chem.directCorrect}/${chem.directTotal} cocok`})
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${chemMeta.badgeClass}`}
                    >
                      {chemMeta.emoji} {displayPercent}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Scoreboard */}
      <Scoreboard players={players} roundDeltaMap={roundDeltaMap} compact />

      {/* Next CTA */}
      <button
        type="button"
        onClick={() => {
          sound.playPassPhone();
          onNext();
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 py-4 text-base font-extrabold text-white shadow-lg shadow-pink-300/60 hover:brightness-105 active:scale-[0.98] transition"
      >
        {isFinalTurn ? (
          <>
            <Trophy className="h-5 w-5" />
            <span>Lihat Podium Pemenang!</span>
          </>
        ) : (
          <>
            <span>Lanjut ke Bintang Berikutnya</span>
            <ArrowRight className="h-5 w-5" />
          </>
        )}
      </button>
    </div>
  );
}
