import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getMunicipalityByCode } from "../domain/municipalities";
import type { Municipality } from "../domain/types";
import { SloganPrompt } from "./SloganPrompt";

function requireMunicipality(code: string): Municipality {
  const municipality = getMunicipalityByCode(code);
  if (municipality === undefined) {
    throw new Error(`Expected municipality ${code} to exist in dataset.`);
  }
  return municipality;
}

describe("SloganPrompt", () => {
  const bodo = requireMunicipality("municip1804");
  const asker = requireMunicipality("municip3203");

  it("redacts explicit municipality name while gameEnded is false", () => {
    render(<SloganPrompt municipality={bodo} gameEnded={false} />);

    const blockquote = screen.getByRole("blockquote");
    expect(blockquote).toHaveTextContent(/i vinden/);
    expect(blockquote).not.toHaveTextContent(/Bodø/i);
    expect(screen.queryByText(/Bodø/i)).not.toBeInTheDocument();
    expect(screen.getByText("sladdet kommunenavn")).toBeInTheDocument();
    expect(screen.getByText("Kommunenavn sladdet")).toBeInTheDocument();
  });

  it("reveals the full original slogan and hides redaction note when gameEnded is true", () => {
    render(<SloganPrompt municipality={bodo} gameEnded={true} />);

    const blockquote = screen.getByRole("blockquote");
    expect(blockquote).toHaveTextContent("«Bodø i vinden»");
    expect(screen.getByText("Bodø")).toBeInTheDocument();
    expect(screen.queryByText("Kommunenavn sladdet")).not.toBeInTheDocument();
  });

  it("renders non-redacted slogans without showing the redaction note", () => {
    render(<SloganPrompt municipality={asker} gameEnded={false} />);

    const blockquote = screen.getByRole("blockquote");
    expect(blockquote).toHaveTextContent("«Mulighetenes kommune»");
    expect(screen.queryByText("Kommunenavn sladdet")).not.toBeInTheDocument();
  });
});
