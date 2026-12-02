import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Dices,
  Download,
  Heart,
  MessageSquareHeart,
  RotateCcw,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { getChallengesForTheme } from '../data/challenges';
import type { FunnyChallenge, GameTheme, Player, TurnResult } from '../types/game';
import {
  computeFunnyAwards,
  computePairChemistries,
  getChemistryMeta,
  sortPlayersByScore,
  THEME_META,
} from '../utils/gameLogic';
import { downloadResultPoster, shareResultPoster } from '../utils/posterGenerator';
import { sound } from '../utils/sound';
import { CelebrationOverlay } from './CelebrationOverlay';
import { Scoreboard } from './Scoreboard';

interface WinnerScreenProps {
  players: Player[];
  rounds: number;
  theme: GameTheme;
  sessionResults: TurnResult[];
  onPlayAgain: () => void;
  onChangePlayers: () => void;
}

export function WinnerScreen({
  players,
  rounds,
  theme,
  sessionResults,
  onPlayAgain,
  onChangePlayers,
}: WinnerScreenProps) {
  const [showParty, setShowParty] = useState(true);
  const [showSessionHistory, setShowSessionHistory] = useState(true);
  const [showAllPairs, setShowAllPairs] = useState(false);

  // Poster download/share state
  const [posterBusy, setPosterBusy] = useState<'download' | 'share' | null>(null);
  const [posterNotice, setPosterNotice] = useState('');

  // Spin funny challenge state
  const challenges = useMemo(() => getChallengesForTheme(theme), [theme]);
  const [spinning, setSpinning] = useState(false);
  const [pickedChallenge, setPickedChallenge] = useState<FunnyChallenge | null>(null);
  const [previewChallenge, setPreviewChallenge] = useState<FunnyChallenge | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  const ranked = sortPlayersByScore(players);
  const awards = computeFunnyAwards(players);
  const pairChemistries = useMemo(
    () => computePairChemistries(players, sessionResults),
    [players, sessionResults],
  );
  const visiblePairs = showAllPairs ? pairChemistries : pairChemistries.slice(0, 6);

  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];
  const lastPlace = ranked[ranked.length - 1];
  const themeMeta = THEME_META[theme];

  useEffect(() => {
    sound.playWinnerFanfare();
    const timer = window.setTimeout(() => setShowParty(false), 3800);
    return () => {
      window.clearTimeout(timer);
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
    };
  }, []);

  const handleSpinChallenge = () => {
    if (spinning || challenges.length === 0) return;
    setSpinning(true);
    setPickedChallenge(null);

    const totalSteps = 16;
    let step = 0;

    const runStep = () => {
      const candidate = challenges[Math.floor(Math.random() * challenges.length)];
      setPreviewChallenge(candidate);
      sound.playWheelTick(step);
      step += 1;

      if (step < totalSteps) {
        // Decelerate smoothly for roulette feel
        const delay = 55 + Math.pow(step, 1.55) * 8;
        spinTimerRef.current = window.setTimeout(runStep, delay);
      } else {
        const finalPick =
          challenges.filter((c) => c.id !== pickedChallenge?.id)[
            Math.floor(
              Math.random() * Math.max(1, challenges.length - (pickedChallenge ? 1 : 0)),
            )
          ] ?? candidate;
        setPreviewChallenge(finalPick);
        setPickedChallenge(finalPick);
        setSpinning(false);
        sound.playWheelWin();
      }
    };

    runStep();
  };

  const posterInput = {
    rankedPlayers: ranked,
    awards,
    bestPair: pairChemistries[0],
    rounds,
    theme,
  };

  const handleDownloadPoster = async () => {
    if (posterBusy) return;
    sound.playTap();
    setPosterBusy('download');
    setPosterNotice('');
    try {
      await downloadResultPoster(posterInput);
      sound.playSelect();
      setPosterNotice('Poster PNG berhasil disimpan! Siap dipajang di Story 🎉');
    } catch {
      setPosterNotice('Gagal membuat poster, coba lagi ya.');
    } finally {
      setPosterBusy(null);
    }
  };

  const handleSharePoster = async () => {
    if (posterBusy) return;
    sound.playTap();
    setPosterBusy('share');
    setPosterNotice('');
    try {
      const outcome = await shareResultPoster(posterInput);
      sound.playSelect();
      setPosterNotice(
        outcome === 'shared'
          ? 'Berhasil dibagikan! 💖'
          : 'Browser ini belum dukung share langsung — poster otomatis ter-download sebagai PNG!',
      );
    } catch {
      // User cancelled share sheet or error
      setPosterNotice('');
    } finally {
      setPosterBusy(null);
    }
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <CelebrationOverlay active={showParty} mode="party" />

      {/* Podium Hero Card */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-500 via-fuchsia-500 to-amber-400 p-6 text-white shadow-2xl shadow-pink-300/60 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur-sm">
          <Crown className="h-3.5 w-3.5 text-amber-200 fill-amber-200" />
          <span>
            {themeMeta.emoji} {themeMeta.label} • {rounds} Putaran ({sessionResults.length} Soal)
          </span>
        </div>

        <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
          Selamat, {first?.name ?? 'Juara'}! 🎉
        </h1>
        <p className="mt-1 text-sm text-pink-50">
          Juara Tebak Aku: Party Edition dengan {first?.score ?? 0} poin!
        </p>

        {/* Podium Stage */}
        <div
          className={`mt-7 grid items-end gap-2.5 sm:gap-4 ${
            third ? 'grid-cols-3' : 'grid-cols-2 max-w-sm mx-auto'
          }`}
        >
          {/* 2nd Place */}
          {second && (
            <div className="flex flex-col items-center">
              <div
                className={`mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${second.color} text-3xl shadow-lg ring-2 ring-white/70`}
              >
                {second.avatar}
              </div>
              <p className="max-w-full truncate text-xs sm:text-sm font-bold px-1">
                {second.name}
              </p>
              <span className="text-[11px] font-bold text-pink-100">{second.score} pts</span>
              <div className="mt-2 flex h-20 w-full flex-col items-center justify-center rounded-t-2xl bg-white/25 backdrop-blur-sm border-t-2 border-white/40">
                <span className="text-2xl">🥈</span>
                <span className="text-xs font-extrabold">2</span>
              </div>
            </div>
          )}

          {/* 1st Place */}
          {first && (
            <div className="flex flex-col items-center">
              <div className="mb-1 text-2xl animate-bounce">👑</div>
              <div
                className={`mb-2 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${first.color} text-4xl shadow-xl ring-4 ring-amber-200`}
              >
                {first.avatar}
              </div>
              <p className="max-w-full truncate text-sm sm:text-base font-extrabold px-1">
                {first.name}
              </p>
              <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                {first.score} pts
              </span>
              <div className="mt-2 flex h-28 w-full flex-col items-center justify-center rounded-t-2xl bg-white/35 backdrop-blur-sm border-t-2 border-amber-200 shadow-inner">
                <span className="text-3xl">🥇</span>
                <span className="text-sm font-extrabold">JUARA 1</span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {third && (
            <div className="flex flex-col items-center">
              <div
                className={`mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${third.color} text-2xl shadow-lg ring-2 ring-white/60`}
              >
                {third.avatar}
              </div>
              <p className="max-w-full truncate text-xs sm:text-sm font-bold px-1">
                {third.name}
              </p>
              <span className="text-[11px] font-bold text-pink-100">{third.score} pts</span>
              <div className="mt-2 flex h-16 w-full flex-col items-center justify-center rounded-t-2xl bg-white/20 backdrop-blur-sm border-t-2 border-white/30">
                <span className="text-xl">🥉</span>
                <span className="text-xs font-extrabold">3</span>
              </div>
            </div>
          )}
        </div>

        {/* Download / Share Poster Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            disabled={posterBusy !== null}
            onClick={handleDownloadPoster}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/22 px-3 py-2.5 text-xs font-extrabold text-white backdrop-blur-sm hover:bg-white/32 active:scale-[0.98] disabled:opacity-50 transition"
          >
            <Download className="h-4 w-4" />
            <span>{posterBusy === 'download' ? 'Membuat...' : 'Simpan Poster PNG'}</span>
          </button>
          <button
            type="button"
            disabled={posterBusy !== null}
            onClick={handleSharePoster}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white px-3 py-2.5 text-xs font-extrabold text-pink-600 shadow-sm hover:bg-pink-50 active:scale-[0.98] disabled:opacity-50 transition"
          >
            <Share2 className="h-4 w-4" />
            <span>{posterBusy === 'share' ? 'Menyiapkan...' : 'Share WA / Story'}</span>
          </button>
        </div>

        {posterNotice && (
          <p className="mt-2.5 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
            {posterNotice}
          </p>
        )}
      </section>

      {/* Funny Challenge Spin Roulette for Last Place */}
      {lastPlace && players.length >= 2 && (
        <section className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-pink-50 border-2 border-amber-200 p-5 shadow-lg shadow-amber-100/70 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Dices className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Tantangan Lucu Peringkat Terakhir 🎭
                </h2>
                <p className="text-xs text-slate-500">
                  Spesial buat{' '}
                  <strong className="text-rose-600">
                    {lastPlace.avatar} {lastPlace.name}
                  </strong>{' '}
                  ({lastPlace.score} pts) — siap terima tantangan?
                </p>
              </div>
            </div>
          </div>

          <div
            className={`min-h-[84px] flex flex-col items-center justify-center rounded-2xl border-2 px-4 py-4 text-center transition ${
              pickedChallenge
                ? 'border-pink-300 bg-gradient-to-r from-pink-50 to-amber-50 shadow-inner'
                : 'border-dashed border-amber-200 bg-white/90'
            }`}
          >
            {previewChallenge ? (
              <div className={spinning ? 'opacity-80 scale-[0.98] transition' : 'animate-pop-in'}>
                <span className="text-3xl">{previewChallenge.emoji}</span>
                <p className="mt-1.5 text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {previewChallenge.text}
                </p>
              </div>
            ) : (
              <p className="text-xs font-semibold text-slate-500">
                Tekan tombol di bawah untuk memutar tantangan lucu sesuai mode{' '}
                <strong>{themeMeta.label}</strong>! 🎡
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpinChallenge}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 py-3.5 text-sm font-extrabold text-white shadow-md shadow-amber-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 transition"
          >
            <Dices className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
            <span>
              {spinning
                ? 'Memutar Tantangan...'
                : pickedChallenge
                  ? 'Putar Tantangan Lain! 🎲'
                  : 'Putar Tantangan Lucu! 🎡'}
            </span>
          </button>
        </section>
      )}

      {/* Funny Awards Section */}
      {awards.length > 0 && (
        <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Gelar Lucu Edisi Ini</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {awards.map((award) => (
              <div
                key={`${award.title}-${award.playerId}`}
                className="rounded-2xl border border-pink-100 bg-gradient-to-br from-pink-50/80 via-white to-amber-50/70 p-3.5 flex items-start gap-3"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm border border-pink-100">
                  {award.emoji}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-pink-600">
                    {award.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                    {award.avatar} {award.playerName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 leading-snug">{award.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chemistry Meter Between Pairs */}
      {pairChemistries.length > 0 && (
        <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-500">
                <Heart className="h-4 w-4 fill-rose-500" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Chemistry Penebak &amp; Bintang 💕
                </h2>
                <p className="text-xs text-slate-500">
                  Seberapa nyambung kalian saat saling menebak
                </p>
              </div>
            </div>
            <span className="rounded-full bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-pink-600">
              {pairChemistries.length} pasangan
            </span>
          </div>

          <div className="space-y-2.5">
            {visiblePairs.map((pair, idx) => {
              const meta = getChemistryMeta(pair.percent);
              const isBest = idx === 0 && pair.percent > 0;
              const aToBPct =
                pair.aToBTotal > 0 ? Math.round((pair.aToBCorrect / pair.aToBTotal) * 100) : 0;
              const bToAPct =
                pair.bToATotal > 0 ? Math.round((pair.bToACorrect / pair.bToATotal) * 100) : 0;

              return (
                <div
                  key={pair.pairKey}
                  className={`rounded-2xl border-2 p-3.5 space-y-2 transition ${
                    isBest
                      ? 'border-pink-300 bg-gradient-to-r from-pink-50/90 via-rose-50/70 to-amber-50/70 shadow-sm'
                      : 'border-pink-100 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br ${pair.playerAColor} text-sm`}
                      >
                        {pair.playerAAvatar}
                      </span>
                      <span className="truncate text-sm font-bold text-slate-900">
                        {pair.playerAName}
                      </span>
                      <span className="text-xs font-extrabold text-pink-500">💘</span>
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br ${pair.playerBColor} text-sm`}
                      >
                        {pair.playerBAvatar}
                      </span>
                      <span className="truncate text-sm font-bold text-slate-900">
                        {pair.playerBName}
                      </span>
                      {isBest && (
                        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                          💞 Best Chemistry
                        </span>
                      )}
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${meta.badgeClass}`}
                    >
                      {meta.emoji} {pair.percent}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-pink-100/80">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${meta.barClass} transition-all duration-700`}
                        style={{ width: `${Math.max(pair.percent, 4)}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="font-bold text-pink-700">{meta.label}</span>
                      <span className="text-slate-500">
                        Total cocok {pair.totalCorrect}/{pair.totalAttempts}
                      </span>
                    </div>
                  </div>

                  {/* Directional Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5 text-[11px]">
                    <div className="rounded-xl bg-pink-50/70 px-2.5 py-1 text-slate-600">
                      <strong>{pair.playerAName}</strong> nebak{' '}
                      <strong>{pair.playerBName}</strong>:{' '}
                      <span className="font-extrabold text-pink-700">
                        {aToBPct}% ({pair.aToBCorrect}/{pair.aToBTotal})
                      </span>
                    </div>
                    <div className="rounded-xl bg-violet-50/70 px-2.5 py-1 text-slate-600">
                      <strong>{pair.playerBName}</strong> nebak{' '}
                      <strong>{pair.playerAName}</strong>:{' '}
                      <span className="font-extrabold text-violet-700">
                        {bToAPct}% ({pair.bToACorrect}/{pair.bToATotal})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {pairChemistries.length > 6 && (
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setShowAllPairs((prev) => !prev);
              }}
              className="w-full rounded-2xl border border-pink-200 bg-pink-50/60 py-2 text-xs font-extrabold text-pink-700 hover:bg-pink-100/70 transition"
            >
              {showAllPairs
                ? 'Tampilkan Lebih Sedikit'
                : `Lihat Semua ${pairChemistries.length} Pasangan`}
            </button>
          )}
        </section>
      )}

      {/* Final Scoreboard with Per-Player Statistics */}
      <Scoreboard
        players={players}
        title="Papan Peringkat & Statistik Pemain"
        showDetailedStats
      />

      {/* Session Questions History */}
      {sessionResults.length > 0 && (
        <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-3">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setShowSessionHistory((prev) => !prev);
            }}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <MessageSquareHeart className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Riwayat Pertanyaan Sesi Ini
                </h2>
                <p className="text-xs text-slate-500">
                  {sessionResults.length} pertanyaan &amp; jawaban asli
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-pink-50 p-1.5 text-pink-600">
              {showSessionHistory ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {showSessionHistory && (
            <div className="space-y-3 pt-1">
              {sessionResults.map((item) => {
                const correctGuessers = item.guesses.filter((g) => g.isCorrect);
                return (
                  <div
                    key={item.turnNumber}
                    className="rounded-2xl border border-pink-100 bg-pink-50/35 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-pink-700">
                        {item.starPlayerAvatar} {item.starPlayerName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {item.twist && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                            {item.twist.emoji} Twist
                          </span>
                        )}
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-500 border border-pink-100">
                          Putaran {item.roundNumber} • #{item.turnNumber}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm font-bold text-slate-900">
                      &ldquo;{item.question.text}&rdquo;
                    </p>

                    <div className="rounded-xl bg-white border border-emerald-100 px-3 py-2 text-xs">
                      <span className="font-semibold text-slate-500">Jawaban benar: </span>
                      <strong className="text-emerald-700">{item.correctOptionText}</strong>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-500 font-semibold">Yang benar:</span>
                      {correctGuessers.length === 0 ? (
                        <span className="rounded-full bg-fuchsia-100 px-2.5 py-0.5 text-[11px] font-bold text-fuchsia-700">
                          Tidak ada (Misterius banget! 🕵️‍♀️)
                        </span>
                      ) : (
                        correctGuessers.map((g) => (
                          <span
                            key={g.playerId}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {g.playerName}
                            {g.isFirstCorrect ? ' ⚡' : ''}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            sound.playSelect();
            onPlayAgain();
          }}
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 py-4 text-sm font-extrabold text-white shadow-lg shadow-pink-300/60 hover:brightness-105 active:scale-[0.98] transition"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Main Lagi</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playTap();
            onChangePlayers();
          }}
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-pink-200 bg-white py-4 text-sm font-extrabold text-pink-700 shadow-sm hover:bg-pink-50 active:scale-[0.98] transition"
        >
          <Users className="h-4 w-4" />
          <span>Ganti Pemain</span>
        </button>
      </div>
    </div>
  );
}
