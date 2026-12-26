import rawSlogans from "../data/slogans.json";
import { getMultilingualAliases, municipalities } from "./municipalities";
import type { Municipality } from "./types";

export interface SloganEntry {
  municipality: string;
  slogan: string;
}

export interface SloganSegment {
  text: string;
  redacted: boolean;
}

export const slogans: SloganEntry[] = rawSlogans as SloganEntry[];

const sloganByMunicipalityName = new Map<string, string>(
  slogans.map((entry) => [entry.municipality, entry.slogan]),
);

export const municipalitiesWithSlogan: Municipality[] = municipalities.filter(
  (m) => sloganByMunicipalityName.has(m.name),
);

export function getSloganForMunicipality(municipality: Municipality): string {
  return sloganByMunicipalityName.get(municipality.name) ?? "";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getCandidateNames(municipalityName: string): string[] {
  const candidates = new Set<string>();
  const trimmed = municipalityName.trim();
  if (!trimmed) return [];

  candidates.add(trimmed);

  // Strip disambiguating county parenthetical, e.g. "Våler (Innlandet)" -> "Våler"
  const withoutParen = trimmed.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (withoutParen) {
    candidates.add(withoutParen);
  }

  // Include official multilingual variants (e.g. "Oslo-Oslove" -> "Oslo", "Oslove")
  for (const alias of getMultilingualAliases(withoutParen || trimmed)) {
    candidates.add(alias);
  }

  // Sort longest first so multi-word names like "Øvre Eiker" match before shorter substrings
  return Array.from(candidates).sort((a, b) => b.length - a.length);
}

/**
 * Splits a slogan into plain and redacted segments whenever the municipality's
 * own name (including optional genitive -s) appears explicitly in the slogan.
 *
 * Uses Unicode letter/digit lookarounds instead of `\b` so Norwegian letters
 * (æ, ø, å) and Sámi characters are handled accurately.
 */
export function redactSloganSegments(
  slogan: string,
  municipalityName: string,
): SloganSegment[] {
  const candidates = getCandidateNames(municipalityName);
  if (!slogan || candidates.length === 0) {
    return [{ text: slogan, redacted: false }];
  }

  const alternation = candidates
    .map((name) => `${escapeRegExp(name)}s?`)
    .join("|");
  const regex = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${alternation})(?![\\p{L}\\p{N}])`,
    "giu",
  );

  const segments: SloganSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(slogan);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: slogan.slice(lastIndex, match.index),
        redacted: false,
      });
    }
    const matchedText = match[0];
    segments.push({
      text: matchedText,
      redacted: true,
    });
    lastIndex = match.index + matchedText.length;
    match = regex.exec(slogan);
  }

  if (lastIndex < slogan.length) {
    segments.push({
      text: slogan.slice(lastIndex),
      redacted: false,
    });
  }

  return segments.length > 0 ? segments : [{ text: slogan, redacted: false }];
}

export function hasRedactedMention(
  slogan: string,
  municipalityName: string,
): boolean {
  return redactSloganSegments(slogan, municipalityName).some((s) => s.redacted);
}
