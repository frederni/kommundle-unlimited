import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearAllPlayData,
  readJson,
  removeKeys,
  STORAGE_KEYS,
  writeJson,
} from "../infra/storage";
import { QUIZ_MODES } from "./quizzes";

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

describe("storage infrastructure", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads and writes typed JSON values", () => {
    const payload = { theme: "dark", count: 3 };
    writeJson("test_key", payload);

    expect(readJson<typeof payload>("test_key")).toEqual(payload);
    expect(readJson("missing_key")).toBeNull();
  });

  it("returns null for corrupt JSON instead of throwing", () => {
    localStorage.setItem("corrupt_key", "{not valid json");
    expect(readJson("corrupt_key")).toBeNull();
  });

  it("removes specified keys", () => {
    writeJson("a", 1);
    writeJson("b", 2);
    writeJson("c", 3);

    removeKeys(["a", "c"]);

    expect(readJson("a")).toBeNull();
    expect(readJson<number>("b")).toBe(2);
    expect(readJson("c")).toBeNull();
  });

  it("clearAllPlayData clears decks and stats for every quiz mode while preserving settings", () => {
    writeJson(STORAGE_KEYS.settings, { theme: "dark" });
    for (const mode of QUIZ_MODES) {
      writeJson(STORAGE_KEYS.deck(mode), { roundNumber: 5 });
      writeJson(STORAGE_KEYS.stats(mode), { played: 5 });
    }

    clearAllPlayData();

    for (const mode of QUIZ_MODES) {
      expect(readJson(STORAGE_KEYS.deck(mode))).toBeNull();
      expect(readJson(STORAGE_KEYS.stats(mode))).toBeNull();
    }
    expect(readJson<{ theme: string }>(STORAGE_KEYS.settings)).toEqual({
      theme: "dark",
    });
  });

  it("swallows storage errors gracefully when localStorage throws", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota exceeded");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    });

    expect(() => writeJson("k", { a: 1 })).not.toThrow();
    expect(readJson("k")).toBeNull();
    expect(() => removeKeys(["k"])).not.toThrow();
    expect(() => clearAllPlayData()).not.toThrow();
  });
});
