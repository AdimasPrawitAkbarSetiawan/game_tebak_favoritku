import { useMemo } from 'react';
import type { CSSProperties } from 'react';

interface CelebrationOverlayProps {
  active: boolean;
  mode?: 'hearts' | 'party';
}

const CONFETTI_COLORS = [
  '#ff4d8d',
  '#ff85a1',
  '#ffb703',
  '#fb5607',
  '#9b5de5',
  '#00bbf9',
  '#00f5d4',
];

const HEART_EMOJIS = ['💖', '💘', '✨', '💕', '🎉', '💗'];

export function CelebrationOverlay({ active, mode = 'hearts' }: CelebrationOverlayProps) {
  const confetti = useMemo(() => {
    const count = mode === 'party' ? 38 : 24;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 97 + 13) % 96 + 2}%`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 8 + (i % 5) * 2,
      delay: `${((i * 7) % 10) * 0.08}s`,
      dur: `${2.0 + (i % 6) * 0.25}s`,
      driftX: `${((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 14))}px`,
      rot: `${(i % 2 === 0 ? 1 : -1) * (360 + (i % 4) * 140)}deg`,
      isRound: i % 3 === 0,
    }));
  }, [mode]);

  const hearts = useMemo(() => {
    const count = mode === 'party' ? 16 : 12;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${8 + ((i * 83) % 84)}%`,
      emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
      delay: `${(i % 8) * 0.11}s`,
      dur: `${1.5 + (i % 4) * 0.25}s`,
      driftX: `${((i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 12))}px`,
      fontSize: `${20 + (i % 4) * 6}px`,
    }));
  }, [mode]);

  if (!active) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {confetti.map((piece) => (
        <span
          key={`c-${piece.id}`}
          className="confetti-piece"
          style={
            {
              left: piece.left,
              width: `${piece.size}px`,
              height: piece.isRound ? `${piece.size}px` : `${piece.size * 1.45}px`,
              backgroundColor: piece.color,
              borderRadius: piece.isRound ? '9999px' : '3px',
              '--delay': piece.delay,
              '--dur': piece.dur,
              '--drift-x': piece.driftX,
              '--rot': piece.rot,
            } as CSSProperties
          }
        />
      ))}

      {hearts.map((heart) => (
        <span
          key={`h-${heart.id}`}
          className="heart-particle select-none"
          style={
            {
              left: heart.left,
              fontSize: heart.fontSize,
              '--delay': heart.delay,
              '--dur': heart.dur,
              '--drift-x': heart.driftX,
            } as CSSProperties
          }
        >
          {heart.emoji}
        </span>
      ))}
    </div>
  );
}
