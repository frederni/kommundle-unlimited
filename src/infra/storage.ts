import { QUIZ_MODES, type QuizMode } from "../domain/quizzes";

export const STORAGE_KEYS = {
  settings: "kommundle_unlimited_settings_v1",
  deck: (mode: QuizMode): string => `kommundle_unlimited_deck_v1_${mode}`,
  stats: (mode: QuizMode): string => `kommundle_unlimited_stats_v1_${mode}`,
} as const;

export function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or unavailability errors
  }
}

export function removeKeys(keys: readonly string[]): void {
  try {
    for (const key of keys) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage unavailability errors
  }
}

export function clearAllPlayData(): void {
  const keys = QUIZ_MODES.flatMap((mode) => [
    STORAGE_KEYS.deck(mode),
    STORAGE_KEYS.stats(mode),
  ]);
  removeKeys(keys);
}
