import type { GameTheme, PairChemistry, Player, PlayerAward } from '../types/game';
import { THEME_META } from './gameLogic';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

export interface PosterInput {
  rankedPlayers: Player[];
  awards: PlayerAward[];
  bestPair?: PairChemistry;
  rounds: number;
  theme: GameTheme;
}

export async function generateResultPosterBlob(input: PosterInput): Promise<Blob> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Vibrant romantic-party background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#ec4899');
  bgGrad.addColorStop(0.45, '#f43f5e');
  bgGrad.addColorStop(0.85, '#fb923c');
  bgGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft decorative glow circles
  const drawGlow = (cx: number, cy: number, radius: number, color: string) => {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  drawGlow(180, 240, 340, 'rgba(255, 255, 255, 0.22)');
  drawGlow(920, 620, 380, 'rgba(253, 224, 71, 0.25)');
  drawGlow(220, 1520, 420, 'rgba(244, 114, 182, 0.3)');

  // 2. Top Header
  const themeMeta = THEME_META[input.theme];
  ctx.textAlign = 'center';

  // Pill badge
  drawRoundedRect(ctx, 290, 88, 500, 64, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${themeMeta.emoji} Mode ${themeMeta.label} • ${input.rounds} Putaran`,
    width / 2,
    130,
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Tebak Aku 💖', width / 2, 252);

  ctx.fillStyle = '#fef08a';
  ctx.font = '700 40px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PARTY EDITION', width / 2, 310);

  // 3. Podium Card
  const podiumY = 365;
  drawRoundedRect(ctx, 64, podiumY, width - 128, 520, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();

  const [first, second, third] = input.rankedPlayers;

  ctx.fillStyle = '#be185d';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('🏆 PODIUM JUARA', width / 2, podiumY + 62);

  const drawPodiumSlot = (
    player: Player | undefined,
    cx: number,
    blockTop: number,
    blockHeight: number,
    medal: string,
    rankLabel: string,
    isFirst: boolean,
  ) => {
    if (!player) return;
    const blockW = isFirst ? 280 : 250;

    if (isFirst) {
      ctx.font = '48px system-ui, sans-serif';
      ctx.fillText('👑', cx, blockTop - 165);
    }

    // Avatar bubble
    ctx.beginPath();
    ctx.arc(cx, blockTop - 102, isFirst ? 56 : 46, 0, Math.PI * 2);
    ctx.fillStyle = isFirst ? '#fce7f3' : '#fff1f2';
    ctx.fill();
    ctx.lineWidth = isFirst ? 6 : 4;
    ctx.strokeStyle = isFirst ? '#f59e0b' : '#f9a8d4';
    ctx.stroke();

    ctx.font = `${isFirst ? 56 : 46}px system-ui, sans-serif`;
    ctx.fillText(player.avatar, cx, blockTop - (isFirst ? 82 : 85));

    // Name
    ctx.fillStyle = '#1e293b';
    ctx.font = `800 ${isFirst ? 34 : 28}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(truncateText(ctx, player.name, blockW - 10), cx, blockTop - 16);

    // Podium bar
    const barGrad = ctx.createLinearGradient(cx, blockTop, cx, blockTop + blockHeight);
    if (isFirst) {
      barGrad.addColorStop(0, '#ec4899');
      barGrad.addColorStop(1, '#f97316');
    } else {
      barGrad.addColorStop(0, '#f472b6');
      barGrad.addColorStop(1, '#fb7185');
    }
    drawRoundedRect(ctx, cx - blockW / 2, blockTop, blockW, blockHeight, 28);
    ctx.fillStyle = barGrad;
    ctx.fill();

    ctx.font = `${isFirst ? 52 : 42}px system-ui, sans-serif`;
    ctx.fillText(medal, cx, blockTop + (isFirst ? 72 : 58));

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${isFirst ? 34 : 28}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(`${player.score} pts`, cx, blockTop + (isFirst ? 124 : 102));

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(rankLabel, cx, blockTop + (isFirst ? 160 : 136));
  };

  if (third) {
    drawPodiumSlot(second, 240, podiumY + 300, 175, '🥈', 'JUARA 2', false);
    drawPodiumSlot(first, 540, podiumY + 255, 220, '🥇', 'JUARA 1', true);
    drawPodiumSlot(third, 840, podiumY + 325, 150, '🥉', 'JUARA 3', false);
  } else {
    drawPodiumSlot(first, 390, podiumY + 255, 220, '🥇', 'JUARA 1', true);
    drawPodiumSlot(second, 700, podiumY + 300, 175, '🥈', 'JUARA 2', false);
  }

  // 4. Best Chemistry Duo Card
  const chemY = 925;
  if (input.bestPair) {
    const bp = input.bestPair;
    drawRoundedRect(ctx, 64, chemY, width - 128, 300, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();

    ctx.fillStyle = '#e11d48';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('💞 BEST CHEMISTRY DUO', width / 2, chemY + 60);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 44px "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
    const pairTitle = `${bp.playerAAvatar} ${bp.playerAName}  💘  ${bp.playerBAvatar} ${bp.playerBName}`;
    ctx.fillText(truncateText(ctx, pairTitle, width - 210), width / 2, chemY + 132);

    // Progress bar
    const barX = 140;
    const barW = width - 280;
    const barY = chemY + 165;
    drawRoundedRect(ctx, barX, barY, barW, 34, 17);
    ctx.fillStyle = '#fce7f3';
    ctx.fill();

    const fillW = Math.max(40, Math.round((barW * bp.percent) / 100));
    const fillGrad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
    fillGrad.addColorStop(0, '#ec4899');
    fillGrad.addColorStop(1, '#f59e0b');
    drawRoundedRect(ctx, barX, barY, fillW, 34, 17);
    ctx.fillStyle = fillGrad;
    ctx.fill();

    ctx.fillStyle = '#be185d';
    ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${bp.emoji} ${bp.percent}% — ${bp.label}`, width / 2, chemY + 258);
  }

  // 5. Gelar Lucu Card
  const awardsY = input.bestPair ? 1265 : 940;
  const shownAwards = input.awards.slice(0, 4);
  if (shownAwards.length > 0) {
    const cardH = shownAwards.length <= 2 ? 300 : 480;
    drawRoundedRect(ctx, 64, awardsY, width - 128, cardH, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();

    ctx.fillStyle = '#9333ea';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('✨ GELAR LUCU EDISI INI', width / 2, awardsY + 60);

    const cols = 2;
    const cellW = (width - 128 - 72 - 24) / cols;
    const cellH = 165;

    shownAwards.forEach((award, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 100 + col * (cellW + 24);
      const y = awardsY + 95 + row * (cellH + 20);

      drawRoundedRect(ctx, x, y, cellW, cellH, 28);
      ctx.fillStyle = '#fdf2f8';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fbcfe8';
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '44px system-ui, sans-serif';
      ctx.fillText(award.emoji, x + 22, y + 62);

      ctx.fillStyle = '#db2777';
      ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(truncateText(ctx, award.title.toUpperCase(), cellW - 100), x + 84, y + 52);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        truncateText(ctx, `${award.avatar} ${award.playerName}`, cellW - 44),
        x + 22,
        y + 112,
      );

      ctx.fillStyle = '#64748b';
      ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(truncateText(ctx, award.subtitle, cellW - 44), x + 22, y + 144);
    });
    ctx.textAlign = 'center';
  }

  // 6. Footer
  const todayStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Main bareng di Tebak Aku: Party Edition • ${todayStr}`, width / 2, height - 74);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal membuat gambar poster'));
    }, 'image/png');
  });
}

export async function downloadResultPoster(input: PosterInput): Promise<void> {
  const blob = await generateResultPosterBlob(input);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tebak-aku-party-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function shareResultPoster(input: PosterInput): Promise<'shared' | 'downloaded'> {
  const blob = await generateResultPosterBlob(input);
  const file = new File([blob], 'tebak-aku-party.png', { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    'share' in navigator &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: 'Hasil Tebak Aku: Party Edition 💖',
      text: `Lihat podium & chemistry kita di Tebak Aku: Party Edition! 🎉`,
      files: [file],
    });
    return 'shared';
  }

  // Fallback to PNG download on desktop / browsers without Web Share file support
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tebak-aku-party-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
