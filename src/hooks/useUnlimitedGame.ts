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
  MAX_TRY_COUNT,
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

export interface UnlimitedGameOptions {
  maxTries?: number;
  filterKey?: string;
  allowedCodes?: ReadonlySet<string>;
}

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
  filterKey: string;
  deck: DeckState;
  stats: StatsData;
  needsInitialPersist: boolean;
}

function initModeState(
  mode: QuizMode,
  poolCodes: readonly string[],
  filterKey: string,
): ModeGameState {
  const existing = loadDeck(mode, poolCodes, filterKey);
  return {
    mode,
    filterKey,
    deck: existing ?? createInitialDeck(poolCodes, Math.random, filterKey),
    stats: loadStats(mode),
    needsInitialPersist: existing === null,
  };
}

export function useUnlimitedGame(
  mode: QuizMode,
  pool: readonly Municipality[],
  options: UnlimitedGameOptions = {},
): UnlimitedGameController {
  const maxTries = options.maxTries ?? MAX_TRY_COUNT;
  const filterKey = options.filterKey ?? "all";
  const allowedCodes = options.allowedCodes;

  const poolCodes = useMemo(() => pool.map((m) => m.code), [pool]);

  const [state, setState] = useState<ModeGameState>(() =>
    initModeState(mode, poolCodes, filterKey),
  );

  // Synchronously reload when `mode` or `filterKey` changes so stale state is never rendered or persisted
  let activeState = state;
  if (state.mode !== mode || state.filterKey !== filterKey) {
    activeState = initModeState(mode, poolCodes, filterKey);
    setState(activeState);
  }

  // Persist an initial deck once if the mode/filter had no saved deck yet
  useEffect(() => {
    if (
      state.mode === mode &&
      state.filterKey === filterKey &&
      state.needsInitialPersist
    ) {
      saveDeck(mode, state.deck);
      setState((prev) =>
        prev.mode === mode &&
        prev.filterKey === filterKey &&
        prev.needsInitialPersist
          ? { ...prev, needsInitialPersist: false }
          : prev,
      );
    }
  }, [
    mode,
    filterKey,
    state.mode,
    state.filterKey,
    state.deck,
    state.needsInitialPersist,
  ]);

  const { deck, stats } = activeState;

  const target = useMemo(() => {
    const found = getMunicipalityByCode(deck.currentCode) ?? pool[0];
    if (found === undefined) {
      throw new Error("Municipality pool must not be empty.");
    }
    return found;
  }, [deck.currentCode, pool]);

  const won = isRoundWon(deck.guesses);
  const lost = isRoundLost(deck.guesses, deck.gaveUp, maxTries);
  const gameEnded = isRoundEnded(deck.guesses, deck.gaveUp, maxTries);

  const submitGuess = useCallback(
    (input: string): SubmitGuessResult => {
      const outcome = applyGuess(deck, input, target, maxTries, allowedCodes);
      if (!outcome.result.ok) {
        return outcome.result;
      }

      saveDeck(mode, outcome.nextDeck);
      const nextStats = outcome.shouldRecordStats
        ? recordRoundResult(mode, outcome.nextDeck.guesses, outcome.result.won)
        : stats;

      setState({
        mode,
        filterKey,
        deck: outcome.nextDeck,
        stats: nextStats,
        needsInitialPersist: false,
      });

      return outcome.result;
    },
    [allowedCodes, deck, filterKey, maxTries, mode, stats, target],
  );

  const giveUp = useCallback(() => {
    const outcome = applyGiveUp(deck, maxTries);
    if (outcome.nextDeck === deck) {
      return;
    }

    saveDeck(mode, outcome.nextDeck);
    const nextStats = outcome.shouldRecordStats
      ? recordRoundResult(mode, outcome.nextDeck.guesses, false)
      : stats;

    setState({
      mode,
      filterKey,
      deck: outcome.nextDeck,
      stats: nextStats,
      needsInitialPersist: false,
    });
  }, [deck, filterKey, maxTries, mode, stats]);

  const nextRound = useCallback(() => {
    const nextDeck = advanceDeck(deck, poolCodes);
    saveDeck(mode, nextDeck);
    setState((prev) => ({
      ...prev,
      mode,
      filterKey,
      deck: nextDeck,
      needsInitialPersist: false,
    }));
  }, [deck, filterKey, mode, poolCodes]);

  const clearStats = useCallback(() => {
    const emptyStats = resetStats(mode);
    setState((prev) => ({
      ...prev,
      mode,
      filterKey,
      stats: emptyStats,
    }));
  }, [filterKey, mode]);

  const clearAllData = useCallback(() => {
    clearAllPlayData();
    const freshDeck = createInitialDeck(poolCodes, Math.random, filterKey);
    saveDeck(mode, freshDeck);
    setState({
      mode,
      filterKey,
      deck: freshDeck,
      stats: createEmptyStats(),
      needsInitialPersist: false,
    });
  }, [filterKey, mode, poolCodes]);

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
