import type React from "react";
import type { Guess, SettingsData } from "../domain/types";
import { GuessRow } from "./GuessRow";

interface GuessesProps {
  rowCount: number;
  guesses: Guess[];
  settingsData: SettingsData;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  staticDisplay?: boolean;
}

export function Guesses({
  rowCount,
  guesses,
  settingsData,
  inputRef,
  staticDisplay = false,
}: GuessesProps) {
  const rowSlots = Array.from({ length: rowCount }, (_, i) => i);

  return (
    <div className="grid grid-cols-7 gap-1.5 text-center">
      {rowSlots.map((slot) => (
        <GuessRow
          key={`row-${slot}`}
          guess={guesses[slot]}
          settingsData={settingsData}
          inputRef={inputRef}
          staticDisplay={staticDisplay}
        />
      ))}
    </div>
  );
}
