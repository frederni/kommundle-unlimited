import { describe, expect, it } from "vitest";
import {
  COUNTIES,
  filterMunicipalitiesByCounties,
  formatSelectedCounties,
  getCountyFilterKey,
  isCountyFilterActive,
  normalizeSelectedCounties,
} from "./counties";
import { municipalities } from "./municipalities";
import { municipalitiesWithSlogan, slogans } from "./slogans";

describe("counties domain", () => {
  it("covers all 15 Norwegian 2024 counties and all 357 municipalities", () => {
    expect(COUNTIES).toHaveLength(15);
    const total = COUNTIES.reduce((sum, c) => sum + c.municipalityCount, 0);
    expect(total).toBe(municipalities.length);
    expect(total).toBe(357);

    // Every county has at least 1 slogan municipality so Slagordle never has an empty pool
    for (const county of COUNTIES) {
      const sloganCount = filterMunicipalitiesByCounties(
        municipalitiesWithSlogan,
        [county.code],
      ).length;
      expect(sloganCount).toBeGreaterThan(0);
    }
    expect(municipalitiesWithSlogan).toHaveLength(slogans.length);
  });

  it("normalizes selections and collapses all-15-selected to unfiltered", () => {
    expect(normalizeSelectedCounties([])).toEqual([]);
    expect(isCountyFilterActive([])).toBe(false);
    expect(getCountyFilterKey([])).toBe("all");

    expect(normalizeSelectedCounties(["46", "invalid", "34", "46"])).toEqual([
      "34",
      "46",
    ]);
    expect(isCountyFilterActive(["34", "46"])).toBe(true);
    expect(getCountyFilterKey(["46", "34"])).toBe("34,46");

    const allCodes = COUNTIES.map((c) => c.code);
    expect(normalizeSelectedCounties(allCodes)).toEqual([]);
    expect(isCountyFilterActive(allCodes)).toBe(false);
  });

  it("filters municipalities by county and formats active selection labels", () => {
    const vestfold = filterMunicipalitiesByCounties(municipalities, ["39"]);
    expect(vestfold).toHaveLength(6);
    expect(vestfold.every((m) => m.county === "Vestfold")).toBe(true);

    expect(formatSelectedCounties([])).toBe("Alle fylker");
    expect(formatSelectedCounties(["39"])).toBe("Vestfold");
    expect(formatSelectedCounties(["03", "31", "32", "33"])).toBe(
      "Akershus, Buskerud +2",
    );
  });
});
