import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  filterMunicipalitiesByCounties,
  formatSelectedCounties,
  getCountyFilterKey,
  isCountyFilterActive,
} from "../domain/counties";
import { getMaxTryCount } from "../domain/game";
import { municipalities } from "../domain/municipalities";
import { type AppRoute, getQuizConfig, type QuizMode } from "../domain/quizzes";
import type { SettingsData } from "../domain/types";
import { useToast } from "../hooks/useToast";
import { useUnlimitedGame } from "../hooks/useUnlimitedGame";
import { CoatOfArmsPrompt } from "./CoatOfArmsPrompt";
import { ElectionPrompt } from "./ElectionPrompt";
import { Guesses } from "./Guesses";
import { MunicipalityInput } from "./MunicipalityInput";
import { InfoPanel } from "./panels/InfoPanel";
import { SettingsPanel } from "./panels/SettingsPanel";
import { StatsPanel } from "./panels/StatsPanel";
import { QuizFooter } from "./QuizFooter";
import { QuizHeader } from "./QuizHeader";
import { RoundSummary } from "./RoundSummary";
import { SloganPrompt } from "./SloganPrompt";
import { Toast } from "./Toast";

interface QuizPageProps {
  mode: QuizMode;
  settingsData: SettingsData;
  updateSettings: (patch: Partial<SettingsData>) => void;
  navigate: (route: AppRoute) => void;
}

export function QuizPage({
  mode,
  settingsData,
  updateSettings,
  navigate,
}: QuizPageProps) {
  const config = getQuizConfig(mode);
  const selectedCounties = settingsData.selectedCounties;
  const isFiltered = isCountyFilterActive(selectedCounties);
  const filterKey = getCountyFilterKey(selectedCounties);
  const maxTries = getMaxTryCount(isFiltered);

  const pool = useMemo(
    () => filterMunicipalitiesByCounties(config.getPool(), selectedCounties),
    [config, selectedCounties],
  );

  const allowedCodes = useMemo(
    () =>
      isFiltered
        ? new Set(
            filterMunicipalitiesByCounties(
              municipalities,
              selectedCounties,
            ).map((m) => m.code),
          )
        : undefined,
    [isFiltered, selectedCounties],
  );

  const game = useUnlimitedGame(mode, pool, {
    maxTries,
    filterKey,
    allowedCodes,
  });
  const { toast, showToast, dismissToast } = useToast();
  const [currentGuess, setCurrentGuess] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.title = config.pageTitle;
  }, [config.pageTitle]);

  useEffect(() => {
    if (game.roundNumber > 0 || filterKey !== "") {
      setCurrentGuess("");
    }
  }, [game.roundNumber, filterKey]);

  useEffect(() => {
    if (game.gameEnded) {
      const timer = window.setTimeout(() => {
        nextButtonRef.current?.focus();
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [game.gameEnded]);

  const guessedCodes = useMemo(
    () => new Set(game.guesses.map((g) => g.code)),
    [game.guesses],
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentGuess.trim()) return;

    const result = game.submitGuess(currentGuess);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }

    setCurrentGuess("");
    if (result.won) {
      showToast("Godt gjort!", "success");
    } else if (result.lost) {
      showToast(`Riktig svar: ${game.target.name}`, "info");
    }
  };

  const handleNextRound = () => {
    game.nextRound();
    window.setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleGiveUp = () => {
    game.giveUp();
    showToast(`Riktig svar: ${game.target.name}`, "info");
  };

  const handleResetAll = () => {
    game.clearAllData();
    showToast("All spilldata ble nullstilt", "info");
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Toast toast={toast} onDismiss={dismissToast} />

      <InfoPanel
        mode={mode}
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
        settingsData={settingsData}
      />
      <StatsPanel
        title={config.title}
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
        stats={game.stats}
        distanceUnit={settingsData.distanceUnit}
        onReset={() => {
          game.clearStats();
          showToast("Statistikken ble nullstilt", "info");
        }}
      />
      <SettingsPanel
        mode={mode}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settingsData={settingsData}
        updateSettings={updateSettings}
      />

      <div className="w-full max-w-lg flex flex-col flex-1 px-3 pb-6">
        <QuizHeader
          mode={mode}
          roundNumber={game.roundNumber}
          currentStreak={game.stats.currentStreak}
          navigate={navigate}
          onOpenInfo={() => setInfoOpen(true)}
          onOpenStats={() => setStatsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {isFiltered && (
          <div className="mt-2 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="truncate">
              Fylker: {formatSelectedCounties(selectedCounties)} ({maxTries}{" "}
              forsøk)
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="underline hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer"
            >
              Endre
            </button>
          </div>
        )}

        <main className="flex-1 flex flex-col">
          {mode === "kommunevapen" && (
            <CoatOfArmsPrompt
              municipality={game.target}
              rotationAngle={game.rotationAngle}
              gameEnded={game.gameEnded}
              settingsData={settingsData}
            />
          )}
          {mode === "slagord" && (
            <SloganPrompt
              municipality={game.target}
              gameEnded={game.gameEnded}
            />
          )}
          {mode === "valg" && <ElectionPrompt municipality={game.target} />}

          <div className="my-2">
            <Guesses
              key={`${mode}-${filterKey}-${game.roundNumber}`}
              rowCount={maxTries}
              guesses={game.guesses}
              settingsData={settingsData}
              inputRef={inputRef}
            />
          </div>

          <div className="mt-2">
            {game.gameEnded ? (
              <RoundSummary
                mode={mode}
                target={game.target}
                roundNumber={game.roundNumber}
                guesses={game.guesses}
                won={game.won}
                maxTries={maxTries}
                settingsData={settingsData}
                nextButtonRef={nextButtonRef}
                onNextRound={handleNextRound}
                onCopied={(msg) => showToast(msg, "info")}
              />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <MunicipalityInput
                  inputRef={inputRef}
                  value={currentGuess}
                  onChange={setCurrentGuess}
                  guessedCodes={guessedCodes}
                  allowedCodes={allowedCodes}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 bg-green-600 hover:bg-green-500 active:bg-green-700 text-white font-bold uppercase tracking-wide transition-colors cursor-pointer"
                  >
                    Gjett
                  </button>
                  <button
                    type="button"
                    onClick={handleGiveUp}
                    title="Vis fasit og avslutt denne runden"
                    className="px-3.5 py-2.5 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    Gi opp
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>

        <QuizFooter
          remainingInPool={game.remainingInPool}
          poolSize={game.poolSize}
          onResetAll={handleResetAll}
        />
      </div>
    </div>
  );
}
