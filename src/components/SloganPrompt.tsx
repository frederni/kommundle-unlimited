import { useMemo } from "react";
import {
  getSloganForMunicipality,
  redactSloganSegments,
} from "../domain/slogans";
import type { Municipality } from "../domain/types";

interface SloganPromptProps {
  municipality: Municipality;
  gameEnded: boolean;
}

export function SloganPrompt({ municipality, gameEnded }: SloganPromptProps) {
  const slogan = useMemo(
    () => getSloganForMunicipality(municipality),
    [municipality],
  );

  const segments = useMemo(
    () => redactSloganSegments(slogan, municipality.name),
    [slogan, municipality.name],
  );

  const wasRedacted = useMemo(
    () => segments.some((segment) => segment.redacted),
    [segments],
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[14rem] px-3 py-4">
      <blockquote className="text-center text-2xl sm:text-3xl font-bold italic leading-snug text-slate-900 dark:text-slate-50">
        «
        {segments.map((segment, index) => {
          const segmentKey = `${index}-${segment.redacted ? "r" : "p"}-${segment.text}`;
          if (!segment.redacted) {
            return <span key={segmentKey}>{segment.text}</span>;
          }

          if (gameEnded) {
            return (
              <span
                key={segmentKey}
                className="not-italic inline-block px-1.5 py-0.5 mx-0.5 bg-green-100 dark:bg-green-900/60 text-green-800 dark:text-green-200 animate-reveal"
              >
                {segment.text}
              </span>
            );
          }

          return (
            <span
              key={segmentKey}
              title="Kommunenavn sladdet"
              className="not-italic inline-block align-baseline mx-0.5 px-2 bg-slate-900 dark:bg-slate-200 text-slate-900 dark:text-slate-200 select-none"
            >
              <span className="sr-only">sladdet kommunenavn</span>
              <span aria-hidden="true">
                {"█".repeat(Math.max(4, segment.text.length))}
              </span>
            </span>
          );
        })}
        »
      </blockquote>

      {wasRedacted && !gameEnded && (
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Kommunenavn sladdet
        </div>
      )}
    </div>
  );
}
