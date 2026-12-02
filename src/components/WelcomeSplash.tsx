import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { sound } from '../utils/sound';

interface WelcomeSplashProps {
  onComplete: () => void;
}

const FLOATING_EMOJIS = [
  { emoji: '⭐', left: '7%', size: '24px', dur: '8.5s', delay: '-1.2s', sway: '18px', spin: '22deg', staticY: '16%' },
  { emoji: '❤️', left: '16%', size: '28px', dur: '10.2s', delay: '-4.8s', sway: '-20px', spin: '-18deg', staticY: '72%' },
  { emoji: '✨', left: '25%', size: '22px', dur: '7.8s', delay: '-2.4s', sway: '14px', spin: '26deg', staticY: '35%' },
  { emoji: '🎮', left: '34%', size: '30px', dur: '11s', delay: '-6.5s', sway: '-16px', spin: '-20deg', staticY: '82%' },
  { emoji: '⭐', left: '46%', size: '20px', dur: '9.4s', delay: '-0.6s', sway: '22px', spin: '16deg', staticY: '12%' },
  { emoji: '❤️', left: '58%', size: '24px', dur: '8.8s', delay: '-5.2s', sway: '-18px', spin: '-24deg', staticY: '24%' },
  { emoji: '✨', left: '68%', size: '26px', dur: '10.6s', delay: '-3.1s', sway: '20px', spin: '20deg', staticY: '78%' },
  { emoji: '🎮', left: '78%', size: '28px', dur: '9.2s', delay: '-7.2s', sway: '-14px', spin: '-16deg', staticY: '40%' },
  { emoji: '⭐', left: '88%', size: '24px', dur: '8.2s', delay: '-2.0s', sway: '-22px', spin: '24deg', staticY: '66%' },
  { emoji: '❤️', left: '93%', size: '22px', dur: '10.8s', delay: '-4.0s', sway: '16px', spin: '-22deg', staticY: '20%' },
  { emoji: '✨', left: '12%', size: '20px', dur: '9.8s', delay: '-8.1s', sway: '16px', spin: '18deg', staticY: '52%' },
  { emoji: '🎮', left: '62%', size: '22px', dur: '11.4s', delay: '-1.7s', sway: '-20px', spin: '20deg', staticY: '58%' },
];

export function WelcomeSplash({ onComplete }: WelcomeSplashProps) {
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);

  const dismiss = useCallback(
    (playAudio: boolean) => {
      if (completedRef.current) return;
      completedRef.current = true;

      if (playAudio) {
        sound.playSelect();
        sound.unlockAndSyncBgm();
      }

      setIsExiting(true);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.setTimeout(onComplete, prefersReducedMotion ? 50 : 450);
    },
    [onComplete],
  );

  // Auto-advance after 5 seconds if not clicked
  useEffect(() => {
    const autoTimer = window.setTimeout(() => {
      dismiss(false);
    }, 5000);

    return () => window.clearTimeout(autoTimer);
  }, [dismiss]);

  return (
    <div
      aria-label="Layar Sambutan"
      className={`fixed inset-0 z-50 flex min-h-dvh flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 px-6 py-8 text-center text-white transition-all duration-450 ease-out motion-reduce:transition-none ${
        isExiting ? 'pointer-events-none opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Soft ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl"
      />

      {/* Floating background emojis */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_EMOJIS.map((item, idx) => (
          <span
            key={idx}
            className="splash-float-emoji"
            style={
              {
                left: item.left,
                fontSize: item.size,
                '--dur': item.dur,
                '--delay': item.delay,
                '--sway-x': item.sway,
                '--spin': item.spin,
                '--static-y': item.staticY,
              } as CSSProperties
            }
          >
            {item.emoji}
          </span>
        ))}
      </div>

      {/* Top Spacer */}
      <div className="relative z-10 pt-2">
        <span
          className="splash-rise-in inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-1.5 text-xs sm:text-sm font-bold text-white backdrop-blur-sm border border-white/25"
          style={{ '--stagger': '0.05s' } as CSSProperties}
        >
          <span>💖</span>
          <span>Tebak Favoritku: Party Edition</span>
        </span>
      </div>

      {/* Center Welcome Content */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center space-y-5">
        {/* Cute Animated Mini-Scene: "Ayo tebak aku!" vs Confused Guesser */}
        <div
          aria-hidden="true"
          className="splash-rise-in flex items-end justify-center gap-5 sm:gap-10 pt-1"
          style={{ '--stagger': '0.12s' } as CSSProperties}
        >
          {/* Left Character: Playful Star teasing "Ayo tebak aku! Tebak aku!" */}
          <div className="flex flex-col items-center">
            <div
              className="splash-bubble-bob relative mb-2.5 rounded-2xl bg-white px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-pink-600 shadow-lg"
              style={{ '--b-delay': '0s' } as CSSProperties}
            >
              Ayo tebak aku! Tebak aku! 😜
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
            </div>
            <div className="relative">
              <div className="splash-excited-hop flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl bg-white/25 text-4xl sm:text-5xl shadow-lg backdrop-blur-sm border-2 border-white/40">
                🤭
              </div>
              <span className="splash-question-pop absolute -left-3 -top-2 text-base sm:text-lg" style={{ '--q-delay': '0.2s' } as CSSProperties}>
                ✨
              </span>
            </div>
          </div>

          {/* Right Character: Cute Confused Guesser with floating "?" */}
          <div className="flex flex-col items-center">
            <div
              className="splash-bubble-bob relative mb-2.5 rounded-2xl bg-amber-200 px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-amber-950 shadow-lg"
              style={{ '--b-delay': '0.45s' } as CSSProperties}
            >
              Hmm... yang mana ya?! 😵‍💫
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-amber-200" />
            </div>
            <div className="relative">
              <div className="splash-confused-tilt flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl bg-white/20 text-4xl sm:text-5xl shadow-lg backdrop-blur-sm border-2 border-white/35">
                🤔
              </div>
              <span
                className="splash-question-pop absolute -right-3 -top-3 text-base sm:text-lg font-extrabold text-amber-200 drop-shadow"
                style={{ '--q-delay': '0s' } as CSSProperties}
              >
                ❓
              </span>
              <span
                className="splash-question-pop absolute -left-2 -top-4 text-sm sm:text-base font-extrabold text-white drop-shadow"
                style={{ '--q-delay': '0.65s' } as CSSProperties}
              >
                ?
              </span>
              <span
                className="splash-question-pop absolute right-1 -top-5 text-xs sm:text-sm font-extrabold text-pink-100 drop-shadow"
                style={{ '--q-delay': '1.25s' } as CSSProperties}
              >
                ⁉️
              </span>
            </div>
          </div>
        </div>

        <h1
          className="splash-rise-in max-w-xl font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight drop-shadow-sm"
          style={{ '--stagger': '0.24s' } as CSSProperties}
        >
          Selamat Datang di Game Tebak Favoritku{' '}
          <span className="splash-wave" role="img" aria-label="lambaian tangan">
            👋
          </span>
        </h1>

        <div
          className="splash-fade-in flex flex-col items-center text-center"
          style={{ '--stagger': '0.45s' } as CSSProperties}
        >
          <div
            aria-hidden="true"
            className="mb-4 h-[2px] w-10 rounded-full bg-white/45"
          />
          <span className="text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.2em] text-white/70">
            DIBUAT OLEH
          </span>
          <p className="mt-1 max-w-xs sm:max-w-none text-[18px] sm:text-[20px] font-semibold text-white leading-snug sm:whitespace-nowrap">
            Mikuwuww Games by Adimas Prawit Akbar Setiawan
          </p>
        </div>

        <div
          className="splash-rise-in pt-3 flex flex-col items-center gap-3 w-full max-w-xs"
          style={{ '--stagger': '0.7s' } as CSSProperties}
        >
          <button
            type="button"
            onClick={() => dismiss(true)}
            className="splash-btn-pulse w-full rounded-2xl bg-white px-7 py-4 text-base sm:text-lg font-extrabold text-pink-600 hover:bg-pink-50 active:scale-[0.97] transition cursor-pointer"
          >
            Mulai Main 🎮
          </button>

          {/* Subtle 5-second auto-continue indicator */}
          <div className="w-40 overflow-hidden rounded-full bg-white/25 h-1">
            <div className="splash-progress-bar h-full w-full rounded-full bg-amber-200" />
          </div>
        </div>
      </div>

      {/* Bottom Creator Links */}
      <div
        className="splash-rise-in relative z-10 pb-1 text-[13px] sm:text-sm text-pink-50/90"
        style={{ '--stagger': '0.9s' } as CSSProperties}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <a
            href="https://github.com/AdimasPrawitAkbarSetiawan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub AdimasPrawitAkbarSetiawan"
            className="font-semibold text-white/90 hover:text-amber-200 hover:underline underline-offset-2 transition-colors"
          >
            GitHub
          </a>
          <span aria-hidden="true" className="text-white/50">
            •
          </span>
          <a
            href="https://instagram.com/admsakbrr_"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @admsakbrr_"
            className="font-semibold text-white/90 hover:text-amber-200 hover:underline underline-offset-2 transition-colors"
          >
            Instagram @admsakbrr_
          </a>
        </div>
      </div>
    </div>
  );
}
