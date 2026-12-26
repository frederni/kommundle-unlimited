import { describe, expect, it } from "vitest";
import { advanceDeck, createInitialDeck } from "./deck";
import { loadAllElections, loadElectionResults } from "./elections";
import { municipalities } from "./municipalities";
import {
  getQuizConfig,
  getRouteHash,
  parseHashRoute,
  QUIZ_MODES,
} from "./quizzes";
import { municipalitiesWithSlogan } from "./slogans";

describe("unlimited deck and data integrity", () => {
  it("has all 357 municipalities with election results and 241 slogans", async () => {
    expect(municipalities.length).toBe(357);
    expect(municipalitiesWithSlogan.length).toBe(241);

    const allElections = await loadAllElections();
    for (const m of municipalities) {
      const results = allElections[m.code] ?? [];
      expect(results.length).toBeGreaterThan(0);
    }

    const firstMunicipality = municipalities[0];
    expect(firstMunicipality).toBeDefined();
    if (firstMunicipality !== undefined) {
      const loaded = await loadElectionResults(firstMunicipality.code);
      expect(loaded.length).toBeGreaterThan(0);
    }
  });

  it("cycles through every municipality without repeats before reshuffling", () => {
    const pool = ["a", "b", "c", "d"];
    let deck = createInitialDeck(pool, () => 0.42);
    const seen = [deck.currentCode];

    for (let i = 0; i < pool.length - 1; i++) {
      deck = advanceDeck(deck, pool, () => 0.42);
      seen.push(deck.currentCode);
    }

    expect(new Set(seen).size).toBe(pool.length);

    // Next draw reshuffles and does not immediately repeat the last drawn code
    const prevCode = deck.currentCode;
    deck = advanceDeck(deck, pool, () => 0.42);
    expect(deck.currentCode).not.toBe(prevCode);
    expect(deck.roundNumber).toBe(5);
  });

  it("resolves quiz registry configs and hash routes consistently", () => {
    expect(QUIZ_MODES).toEqual(["kommunevapen", "slagord", "valg"]);
    expect(getQuizConfig("kommunevapen").getPool().length).toBe(357);
    expect(getQuizConfig("slagord").getPool().length).toBe(241);
    expect(getQuizConfig("valg").getPool().length).toBe(357);

    expect(parseHashRoute("#/kommunevapen")).toBe("kommunevapen");
    expect(parseHashRoute("#/kommundle")).toBe("kommunevapen");
    expect(parseHashRoute("#/slagordle")).toBe("slagord");
    expect(parseHashRoute("#/valgresultater")).toBe("valg");
    expect(parseHashRoute("#/unknown")).toBe("home");
    expect(parseHashRoute("")).toBe("home");

    expect(getRouteHash("home")).toBe("#/");
    expect(getRouteHash("valg")).toBe("#/valg");
  });
});
