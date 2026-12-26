import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import type { DeckState } from "../domain/deck";
import { getMunicipalityByCode } from "../domain/municipalities";
import { loadStats } from "../domain/stats";
import { readJson, STORAGE_KEYS } from "../infra/storage";

function requireSavedDeck(
  mode: "kommunevapen" | "slagord" | "valg",
): DeckState {
  const deck = readJson<DeckState>(STORAGE_KEYS.deck(mode));
  if (deck === null) {
    throw new Error(`Expected saved deck for ${mode}.`);
  }
  return deck;
}

function pickWrongGuessName(targetCode: string): string {
  return targetCode === "municip0301" ? "Bergen" : "Oslo";
}

describe("QuizPage integration", () => {
  beforeEach(() => {
    window.location.hash = "";
  });

  afterEach(() => {
    window.location.hash = "";
    vi.restoreAllMocks();
  });

  it("keeps per-mode decks completely independent across hash navigation", async () => {
    const user = userEvent.setup();
    window.location.hash = "#/kommunevapen";
    render(<App />);

    const vapenInput = await screen.findByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    await waitFor(() => {
      expect(readJson<DeckState>(STORAGE_KEYS.deck("kommunevapen"))).not.toBe(
        null,
      );
    });

    const initialVapenDeck = requireSavedDeck("kommunevapen");
    const vapenGuessName = pickWrongGuessName(initialVapenDeck.currentCode);
    await user.type(vapenInput, `${vapenGuessName}{Enter}`);

    const vapenDeckAfterGuess = requireSavedDeck("kommunevapen");
    expect(vapenDeckAfterGuess.guesses).toHaveLength(1);
    expect(vapenDeckAfterGuess.currentCode).toBe(initialVapenDeck.currentCode);

    // Navigate to #/slagord
    await user.click(screen.getByRole("link", { name: "Slagordle →" }));
    expect(window.location.hash).toBe("#/slagord");
    expect(
      await screen.findByRole("heading", { name: /SLAGORDLE/i }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(readJson<DeckState>(STORAGE_KEYS.deck("slagord"))).not.toBeNull();
    });

    const initialSlagordDeck = requireSavedDeck("slagord");
    expect(initialSlagordDeck.guesses).toHaveLength(0);
    // Navigating to slagord must not overwrite kommunevapen deck
    expect(requireSavedDeck("kommunevapen")).toEqual(vapenDeckAfterGuess);

    const slagordInput = screen.getByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    const slagordGuessName = pickWrongGuessName(initialSlagordDeck.currentCode);
    await user.type(slagordInput, `${slagordGuessName}{Enter}`);

    const slagordDeckAfterGuess = requireSavedDeck("slagord");
    expect(slagordDeckAfterGuess.guesses).toHaveLength(1);
    expect(requireSavedDeck("kommunevapen")).toEqual(vapenDeckAfterGuess);

    // Navigate back to #/kommunevapen
    await user.click(screen.getByRole("link", { name: "← Kommundle" }));
    expect(window.location.hash).toBe("#/kommunevapen");
    expect(
      await screen.findByRole("heading", { name: /KOMMUNDLE/i }),
    ).toBeInTheDocument();

    // Both decks remain completely independent and intact
    expect(requireSavedDeck("kommunevapen")).toEqual(vapenDeckAfterGuess);
    expect(requireSavedDeck("slagord")).toEqual(slagordDeckAfterGuess);
    expect(
      screen.getByText(
        vapenGuessName === "Oslo" ? "Oslo-Oslove" : vapenGuessName,
      ),
    ).toBeInTheDocument();
  });

  it("reveals answer without coat-of-arms image on give up in #/valg and advances to Runde #2", async () => {
    const user = userEvent.setup();
    window.location.hash = "#/valg";
    const { container } = render(<App />);

    // Wait for async election results table to load
    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(
      screen.queryByText("Laster valgresultater..."),
    ).not.toBeInTheDocument();

    const valgDeck = requireSavedDeck("valg");
    const target = getMunicipalityByCode(valgDeck.currentCode);
    if (target === undefined) {
      throw new Error(`Expected target ${valgDeck.currentCode} to exist.`);
    }

    await user.click(screen.getByRole("button", { name: "Gi opp" }));

    expect(screen.getByText("Riktig svar")).toBeInTheDocument();
    expect(screen.getByText(target.name)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Neste kommune →" }));

    expect(screen.getByText("Runde #2")).toBeInTheDocument();
    expect(await screen.findByRole("table")).toBeInTheDocument();
  });

  it("resets stats and deck back to Runde #1 when clicking Nullstill spilldata and confirming", async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    window.location.hash = "#/kommunevapen";
    render(<App />);

    await screen.findByRole("combobox", { name: "Skriv inn kommunenavn" });
    await user.click(screen.getByRole("button", { name: "Gi opp" }));
    await user.click(screen.getByRole("button", { name: "Neste kommune →" }));

    expect(screen.getByText("Runde #2")).toBeInTheDocument();
    expect(loadStats("kommunevapen").played).toBe(1);

    await user.click(
      screen.getByRole("button", { name: "Nullstill spilldata" }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Runde #1")).toBeInTheDocument();
    expect(loadStats("kommunevapen").played).toBe(0);
    expect(requireSavedDeck("kommunevapen").roundNumber).toBe(1);
    expect(requireSavedDeck("kommunevapen").guesses).toEqual([]);
  });
});
