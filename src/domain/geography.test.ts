import { describe, expect, it } from "vitest";
import {
  computeProximityPercent,
  formatDistance,
  generateSquareCharacters,
  getCompassDirection,
  getDistanceMeters,
} from "./geography";
import { findMunicipalityByName, searchMunicipalities } from "./municipalities";

describe("geography calculations", () => {
  it("matches expected distance and direction between Vadsø and Rindal", () => {
    const vadso = findMunicipalityByName("Vadsø");
    const rindal = findMunicipalityByName("Rindal");
    expect(vadso).toBeDefined();
    expect(rindal).toBeDefined();
    if (vadso === undefined || rindal === undefined) return;

    const dist = getDistanceMeters(vadso, rindal);
    expect(Math.round(dist / 1000)).toBeGreaterThan(1180);
    expect(Math.round(dist / 1000)).toBeLessThan(1210);

    const dir = getCompassDirection(vadso, rindal);
    expect(["SW", "SSW"]).toContain(dir);
  });

  it("matches multilingual aliases like Oslo -> Oslo-Oslove", () => {
    const oslo = findMunicipalityByName("Oslo");
    expect(oslo?.name).toBe("Oslo-Oslove");
    expect(findMunicipalityByName("Kautokeino")?.name).toBe(
      "Guovdageaidnu-Kautokeino",
    );
    if (oslo === undefined) return;

    expect(getDistanceMeters(oslo, oslo)).toBe(0);
    expect(computeProximityPercent(0)).toBe(100);
  });

  it("ranks multilingual alias prefix matches ahead of substring matches", () => {
    const kautokeinoMatches = searchMunicipalities("Kautokeino", new Set());
    expect(kautokeinoMatches[0]?.name).toBe("Guovdageaidnu-Kautokeino");

    const osloMatches = searchMunicipalities("Oslo", new Set());
    expect(osloMatches[0]?.name).toBe("Oslo-Oslove");

    const tanaMatches = searchMunicipalities("Tana", new Set());
    expect(tanaMatches[0]?.name).toBe("Deatnu-Tana");

    // Respects excluded codes and limit
    const oslo = findMunicipalityByName("Oslo");
    expect(oslo).toBeDefined();
    if (oslo !== undefined) {
      const excluded = searchMunicipalities("Oslo", new Set([oslo.code]));
      expect(excluded.some((m) => m.code === oslo.code)).toBe(false);
    }

    expect(searchMunicipalities("a", new Set(), 5)).toHaveLength(5);
    expect(searchMunicipalities("   ", new Set())).toEqual([]);
  });

  it("caps non-zero distance proximity at 99%", () => {
    expect(computeProximityPercent(500)).toBe(99);
    expect(computeProximityPercent(1_900_000)).toBe(0);
    expect(computeProximityPercent(2_500_000)).toBe(0);
  });

  it("formats distances and generates 5 squares", () => {
    expect(formatDistance(127_400, "km")).toBe("127 km");
    expect(formatDistance(160_934, "miles")).toBe("100 mi");
    expect(generateSquareCharacters(100, "light")).toEqual([
      "🟩",
      "🟩",
      "🟩",
      "🟩",
      "🟩",
    ]);
    expect(generateSquareCharacters(52, "dark")).toEqual([
      "🟩",
      "🟩",
      "🟨",
      "⬛",
      "⬛",
    ]);
  });
});
