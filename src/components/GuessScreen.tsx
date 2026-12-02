import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Clock, Lock, Sparkles } from 'lucide-react';
import type { CreatedQuestion, Player, TurnTwist } from '../types/game';
import { getShuffledOptions } from '../utils/gameLogic';
import { sound } from '../utils/sound';

interface GuessScreenProps {
  guesser: Player;
  starPlayer: Player;
  question: CreatedQuestion;
  twist: TurnTwist | null;
  timerSeconds: number;
  roundNumber: number;
  totalRounds: number;
  guesserStep: { current: number; total: number };
  onSubmitGuess: (selectedOptionId: string, timedOut?: boolean) => void;
}

const OPTION_STYLES = [
  { letter: 'A', badge: 'from-pink-500 to-rose-500', activeBg: 'border-pink-500 bg-pink-50/90' },
  { letter: 'B', badge: 'from-amber-400 to-orange-500', activeBg: 'border-amber-500 bg-amber-50/90' },
  { letter: 'C', badge: 'from-fuchsia-500 to-purple-500', activeBg: 'border-fuchsia-500 bg-fuchsia-50/90' },
  { letter: 'D', badge: 'from-sky-400 to-indigo-500', activeBg: 'border-sky-500 bg-sky-50/90' },
  { letter: 'E', badge: 'from-emerald-400 to-teal-500', activeBg: 'border-emerald-500 bg-emerald-50/90' },
  { letter: 'F', badge: 'from-rose-400 to-violet-500', activeBg: 'border-violet-500 bg-violet-50/90' },
];

export function GuessScreen({
  guesser,
  starPlayer,
  question,
  twist,
  timerSeconds,
  roundNumber,
  totalRounds,
  guesserStep,
  onSubmitGuess,
}: GuessScreenProps) {
  const shuffledOptions = useMemo(() => getShuffledOptions(question.options), [question]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(timerSeconds);
  const submittedRef = useRef(false);
  const selectedRef = useRef<string | null>(null);

  useEffect(() => {
    selectedRef.current = selectedOptionId;
  }, [selectedOptionId]);

  useEffect(() => {
    if (timerSeconds <= 0) return;

    setSecondsLeft(timerSeconds);
    submittedRef.current = false;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 5) {
          sound.playTimerTick(true);
        }
        if (next <= 0) {
          window.clearInterval(interval);
          if (!submittedRef.current) {
            submittedRef.current = true;
            sound.playTimeUp();
            const chosen = selectedRef.current;
            // If user already tapped an option before timer ran out, auto-lock it; else mark timeout
            window.setTimeout(() => {
              onSubmitGuess(chosen ?? '', !chosen);
            }, 150);
          }
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerSeconds, onSubmitGuess]);

  const handleLock = () => {
    if (!selectedOptionId || submittedRef.current) return;
    submittedRef.current = true;
    sound.playSelect();
    onSubmitGuess(selectedOptionId, false);
  };

  const isUrgent = timerSeconds > 0 && secondsLeft <= 5;
  const timerPercent =
    timerSeconds > 0 ? Math.max(0, Math.round((secondsLeft / timerSeconds) * 100)) : 0;

  return (
    <div className="space-y-4 animate-pop-in">
      {/* Guesser Turn Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 p-4 text-white shadow-lg shadow-fuchsia-200/60">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-2xl backdrop-blur-sm">
              {guesser.avatar}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                <span>
                  Putaran {roundNumber}/{totalRounds} • Penebak {guesserStep.current}/
                  {guesserStep.total}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="truncate text-lg font-bold leading-tight">{guesser.name}</h2>
                {guesser.currentStreak >= 2 && (
                  <span className="shrink-0 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                    🔥 {guesser.currentStreak}x
                  </span>
                )}
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
            🎯 Tebak {starPlayer.name}
          </span>
        </div>
      </div>

      {/* Countdown Timer Bar */}
      {timerSeconds > 0 && (
        <div
          className={`rounded-2xl border-2 px-4 py-3 transition ${
            isUrgent
              ? 'border-rose-400 bg-rose-50 shadow-md shadow-rose-200/70 animate-pulse'
              : 'border-pink-100 bg-white/95'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
            <span
              className={`inline-flex items-center gap-1.5 ${
                isUrgent ? 'text-rose-600' : 'text-slate-600'
              }`}
            >
              <Clock className="h-4 w-4" />
              {isUrgent ? 'Cepat! Waktu hampir habis!' : 'Sisa Waktu Menebak'}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                isUrgent ? 'bg-rose-500 text-white' : 'bg-pink-100 text-pink-700'
              }`}
            >
              {secondsLeft} dtk
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-pink-100">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Mystery Twist Banner */}
      {twist && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs">
          <span className="text-lg shrink-0">{twist.emoji}</span>
          <p className="font-bold text-amber-900">
            {twist.title}{' '}
            <span className="font-medium text-amber-800">— {twist.description}</span>
          </p>
        </div>
      )}

      {/* Question & Shuffled Choices */}
      <div className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 sm:p-6 shadow-xl shadow-pink-100/60 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 border border-pink-100 px-3 py-1 text-xs font-bold text-pink-700">
          <span>{starPlayer.avatar}</span>
          <span>Pertanyaan dari {starPlayer.name}</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold leading-snug text-slate-900">
          &ldquo;{question.text}&rdquo;
        </h1>

        <p className="text-xs font-medium text-slate-500">
          Urutan pilihan sudah diacak. Tebak jawaban asli <strong>{starPlayer.name}</strong>!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {shuffledOptions.map((option, idx) => {
            const style = OPTION_STYLES[idx % OPTION_STYLES.length];
            const isSelected = selectedOptionId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  sound.playTap();
                  setSelectedOptionId(option.id);
                }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.98] ${
                  isSelected
                    ? `${style.activeBg} shadow-md`
                    : 'border-pink-100 bg-white hover:border-pink-300 hover:bg-pink-50/30'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${style.badge} text-sm font-extrabold text-white shadow-xs`}
                >
                  {style.letter}
                </span>
                <span className="flex-1 text-sm font-bold text-slate-800 leading-snug break-words">
                  {option.text}
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    isSelected
                      ? 'border-pink-500 bg-pink-500 text-white'
                      : 'border-slate-200 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lock Guess CTA */}
      <button
        type="button"
        disabled={!selectedOptionId}
        onClick={handleLock}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 py-4 text-base font-extrabold text-white shadow-lg shadow-pink-300/60 hover:brightness-105 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <Lock className="h-4 w-4" />
        <span>{selectedOptionId ? 'Kunci Jawaban' : 'Pilih Satu Jawaban Dulu'}</span>
      </button>
    </div>
  );
}
