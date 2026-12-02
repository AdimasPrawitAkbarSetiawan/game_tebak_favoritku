import { useEffect, useRef } from 'react';
import { Dices, Eye, Music, Settings, Shuffle, Timer, Volume2, X } from 'lucide-react';
import type { GameSettings, GuessTimerSeconds } from '../types/game';
import { sound } from '../utils/sound';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

const TIMER_OPTIONS: { value: GuessTimerSeconds; label: string }[] = [
  { value: 0, label: 'Mati' },
  { value: 15, label: '15 dtk' },
  { value: 20, label: '20 dtk' },
  { value: 30, label: '30 dtk' },
];

export function SettingsModal({ open, settings, onChange, onClose }: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const toggle = (
    key: 'shuffleStarOrder' | 'showGuessDetailsInResult' | 'bgmEnabled' | 'enableMysteryTwists',
  ) => {
    sound.playTap();
    const nextValue = !settings[key];
    onChange({ ...settings, [key]: nextValue });
    if (key === 'bgmEnabled' && nextValue) {
      sound.setBgmEnabled(true);
      sound.unlockAndSyncBgm();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const rect = dialog.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) onClose();
      }}
    >
      <div className="flex max-h-[88dvh] flex-col rounded-3xl bg-white shadow-2xl border-2 border-pink-100 overflow-hidden animate-pop-in">
        <div className="flex items-center justify-between bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5" />
            <h1 id="settings-modal-title" className="text-lg font-bold">
              Pengaturan Game
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="rounded-xl bg-white/20 p-1.5 hover:bg-white/30 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-3.5">
          {/* Backsound Music + Volume */}
          <div className="rounded-2xl border-2 border-pink-100 bg-gradient-to-br from-pink-50/70 to-amber-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Music className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Musik Backsound Party</p>
                  <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                    Musik latar ceria yang otomatis menyesuaikan suasana lobi, main, dan selebrasi.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.bgmEnabled}
                aria-label="Musik Backsound Party"
                onClick={() => toggle('bgmEnabled')}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  settings.bgmEnabled ? 'bg-pink-500' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    settings.bgmEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {settings.bgmEnabled && (
              <div className="flex items-center gap-3 rounded-xl bg-white/90 border border-pink-100 px-3 py-2">
                <Volume2 className="h-4 w-4 shrink-0 text-pink-500" />
                <label
                  htmlFor="bgm-volume-slider"
                  className="text-xs font-bold text-slate-700 shrink-0"
                >
                  Volume
                </label>
                <input
                  id="bgm-volume-slider"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={settings.bgmVolume}
                  onChange={(e) => {
                    onChange({ ...settings, bgmVolume: Number(e.target.value) });
                  }}
                  className="w-full accent-pink-500 cursor-pointer"
                />
                <span className="w-9 text-right text-xs font-extrabold text-pink-600">
                  {Math.round(settings.bgmVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Guess Timer */}
          <div className="rounded-2xl border-2 border-pink-100 bg-pink-50/40 p-4 space-y-2.5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <Timer className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Timer Ketegangan Penebak</p>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  Batas waktu per penebak dengan efek detak jantung di 5 detik terakhir.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIMER_OPTIONS.map((opt) => {
                const active = settings.guessTimerSeconds === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onChange({ ...settings, guessTimerSeconds: opt.value });
                    }}
                    className={`rounded-xl border-2 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'border-pink-500 bg-pink-500 text-white shadow-sm'
                        : 'border-pink-100 bg-white text-slate-600 hover:border-pink-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mystery Twists */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-pink-50/40 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-600">
                <Dices className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Ronde Spesial Acak (Twist)</p>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  Sesekali muncul kejutan: Poin Ganda 2x, Mode Kilat 15 dtk, atau Clue Lisan!
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.enableMysteryTwists}
              aria-label="Ronde Spesial Acak"
              onClick={() => toggle('enableMysteryTwists')}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                settings.enableMysteryTwists ? 'bg-pink-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.enableMysteryTwists ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Shuffle Star Order */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-pink-50/40 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
                <Shuffle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Acak urutan Bintang</p>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  Urutan Bintang diacak tiap putaran, tetapi semua pemain tetap kebagian merata.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.shuffleStarOrder}
              aria-label="Acak urutan Bintang"
              onClick={() => toggle('shuffleStarOrder')}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                settings.shuffleStarOrder ? 'bg-pink-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.shuffleStarOrder ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Show Guess Details in Result */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-pink-50/40 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <Eye className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Tampilkan tebakan siapa di hasil
                </p>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  Jika aktif, layar hasil memperlihatkan opsi spesifik yang dipilih masing-masing penebak.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showGuessDetailsInResult}
              aria-label="Tampilkan tebakan siapa di hasil"
              onClick={() => toggle('showGuessDetailsInResult')}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                settings.showGuessDetailsInResult ? 'bg-pink-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.showGuessDetailsInResult ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="border-t border-pink-100 bg-pink-50/40 px-5 py-3.5">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-3 text-sm font-bold text-white shadow-md shadow-pink-200 hover:brightness-105 active:scale-[0.98] transition"
          >
            Selesai
          </button>
        </div>
      </div>
    </dialog>
  );
}
