import { describe, expect, it } from "vitest";
import { getMunicipalityByCode } from "./municipalities";
import {
  hasRedactedMention,
  municipalitiesWithSlogan,
  redactSloganSegments,
  slogans,
} from "./slogans";

function formatRedacted(slogan: string, municipalityName: string): string {
  return redactSloganSegments(slogan, municipalityName)
    .map((segment) => (segment.redacted ? "[REDACTED]" : segment.text))
    .join("");
}

describe("slogan redaction", () => {
  it("redacts explicit mentions with Norwegian characters (æ, ø, å)", () => {
    expect(formatRedacted("Bodø i vinden", "Bodø")).toBe("[REDACTED] i vinden");
    expect(formatRedacted("Flå – Først i Hallingdal", "Flå")).toBe(
      "[REDACTED] – Først i Hallingdal",
    );
    expect(formatRedacted("Kom til Åfjord, da vel!", "Åfjord")).toBe(
      "Kom til [REDACTED], da vel!",
    );
    expect(formatRedacted("Våken og Vågal i Vågå", "Vågå")).toBe(
      "Våken og Vågal i [REDACTED]",
    );
    expect(
      formatRedacted(
        "Sammen skaper vi et livskraftig Øvre Eiker",
        "Øvre Eiker",
      ),
    ).toBe("Sammen skaper vi et livskraftig [REDACTED]");
  });

  it("handles parenthetical county disambiguation and genitive -s", () => {
    expect(formatRedacted("Velkommen til Våler!", "Våler (Innlandet)")).toBe(
      "Velkommen til [REDACTED]!",
    );
    expect(formatRedacted("Bodøs beste utsikt", "Bodø")).toBe(
      "[REDACTED] beste utsikt",
    );
  });

  it("does not falsely redact unrelated words containing partial municipality names", () => {
    expect(
      hasRedactedMention("Levende og landlig ved Randsfjorden", "Søndre Land"),
    ).toBe(false);
    expect(hasRedactedMention("Liten by for det heilt store", "Stord")).toBe(
      false,
    );
    expect(
      hasRedactedMention("Dra på Lopphavet – Et hav av muligheter", "Loppa"),
    ).toBe(false);
  });

  it("returns structured segments preserving exact original text for reveal", () => {
    const segments = redactSloganSegments("Me gjere dè i Etne!", "Etne");
    expect(segments).toEqual([
      { text: "Me gjere dè i ", redacted: false },
      { text: "Etne", redacted: true },
      { text: "!", redacted: false },
    ]);
    expect(segments.map((s) => s.text).join("")).toBe("Me gjere dè i Etne!");
  });

  it("redacts all 26 explicit municipality mentions across the full dataset", () => {
    const redactedEntries = slogans.filter((entry) => {
      const municipality = getMunicipalityByCode(entry.code);
      expect(municipality).toBeDefined();
      return (
        municipality !== undefined &&
        hasRedactedMention(entry.slogan, municipality.name)
      );
    });
    expect(redactedEntries.length).toBe(26);
    expect(municipalitiesWithSlogan.length).toBe(slogans.length);
  });
});
