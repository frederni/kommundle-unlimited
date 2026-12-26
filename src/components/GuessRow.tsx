import { faArrowUp } from "@fortawesome/free-solid-svg-icons/faArrowUp";
import { faCheck } from "@fortawesome/free-solid-svg-icons/faCheck";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  computeProximityPercent,
  DIRECTION_DEGREES,
  formatDistance,
  generateSquareCharacters,
} from "../domain/geography";
import type { Guess, SettingsData } from "../domain/types";

const SQUARE_DELAY_MS = 180;
const SQUARE_SLOTS = [0, 1, 2, 3, 4] as const;
type AnimationState = "EMPTY" | "RUNNING" | "ENDED";

interface GuessRowProps {
  guess?: Guess;
  settingsData: SettingsData;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  staticDisplay?: boolean;
}

export function GuessRow({
  guess,
  settingsData,
  inputRef,
  staticDisplay = false,
}: GuessRowProps) {
  const { distanceUnit, theme } = settingsData;
  const proximity = guess != null ? computeProximityPercent(guess.distance) : 0;
  const squares = generateSquareCharacters(proximity, theme);

  const prevGuessCodeRef = useRef<string | undefined>(guess?.code);
  const [animationState, setAnimationState] = useState<AnimationState>(() => {
    if (!guess) return "EMPTY";
    return "ENDED";
  });

  useEffect(() => {
    if (!guess) {
      prevGuessCodeRef.current = undefined;
      setAnimationState("EMPTY");
      return;
    }

    if (staticDisplay) {
      prevGuessCodeRef.current = guess.code;
      setAnimationState("ENDED");
      return;
    }

    // Only animate when a brand-new guess arrives in this slot
    if (prevGuessCodeRef.current !== guess.code) {
      prevGuessCodeRef.current = guess.code;
      setAnimationState("RUNNING");
      const timer = window.setTimeout(() => {
        setAnimationState("ENDED");
      }, SQUARE_DELAY_MS * 6);
      return () => window.clearTimeout(timer);
    }
  }, [guess, staticDisplay]);

  if (animationState === "EMPTY" || !guess) {
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fokuser skrivefelt"
        onClick={() => inputRef?.current?.focus()}
        className="col-span-7 h-9 bg-slate-200 dark:bg-slate-800 cursor-text"
      />
    );
  }

  if (animationState === "RUNNING") {
    return (
      <>
        <div className="col-span-6 h-9 flex items-center justify-evenly border-2 border-slate-300 dark:border-slate-700 text-xl">
          {SQUARE_SLOTS.map((slot) => (
            <span
              key={slot}
              className="opacity-0 animate-reveal"
              style={{ animationDelay: `${SQUARE_DELAY_MS * slot}ms` }}
            >
              {squares[slot]}
            </span>
          ))}
        </div>
        <div className="col-span-1 h-9 flex items-center justify-center border-2 border-slate-300 dark:border-slate-700 font-semibold text-sm animate-reveal">
          {proximity}%
        </div>
      </>
    );
  }

  const isWin = guess.distance === 0;

  return (
    <>
      <div
        className={`col-span-3 h-9 px-2 flex items-center justify-center border-2 text-xs sm:text-sm font-semibold animate-reveal ${
          isWin
            ? "border-green-600 bg-green-50 text-green-900 dark:bg-green-950/60 dark:text-green-100"
            : "border-slate-300 dark:border-slate-700"
        }`}
        title={guess.name}
      >
        <span className="truncate uppercase">{guess.name}</span>
      </div>
      <div
        className={`col-span-2 h-9 px-1 flex items-center justify-center border-2 text-xs sm:text-sm font-medium animate-reveal ${
          isWin
            ? "border-green-600 bg-green-50 text-green-900 dark:bg-green-950/60 dark:text-green-100"
            : "border-slate-300 dark:border-slate-700"
        }`}
      >
        {formatDistance(guess.distance, distanceUnit)}
      </div>
      <div
        className={`col-span-1 h-9 flex items-center justify-center border-2 text-sm animate-reveal ${
          isWin
            ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
            : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
        }`}
        title={isWin ? "Riktig!" : `Retning: ${guess.direction}`}
      >
        {isWin ? (
          <FontAwesomeIcon icon={faCheck} />
        ) : (
          <FontAwesomeIcon
            icon={faArrowUp}
            style={{
              transform: `rotate(${DIRECTION_DEGREES[guess.direction]}deg)`,
            }}
          />
        )}
      </div>
      <div
        className={`col-span-1 h-9 flex items-center justify-center border-2 text-xs sm:text-sm font-bold animate-reveal animate-pop ${
          isWin
            ? "border-green-600 bg-green-600 text-white"
            : "border-slate-300 dark:border-slate-700"
        }`}
      >
        {proximity}%
      </div>
    </>
  );
}
