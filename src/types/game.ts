export type RoundCount = 1 | 2 | 3;

export type GameTheme = 'campur' | 'couple' | 'bestie' | 'keluarga';

export type GuessTimerSeconds = 0 | 15 | 20 | 30;

export type TurnTwistType = 'double-points' | 'speed-round' | 'spoken-clue';

export interface TurnTwist {
  type: TurnTwistType;
  title: string;
  description: string;
  emoji: string;
  pointMultiplier: number;
  forceTimerSeconds?: number;
}

export interface GameSettings {
  shuffleStarOrder: boolean;
  showGuessDetailsInResult: boolean;
  bgmEnabled: boolean;
  bgmVolume: number; // 0.1 to 1.0
  guessTimerSeconds: GuessTimerSeconds;
  enableMysteryTwists: boolean;
}

export interface PlayerDraft {
  name: string;
  avatar: string;
}

export interface GameConfig {
  rounds: RoundCount;
  theme: GameTheme;
  settings: GameSettings;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface CreatedQuestion {
  id: string;
  text: string;
  options: QuestionOption[];
  correctOptionId: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  score: number;
  // Guessing stats
  correctGuesses: number;
  totalGuesses: number;
  firstCorrectCount: number;
  currentStreak: number;
  bestStreak: number;
  // Star stats
  starTurns: number;
  mysteriousTurns: number;
  guessesReceivedAsStar: number;
  correctGuessesReceivedAsStar: number;
}

export interface GuessEntry {
  playerId: string;
  playerName: string;
  selectedOptionId: string;
  selectedOptionText: string;
  timedOut: boolean;
  isCorrect: boolean;
  isFirstCorrect: boolean;
  pointsEarned: number;
  streakAfterTurn: number;
}

export interface TurnResult {
  turnNumber: number; // 1..totalTurns
  roundNumber: number; // 1..rounds
  question: CreatedQuestion;
  twist: TurnTwist | null;
  starPlayerId: string;
  starPlayerName: string;
  starPlayerAvatar: string;
  correctOptionText: string;
  starPointsEarned: number;
  starWasMysterious: boolean;
  guesses: GuessEntry[];
}

export type GamePhase =
  | 'setup'
  | 'pass-to-star'
  | 'create-question'
  | 'pass-to-guesser'
  | 'guess'
  | 'turn-result'
  | 'winner';

export interface PlayerAward {
  playerId: string;
  playerName: string;
  avatar: string;
  title: string;
  subtitle: string;
  emoji: string;
}

export interface PairChemistry {
  pairKey: string;
  playerAId: string;
  playerAName: string;
  playerAAvatar: string;
  playerAColor: string;
  playerBId: string;
  playerBName: string;
  playerBAvatar: string;
  playerBColor: string;
  aToBCorrect: number;
  aToBTotal: number;
  bToACorrect: number;
  bToATotal: number;
  totalCorrect: number;
  totalAttempts: number;
  percent: number;
  label: string;
  emoji: string;
}

export interface HighScoreRecord {
  id: string;
  playerName: string;
  avatar: string;
  score: number;
  rounds: number;
  playerCount: number;
  date: string;
}

export interface GameHistoryEntry {
  id: string;
  date: string;
  rounds: number;
  totalTurns: number;
  playerCount: number;
  theme: GameTheme;
  winnerName: string;
  winnerAvatar: string;
  winnerScore: number;
  players: { name: string; score: number }[];
}

export interface QuestionIdea {
  id: string;
  category: 'Ringan' | 'Romantis' | 'Lucu' | 'Dalam' | 'Keluarga';
  themes: Exclude<GameTheme, 'campur'>[];
  question: string;
  sampleOptions: string[];
}

export interface FunnyChallenge {
  id: string;
  text: string;
  emoji: string;
  themes: Exclude<GameTheme, 'campur'>[];
}
