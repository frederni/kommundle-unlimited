import { useCallback, useEffect, useState } from "react";
import { normalizeSelectedCounties } from "../domain/counties";
import type { SettingsData } from "../domain/types";
import { readJson, STORAGE_KEYS, writeJson } from "../infra/storage";

function getDefaultSettings(): SettingsData {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  return {
    noImageMode: false,
    rotationMode: false,
    distanceUnit: "km",
    theme: prefersDark ? "dark" : "light",
    selectedCounties: [],
  };
}

function loadSettings(): SettingsData {
  const defaults = getDefaultSettings();
  const parsed = readJson<Partial<SettingsData>>(STORAGE_KEYS.settings);
  if (parsed === null || typeof parsed !== "object") {
    return defaults;
  }
  const selectedCounties = Array.isArray(parsed.selectedCounties)
    ? normalizeSelectedCounties(
        parsed.selectedCounties.filter(
          (c): c is string => typeof c === "string",
        ),
      )
    : [];
  return {
    ...defaults,
    ...parsed,
    selectedCounties,
  };
}

export function useSettings(): [
  SettingsData,
  (patch: Partial<SettingsData>) => void,
] {
  const [settings, setSettings] = useState<SettingsData>(loadSettings);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.theme]);

  const updateSettings = useCallback((patch: Partial<SettingsData>) => {
    setSettings((prev) => {
      const next: SettingsData = {
        ...prev,
        ...patch,
        selectedCounties:
          patch.selectedCounties !== undefined
            ? normalizeSelectedCounties(patch.selectedCounties)
            : prev.selectedCounties,
      };
      writeJson(STORAGE_KEYS.settings, next);
      return next;
    });
  }, []);

  return [settings, updateSettings];
}
