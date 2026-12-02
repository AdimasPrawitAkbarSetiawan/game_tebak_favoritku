import { EyeOff, Smartphone, Sparkles, Star } from 'lucide-react';
import type { Player, TurnTwist } from '../types/game';
import { sound } from '../utils/sound';

interface PassPhoneScreenProps {
  targetPlayer: Player;
  role: 'star' | 'guesser';
  starPlayerName: string;
  roundNumber: number;
  totalRounds: number;
  turnNumber: number;
  totalTurns: number;
  twist: TurnTwist | null;
  guesserStep?: { current: number; total: number };
  onReady: () => void;
}

export function PassPhoneScreen({
  targetPlayer,
  role,
  starPlayerName,
  roundNumber,
  totalRounds,
  turnNumber,
  totalTurns,
  twist,
  guesserStep,
  onReady,
}: PassPhoneScreenProps) {
  const isStar = role === 'star';

  return (
    <div className="flex min-h-[70dvh] items-center justify-center animate-pop-in">
      <div className="w-full rounded-[2rem] bg-white/95 backdrop-blur-md border-2 border-pink-100 p-6 sm:p-8 text-center shadow-2xl shadow-pink-200/60 space-y-5">
        {/* Progress Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-pink-100 px-3.5 py-1 text-xs font-extrabold text-pink-700">
            Putaran {roundNumber}/{totalRounds} • Giliran {turnNumber}/{totalTurns}
          </span>
          {!isStar && guesserStep && (
            <span className="rounded-full bg-violet-100 px-3.5 py-1 text-xs font-extrabold text-violet-700">
              Penebak {guesserStep.current} dari {guesserStep.total}
            </span>
          )}
        </div>

        {/* Mystery Twist Banner */}
        {twist && (
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-pink-50 to-fuchsia-50 px-4 py-3 text-left shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xl">{twist.emoji}</span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-700">
                  🎲 Ronde Spesial!
                </p>
                <p className="text-sm font-extrabold text-slate-900">{twist.title}</p>
                <p className="text-xs text-slate-600">{twist.description}</p>
              </div>
            </div>
          </div>
        )}

        {/* Animated Avatar & Phone */}
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
          <div
            className={`absolute inset-0 rounded-[2rem] bg-gradient-to-br ${targetPlayer.color} opacity-20 blur-xl animate-pulse`}
          />
          <div
            className={`relative flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br ${targetPlayer.color} text-5xl shadow-xl animate-float-slow`}
          >
            {targetPlayer.avatar}
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-md border border-pink-100 text-pink-500">
            <Smartphone className="h-5 w-5" />
          </div>
        </div>

        {/* Prompt */}
        <div className="space-y-2">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold ${
              isStar
                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                : 'bg-rose-100 text-rose-700 border border-rose-200'
            }`}
          >
            {isStar ? (
              <>
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>Bintang Giliran Ini</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                <span>Giliran Menebak {starPlayerName}</span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            Oper HP ke{' '}
            <span className="bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
              {targetPlayer.name}
            </span>
          </h1>

          <p className="mx-auto max-w-xs text-sm text-slate-500 leading-relaxed">
            {isStar
              ? `Pastikan cuma ${targetPlayer.name} yang melihat layar! Kamu akan membuat pertanyaan & jawaban rahasia tentang dirimu.`
              : `Semua jawaban sebelumnya disembunyikan! Pastikan cuma ${targetPlayer.name} yang melihat layar lalu tekan Saya siap.`}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-100 px-4 py-2 text-xs font-semibold text-slate-500">
          <EyeOff className="h-4 w-4 text-pink-500" />
          <span>Jangan mengintip layar pemain lain ya! 🤫</span>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playTap();
            onReady();
          }}
          className={`w-full rounded-2xl py-4 text-base font-extrabold text-white shadow-lg transition hover:brightness-105 active:scale-[0.98] ${
            isStar
              ? 'bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500 shadow-pink-300/60'
              : 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 shadow-fuchsia-300/50'
          }`}
        >
          Saya siap! 👀
        </button>
      </div>
    </div>
  );
}
