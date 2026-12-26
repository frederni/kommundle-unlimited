import { useEffect, useState } from "react";
import {
  filterMunicipalitiesByCounties,
  formatSelectedCounties,
  isCountyFilterActive,
} from "../domain/counties";
import {
  type AppRoute,
  getRouteHash,
  QUIZ_MODES,
  QUIZ_REGISTRY,
  type QuizMode,
} from "../domain/quizzes";
import { loadStats } from "../domain/stats";
import type { SettingsData } from "../domain/types";
import { clearAllPlayData } from "../infra/storage";
import { ResetDataButton } from "./ResetDataButton";

interface HomeHubProps {
  settingsData: SettingsData;
  updateSettings: (patch: Partial<SettingsData>) => void;
  navigate: (route: AppRoute) => void;
}

function getQuizDetail(
  mode: QuizMode,
  selectedCounties: readonly string[],
): string {
  const poolSize = filterMunicipalitiesByCounties(
    QUIZ_REGISTRY[mode].getPool(),
    selectedCounties,
  ).length;
  if (mode === "kommunevapen") {
    return `${poolSize} norske kommuner`;
  }
  if (mode === "slagord") {
    return `${poolSize} slagord`;
  }
  return "Stortingsvalget 2025";
}

export function HomeHub({
  settingsData,
  updateSettings,
  navigate,
}: HomeHubProps) {
  const [, setResetVersion] = useState(0);
  const isFiltered = isCountyFilterActive(settingsData.selectedCounties);

  useEffect(() => {
    document.title = "Kommundle Unlimited";
  }, []);

  const handleResetAll = () => {
    clearAllPlayData();
    setResetVersion((v) => v + 1);
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-4 py-10">
      <div className="w-full max-w-lg flex flex-col flex-1">
        <header className="flex items-baseline justify-between gap-4 border-b-2 border-slate-900 dark:border-slate-200 pb-3 mb-6">
          <a
            href={getRouteHash("home")}
            onClick={(e) => {
              e.preventDefault();
              navigate("home");
            }}
            className="hover:opacity-85"
          >
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide">
              KOMMUND<span className="text-green-600">L</span>E UNLIMITED
            </h1>
          </a>
          <button
            type="button"
            onClick={() =>
              updateSettings({
                theme: settingsData.theme === "dark" ? "light" : "dark",
              })
            }
            className="text-sm text-slate-600 dark:text-slate-300 hover:underline whitespace-nowrap cursor-pointer"
          >
            {settingsData.theme === "dark" ? "Lyst tema" : "Mørkt tema"}
          </button>
        </header>

        {isFiltered && (
          <div className="mb-4 px-3 py-2 border border-slate-300 dark:border-slate-700 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="truncate">
              Fylkesfilter:{" "}
              {formatSelectedCounties(settingsData.selectedCounties)}
            </span>
            <button
              type="button"
              onClick={() => updateSettings({ selectedCounties: [] })}
              className="underline hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer"
            >
              Fjern filter
            </button>
          </div>
        )}

        <main className="space-y-3 flex-1">
          {QUIZ_MODES.map((mode) => {
            const config = QUIZ_REGISTRY[mode];
            const stats = loadStats(mode);
            return (
              <a
                key={mode}
                href={getRouteHash(mode)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(mode);
                }}
                className="flex items-center justify-between p-4 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 transition-colors"
              >
                <div>
                  <div className="text-lg font-bold">{config.homeTitle}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    {getQuizDetail(mode, settingsData.selectedCounties)}
                    {stats.played > 0 && ` · ${stats.played} spilt`}
                  </div>
                </div>
                <span className="text-lg font-semibold pl-4" aria-hidden="true">
                  →
                </span>
              </a>
            );
          })}
        </main>

        <footer className="mt-10 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Basert på{" "}
            <a
              href="https://kommundle.no"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-800 dark:hover:text-slate-200"
            >
              Kommundle
            </a>
          </div>
          <ResetDataButton onReset={handleResetAll} />
        </footer>
      </div>
    </div>
  );
}
