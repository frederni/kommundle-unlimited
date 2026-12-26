import { faMapLocationDot } from "@fortawesome/free-solid-svg-icons/faMapLocationDot";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import type {
  Guess,
  Municipality,
  QuizMode,
  SettingsData,
} from "../domain/types";
import { ShareResult } from "./ShareResult";

interface RoundSummaryProps {
  mode: QuizMode;
  target: Municipality;
  roundNumber: number;
  guesses: Guess[];
  won: boolean;
  maxTries: number;
  settingsData: SettingsData;
  nextButtonRef: React.RefObject<HTMLButtonElement | null>;
  onNextRound: () => void;
  onCopied: (message: string) => void;
}

export function RoundSummary({
  mode,
  target,
  roundNumber,
  guesses,
  won,
  maxTries,
  settingsData,
  nextButtonRef,
  onNextRound,
  onCopied,
}: RoundSummaryProps) {
  return (
    <div className="space-y-3 animate-reveal">
      <div
        className={`p-3 border-2 ${
          won
            ? "bg-green-50 border-green-600 text-green-900 dark:bg-green-950/50 dark:border-green-700 dark:text-green-100"
            : "bg-slate-100 border-slate-300 text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
        }`}
      >
        <div className="text-xs uppercase font-semibold opacity-75">
          {won ? "Riktig kommune!" : "Riktig svar"}
        </div>
        <div className="text-lg font-extrabold uppercase tracking-wide">
          {target.name}
        </div>
      </div>

      <button
        ref={nextButtonRef}
        type="button"
        onClick={onNextRound}
        className="w-full py-3 px-4 bg-green-600 hover:bg-green-500 active:bg-green-700 text-white font-bold uppercase tracking-wide transition-colors cursor-pointer"
      >
        Neste kommune →
      </button>

      <div className="flex items-center gap-2">
        <ShareResult
          mode={mode}
          roundNumber={roundNumber}
          guesses={guesses}
          won={won}
          maxTries={maxTries}
          settingsData={settingsData}
          onCopied={onCopied}
        />
        <a
          href={`https://www.google.com/maps?q=${encodeURIComponent(
            `${target.name} kommune`,
          )}&hl=no`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 font-semibold text-sm uppercase tracking-wide text-center transition-colors"
        >
          <FontAwesomeIcon icon={faMapLocationDot} />
          <span>Google Maps</span>
        </a>
      </div>
    </div>
  );
}
