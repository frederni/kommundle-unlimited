import { useCallback, useEffect, useMemo, useState } from "react";
import {
  advanceDeck,
  createInitialDeck,
  type DeckState,
  loadDeck,
  saveDeck,
} from "../domain/deck";
import {
  applyGiveUp,
  applyGuess,
  isRoundEnded,
  isRoundLost,
  isRoundWon,
  type SubmitGuessResult,
} from "../domain/game";
import { getMunicipalityByCode } from "../domain/municipalities";
import {
  createEmptyStats,
  loadStats,
  recordRoundResult,
  resetStats,
} from "../domain/stats";
import type { Guess, Municipality, QuizMode, StatsData } from "../domain/types";
import { clearAllPlayData } from "../infra/storage";

export interface UnlimitedGameController {
  target: Municipality;
  roundNumber: number;
  remainingInPool: number;
  poolSize: number;
  guesses: Guess[];
  won: boolean;
  lost: boolean;
  gaveUp: boolean;
  gameEnded: boolean;
  rotationAngle: number;
  stats: StatsData;
  submitGuess: (input: string) => SubmitGuessResult;
  giveUp: () => void;
  nextRound: () => void;
  clearStats: () => void;
  clearAllData: () => void;
}

interface ModeGameState {
  mode: QuizMode;
  deck: DeckState;
  stats: StatsData;
  needsInitialPersist: boolean;
}

function initModeState(
  mode: QuizMode,
  poolCodes: readonly string[],
): ModeGameState {
  const existing = loadDeck(mode, poolCodes);
  return {
    mode,
    deck: existing ?? createInitialDeck(poolCodes),
    stats: loadStats(mode),
    needsInitialPersist: existing === null,
  };
}

export function useUnlimitedGame(
  mode: QuizMode,
  pool: readonly Municipality[],
): UnlimitedGameController {
  const poolCodes = useMemo(() => pool.map((m) => m.code), [pool]);

  const [state, setState] = useState<ModeGameState>(() =>
    initModeState(mode, poolCodes),
  );

  // Synchronously reload when `mode` changes so stale mode state is never rendered or persisted
  let activeState = state;
  if (state.mode !== mode) {
    activeState = initModeState(mode, poolCodes);
    setState(activeState);
  }

  // Persist an initial deck once if the mode had no saved deck yet
  useEffect(() => {
    if (state.mode === mode && state.needsInitialPersist) {
      saveDeck(mode, state.deck);
      setState((prev) =>
        prev.mode === mode && prev.needsInitialPersist
          ? { ...prev, needsInitialPersist: false }
          : prev,
      );
    }
  }, [mode, state.mode, state.deck, state.needsInitialPersist]);

  const { deck, stats } = activeState;

  const target = useMemo(() => {
    const found = getMunicipalityByCode(deck.currentCode) ?? pool[0];
    if (found === undefined) {
      throw new Error("Municipality pool must not be empty.");
    }
    return found;
  }, [deck.currentCode, pool]);

  const won = isRoundWon(deck.guesses);
  const lost = isRoundLost(deck.guesses, deck.gaveUp);
  const gameEnded = isRoundEnded(deck.guesses, deck.gaveUp);

  const submitGuess = useCallback(
    (input: string): SubmitGuessResult => {
      const outcome = applyGuess(deck, input, target);
      if (!outcome.result.ok) {
        return outcome.result;
      }

      saveDeck(mode, outcome.nextDeck);
      const nextStats = outcome.shouldRecordStats
        ? recordRoundResult(mode, outcome.nextDeck.guesses, outcome.result.won)
        : stats;

      setState({
        mode,
        deck: outcome.nextDeck,
        stats: nextStats,
        needsInitialPersist: false,
      });

      return outcome.result;
    },
    [deck, mode, stats, target],
  );

  const giveUp = useCallback(() => {
    const outcome = applyGiveUp(deck);
    if (outcome.nextDeck === deck) {
      return;
    }

    saveDeck(mode, outcome.nextDeck);
    const nextStats = outcome.shouldRecordStats
      ? recordRoundResult(mode, outcome.nextDeck.guesses, false)
      : stats;

    setState({
      mode,
      deck: outcome.nextDeck,
      stats: nextStats,
      needsInitialPersist: false,
    });
  }, [deck, mode, stats]);

  const nextRound = useCallback(() => {
    const nextDeck = advanceDeck(deck, poolCodes);
    saveDeck(mode, nextDeck);
    setState((prev) => ({
      ...prev,
      mode,
      deck: nextDeck,
      needsInitialPersist: false,
    }));
  }, [deck, mode, poolCodes]);

  const clearStats = useCallback(() => {
    const emptyStats = resetStats(mode);
    setState((prev) => ({
      ...prev,
      mode,
      stats: emptyStats,
    }));
  }, [mode]);

  const clearAllData = useCallback(() => {
    clearAllPlayData();
    const freshDeck = createInitialDeck(poolCodes);
    saveDeck(mode, freshDeck);
    setState({
      mode,
      deck: freshDeck,
      stats: createEmptyStats(),
      needsInitialPersist: false,
    });
  }, [mode, poolCodes]);

  return {
    target,
    roundNumber: deck.roundNumber,
    remainingInPool: deck.queue.length + 1,
    poolSize: poolCodes.length,
    guesses: deck.guesses,
    won,
    lost,
    gaveUp: deck.gaveUp,
    gameEnded,
    rotationAngle: deck.rotationAngle,
    stats,
    submitGuess,
    giveUp,
    nextRound,
    clearStats,
    clearAllData,
  };
}
