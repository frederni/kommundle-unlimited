import type { DeckState } from "./deck";
import { getCompassDirection, getDistanceMeters } from "./geography";
import { findMunicipalityByName } from "./municipalities";
import type { Guess, Municipality } from "./types";

export const MAX_TRY_COUNT = 6;
export const FILTERED_MAX_TRY_COUNT = 3;

export function getMaxTryCount(isFiltered: boolean): number {
  return isFiltered ? FILTERED_MAX_TRY_COUNT : MAX_TRY_COUNT;
}

export type SubmitGuessResult =
  | {
      ok: false;
      error: string;
    }
  | {
      ok: true;
      won: boolean;
      lost: boolean;
      guess: Guess;
    };

export interface ApplyGuessOutcome {
  nextDeck: DeckState;
  result: SubmitGuessResult;
  shouldRecordStats: boolean;
}

export interface ApplyGiveUpOutcome {
  nextDeck: DeckState;
  shouldRecordStats: boolean;
}

export function isRoundWon(guesses: readonly Guess[]): boolean {
  const lastGuess = guesses.at(-1);
  return lastGuess !== undefined && lastGuess.distance === 0;
}

export function isRoundLost(
  guesses: readonly Guess[],
  gaveUp: boolean,
  maxTries: number = MAX_TRY_COUNT,
): boolean {
  return !isRoundWon(guesses) && (gaveUp || guesses.length >= maxTries);
}

export function isRoundEnded(
  guesses: readonly Guess[],
  gaveUp: boolean,
  maxTries: number = MAX_TRY_COUNT,
): boolean {
  return isRoundWon(guesses) || isRoundLost(guesses, gaveUp, maxTries);
}

export function applyGuess(
  deck: DeckState,
  input: string,
  target: Municipality,
  maxTries: number = MAX_TRY_COUNT,
  allowedCodes?: ReadonlySet<string>,
): ApplyGuessOutcome {
  if (isRoundEnded(deck.guesses, deck.gaveUp, maxTries)) {
    return {
      nextDeck: deck,
      result: { ok: false, error: "Runden er allerede avsluttet." },
      shouldRecordStats: false,
    };
  }

  const guessed = findMunicipalityByName(input);
  if (guessed === undefined) {
    return {
      nextDeck: deck,
      result: { ok: false, error: "Ukjent kommune" },
      shouldRecordStats: false,
    };
  }

  if (allowedCodes !== undefined && !allowedCodes.has(guessed.code)) {
    return {
      nextDeck: deck,
      result: {
        ok: false,
        error: `${guessed.name} ligger ikke i valgte fylker`,
      },
      shouldRecordStats: false,
    };
  }

  if (deck.guesses.some((g) => g.code === guessed.code)) {
    return {
      nextDeck: deck,
      result: {
        ok: false,
        error: `Du har allerede gjettet ${guessed.name}`,
      },
      shouldRecordStats: false,
    };
  }

  const distance = getDistanceMeters(guessed, target);
  const direction = getCompassDirection(guessed, target);
  const newGuess: Guess = {
    name: guessed.name,
    code: guessed.code,
    distance,
    direction,
  };

  const nextGuesses = [...deck.guesses, newGuess];
  const didWin = distance === 0;
  const didLose = !didWin && nextGuesses.length >= maxTries;
  const shouldRecordStats = (didWin || didLose) && !deck.statsRecorded;

  const nextDeck: DeckState = {
    ...deck,
    guesses: nextGuesses,
    statsRecorded: deck.statsRecorded || shouldRecordStats,
  };

  return {
    nextDeck,
    result: {
      ok: true,
      won: didWin,
      lost: didLose,
      guess: newGuess,
    },
    shouldRecordStats,
  };
}

export function applyGiveUp(
  deck: DeckState,
  maxTries: number = MAX_TRY_COUNT,
): ApplyGiveUpOutcome {
  if (isRoundEnded(deck.guesses, deck.gaveUp, maxTries)) {
    return {
      nextDeck: deck,
      shouldRecordStats: false,
    };
  }

  const shouldRecordStats = !deck.statsRecorded;
  return {
    nextDeck: {
      ...deck,
      gaveUp: true,
      statsRecorded: true,
    },
    shouldRecordStats,
  };
}
