import { readJson, STORAGE_KEYS, writeJson } from "../infra/storage";
import type { Guess, QuizMode } from "./types";

export interface DeckState {
  /** Shuffled queue of remaining municipality codes to play */
  queue: string[];
  /** Current municipality code being played */
  currentCode: string;
  /** Sequential round number for this quiz mode */
  roundNumber: number;
  /** Guesses made in the current round */
  guesses: Guess[];
  /** True if player gave up early */
  gaveUp: boolean;
  /** True once stats have been recorded for this round */
  statsRecorded: boolean;
  /** Deterministic random angle [0, 360) for this round */
  rotationAngle: number;
  /** Active county filter signature ("all" or sorted county codes) */
  filterKey?: string;
}

function shuffleCodes(
  codes: readonly string[],
  rng: () => number = Math.random,
): string[] {
  const copy = [...codes];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i];
    const swap = copy[j];
    if (current !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = current;
    }
  }
  return copy;
}

export function createInitialDeck(
  poolCodes: readonly string[],
  rng: () => number = Math.random,
  filterKey = "all",
): DeckState {
  const shuffled = shuffleCodes(poolCodes, rng);
  const [currentCode, ...queue] = shuffled;
  if (currentCode === undefined) {
    throw new Error("Cannot create deck from an empty municipality pool.");
  }
  return {
    queue,
    currentCode,
    roundNumber: 1,
    guesses: [],
    gaveUp: false,
    statsRecorded: false,
    rotationAngle: Math.floor(rng() * 360),
    filterKey,
  };
}

export function advanceDeck(
  state: DeckState,
  poolCodes: readonly string[],
  rng: () => number = Math.random,
): DeckState {
  let nextQueue = [...state.queue];
  if (nextQueue.length === 0) {
    nextQueue = shuffleCodes(poolCodes, rng);
    // Avoid immediately repeating the exact same municipality across deck boundaries
    const first = nextQueue[0];
    const second = nextQueue[1];
    if (
      first !== undefined &&
      second !== undefined &&
      first === state.currentCode
    ) {
      nextQueue[0] = second;
      nextQueue[1] = first;
    }
  }
  const [currentCode, ...rest] = nextQueue;
  if (currentCode === undefined) {
    throw new Error("Cannot advance deck with an empty municipality pool.");
  }
  return {
    queue: rest,
    currentCode,
    roundNumber: state.roundNumber + 1,
    guesses: [],
    gaveUp: false,
    statsRecorded: false,
    rotationAngle: Math.floor(rng() * 360),
    filterKey: state.filterKey ?? "all",
  };
}

export function loadDeck(
  mode: QuizMode,
  poolCodes: readonly string[],
  filterKey = "all",
): DeckState | null {
  const validSet = new Set(poolCodes);
  const parsed = readJson<Partial<DeckState>>(STORAGE_KEYS.deck(mode));
  if (
    parsed !== null &&
    typeof parsed === "object" &&
    typeof parsed.currentCode === "string" &&
    validSet.has(parsed.currentCode) &&
    Array.isArray(parsed.queue) &&
    Array.isArray(parsed.guesses) &&
    (parsed.filterKey ?? "all") === filterKey
  ) {
    return {
      queue: parsed.queue.filter(
        (c): c is string => typeof c === "string" && validSet.has(c),
      ),
      currentCode: parsed.currentCode,
      roundNumber:
        typeof parsed.roundNumber === "number" && parsed.roundNumber >= 1
          ? parsed.roundNumber
          : 1,
      guesses: parsed.guesses,
      gaveUp: Boolean(parsed.gaveUp),
      statsRecorded: Boolean(parsed.statsRecorded),
      rotationAngle:
        typeof parsed.rotationAngle === "number"
          ? parsed.rotationAngle
          : Math.floor(Math.random() * 360),
      filterKey,
    };
  }
  return null;
}

export function saveDeck(mode: QuizMode, state: DeckState): void {
  writeJson(STORAGE_KEYS.deck(mode), state);
}
