import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AppRoute } from "../domain/quizzes";
import { createEmptyStats } from "../domain/stats";
import type { SettingsData } from "../domain/types";
import { readJson, STORAGE_KEYS, writeJson } from "../infra/storage";
import { HomeHub } from "./HomeHub";

const DEFAULT_TEST_SETTINGS: SettingsData = {
  noImageMode: false,
  rotationMode: false,
  distanceUnit: "km",
  theme: "light",
  selectedCounties: [],
};

function HomeHubHarness({
  initialTheme = "light",
  onNavigate = () => {},
}: {
  initialTheme?: SettingsData["theme"];
  onNavigate?: (route: AppRoute) => void;
}) {
  const [settingsData, setSettingsData] = useState<SettingsData>({
    ...DEFAULT_TEST_SETTINGS,
    theme: initialTheme,
  });

  const updateSettings = (patch: Partial<SettingsData>) => {
    setSettingsData((prev) => ({ ...prev, ...patch }));
  };

  return (
    <HomeHub
      settingsData={settingsData}
      updateSettings={updateSettings}
      navigate={onNavigate}
    />
  );
}

describe("HomeHub", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders title and all three quiz links", () => {
    render(<HomeHubHarness />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "KOMMUNDLE UNLIMITED",
    );

    const kommunevapenLink = screen.getByRole("link", { name: /Kommunevåpen/ });
    const slagordLink = screen.getByRole("link", { name: /Slagord/ });
    const valgLink = screen.getByRole("link", { name: /Valgresultater/ });

    expect(kommunevapenLink).toHaveAttribute("href", "#/kommunevapen");
    expect(slagordLink).toHaveAttribute("href", "#/slagord");
    expect(valgLink).toHaveAttribute("href", "#/valg");
  });

  it("toggles theme button text between Mørkt tema and Lyst tema", async () => {
    const user = userEvent.setup();
    render(<HomeHubHarness initialTheme="light" />);

    const themeButton = screen.getByRole("button", { name: "Mørkt tema" });
    await user.click(themeButton);

    expect(
      screen.getByRole("button", { name: "Lyst tema" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Lyst tema" }));
    expect(
      screen.getByRole("button", { name: "Mørkt tema" }),
    ).toBeInTheDocument();
  });

  it("clears played counts when clicking Nullstill spilldata with confirm returning true", async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    writeJson(STORAGE_KEYS.stats("kommunevapen"), {
      ...createEmptyStats(),
      played: 4,
      won: 3,
    });
    writeJson(STORAGE_KEYS.stats("slagord"), {
      ...createEmptyStats(),
      played: 2,
      won: 1,
    });

    render(<HomeHubHarness />);

    expect(screen.getByText(/4 spilt/)).toBeInTheDocument();
    expect(screen.getByText(/2 spilt/)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Nullstill spilldata" }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/spilt/)).not.toBeInTheDocument();
    expect(readJson(STORAGE_KEYS.stats("kommunevapen"))).toBeNull();
    expect(readJson(STORAGE_KEYS.stats("slagord"))).toBeNull();
  });
});
