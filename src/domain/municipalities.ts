import rawMunicipalities from "../data/municipalities.json";
import type { Municipality } from "./types";

export const municipalities: Municipality[] =
  rawMunicipalities as Municipality[];

const NORWEGIAN_COMPOUND_PREFIXES = new Set([
  "nord",
  "sør",
  "midt",
  "stor",
  "aurskog",
]);

const byCode = new Map<string, Municipality>(
  municipalities.map((m) => [m.code, m]),
);

function normalizeMunicipalityName(name: string): string {
  return name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^a-zæøåáàâäéèêëíìîïóòôöúùûüýÿčđŋšŧž0-9]/giu, "");
}

/**
 * Returns alternate official language names for multilingual municipalities
 * like "Oslo-Oslove" -> ["Oslo", "Oslove"] or "Deatnu-Tana" -> ["Deatnu", "Tana"].
 * Preserves Norwegian hyphenated compounds like "Nord-Fron" or "Aurskog-Høland".
 */
export function getMultilingualAliases(name: string): string[] {
  if (!name.includes("-")) return [];
  const parts = name
    .split("-")
    .map((p) => p.trim())
    .filter(Boolean);
  const firstPart = parts[0];
  if (parts.length < 2 || firstPart === undefined) return [];
  if (NORWEGIAN_COMPOUND_PREFIXES.has(firstPart.toLowerCase())) {
    return [];
  }
  return parts;
}

interface SearchEntry {
  municipality: Municipality;
  normalizedName: string;
  normalizedAliases: string[];
}

const searchIndex: SearchEntry[] = municipalities.map((municipality) => ({
  municipality,
  normalizedName: normalizeMunicipalityName(municipality.name),
  normalizedAliases: getMultilingualAliases(municipality.name)
    .map(normalizeMunicipalityName)
    .filter(Boolean),
}));

const byNormalizedName = new Map<string, Municipality>();
for (const entry of searchIndex) {
  byNormalizedName.set(entry.normalizedName, entry.municipality);
}
for (const entry of searchIndex) {
  for (const alias of entry.normalizedAliases) {
    if (!byNormalizedName.has(alias)) {
      byNormalizedName.set(alias, entry.municipality);
    }
  }
}

export function getMunicipalityByCode(code: string): Municipality | undefined {
  return byCode.get(code);
}

export function findMunicipalityByName(
  input: string,
): Municipality | undefined {
  const normalized = normalizeMunicipalityName(input);
  if (!normalized) return undefined;
  return byNormalizedName.get(normalized);
}

export function searchMunicipalities(
  query: string,
  excludedCodes: ReadonlySet<string>,
  limit = 40,
  allowedCodes?: ReadonlySet<string>,
): Municipality[] {
  const normalizedQuery = normalizeMunicipalityName(query);
  if (!normalizedQuery || limit <= 0) return [];

  const startsWith: Municipality[] = [];
  const contains: Municipality[] = [];

  for (const entry of searchIndex) {
    if (excludedCodes.has(entry.municipality.code)) continue;
    if (
      allowedCodes !== undefined &&
      !allowedCodes.has(entry.municipality.code)
    )
      continue;

    const matchesPrefix =
      entry.normalizedName.startsWith(normalizedQuery) ||
      entry.normalizedAliases.some((alias) =>
        alias.startsWith(normalizedQuery),
      );

    if (matchesPrefix) {
      startsWith.push(entry.municipality);
    } else if (entry.normalizedName.includes(normalizedQuery)) {
      contains.push(entry.municipality);
    }
  }

  return [...startsWith, ...contains].slice(0, limit);
}

export function getCoatOfArmsPath(code: string): string {
  return `./images/municipalities/${code.toLowerCase()}/vector.svg`;
}
