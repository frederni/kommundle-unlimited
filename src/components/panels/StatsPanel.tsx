import { formatDistance } from "../../domain/geography";
import type { StatsData } from "../../domain/types";
import { Modal } from "./Modal";

interface StatsPanelProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  stats: StatsData;
  distanceUnit: "km" | "miles";
  onReset: () => void;
}

export function StatsPanel({
  title,
  isOpen,
  onClose,
  stats,
  distanceUnit,
  onReset,
}: StatsPanelProps) {
  const winPercent =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(...Object.values(stats.guessDistribution), 1);
  const avgBestDistance =
    stats.played > 0 ? stats.bestDistanceSum / stats.played : 0;

  return (
    <Modal title={`Statistikk · ${title}`} isOpen={isOpen} onClose={onClose}>
      <div className="grid grid-cols-4 gap-2 text-center mb-6">
        <StatTile value={stats.played} label="Spilt" />
        <StatTile value={`${winPercent}%`} label="Seier" />
        <StatTile value={stats.currentStreak} label="Rekke" />
        <StatTile value={stats.maxStreak} label="Beste rekke" />
      </div>

      <div className="mb-5">
        <h3 className="text-base font-bold mb-2">Fordeling av forsøk</h3>
        <ul className="space-y-1.5">
          {([1, 2, 3, 4, 5, 6] as const).map((attempt) => {
            const count = stats.guessDistribution[attempt];
            const widthPct = Math.max(
              count > 0 ? 10 : 0,
              Math.round((count / maxDist) * 100),
            );
            return (
              <li key={attempt} className="flex items-center gap-2 text-sm">
                <span className="w-4 font-bold text-right">{attempt}</span>
                <div className="flex-1 bg-slate-100 dark:bg-slate-800 overflow-hidden h-6 flex items-center">
                  <div
                    className={`h-full flex items-center justify-end px-2 font-bold text-xs transition-all ${
                      count > 0
                        ? "bg-green-600 text-white"
                        : "bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                    style={{ width: count > 0 ? `${widthPct}%` : "2rem" }}
                  >
                    {count}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {stats.played > 0 && (
        <div className="text-center py-3 mb-4 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
          <div className="text-2xl font-bold">
            {formatDistance(avgBestDistance, distanceUnit)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Gjennomsnittlig beste avstand
          </div>
        </div>
      )}

      {stats.played > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
          >
            Nullstill statistikk for dette spillet
          </button>
        </div>
      )}
    </Modal>
  );
}

function StatTile({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="p-2 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}
