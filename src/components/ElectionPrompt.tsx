import { useEffect, useMemo, useState } from "react";
import {
  type ElectionPartyResult,
  getPartyColor,
  loadElectionResults,
} from "../domain/elections";
import type { Municipality } from "../domain/types";

interface ElectionPromptProps {
  municipality: Municipality;
}

export function ElectionPrompt({ municipality }: ElectionPromptProps) {
  const [results, setResults] = useState<ElectionPartyResult[] | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setResults(null);
    setHasError(false);

    loadElectionResults(municipality.code)
      .then((rows) => {
        if (!cancelled) {
          setResults(rows.slice(0, 6));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [municipality.code]);

  const maxPercent = useMemo(
    () => Math.max(...(results ?? []).map((r) => r.percentValue), 1),
    [results],
  );

  return (
    <div className="flex flex-col justify-center min-h-[14rem] py-2">
      <div className="text-center text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
        Stortingsvalget 2025 · 6 største partier
      </div>
      <div className="border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
        {hasError ? (
          <div className="min-h-[11.5rem] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
            Kunne ikke laste valgresultater.
          </div>
        ) : results === null ? (
          <div
            className="min-h-[11.5rem] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400"
            aria-live="polite"
          >
            Laster valgresultater...
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {results.map((row) => {
                const color = getPartyColor(row.party);
                const barWidth = Math.max(
                  4,
                  Math.round((row.percentValue / maxPercent) * 100),
                );

                return (
                  <tr key={row.party}>
                    <td className="py-1.5 pl-3 pr-2 font-medium text-slate-900 dark:text-slate-100 w-[56%]">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block w-2.5 h-2.5 shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate">{row.party}</span>
                      </div>
                    </td>
                    <td className="py-1.5 px-2 w-[26%]">
                      <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-1.5 pl-1 pr-3 text-right font-semibold tabular-nums text-slate-800 dark:text-slate-100 w-[18%]">
                      {row.percent} %
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
