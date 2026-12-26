import { describe, expect, it } from "vitest";
import { createInitialDeck } from "./deck";
import {
  applyGiveUp,
  applyGuess,
  FILTERED_MAX_TRY_COUNT,
  getMaxTryCount,
  isRoundEnded,
  isRoundLost,
  isRoundWon,
  MAX_TRY_COUNT,
} from "./game";
import { findMunicipalityByName } from "./municipalities";

function requireMunicipality(name: string) {
  const found = findMunicipalityByName(name);
  if (found === undefined) {
    throw new Error(`Expected municipality "${name}" to exist`);
  }
  return found;
}

describe("game round state machine", () => {
  const oslo = requireMunicipality("Oslo");

  it("applies a valid incorrect guess and computes distance and direction", () => {
    const deck = createInitialDeck([oslo.code, "4601", "5001"], () => 0);
    const outcome = applyGuess(deck, "Bergen", oslo);

    expect(outcome.result.ok).toBe(true);
    if (outcome.result.ok) {
      expect(outcome.result.won).toBe(false);
      expect(outcome.result.lost).toBe(false);
      expect(outcome.result.guess.name).toBe("Bergen");
      expect(outcome.result.guess.distance).toBeGreaterThan(250_000);
    }
    expect(outcome.shouldRecordStats).toBe(false);
    expect(outcome.nextDeck.guesses).toHaveLength(1);
    expect(outcome.nextDeck.statsRecorded).toBe(false);
    expect(
      isRoundEnded(outcome.nextDeck.guesses, outcome.nextDeck.gaveUp),
    ).toBe(false);
  });

  it("rejects an unknown municipality without mutating deck", () => {
    const deck = createInitialDeck([oslo.code], () => 0);
    const outcome = applyGuess(deck, "IkkeEnKommune", oslo);

    expect(outcome.result).toEqual({ ok: false, error: "Ukjent kommune" });
    expect(outcome.nextDeck).toBe(deck);
    expect(outcome.shouldRecordStats).toBe(false);
  });

  it("rejects duplicate guesses including multilingual alias equivalents", () => {
    const deck = createInitialDeck([oslo.code], () => 0);
    const first = applyGuess(deck, "Kautokeino", oslo);
    expect(first.result.ok).toBe(true);

    const duplicate = applyGuess(
      first.nextDeck,
      "Guovdageaidnu-Kautokeino",
      oslo,
    );
    expect(duplicate.result.ok).toBe(false);
    if (!duplicate.result.ok) {
      expect(duplicate.result.error).toContain("Guovdageaidnu-Kautokeino");
    }
    expect(duplicate.nextDeck).toBe(first.nextDeck);
    expect(duplicate.shouldRecordStats).toBe(false);
  });

  it("marks round won on exact match and records stats once", () => {
    const deck = createInitialDeck([oslo.code], () => 0);
    const winOutcome = applyGuess(deck, "Oslo", oslo);

    expect(winOutcome.result.ok).toBe(true);
    if (winOutcome.result.ok) {
      expect(winOutcome.result.won).toBe(true);
      expect(winOutcome.result.lost).toBe(false);
      expect(winOutcome.result.guess.distance).toBe(0);
    }
    expect(winOutcome.shouldRecordStats).toBe(true);
    expect(winOutcome.nextDeck.statsRecorded).toBe(true);
    expect(isRoundWon(winOutcome.nextDeck.guesses)).toBe(true);
    expect(
      isRoundLost(winOutcome.nextDeck.guesses, winOutcome.nextDeck.gaveUp),
    ).toBe(false);
    expect(
      isRoundEnded(winOutcome.nextDeck.guesses, winOutcome.nextDeck.gaveUp),
    ).toBe(true);

    // Subsequent guesses after winning are rejected and never re-record stats
    const afterWin = applyGuess(winOutcome.nextDeck, "Bergen", oslo);
    expect(afterWin.result.ok).toBe(false);
    expect(afterWin.shouldRecordStats).toBe(false);
  });

  it("marks round lost on the 6th incorrect guess", () => {
    let deck = createInitialDeck([oslo.code], () => 0);
    const wrongGuesses = [
      "Bergen",
      "Trondheim",
      "Stavanger",
      "Drammen",
      "Kristiansand",
      "Tromsø",
    ];
    expect(wrongGuesses).toHaveLength(MAX_TRY_COUNT);

    for (let i = 0; i < wrongGuesses.length; i++) {
      const name = wrongGuesses[i];
      if (name === undefined) continue;
      const outcome = applyGuess(deck, name, oslo);
      expect(outcome.result.ok).toBe(true);
      deck = outcome.nextDeck;

      if (i < MAX_TRY_COUNT - 1) {
        if (outcome.result.ok) {
          expect(outcome.result.lost).toBe(false);
        }
        expect(outcome.shouldRecordStats).toBe(false);
      } else {
        if (outcome.result.ok) {
          expect(outcome.result.won).toBe(false);
          expect(outcome.result.lost).toBe(true);
        }
        expect(outcome.shouldRecordStats).toBe(true);
        expect(deck.statsRecorded).toBe(true);
      }
    }

    expect(isRoundWon(deck.guesses)).toBe(false);
    expect(isRoundLost(deck.guesses, deck.gaveUp)).toBe(true);
    expect(isRoundEnded(deck.guesses, deck.gaveUp)).toBe(true);
  });

  it("handles give up and preserves statsRecorded idempotency", () => {
    const deck = createInitialDeck([oslo.code], () => 0);
    const firstGuess = applyGuess(deck, "Bergen", oslo);
    const gaveUp = applyGiveUp(firstGuess.nextDeck);

    expect(gaveUp.nextDeck.gaveUp).toBe(true);
    expect(gaveUp.nextDeck.statsRecorded).toBe(true);
    expect(gaveUp.shouldRecordStats).toBe(true);
    expect(isRoundLost(gaveUp.nextDeck.guesses, gaveUp.nextDeck.gaveUp)).toBe(
      true,
    );

    // Calling giveUp again is a no-op and does not double-record stats
    const secondGiveUp = applyGiveUp(gaveUp.nextDeck);
    expect(secondGiveUp.nextDeck).toBe(gaveUp.nextDeck);
    expect(secondGiveUp.shouldRecordStats).toBe(false);

    // If statsRecorded was already true before giving up, shouldRecordStats stays false
    const preRecordedDeck = { ...firstGuess.nextDeck, statsRecorded: true };
    const preRecordedGiveUp = applyGiveUp(preRecordedDeck);
    expect(preRecordedGiveUp.nextDeck.gaveUp).toBe(true);
    expect(preRecordedGiveUp.shouldRecordStats).toBe(false);
  });

  it("supports reduced 3-try limit and county restriction when filtered", () => {
    expect(getMaxTryCount(false)).toBe(MAX_TRY_COUNT);
    expect(getMaxTryCount(true)).toBe(FILTERED_MAX_TRY_COUNT);
    expect(FILTERED_MAX_TRY_COUNT).toBe(3);

    const sandefjord = requireMunicipality("Sandefjord");
    const allowedVestfold = new Set([
      requireMunicipality("Sandefjord").code,
      requireMunicipality("Tønsberg").code,
      requireMunicipality("Larvik").code,
      requireMunicipality("Horten").code,
      requireMunicipality("Holmestrand").code,
      requireMunicipality("Færder").code,
    ]);

    let deck = createInitialDeck(Array.from(allowedVestfold), () => 0, "39");

    // Rejects a municipality outside the selected county
    const outOfCounty = applyGuess(
      deck,
      "Bergen",
      sandefjord,
      FILTERED_MAX_TRY_COUNT,
      allowedVestfold,
    );
    expect(outOfCounty.result.ok).toBe(false);
    if (!outOfCounty.result.ok) {
      expect(outOfCounty.result.error).toContain("valgte fylker");
    }

    // Loses after 3 wrong guesses inside the county
    for (const wrong of ["Tønsberg", "Larvik", "Horten"]) {
      const outcome = applyGuess(
        deck,
        wrong,
        sandefjord,
        FILTERED_MAX_TRY_COUNT,
        allowedVestfold,
      );
      expect(outcome.result.ok).toBe(true);
      deck = outcome.nextDeck;
    }
    expect(isRoundLost(deck.guesses, deck.gaveUp, FILTERED_MAX_TRY_COUNT)).toBe(
      true,
    );
    expect(
      isRoundEnded(deck.guesses, deck.gaveUp, FILTERED_MAX_TRY_COUNT),
    ).toBe(true);
  });
});
