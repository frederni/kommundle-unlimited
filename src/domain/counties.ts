import { municipalities } from "./municipalities";
import type { Municipality } from "./types";

export interface County {
  code: string;
  name: string;
  municipalityCount: number;
}

const countyMap = new Map<string, County>();
for (const municipality of municipalities) {
  const existing = countyMap.get(municipality.countyCode);
  if (existing !== undefined) {
    existing.municipalityCount += 1;
  } else {
    countyMap.set(municipality.countyCode, {
      code: municipality.countyCode,
      name: municipality.county,
      municipalityCount: 1,
    });
  }
}

export const COUNTIES: readonly County[] = Array.from(countyMap.values()).sort(
  (a, b) => a.name.localeCompare(b.name, "nb-NO"),
);

const validCountyCodes = new Set(COUNTIES.map((c) => c.code));

function getCountyName(code: string): string {
  return countyMap.get(code)?.name ?? code;
}

/**
 * Normalizes a county filter selection: drops invalid/duplicate codes, sorts
 * deterministically, and collapses "all 15 counties selected" to `[]` (no filter).
 */
export function normalizeSelectedCounties(
  selected: readonly string[],
): string[] {
  const unique = Array.from(
    new Set(selected.filter((code) => validCountyCodes.has(code))),
  ).sort();
  if (unique.length === COUNTIES.length) {
    return [];
  }
  return unique;
}

export function isCountyFilterActive(selected: readonly string[]): boolean {
  return normalizeSelectedCounties(selected).length > 0;
}

export function getCountyFilterKey(selected: readonly string[]): string {
  const normalized = normalizeSelectedCounties(selected);
  return normalized.length === 0 ? "all" : normalized.join(",");
}

export function filterMunicipalitiesByCounties(
  list: readonly Municipality[],
  selected: readonly string[],
): Municipality[] {
  const normalized = normalizeSelectedCounties(selected);
  if (normalized.length === 0) {
    return [...list];
  }
  const selectedSet = new Set(normalized);
  return list.filter((m) => selectedSet.has(m.countyCode));
}

export function formatSelectedCounties(selected: readonly string[]): string {
  const normalized = normalizeSelectedCounties(selected);
  if (normalized.length === 0) return "Alle fylker";
  const names = normalized
    .map(getCountyName)
    .sort((a, b) => a.localeCompare(b, "nb-NO"));
  if (names.length <= 3) {
    return names.join(", ");
  }
  return `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}
