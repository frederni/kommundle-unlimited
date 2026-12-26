import { faCopy } from "@fortawesome/free-solid-svg-icons/faCopy";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useMemo } from "react";
import { MAX_TRY_COUNT } from "../domain/game";
import {
  computeProximityPercent,
  generateSquareCharacters,
} from "../domain/geography";
import { getQuizConfig, type QuizMode } from "../domain/quizzes";
import type { Guess, SettingsData } from "../domain/types";

interface ShareResultProps {
  mode: QuizMode;
  roundNumber: number;
  guesses: Guess[];
  won: boolean;
  maxTries?: number;
  settingsData: SettingsData;
  onCopied: (message: string) => void;
}

export function ShareResult({
  mode,
  roundNumber,
  guesses,
  won,
  maxTries = MAX_TRY_COUNT,
  settingsData,
  onCopied,
}: ShareResultProps) {
  const shareTag = getQuizConfig(mode).shareTag;

  const shareText = useMemo(() => {
    const score = won ? `${guesses.length}/${maxTries}` : `X/${maxTries}`;
    const title = `#${shareTag} Runde #${roundNumber} ${score}`;
    const rows = guesses
      .map((g) => {
        const proximity = computeProximityPercent(g.distance);
        return generateSquareCharacters(proximity, settingsData.theme).join("");
      })
      .join("\n");

    const url = typeof window !== "undefined" ? window.location.href : "";
    return [title, rows, url].filter(Boolean).join("\n");
  }, [guesses, maxTries, roundNumber, settingsData.theme, shareTag, won]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      onCopied("Resultatet ble kopiert til utklippstavlen!");
    } catch {
      onCopied("Kunne ikke kopiere automatisk.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 font-semibold text-sm uppercase tracking-wide transition-colors cursor-pointer"
    >
      <FontAwesomeIcon icon={faCopy} />
      <span>Del resultat</span>
    </button>
  );
}
