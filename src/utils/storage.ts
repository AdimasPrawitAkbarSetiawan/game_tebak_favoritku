import type {
  GameHistoryEntry,
  GameSettings,
  GameTheme,
  GuessTimerSeconds,
  HighScoreRecord,
  PlayerDraft,
} from '../types/game';
import { PLAYER_AVATARS } from './gameLogic';

const KEYS = {
  HIGH_SCORES: 'tebak_aku_party_high_scores_v2',
  GAME_HISTORY: 'tebak_aku_party_history_v2',
  MUTED: 'tebak_aku_party_muted_v2',
  SAVED_PLAYERS: 'tebak_aku_party_players_v3',
  LEGACY_PLAYERS: 'tebak_aku_party_players_v2',
  SETTINGS: 'tebak_aku_party_settings_v2',
  THEME: 'tebak_aku_party_theme_v1',
} as const;

export const DEFAULT_SETTINGS: GameSettings = {
  shuffleStarOrder: false,
  showGuessDetailsInResult: true,
  bgmEnabled: true,
  bgmVolume: 0.45,
  guessTimerSeconds: 0,
  enableMysteryTwists: true,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): GameSettings {
  const saved = safeParse<Partial<GameSettings>>(localStorage.getItem(KEYS.SETTINGS), {});
  const validTimers: GuessTimerSeconds[] = [0, 15, 20, 30];
  const timer =
    typeof saved.guessTimerSeconds === 'number' &&
    validTimers.includes(saved.guessTimerSeconds as GuessTimerSeconds)
      ? (saved.guessTimerSeconds as GuessTimerSeconds)
      : DEFAULT_SETTINGS.guessTimerSeconds;

  return {
    shuffleStarOrder:
      typeof saved.shuffleStarOrder === 'boolean'
        ? saved.shuffleStarOrder
        : DEFAULT_SETTINGS.shuffleStarOrder,
    showGuessDetailsInResult:
      typeof saved.showGuessDetailsInResult === 'boolean'
        ? saved.showGuessDetailsInResult
        : DEFAULT_SETTINGS.showGuessDetailsInResult,
    bgmEnabled:
      typeof saved.bgmEnabled === 'boolean' ? saved.bgmEnabled : DEFAULT_SETTINGS.bgmEnabled,
    bgmVolume:
      typeof saved.bgmVolume === 'number' && saved.bgmVolume >= 0.1 && saved.bgmVolume <= 1
        ? saved.bgmVolume
        : DEFAULT_SETTINGS.bgmVolume,
    guessTimerSeconds: timer,
    enableMysteryTwists:
      typeof saved.enableMysteryTwists === 'boolean'
        ? saved.enableMysteryTwists
        : DEFAULT_SETTINGS.enableMysteryTwists,
  };
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadThemePreference(): GameTheme {
  const saved = safeParse<string>(localStorage.getItem(KEYS.THEME), 'campur');
  if (saved === 'couple' || saved === 'bestie' || saved === 'keluarga' || saved === 'campur') {
    return saved;
  }
  return 'campur';
}

export function saveThemePreference(theme: GameTheme): void {
  try {
    localStorage.setItem(KEYS.THEME, JSON.stringify(theme));
  } catch {
    // Ignore storage errors
  }
}

export function loadHighScores(): HighScoreRecord[] {
  const data = safeParse<HighScoreRecord[]>(localStorage.getItem(KEYS.HIGH_SCORES), []);
  return Array.isArray(data) ? data : [];
}

export function saveHighScores(records: HighScoreRecord[]): HighScoreRecord[] {
  const merged = [...records]
    .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date))
    .slice(0, 10);
  try {
    localStorage.setItem(KEYS.HIGH_SCORES, JSON.stringify(merged));
  } catch {
    // Ignore storage errors
  }
  return merged;
}

export function recordGameHighScores(
  players: { name: string; avatar: string; score: number }[],
  rounds: number,
): HighScoreRecord[] {
  const existing = loadHighScores();
  const now = new Date().toISOString();
  const newEntries: HighScoreRecord[] = players
    .filter((p) => p.score > 0)
    .map((p, idx) => ({
      id: `hs-${Date.now()}-${idx}`,
      playerName: p.name,
      avatar: p.avatar,
      score: p.score,
      rounds,
      playerCount: players.length,
      date: now,
    }));
  return saveHighScores([...existing, ...newEntries]);
}

export function loadGameHistory(): GameHistoryEntry[] {
  const data = safeParse<GameHistoryEntry[]>(localStorage.getItem(KEYS.GAME_HISTORY), []);
  return Array.isArray(data) ? data : [];
}

export function addGameHistory(entry: GameHistoryEntry): GameHistoryEntry[] {
  const existing = loadGameHistory();
  const updated = [entry, ...existing].slice(0, 15);
  try {
    localStorage.setItem(KEYS.GAME_HISTORY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearGameHistoryAndScores(): void {
  try {
    localStorage.removeItem(KEYS.HIGH_SCORES);
    localStorage.removeItem(KEYS.GAME_HISTORY);
  } catch {
    // Ignore storage errors
  }
}

export function loadMutedPreference(): boolean {
  return safeParse<boolean>(localStorage.getItem(KEYS.MUTED), false);
}

export function saveMutedPreference(muted: boolean): void {
  try {
    localStorage.setItem(KEYS.MUTED, JSON.stringify(muted));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedPlayerDrafts(): PlayerDraft[] {
  const v3 = safeParse<PlayerDraft[]>(localStorage.getItem(KEYS.SAVED_PLAYERS), []);
  if (Array.isArray(v3) && v3.length >= 2) {
    return v3
      .filter((p) => p && typeof p.name === 'string' && typeof p.avatar === 'string')
      .slice(0, 10);
  }

  // Migrate smoothly from v2 string[] if present
  const legacy = safeParse<string[]>(localStorage.getItem(KEYS.LEGACY_PLAYERS), []);
  if (Array.isArray(legacy) && legacy.length >= 2) {
    return legacy.slice(0, 10).map((name, idx) => ({
      name,
      avatar: PLAYER_AVATARS[idx % PLAYER_AVATARS.length],
    }));
  }

  return [];
}

export function savePlayerDrafts(drafts: PlayerDraft[]): void {
  try {
    localStorage.setItem(KEYS.SAVED_PLAYERS, JSON.stringify(drafts.slice(0, 10)));
  } catch {
    // Ignore storage errors
  }
}
