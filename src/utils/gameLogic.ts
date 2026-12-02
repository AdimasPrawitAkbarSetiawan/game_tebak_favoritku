import type {
  CreatedQuestion,
  GameTheme,
  GuessEntry,
  PairChemistry,
  Player,
  PlayerAward,
  PlayerDraft,
  QuestionOption,
  RoundCount,
  TurnResult,
  TurnTwist,
} from '../types/game';

export const PLAYER_AVATARS = [
  '💖', '🌟', '🍓', '🦋', '🍑',
  '🌈', '🧸', '🍒', '✨', '🎀',
  '🦊', '🐱', '🐰', '🐼', '🦄',
  '👑', '😎', '🥳', '🌸', '🍕',
];

export const PLAYER_COLORS = [
  'from-pink-500 to-rose-500',
  'from-amber-400 to-orange-500',
  'from-fuchsia-500 to-purple-500',
  'from-sky-400 to-indigo-500',
  'from-emerald-400 to-teal-500',
  'from-rose-400 to-pink-600',
  'from-violet-500 to-fuchsia-500',
  'from-orange-400 to-rose-500',
  'from-cyan-400 to-blue-500',
  'from-lime-400 to-emerald-500',
];

export const THEME_META: Record<
  GameTheme,
  { label: string; emoji: string; desc: string; badgeClass: string }
> = {
  campur: {
    label: 'Campur',
    emoji: '🎉',
    desc: 'Semua suasana seru!',
    badgeClass: 'bg-pink-100 text-pink-700 border-pink-200',
  },
  couple: {
    label: 'Couple',
    emoji: '💑',
    desc: 'Romantis & bikin baper',
    badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  bestie: {
    label: 'Bestie',
    emoji: '👯',
    desc: 'Kocak & buka-bukaan',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  keluarga: {
    label: 'Keluarga',
    emoji: '👨‍👩‍👧‍👦',
    desc: 'Hangat & ramah semua usia',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
};

export const MYSTERY_TWISTS: TurnTwist[] = [
  {
    type: 'double-points',
    title: 'Ronde Poin Ganda 2x!',
    description: 'Semua poin yang diraih di giliran ini otomatis dikali 2!',
    emoji: '⚡',
    pointMultiplier: 2,
  },
  {
    type: 'speed-round',
    title: 'Mode Kilat 15 Detik!',
    description: 'Setiap penebak cuma punya 15 detik untuk mengunci jawabannya!',
    emoji: '⏱️',
    pointMultiplier: 1,
    forceTimerSeconds: 15,
  },
  {
    type: 'spoken-clue',
    title: 'Tantangan Clue Lisan!',
    description: 'Bintang wajib kasih 1 clue lisan singkat (maks 5 kata) sebelum HP dioper!',
    emoji: '🎤',
    pointMultiplier: 1,
  },
];

export function createPlayers(drafts: PlayerDraft[]): Player[] {
  return drafts.map((draft, index) => ({
    id: `player-${index}-${Date.now()}`,
    name: draft.name.trim(),
    avatar: draft.avatar || PLAYER_AVATARS[index % PLAYER_AVATARS.length],
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
    score: 0,
    correctGuesses: 0,
    totalGuesses: 0,
    firstCorrectCount: 0,
    currentStreak: 0,
    bestStreak: 0,
    starTurns: 0,
    mysteriousTurns: 0,
    guessesReceivedAsStar: 0,
    correctGuessesReceivedAsStar: 0,
  }));
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface StarTurnSlot {
  roundNumber: number;
  starPlayerId: string;
  twist: TurnTwist | null;
}

/**
 * Builds the Star schedule across `rounds` full rounds.
 * 1 round = every player becomes Star exactly once (fair & even).
 * Optionally assigns random Mystery Twists (~30% of turns, skipping turn 1, never back-to-back).
 */
export function buildStarSchedule(
  players: Player[],
  rounds: RoundCount,
  shufflePerRound: boolean,
  enableMysteryTwists = true,
): StarTurnSlot[] {
  const schedule: StarTurnSlot[] = [];

  for (let r = 1; r <= rounds; r++) {
    let order = players.map((p) => p.id);
    if (shufflePerRound) {
      order = shuffleArray(order);
      const prevStarId = schedule[schedule.length - 1]?.starPlayerId;
      if (prevStarId && order.length > 2 && order[0] === prevStarId) {
        const swapIdx = 1 + Math.floor(Math.random() * (order.length - 1));
        [order[0], order[swapIdx]] = [order[swapIdx], order[0]];
      }
    }

    for (const starPlayerId of order) {
      schedule.push({ roundNumber: r, starPlayerId, twist: null });
    }
  }

  if (enableMysteryTwists && schedule.length >= 2) {
    let twistCount = 0;
    const shuffledTwists = shuffleArray(MYSTERY_TWISTS);

    for (let i = 1; i < schedule.length; i++) {
      const prevHadTwist = schedule[i - 1]?.twist !== null;
      if (prevHadTwist) continue;

      if (Math.random() < 0.34) {
        schedule[i].twist = shuffledTwists[twistCount % shuffledTwists.length];
        twistCount += 1;
      }
    }

    // Ensure at least 1 fun twist happens in games with >= 3 turns
    if (twistCount === 0 && schedule.length >= 3) {
      const pickIdx = 1 + Math.floor(Math.random() * (schedule.length - 1));
      schedule[pickIdx].twist = shuffledTwists[0];
    }
  }

  return schedule;
}

export function getGuesserIds(players: Player[], starPlayerId: string): string[] {
  const starIdx = players.findIndex((p) => p.id === starPlayerId);
  if (starIdx === -1) return [];
  const ids: string[] = [];
  for (let offset = 1; offset < players.length; offset++) {
    ids.push(players[(starIdx + offset) % players.length].id);
  }
  return ids;
}

export function getShuffledOptions(options: QuestionOption[]): QuestionOption[] {
  if (options.length <= 1) return [...options];
  return shuffleArray(options);
}

export function evaluateTurn(params: {
  turnNumber: number;
  roundNumber: number;
  question: CreatedQuestion;
  twist: TurnTwist | null;
  starPlayer: Player;
  players: Player[];
  rawGuesses: {
    playerId: string;
    playerName: string;
    selectedOptionId: string;
    timedOut?: boolean;
  }[];
}): TurnResult {
  const { turnNumber, roundNumber, question, twist, starPlayer, players, rawGuesses } = params;
  const optionMap = new Map(question.options.map((o) => [o.id, o.text]));
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const correctOptionText = optionMap.get(question.correctOptionId) ?? '';
  const multiplier = twist?.pointMultiplier ?? 1;

  let firstCorrectAwarded = false;
  let wrongCount = 0;

  const guesses: GuessEntry[] = rawGuesses.map((g) => {
    const timedOut = Boolean(g.timedOut && !g.selectedOptionId);
    const isCorrect = !timedOut && g.selectedOptionId === question.correctOptionId;
    let isFirstCorrect = false;
    let basePoints = 0;

    if (isCorrect) {
      basePoints = 1;
      if (!firstCorrectAwarded) {
        isFirstCorrect = true;
        firstCorrectAwarded = true;
        basePoints += 1; // +1 bonus penebak pertama yang benar
      }
    } else {
      wrongCount += 1;
    }

    const prevStreak = playerMap.get(g.playerId)?.currentStreak ?? 0;
    const streakAfterTurn = isCorrect ? prevStreak + 1 : 0;

    return {
      playerId: g.playerId,
      playerName: g.playerName,
      selectedOptionId: g.selectedOptionId,
      selectedOptionText: timedOut
        ? 'Waktu habis ⏰'
        : (optionMap.get(g.selectedOptionId) ?? ''),
      timedOut,
      isCorrect,
      isFirstCorrect,
      pointsEarned: basePoints * multiplier,
      streakAfterTurn,
    };
  });

  // Bintang: +1 poin (* multiplier) kalau minimal satu orang salah tebak. Kalau semua benar, 0 poin.
  const starWasMysterious = wrongCount > 0;
  const starPointsEarned = starWasMysterious ? 1 * multiplier : 0;

  return {
    turnNumber,
    roundNumber,
    question,
    twist,
    starPlayerId: starPlayer.id,
    starPlayerName: starPlayer.name,
    starPlayerAvatar: starPlayer.avatar,
    correctOptionText,
    starPointsEarned,
    starWasMysterious,
    guesses,
  };
}

export function applyTurnResultToPlayers(players: Player[], result: TurnResult): Player[] {
  const guessMap = new Map(result.guesses.map((g) => [g.playerId, g]));
  const correctOnStar = result.guesses.filter((g) => g.isCorrect).length;

  return players.map((player) => {
    if (player.id === result.starPlayerId) {
      return {
        ...player,
        score: player.score + result.starPointsEarned,
        starTurns: player.starTurns + 1,
        mysteriousTurns: player.mysteriousTurns + (result.starWasMysterious ? 1 : 0),
        guessesReceivedAsStar: player.guessesReceivedAsStar + result.guesses.length,
        correctGuessesReceivedAsStar: player.correctGuessesReceivedAsStar + correctOnStar,
      };
    }

    const guess = guessMap.get(player.id);
    if (!guess) return player;

    return {
      ...player,
      score: player.score + guess.pointsEarned,
      totalGuesses: player.totalGuesses + 1,
      correctGuesses: player.correctGuesses + (guess.isCorrect ? 1 : 0),
      firstCorrectCount: player.firstCorrectCount + (guess.isFirstCorrect ? 1 : 0),
      currentStreak: guess.streakAfterTurn,
      bestStreak: Math.max(player.bestStreak, guess.streakAfterTurn),
    };
  });
}

export function getGuessAccuracyPercent(player: Player): number {
  if (player.totalGuesses === 0) return 0;
  return Math.round((player.correctGuesses / player.totalGuesses) * 100);
}

export function getGuessedCorrectlyAsStarPercent(player: Player): number {
  if (player.guessesReceivedAsStar === 0) return 0;
  return Math.round((player.correctGuessesReceivedAsStar / player.guessesReceivedAsStar) * 100);
}

export function sortPlayersByScore(players: Player[]): Player[] {
  return [...players].sort(
    (a, b) =>
      b.score - a.score ||
      b.correctGuesses - a.correctGuesses ||
      b.firstCorrectCount - a.firstCorrectCount ||
      a.name.localeCompare(b.name, 'id'),
  );
}

export function computeFunnyAwards(players: Player[]): PlayerAward[] {
  if (players.length === 0) return [];
  const awards: PlayerAward[] = [];
  const usedIds = new Set<string>();

  // 1. Paling Kenal Semua Orang
  const bestKnower = [...players]
    .filter((p) => p.totalGuesses > 0)
    .sort(
      (a, b) =>
        getGuessAccuracyPercent(b) - getGuessAccuracyPercent(a) ||
        b.correctGuesses - a.correctGuesses ||
        b.score - a.score,
    )[0];

  if (bestKnower && bestKnower.correctGuesses > 0) {
    awards.push({
      playerId: bestKnower.id,
      playerName: bestKnower.name,
      avatar: bestKnower.avatar,
      title: 'Paling Kenal Semua Orang',
      subtitle: `${getGuessAccuracyPercent(bestKnower)}% tebakan benar (${bestKnower.correctGuesses}/${bestKnower.totalGuesses})`,
      emoji: '💘',
    });
    usedIds.add(bestKnower.id);
  }

  // 2. Paling Misterius
  const mysterious = [...players]
    .filter((p) => p.guessesReceivedAsStar > 0 && p.mysteriousTurns > 0)
    .sort((a, b) => {
      const rateDiff =
        getGuessedCorrectlyAsStarPercent(a) - getGuessedCorrectlyAsStarPercent(b);
      if (rateDiff !== 0) return rateDiff;
      const turnDiff = b.mysteriousTurns - a.mysteriousTurns;
      if (turnDiff !== 0) return turnDiff;
      return (usedIds.has(a.id) ? 1 : 0) - (usedIds.has(b.id) ? 1 : 0);
    })[0];

  if (mysterious) {
    const guessedPct = getGuessedCorrectlyAsStarPercent(mysterious);
    awards.push({
      playerId: mysterious.id,
      playerName: mysterious.name,
      avatar: mysterious.avatar,
      title: 'Paling Misterius',
      subtitle: `Cuma ${guessedPct}% yang berhasil menebaknya dengan benar!`,
      emoji: '🕵️‍♀️',
    });
    usedIds.add(mysterious.id);
  }

  // 3. Paling Gampang Ditebak
  const easyToRead = [...players]
    .filter(
      (p) =>
        p.guessesReceivedAsStar > 0 &&
        p.correctGuessesReceivedAsStar > 0 &&
        p.id !== mysterious?.id,
    )
    .sort((a, b) => {
      const rateDiff =
        getGuessedCorrectlyAsStarPercent(b) - getGuessedCorrectlyAsStarPercent(a);
      if (rateDiff !== 0) return rateDiff;
      return (usedIds.has(a.id) ? 1 : 0) - (usedIds.has(b.id) ? 1 : 0);
    })[0];

  if (easyToRead) {
    const pct = getGuessedCorrectlyAsStarPercent(easyToRead);
    awards.push({
      playerId: easyToRead.id,
      playerName: easyToRead.name,
      avatar: easyToRead.avatar,
      title: 'Paling Gampang Ditebak',
      subtitle: `${pct}% tebakan tentang dia benar — buku terbuka banget!`,
      emoji: '📖',
    });
    usedIds.add(easyToRead.id);
  }

  // 4. On Fire! (highest streak >= 2) or Insting Kilat
  const streakChamp = [...players]
    .filter((p) => p.bestStreak >= 2)
    .sort((a, b) => b.bestStreak - a.bestStreak || b.score - a.score)[0];

  if (streakChamp) {
    awards.push({
      playerId: streakChamp.id,
      playerName: streakChamp.name,
      avatar: streakChamp.avatar,
      title: 'On Fire! Streak Terpanjang',
      subtitle: `Menebak benar ${streakChamp.bestStreak}x berturut-turut tanpa meleset!`,
      emoji: '🔥',
    });
    usedIds.add(streakChamp.id);
  } else {
    const fastest = [...players]
      .filter((p) => p.firstCorrectCount > 0)
      .sort((a, b) => {
        const diff = b.firstCorrectCount - a.firstCorrectCount;
        if (diff !== 0) return diff;
        return (usedIds.has(a.id) ? 1 : 0) - (usedIds.has(b.id) ? 1 : 0);
      })[0];

    if (fastest) {
      awards.push({
        playerId: fastest.id,
        playerName: fastest.name,
        avatar: fastest.avatar,
        title: 'Insting Kilat',
        subtitle: `Penebak pertama yang benar ${fastest.firstCorrectCount}x!`,
        emoji: '⚡',
      });
    }
  }

  return awards;
}

export function getChemistryMeta(percent: number): {
  label: string;
  emoji: string;
  badgeClass: string;
  barClass: string;
} {
  if (percent >= 100) {
    return {
      label: 'Soulmate Sejati!',
      emoji: '💖',
      badgeClass: 'bg-pink-100 text-pink-700 border-pink-200',
      barClass: 'from-pink-500 via-rose-500 to-amber-400',
    };
  }
  if (percent >= 75) {
    return {
      label: 'Klik Banget!',
      emoji: '💘',
      badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
      barClass: 'from-rose-500 to-pink-400',
    };
  }
  if (percent >= 50) {
    return {
      label: 'Mulai Nyambung',
      emoji: '✨',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      barClass: 'from-amber-400 to-orange-400',
    };
  }
  if (percent >= 25) {
    return {
      label: 'Masih PDKT',
      emoji: '👀',
      badgeClass: 'bg-violet-100 text-violet-700 border-violet-200',
      barClass: 'from-violet-400 to-fuchsia-400',
    };
  }
  return {
    label: 'Beda Frekuensi',
    emoji: '😅',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    barClass: 'from-slate-300 to-slate-400',
  };
}

export function getGuesserStarChemistry(
  guesserId: string,
  starId: string,
  sessionResults: TurnResult[],
): {
  directCorrect: number;
  directTotal: number;
  directPercent: number;
  mutualCorrect: number;
  mutualTotal: number;
  mutualPercent: number;
  hasReverseDirection: boolean;
} {
  let directCorrect = 0;
  let directTotal = 0;
  let reverseCorrect = 0;
  let reverseTotal = 0;

  for (const turn of sessionResults) {
    if (turn.starPlayerId === starId) {
      const g = turn.guesses.find((x) => x.playerId === guesserId);
      if (g) {
        directTotal += 1;
        if (g.isCorrect) directCorrect += 1;
      }
    } else if (turn.starPlayerId === guesserId) {
      const g = turn.guesses.find((x) => x.playerId === starId);
      if (g) {
        reverseTotal += 1;
        if (g.isCorrect) reverseCorrect += 1;
      }
    }
  }

  const mutualCorrect = directCorrect + reverseCorrect;
  const mutualTotal = directTotal + reverseTotal;

  return {
    directCorrect,
    directTotal,
    directPercent: directTotal > 0 ? Math.round((directCorrect / directTotal) * 100) : 0,
    mutualCorrect,
    mutualTotal,
    mutualPercent: mutualTotal > 0 ? Math.round((mutualCorrect / mutualTotal) * 100) : 0,
    hasReverseDirection: reverseTotal > 0,
  };
}

export function computePairChemistries(
  players: Player[],
  sessionResults: TurnResult[],
): PairChemistry[] {
  const pairs: PairChemistry[] = [];

  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];

      let aToBCorrect = 0;
      let aToBTotal = 0;
      let bToACorrect = 0;
      let bToATotal = 0;

      for (const turn of sessionResults) {
        if (turn.starPlayerId === b.id) {
          const g = turn.guesses.find((x) => x.playerId === a.id);
          if (g) {
            aToBTotal += 1;
            if (g.isCorrect) aToBCorrect += 1;
          }
        } else if (turn.starPlayerId === a.id) {
          const g = turn.guesses.find((x) => x.playerId === b.id);
          if (g) {
            bToATotal += 1;
            if (g.isCorrect) bToACorrect += 1;
          }
        }
      }

      const totalCorrect = aToBCorrect + bToACorrect;
      const totalAttempts = aToBTotal + bToATotal;
      if (totalAttempts === 0) continue;

      const percent = Math.round((totalCorrect / totalAttempts) * 100);
      const meta = getChemistryMeta(percent);

      pairs.push({
        pairKey: `${a.id}__${b.id}`,
        playerAId: a.id,
        playerAName: a.name,
        playerAAvatar: a.avatar,
        playerAColor: a.color,
        playerBId: b.id,
        playerBName: b.name,
        playerBAvatar: b.avatar,
        playerBColor: b.color,
        aToBCorrect,
        aToBTotal,
        bToACorrect,
        bToATotal,
        totalCorrect,
        totalAttempts,
        percent,
        label: meta.label,
        emoji: meta.emoji,
      });
    }
  }

  return pairs.sort(
    (x, y) =>
      y.percent - x.percent ||
      y.totalCorrect - x.totalCorrect ||
      x.playerAName.localeCompare(y.playerAName, 'id'),
  );
}
