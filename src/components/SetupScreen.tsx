import { useState } from 'react';
import {
  BookOpen,
  History,
  Play,
  Plus,
  Settings,
  Smile,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  GameConfig,
  GameHistoryEntry,
  GameSettings,
  GameTheme,
  HighScoreRecord,
  PlayerDraft,
  RoundCount,
} from '../types/game';
import { PLAYER_AVATARS, PLAYER_COLORS, THEME_META } from '../utils/gameLogic';
import { sound } from '../utils/sound';

interface SetupScreenProps {
  initialPlayers: PlayerDraft[];
  initialRounds: RoundCount;
  initialTheme: GameTheme;
  settings: GameSettings;
  highScores: HighScoreRecord[];
  history: GameHistoryEntry[];
  onStartGame: (players: PlayerDraft[], config: GameConfig) => void;
  onThemeChange: (theme: GameTheme) => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onClearHistory: () => void;
}

const ROUND_OPTIONS: { value: RoundCount; label: string; desc: string }[] = [
  { value: 1, label: '1 Putaran', desc: 'Cepat & seru' },
  { value: 2, label: '2 Putaran', desc: 'Pas buat nongkrong' },
  { value: 3, label: '3 Putaran', desc: 'Puas sampai ketawa' },
];

const THEME_KEYS: GameTheme[] = ['campur', 'couple', 'bestie', 'keluarga'];

export function SetupScreen({
  initialPlayers,
  initialRounds,
  initialTheme,
  settings,
  highScores,
  history,
  onStartGame,
  onThemeChange,
  onOpenSettings,
  onOpenHowToPlay,
  onClearHistory,
}: SetupScreenProps) {
  const [players, setPlayers] = useState<PlayerDraft[]>(initialPlayers);
  const [nameInput, setNameInput] = useState('');
  const [nextAvatar, setNextAvatar] = useState<string>(
    () => PLAYER_AVATARS[initialPlayers.length % PLAYER_AVATARS.length],
  );
  const [avatarPickerTarget, setAvatarPickerTarget] = useState<'new' | number | null>(null);
  const [inputError, setInputError] = useState('');
  const [rounds, setRounds] = useState<RoundCount>(initialRounds);
  const [theme, setTheme] = useState<GameTheme>(initialTheme);
  const [recordTab, setRecordTab] = useState<'scores' | 'history'>('scores');
  const [showRecords, setShowRecords] = useState(false);

  const pickUnusedAvatar = (currentList: PlayerDraft[]) => {
    const used = new Set(currentList.map((p) => p.avatar));
    return (
      PLAYER_AVATARS.find((a) => !used.has(a)) ??
      PLAYER_AVATARS[currentList.length % PLAYER_AVATARS.length]
    );
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setInputError('Masukkan nama pemain dulu ya.');
      return;
    }
    if (cleaned.length > 20) {
      setInputError('Nama maksimal 20 karakter.');
      return;
    }
    if (players.length >= 10) {
      setInputError('Maksimal 10 pemain dalam satu sesi.');
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === cleaned.toLowerCase())) {
      setInputError(`Nama "${cleaned}" sudah ada di daftar.`);
      return;
    }

    sound.playTap();
    const updated = [...players, { name: cleaned, avatar: nextAvatar }];
    setPlayers(updated);
    setNameInput('');
    setNextAvatar(pickUnusedAvatar(updated));
    setAvatarPickerTarget(null);
    setInputError('');
  };

  const handleRemovePlayer = (index: number) => {
    sound.playTap();
    const updated = players.filter((_, i) => i !== index);
    setPlayers(updated);
    if (avatarPickerTarget === index) {
      setAvatarPickerTarget(null);
    }
    setInputError('');
  };

  const handlePickAvatar = (emoji: string) => {
    sound.playTap();
    if (avatarPickerTarget === 'new') {
      setNextAvatar(emoji);
    } else if (typeof avatarPickerTarget === 'number') {
      setPlayers((prev) =>
        prev.map((p, i) => (i === avatarPickerTarget ? { ...p, avatar: emoji } : p)),
      );
    }
    setAvatarPickerTarget(null);
  };

  const handleSelectTheme = (nextTheme: GameTheme) => {
    sound.playTap();
    setTheme(nextTheme);
    onThemeChange(nextTheme);
  };

  const canStart = players.length >= 2 && players.length <= 10;
  const totalTurns = players.length * rounds;

  const handleStart = () => {
    if (!canStart) {
      setInputError('Tambahkan minimal 2 pemain untuk mulai bermain!');
      return;
    }
    sound.playSelect();
    onStartGame(players, { rounds, theme, settings });
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-5 animate-pop-in">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 p-6 sm:p-7 text-white shadow-xl shadow-pink-300/50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-300/25 blur-2xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              <span>📱</span>
              <span>Pass &amp; Play • 1 HP • 2–10 Pemain</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Tebak Aku
              <span className="block text-amber-200 text-xl sm:text-2xl mt-0.5">
                Party Edition 💖
              </span>
            </h1>
            <p className="text-sm text-pink-50/95 max-w-md leading-relaxed">
              Buat pertanyaan rahasia tentang dirimu sendiri, oper HP ke teman atau pasanganmu, dan cek seberapa tinggi chemistry kalian!
            </p>
          </div>
          <div className="hidden sm:flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/20 text-5xl shadow-inner animate-float-slow">
            💘
          </div>
        </div>

        <div className="relative mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onOpenHowToPlay();
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/30 active:scale-[0.98] transition"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Cara Main
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onOpenSettings();
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-xs font-bold text-pink-600 shadow-sm hover:bg-pink-50 active:scale-[0.98] transition"
          >
            <Settings className="h-3.5 w-3.5" />
            Pengaturan
          </button>
        </div>
      </section>

      {/* Players Card with Custom Avatar Picker */}
      <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Daftar Pemain</h2>
              <p className="text-xs text-slate-500">Tap avatar untuk ganti karakter favoritmu!</p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              canStart ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {players.length}/10
          </span>
        </div>

        <form onSubmit={handleAddPlayer} className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setAvatarPickerTarget((prev) => (prev === 'new' ? null : 'new'));
            }}
            title="Pilih avatar"
            aria-label="Pilih avatar pemain baru"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 text-2xl transition active:scale-95 ${
              avatarPickerTarget === 'new'
                ? 'border-pink-500 bg-pink-100 shadow-sm'
                : 'border-pink-100 bg-pink-50/70 hover:border-pink-300'
            }`}
          >
            {nextAvatar}
          </button>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              setInputError('');
            }}
            placeholder="Ketik nama pemain (misal: Nadia)..."
            maxLength={20}
            className="min-w-0 flex-1 rounded-2xl border-2 border-pink-100 bg-pink-50/40 px-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-pink-400 focus:bg-white focus:outline-none transition"
          />
          <button
            type="submit"
            disabled={players.length >= 10}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-pink-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-40 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah</span>
          </button>
        </form>

        {/* Inline Avatar Picker */}
        {avatarPickerTarget !== null && (
          <div className="rounded-2xl border-2 border-pink-200 bg-pink-50/80 p-3 space-y-2 animate-pop-in">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-pink-700">
                <Smile className="h-3.5 w-3.5" />
                {avatarPickerTarget === 'new'
                  ? 'Pilih avatar untuk pemain baru:'
                  : `Ganti avatar ${players[avatarPickerTarget]?.name ?? ''}:`}
              </span>
              <button
                type="button"
                onClick={() => setAvatarPickerTarget(null)}
                className="text-slate-400 hover:text-pink-600"
                aria-label="Tutup pemilih avatar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-10 gap-1.5">
              {PLAYER_AVATARS.map((emoji) => {
                const currentSelected =
                  avatarPickerTarget === 'new'
                    ? nextAvatar === emoji
                    : players[avatarPickerTarget]?.avatar === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handlePickAvatar(emoji)}
                    className={`flex h-9 items-center justify-center rounded-xl text-lg transition active:scale-90 ${
                      currentSelected
                        ? 'bg-pink-500 ring-2 ring-pink-300 shadow-sm'
                        : 'bg-white hover:bg-pink-100'
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {inputError && (
          <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
            {inputError}
          </p>
        )}

        {players.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/40 p-5 text-center">
            <p className="text-sm font-bold text-pink-700">Belum ada pemain nih! 🎈</p>
            <p className="mt-1 text-xs text-slate-500">
              Tambahkan minimal 2 nama pemain untuk mulai bermain.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {players.map((player, idx) => (
              <div
                key={`${player.name}-${idx}`}
                className={`inline-flex items-center gap-2 rounded-2xl border bg-white pl-1.5 pr-2.5 py-1.5 shadow-sm transition ${
                  avatarPickerTarget === idx ? 'border-pink-400 ring-2 ring-pink-200' : 'border-pink-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setAvatarPickerTarget((prev) => (prev === idx ? null : idx));
                  }}
                  title="Ganti avatar"
                  aria-label={`Ganti avatar ${player.name}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br ${
                    PLAYER_COLORS[idx % PLAYER_COLORS.length]
                  } text-sm shadow-xs hover:scale-105 active:scale-95 transition`}
                >
                  {player.avatar}
                </button>
                <span className="text-sm font-bold text-slate-800">{player.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(idx)}
                  aria-label={`Hapus ${player.name}`}
                  className="ml-0.5 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Theme Preset + Rounds Card */}
      <section className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-pink-100 p-5 shadow-lg shadow-pink-100/60 space-y-5">
        {/* Preset Mode Tema */}
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <h2 className="text-sm font-bold text-slate-900">Mode Tema</h2>
            <span className="text-[11px] font-semibold text-pink-600">
              Menyesuaikan ide &amp; tantangan lucu
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {THEME_KEYS.map((key) => {
              const meta = THEME_META[key];
              const active = theme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectTheme(key)}
                  className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition active:scale-[0.97] ${
                    active
                      ? 'border-pink-500 bg-pink-50/90 shadow-md shadow-pink-100'
                      : 'border-slate-100 bg-white hover:border-pink-200'
                  }`}
                >
                  <span className="text-xl">{meta.emoji}</span>
                  <span className="mt-1 text-xs font-extrabold text-slate-900">{meta.label}</span>
                  <span className="text-[10px] text-slate-500 leading-tight mt-0.5">
                    {meta.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rounds */}
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <h2 className="text-sm font-bold text-slate-900">Jumlah Putaran (Ronde)</h2>
            <span className="text-[11px] font-semibold text-pink-600">
              1 putaran = semua jadi Bintang 1x
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {ROUND_OPTIONS.map((opt) => {
              const active = rounds === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setRounds(opt.value);
                  }}
                  className={`rounded-2xl border-2 px-3 py-3.5 text-center transition active:scale-[0.97] ${
                    active
                      ? 'border-pink-500 bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-md shadow-pink-200'
                      : 'border-pink-100 bg-pink-50/40 text-slate-700 hover:border-pink-300'
                  }`}
                >
                  <span className="block text-base font-extrabold leading-tight">
                    {opt.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] font-semibold ${
                      active ? 'text-pink-100' : 'text-slate-500'
                    }`}
                  >
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {canStart && (
            <p className="mt-2.5 text-center text-xs font-semibold text-slate-500">
              Total <strong>{totalTurns} giliran Bintang</strong> ({players.length} pemain ×{' '}
              {rounds} putaran)
            </p>
          )}
        </div>

        {/* Active settings pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-pink-50/60 border border-pink-100 px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-slate-600">
            <span className="rounded-lg bg-white px-2 py-0.5 font-semibold border border-pink-100">
              Timer:{' '}
              <strong className="text-pink-700">
                {settings.guessTimerSeconds > 0 ? `${settings.guessTimerSeconds} dtk` : 'Mati'}
              </strong>
            </span>
            <span className="rounded-lg bg-white px-2 py-0.5 font-semibold border border-pink-100">
              Twist:{' '}
              <strong className="text-pink-700">
                {settings.enableMysteryTwists ? 'Aktif 🎲' : 'Mati'}
              </strong>
            </span>
            <span className="rounded-lg bg-white px-2 py-0.5 font-semibold border border-pink-100">
              Bintang:{' '}
              <strong className="text-pink-700">
                {settings.shuffleStarOrder ? 'Acak' : 'Urut'}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onOpenSettings();
            }}
            className="font-extrabold text-pink-600 hover:text-pink-700 underline underline-offset-2"
          >
            Ubah
          </button>
        </div>

        {/* Start CTA */}
        <button
          type="button"
          onClick={handleStart}
          disabled={!canStart}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 py-4 text-base font-extrabold text-white shadow-lg shadow-pink-300/60 hover:brightness-105 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <Play className="h-5 w-5 fill-white" />
          <span>{canStart ? 'Mulai!' : 'Tambah Minimal 2 Pemain'}</span>
        </button>
      </section>

      {/* LocalStorage High Scores & History */}
      {(highScores.length > 0 || history.length > 0) && (
        <section className="rounded-3xl bg-white/90 backdrop-blur-md border-2 border-pink-100 p-4 sm:p-5 shadow-md shadow-pink-100/50">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setShowRecords((prev) => !prev);
            }}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Skor Tertinggi &amp; Riwayat Main
                </h2>
                <p className="text-xs text-slate-500">
                  {history.length} sesi tercatat • Top skor:{' '}
                  {highScores[0]
                    ? `${highScores[0].playerName} (${highScores[0].score} pts)`
                    : '-'}
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-pink-50 px-3 py-1 text-xs font-bold text-pink-600">
              {showRecords ? 'Tutup' : 'Lihat'}
            </span>
          </button>

          {showRecords && (
            <div className="mt-4 space-y-3 border-t border-pink-100 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-pink-50 p-1">
                  <button
                    type="button"
                    onClick={() => setRecordTab('scores')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      recordTab === 'scores'
                        ? 'bg-white text-pink-600 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    🏆 Skor Tertinggi
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordTab('history')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      recordTab === 'history'
                        ? 'bg-white text-pink-600 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    <History className="mr-1 inline h-3.5 w-3.5" />
                    Riwayat
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onClearHistory();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-50 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>

              {recordTab === 'scores' ? (
                <div className="space-y-1.5">
                  {highScores.length === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-400">
                      Belum ada skor tertinggi.
                    </p>
                  ) : (
                    highScores.slice(0, 6).map((item, i) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl bg-pink-50/40 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-pink-500 w-5">#{i + 1}</span>
                          <span>{item.avatar}</span>
                          <span className="font-bold text-slate-800">{item.playerName}</span>
                          <span className="text-[11px] text-slate-400">
                            ({item.rounds} putaran)
                          </span>
                        </div>
                        <span className="font-extrabold text-pink-700">{item.score} pts</span>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {history.length === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-400">
                      Belum ada riwayat main.
                    </p>
                  ) : (
                    history.slice(0, 6).map((h) => (
                      <div
                        key={h.id}
                        className="rounded-xl border border-pink-100 bg-pink-50/30 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">
                            {h.winnerAvatar} Juara: {h.winnerName} ({h.winnerScore} pts)
                          </span>
                          <span className="text-[11px] text-slate-400">{formatDate(h.date)}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {h.playerCount} pemain • {h.rounds} putaran ({h.totalTurns} pertanyaan)
                          {h.theme && THEME_META[h.theme] ? ` • ${THEME_META[h.theme].label}` : ''}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
