import { readJson, STORAGE_KEYS, writeJson } from "../infra/storage";
import { MAX_DISTANCE_NORWAY } from "./geography";
import type { Guess, QuizMode, StatsData } from "./types";

export function createEmptyStats(): StatsData {
  return {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
    },
    bestDistanceSum: 0,
  };
}

export function loadStats(mode: QuizMode): StatsData {
  const empty = createEmptyStats();
  const parsed = readJson<Partial<StatsData>>(STORAGE_KEYS.stats(mode));
  if (parsed === null || typeof parsed !== "object") {
    return empty;
  }
  return {
    ...empty,
    ...parsed,
    guessDistribution: {
      ...empty.guessDistribution,
      ...(parsed.guessDistribution ?? {}),
    },
  };
}

function saveStats(mode: QuizMode, stats: StatsData): void {
  writeJson(STORAGE_KEYS.stats(mode), stats);
}

export function applyRoundResult(
  current: StatsData,
  guesses: readonly Guess[],
  won: boolean,
): StatsData {
  const bestDistance =
    guesses.length > 0
      ? Math.min(...guesses.map((g) => g.distance))
      : MAX_DISTANCE_NORWAY;
  const nextStreak = won ? current.currentStreak + 1 : 0;
  const guessDistribution = { ...current.guessDistribution };

  if (won && guesses.length >= 1 && guesses.length <= 6) {
    const tryCount = guesses.length as 1 | 2 | 3 | 4 | 5 | 6;
    guessDistribution[tryCount] += 1;
  }

  return {
    played: current.played + 1,
    won: current.won + (won ? 1 : 0),
    currentStreak: nextStreak,
    maxStreak: Math.max(current.maxStreak, nextStreak),
    guessDistribution,
    bestDistanceSum: current.bestDistanceSum + bestDistance,
  };
}

export function recordRoundResult(
  mode: QuizMode,
  guesses: readonly Guess[],
  won: boolean,
): StatsData {
  const current = loadStats(mode);
  const next = applyRoundResult(current, guesses, won);
  saveStats(mode, next);
  return next;
}

export function resetStats(mode: QuizMode): StatsData {
  const empty = createEmptyStats();
  saveStats(mode, empty);
  return empty;
}
