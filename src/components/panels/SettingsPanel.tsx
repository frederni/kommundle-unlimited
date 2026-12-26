import { COUNTIES, isCountyFilterActive } from "../../domain/counties";
import { FILTERED_MAX_TRY_COUNT, MAX_TRY_COUNT } from "../../domain/game";
import type { QuizMode, SettingsData } from "../../domain/types";
import { Modal } from "./Modal";

interface SettingsPanelProps {
  mode: QuizMode;
  isOpen: boolean;
  onClose: () => void;
  settingsData: SettingsData;
  updateSettings: (patch: Partial<SettingsData>) => void;
}

export function SettingsPanel({
  mode,
  isOpen,
  onClose,
  settingsData,
  updateSettings,
}: SettingsPanelProps) {
  const isFiltered = isCountyFilterActive(settingsData.selectedCounties);
  const selectedSet = new Set(settingsData.selectedCounties);

  const toggleCounty = (countyCode: string) => {
    const next = new Set(selectedSet);
    if (next.has(countyCode)) {
      next.delete(countyCode);
    } else {
      next.add(countyCode);
    }
    updateSettings({ selectedCounties: Array.from(next) });
  };

  return (
    <Modal title="Innstillinger" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="setting-distance" className="font-medium">
            Avstandsenhet
          </label>
          <select
            id="setting-distance"
            value={settingsData.distanceUnit}
            onChange={(e) =>
              updateSettings({
                distanceUnit: e.target.value as "km" | "miles",
              })
            }
            className="px-3 py-1.5 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="km">Kilometer (km)</option>
            <option value="miles">Miles (mi)</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4">
          <label htmlFor="setting-theme" className="font-medium">
            Tema
          </label>
          <select
            id="setting-theme"
            value={settingsData.theme}
            onChange={(e) =>
              updateSettings({ theme: e.target.value as "light" | "dark" })
            }
            className="px-3 py-1.5 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="light">Lyst</option>
            <option value="dark">Mørkt</option>
          </select>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="font-bold">Fylkesfilter</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Begrens til utvalgte fylker ({FILTERED_MAX_TRY_COUNT} forsøk i
                stedet for {MAX_TRY_COUNT})
              </p>
            </div>
            {isFiltered && (
              <button
                type="button"
                onClick={() => updateSettings({ selectedCounties: [] })}
                className="text-xs underline text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap cursor-pointer"
              >
                Alle fylker
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {COUNTIES.map((county) => (
              <label
                key={county.code}
                className="flex items-center gap-2 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedSet.has(county.code)}
                  onChange={() => toggleCounty(county.code)}
                  className="w-4 h-4 accent-green-600 shrink-0"
                />
                <span className="truncate">
                  {county.name}{" "}
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({county.municipalityCount})
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {mode === "kommunevapen" && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
            <div>
              <h3 className="font-bold">Forvanskere (Kommunevåpen)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gjelder umiddelbart eller fra neste runde
              </p>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsData.noImageMode}
                onChange={(e) =>
                  updateSettings({ noImageMode: e.target.checked })
                }
                className="w-4 h-4 accent-green-600"
              />
              <span>Skjul kommunevåpenet (uten bilder)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsData.rotationMode}
                onChange={(e) =>
                  updateSettings({ rotationMode: e.target.checked })
                }
                className="w-4 h-4 accent-green-600"
              />
              <span>Roter kommunevåpenet tilfeldig</span>
            </label>
          </div>
        )}
      </div>
    </Modal>
  );
}
