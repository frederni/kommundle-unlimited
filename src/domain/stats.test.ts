import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_DISTANCE_NORWAY } from "./geography";
import {
  applyRoundResult,
  createEmptyStats,
  loadStats,
  recordRoundResult,
  resetStats,
} from "./stats";
import type { Guess } from "./types";

function makeGuess(distance: number, code = "0301"): Guess {
  return {
    name: "Test",
    code,
    distance,
    direction: "N",
  };
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe("stats calculations and persistence", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("tracks win streaks, maxStreak, guessDistribution, and bestDistanceSum", () => {
    let stats = createEmptyStats();

    // Win in 2 tries
    stats = applyRoundResult(
      stats,
      [makeGuess(120_000, "1"), makeGuess(0, "2")],
      true,
    );
    expect(stats.played).toBe(1);
    expect(stats.won).toBe(1);
    expect(stats.currentStreak).toBe(1);
    expect(stats.maxStreak).toBe(1);
    expect(stats.guessDistribution[2]).toBe(1);
    expect(stats.bestDistanceSum).toBe(0);

    // Win in 1 try
    stats = applyRoundResult(stats, [makeGuess(0, "3")], true);
    expect(stats.played).toBe(2);
    expect(stats.won).toBe(2);
    expect(stats.currentStreak).toBe(2);
    expect(stats.maxStreak).toBe(2);
    expect(stats.guessDistribution[1]).toBe(1);
    expect(stats.guessDistribution[2]).toBe(1);

    // Loss with closest guess 45 km resets currentStreak but keeps maxStreak
    stats = applyRoundResult(
      stats,
      [makeGuess(200_000, "4"), makeGuess(45_000, "5"), makeGuess(90_000, "6")],
      false,
    );
    expect(stats.played).toBe(3);
    expect(stats.won).toBe(2);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(2);
    expect(stats.bestDistanceSum).toBe(45_000);

    // Give up with zero guesses adds MAX_DISTANCE_NORWAY
    stats = applyRoundResult(stats, [], false);
    expect(stats.played).toBe(4);
    expect(stats.won).toBe(2);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(2);
    expect(stats.bestDistanceSum).toBe(45_000 + MAX_DISTANCE_NORWAY);
  });

  it("persists recorded results per mode and resets cleanly", () => {
    const updated = recordRoundResult(
      "kommunevapen",
      [makeGuess(50_000, "1"), makeGuess(0, "2")],
      true,
    );
    expect(updated.won).toBe(1);
    expect(loadStats("kommunevapen")).toEqual(updated);
    expect(loadStats("slagord")).toEqual(createEmptyStats());

    const cleared = resetStats("kommunevapen");
    expect(cleared).toEqual(createEmptyStats());
    expect(loadStats("kommunevapen")).toEqual(createEmptyStats());
  });
});
