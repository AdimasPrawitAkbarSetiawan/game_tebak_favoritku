import { useCallback, useEffect, useMemo, useState } from 'react';
import { HelpCircle, LogOut, Music, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { CreateQuestionScreen } from './components/CreateQuestionScreen';
import { GuessScreen } from './components/GuessScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PassPhoneScreen } from './components/PassPhoneScreen';
import { ResultScreen } from './components/ResultScreen';
import { SettingsModal } from './components/SettingsModal';
import { SetupScreen } from './components/SetupScreen';
import { WelcomeSplash } from './components/WelcomeSplash';
import { WinnerScreen } from './components/WinnerScreen';
import type {
  CreatedQuestion,
  GameConfig,
  GameHistoryEntry,
  GamePhase,
  GameSettings,
  GameTheme,
  HighScoreRecord,
  Player,
  PlayerDraft,
  RoundCount,
  TurnResult,
} from './types/game';
import {
  applyTurnResultToPlayers,
  buildStarSchedule,
  createPlayers,
  evaluateTurn,
  getGuesserIds,
  sortPlayersByScore,
  type StarTurnSlot,
} from './utils/gameLogic';
import { sound } from './utils/sound';
import {
  addGameHistory,
  clearGameHistoryAndScores,
  loadGameHistory,
  loadHighScores,
  loadMutedPreference,
  loadSavedPlayerDrafts,
  loadSettings,
  loadThemePreference,
  recordGameHighScores,
  saveMutedPreference,
  savePlayerDrafts,
  saveSettings,
  saveThemePreference,
} from './utils/storage';

interface RawGuess {
  playerId: string;
  playerName: string;
  selectedOptionId: string;
  timedOut?: boolean;
}

export default function App() {
  // Persistent state
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [theme, setTheme] = useState<GameTheme>(() => loadThemePreference());
  const [highScores, setHighScores] = useState<HighScoreRecord[]>(() => loadHighScores());
  const [history, setHistory] = useState<GameHistoryEntry[]>(() => loadGameHistory());
  const [muted, setMuted] = useState<boolean>(() => loadMutedPreference());
  const [savedPlayers, setSavedPlayers] = useState<PlayerDraft[]>(() => loadSavedPlayerDrafts());

  // Splash & Modals
  const [showSplash, setShowSplash] = useState(true);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'exit' | 'restart-round' | null>(null);

  // Game session state
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [rounds, setRounds] = useState<RoundCount>(1);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playersBeforeTurn, setPlayersBeforeTurn] = useState<Player[]>([]);
  const [starSchedule, setStarSchedule] = useState<StarTurnSlot[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<CreatedQuestion | null>(null);
  const [guesserStepIndex, setGuesserStepIndex] = useState(0);
  const [currentGuesses, setCurrentGuesses] = useState<RawGuess[]>([]);
  const [lastTurnResult, setLastTurnResult] = useState<TurnResult | null>(null);
  const [sessionResults, setSessionResults] = useState<TurnResult[]>([]);
  const [turnAttemptNonce, setTurnAttemptNonce] = useState(0);

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    sound.setBgmEnabled(settings.bgmEnabled);
    sound.setBgmVolume(settings.bgmVolume);
  }, [settings.bgmEnabled, settings.bgmVolume]);

  useEffect(() => {
    const mood =
      phase === 'setup'
        ? 'lobby'
        : phase === 'winner' || phase === 'turn-result'
          ? 'party'
          : 'play';
    sound.setBgmMood(mood);
  }, [phase]);

  // Unlock Web Audio and start BGM gracefully on first user interaction
  useEffect(() => {
    const handleFirstGesture = () => {
      sound.unlockAndSyncBgm();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
    saveMutedPreference(next);
    if (!next) {
      sound.playTap();
      sound.unlockAndSyncBgm();
    }
  };

  const toggleBgm = () => {
    const nextEnabled = !settings.bgmEnabled;
    const nextSettings = { ...settings, bgmEnabled: nextEnabled };
    setSettings(nextSettings);
    saveSettings(nextSettings);
    sound.setBgmEnabled(nextEnabled);
    if (nextEnabled) {
      if (muted) {
        setMuted(false);
        sound.setMuted(false);
        saveMutedPreference(false);
      }
      sound.playTap();
      sound.unlockAndSyncBgm();
    } else {
      sound.playTap();
    }
  };

  const handleSettingsChange = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleThemeChange = (nextTheme: GameTheme) => {
    setTheme(nextTheme);
    saveThemePreference(nextTheme);
  };

  const handleClearHistory = () => {
    clearGameHistoryAndScores();
    setHighScores([]);
    setHistory([]);
  };

  // Start a new game session
  const startSession = (drafts: PlayerDraft[], config: GameConfig) => {
    const newPlayers = createPlayers(drafts);
    const schedule = buildStarSchedule(
      newPlayers,
      config.rounds,
      config.settings.shuffleStarOrder,
      config.settings.enableMysteryTwists,
    );

    savePlayerDrafts(drafts);
    setSavedPlayers(drafts);
    setRounds(config.rounds);
    setTheme(config.theme);
    saveThemePreference(config.theme);
    setPlayers(newPlayers);
    setPlayersBeforeTurn(newPlayers);
    setStarSchedule(schedule);
    setTurnIndex(0);
    setCurrentQuestion(null);
    setGuesserStepIndex(0);
    setCurrentGuesses([]);
    setLastTurnResult(null);
    setSessionResults([]);
    setTurnAttemptNonce((n) => n + 1);
    setPhase('pass-to-star');
  };

  // Derived current turn values
  const currentSlot = starSchedule[turnIndex];
  const currentTwist = currentSlot?.twist ?? null;
  const starPlayer = useMemo(
    () => players.find((p) => p.id === currentSlot?.starPlayerId),
    [players, currentSlot],
  );

  const guesserIds = useMemo(
    () => (starPlayer ? getGuesserIds(players, starPlayer.id) : []),
    [players, starPlayer],
  );

  const currentGuesser = useMemo(() => {
    const id = guesserIds[guesserStepIndex];
    return players.find((p) => p.id === id);
  }, [players, guesserIds, guesserStepIndex]);

  const totalTurns = starSchedule.length;
  const currentRoundNumber = currentSlot?.roundNumber ?? 1;

  // Effective timer for GuessScreen (speed-round twist forces 15s)
  const effectiveGuessTimerSeconds = useMemo(() => {
    const forced = currentTwist?.forceTimerSeconds;
    if (forced && settings.guessTimerSeconds > 0) {
      return Math.min(forced, settings.guessTimerSeconds);
    }
    return forced ?? settings.guessTimerSeconds;
  }, [currentTwist, settings.guessTimerSeconds]);

  // Phase transitions
  const handleStarReady = () => {
    setPhase('create-question');
  };

  const handleQuestionCreated = (question: CreatedQuestion) => {
    setCurrentQuestion(question);
    setGuesserStepIndex(0);
    setCurrentGuesses([]);
    sound.playPassPhone();
    setPhase('pass-to-guesser');
  };

  const handleGuesserReady = () => {
    setPhase('guess');
  };

  const handleGuessSubmit = useCallback(
    (selectedOptionId: string, timedOut = false) => {
      if (!currentGuesser || !starPlayer || !currentQuestion) return;

      const updatedGuesses: RawGuess[] = [
        ...currentGuesses,
        {
          playerId: currentGuesser.id,
          playerName: currentGuesser.name,
          selectedOptionId,
          timedOut,
        },
      ];
      setCurrentGuesses(updatedGuesses);

      if (guesserStepIndex + 1 < guesserIds.length) {
        setGuesserStepIndex((prev) => prev + 1);
        sound.playPassPhone();
        setPhase('pass-to-guesser');
      } else {
        const result = evaluateTurn({
          turnNumber: turnIndex + 1,
          roundNumber: currentRoundNumber,
          question: currentQuestion,
          twist: currentTwist,
          starPlayer,
          players,
          rawGuesses: updatedGuesses,
        });
        const updatedPlayers = applyTurnResultToPlayers(players, result);
        setPlayers(updatedPlayers);
        setLastTurnResult(result);
        setSessionResults((prev) => [...prev, result]);
        setPhase('turn-result');
      }
    },
    [
      currentGuesser,
      starPlayer,
      currentQuestion,
      currentGuesses,
      guesserStepIndex,
      guesserIds.length,
      turnIndex,
      currentRoundNumber,
      currentTwist,
      players,
    ],
  );

  const handleNextAfterResult = () => {
    const nextTurn = turnIndex + 1;
    if (nextTurn < starSchedule.length) {
      setPlayersBeforeTurn(players);
      setTurnIndex(nextTurn);
      setCurrentQuestion(null);
      setGuesserStepIndex(0);
      setCurrentGuesses([]);
      setLastTurnResult(null);
      setTurnAttemptNonce((n) => n + 1);
      setPhase('pass-to-star');
    } else {
      const ranked = sortPlayersByScore(players);
      const top = ranked[0];
      setHighScores(recordGameHighScores(players, rounds));

      if (top) {
        const entry: GameHistoryEntry = {
          id: `game-${Date.now()}`,
          date: new Date().toISOString(),
          rounds,
          totalTurns: starSchedule.length,
          playerCount: players.length,
          theme,
          winnerName: top.name,
          winnerAvatar: top.avatar,
          winnerScore: top.score,
          players: ranked.map((p) => ({ name: p.name, score: p.score })),
        };
        setHistory(addGameHistory(entry));
      }

      setPhase('winner');
    }
  };

  // Confirmed Restart Current Turn or Exit
  const handleConfirmAction = () => {
    if (confirmAction === 'exit') {
      sound.playTap();
      setPhase('setup');
      setConfirmAction(null);
      return;
    }

    if (confirmAction === 'restart-round') {
      sound.playTap();
      if (phase === 'turn-result') {
        setPlayers(playersBeforeTurn);
        setSessionResults((prev) => prev.slice(0, -1));
      }
      setCurrentQuestion(null);
      setGuesserStepIndex(0);
      setCurrentGuesses([]);
      setLastTurnResult(null);
      setTurnAttemptNonce((n) => n + 1);
      setPhase('pass-to-star');
      setConfirmAction(null);
    }
  };

  const handlePlayAgain = () => {
    startSession(
      players.map((p) => ({ name: p.name, avatar: p.avatar })),
      { rounds, theme, settings },
    );
  };

  const handleChangePlayers = () => {
    setSavedPlayers(players.map((p) => ({ name: p.name, avatar: p.avatar })));
    setPhase('setup');
  };

  const isInActiveGame = phase !== 'setup' && phase !== 'winner';

  return (
    <div className="min-h-dvh flex flex-col">
      {showSplash && <WelcomeSplash onComplete={() => setShowSplash(false)} />}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-pink-100/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-orange-400 text-lg shadow-sm">
              💖
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Tebak Aku
              </p>
              <p className="text-[11px] font-semibold text-pink-600 leading-tight">
                {isInActiveGame
                  ? `Putaran ${currentRoundNumber}/${rounds} • Giliran ${turnIndex + 1}/${totalTurns}`
                  : 'Party Edition'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isInActiveGame && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setConfirmAction('restart-round');
                  }}
                  title="Ulang ronde ini"
                  aria-label="Ulang ronde ini"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 active:scale-95 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Ulang</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setConfirmAction('exit');
                  }}
                  title="Keluar ke menu"
                  aria-label="Keluar ke menu"
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 active:scale-95 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setShowSettings(true);
              }}
              title="Pengaturan"
              aria-label="Pengaturan"
              className="rounded-xl border border-pink-100 bg-white p-2 text-pink-600 hover:bg-pink-50 active:scale-95 transition"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setShowHowToPlay(true);
              }}
              title="Cara Main"
              aria-label="Cara Main"
              className="rounded-xl border border-pink-100 bg-white p-2 text-pink-600 hover:bg-pink-50 active:scale-95 transition"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleBgm}
              title={
                settings.bgmEnabled && !muted
                  ? 'Matikan musik backsound'
                  : 'Nyalakan musik backsound'
              }
              aria-label={
                settings.bgmEnabled && !muted
                  ? 'Matikan musik backsound'
                  : 'Nyalakan musik backsound'
              }
              className={`rounded-xl border p-2 active:scale-95 transition ${
                settings.bgmEnabled && !muted
                  ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100'
                  : 'border-slate-200 bg-slate-100 text-slate-400'
              }`}
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Nyalakan semua suara' : 'Bisukan semua suara'}
              aria-label={muted ? 'Nyalakan semua suara' : 'Bisukan semua suara'}
              className={`rounded-xl border p-2 active:scale-95 transition ${
                muted
                  ? 'border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-pink-100 bg-white text-pink-600 hover:bg-pink-50'
              }`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-5 pb-10">
        {phase === 'setup' && (
          <SetupScreen
            initialPlayers={savedPlayers}
            initialRounds={rounds}
            initialTheme={theme}
            settings={settings}
            highScores={highScores}
            history={history}
            onStartGame={startSession}
            onThemeChange={handleThemeChange}
            onOpenSettings={() => setShowSettings(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onClearHistory={handleClearHistory}
          />
        )}

        {phase === 'pass-to-star' && starPlayer && (
          <PassPhoneScreen
            key={`pass-star-${turnIndex}-${turnAttemptNonce}`}
            targetPlayer={starPlayer}
            role="star"
            starPlayerName={starPlayer.name}
            roundNumber={currentRoundNumber}
            totalRounds={rounds}
            turnNumber={turnIndex + 1}
            totalTurns={totalTurns}
            twist={currentTwist}
            onReady={handleStarReady}
          />
        )}

        {phase === 'create-question' && starPlayer && (
          <CreateQuestionScreen
            key={`create-${turnIndex}-${turnAttemptNonce}`}
            starPlayer={starPlayer}
            theme={theme}
            twist={currentTwist}
            roundNumber={currentRoundNumber}
            totalRounds={rounds}
            turnNumber={turnIndex + 1}
            totalTurns={totalTurns}
            onSubmitQuestion={handleQuestionCreated}
          />
        )}

        {phase === 'pass-to-guesser' && currentGuesser && starPlayer && (
          <PassPhoneScreen
            key={`pass-guesser-${turnIndex}-${currentGuesser.id}-${turnAttemptNonce}`}
            targetPlayer={currentGuesser}
            role="guesser"
            starPlayerName={starPlayer.name}
            roundNumber={currentRoundNumber}
            totalRounds={rounds}
            turnNumber={turnIndex + 1}
            totalTurns={totalTurns}
            twist={currentTwist}
            guesserStep={{
              current: guesserStepIndex + 1,
              total: guesserIds.length,
            }}
            onReady={handleGuesserReady}
          />
        )}

        {phase === 'guess' && currentGuesser && starPlayer && currentQuestion && (
          <GuessScreen
            key={`guess-${turnIndex}-${currentGuesser.id}-${currentQuestion.id}`}
            guesser={currentGuesser}
            starPlayer={starPlayer}
            question={currentQuestion}
            twist={currentTwist}
            timerSeconds={effectiveGuessTimerSeconds}
            roundNumber={currentRoundNumber}
            totalRounds={rounds}
            guesserStep={{
              current: guesserStepIndex + 1,
              total: guesserIds.length,
            }}
            onSubmitGuess={handleGuessSubmit}
          />
        )}

        {phase === 'turn-result' && lastTurnResult && (
          <ResultScreen
            result={lastTurnResult}
            players={players}
            sessionResults={sessionResults}
            totalRounds={rounds}
            totalTurns={totalTurns}
            isFinalTurn={turnIndex + 1 >= totalTurns}
            showGuessDetails={settings.showGuessDetailsInResult}
            onNext={handleNextAfterResult}
          />
        )}

        {phase === 'winner' && (
          <WinnerScreen
            players={players}
            rounds={rounds}
            theme={theme}
            sessionResults={sessionResults}
            onPlayAgain={handlePlayAgain}
            onChangePlayers={handleChangePlayers}
          />
        )}
      </main>

      {/* Creator Credit Footer */}
      <footer className="mt-auto border-t border-pink-200/50 bg-white/40 backdrop-blur-xs">
        <div className="mx-auto max-w-2xl px-4 py-4 text-center text-[13px] sm:text-sm text-slate-600/80">
          <p className="font-medium">Game buatan Adimas Prawit Akbar Setiawan</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <a
              href="https://instagram.com/admsakbrr_"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @admsakbrr_"
              className="font-medium text-pink-700/75 hover:text-pink-600 hover:underline underline-offset-2 transition-colors"
            >
              @admsakbrr_
            </a>
            <span aria-hidden="true" className="text-pink-300">
              •
            </span>
            <a
              href="https://github.com/AdimasPrawitAkbarSetiawan"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub AdimasPrawitAkbarSetiawan"
              className="font-medium text-pink-700/75 hover:text-pink-600 hover:underline underline-offset-2 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <HowToPlayModal open={showHowToPlay} onClose={() => setShowHowToPlay(false)} />

      <SettingsModal
        open={showSettings}
        settings={settings}
        onChange={handleSettingsChange}
        onClose={() => setShowSettings(false)}
      />

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction === 'restart-round'
            ? 'Ulang Giliran Bintang Ini?'
            : 'Keluar ke Layar Awal?'
        }
        description={
          confirmAction === 'restart-round'
            ? 'Pertanyaan dan semua tebakan di giliran ini akan direset sehingga Bintang bisa membuat pertanyaan ulang dari awal.'
            : 'Permainan yang sedang berlangsung akan dihentikan dan skor sesi ini tidak disimpan.'
        }
        confirmLabel={confirmAction === 'restart-round' ? 'Ya, Ulang Giliran' : 'Ya, Keluar'}
        danger={confirmAction === 'exit'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
