import { faChartSimple } from "@fortawesome/free-solid-svg-icons/faChartSimple";
import { faCircleQuestion } from "@fortawesome/free-solid-svg-icons/faCircleQuestion";
import { faGear } from "@fortawesome/free-solid-svg-icons/faGear";
import { faHouse } from "@fortawesome/free-solid-svg-icons/faHouse";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  type AppRoute,
  getQuizConfig,
  getRouteHash,
  type QuizMode,
} from "../domain/quizzes";

interface QuizHeaderProps {
  mode: QuizMode;
  roundNumber: number;
  currentStreak: number;
  navigate: (route: AppRoute) => void;
  onOpenInfo: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

function BrandLogo({ mode }: { mode: QuizMode }) {
  if (mode === "kommunevapen") {
    return (
      <span>
        KOMMUND<span className="text-green-600">L</span>E
      </span>
    );
  }
  if (mode === "slagord") {
    return (
      <span>
        SLAGORD<span className="text-green-600">L</span>E
      </span>
    );
  }
  return (
    <span>
      <span style={{ color: "#EB4040" }}>V</span>
      <span style={{ color: "#E11926" }}>A</span>
      <span style={{ color: "#347103" }}>L</span>
      <span style={{ color: "#00853D" }}>G</span>
      <span style={{ color: "#5B9BD5" }}>L</span>
      <span style={{ color: "#004F80" }}>E</span>
    </span>
  );
}

export function QuizHeader({
  mode,
  roundNumber,
  currentStreak,
  navigate,
  onOpenInfo,
  onOpenStats,
  onOpenSettings,
}: QuizHeaderProps) {
  const config = getQuizConfig(mode);
  const prevConfig = getQuizConfig(config.prevRoute);
  const nextConfig = getQuizConfig(config.nextRoute);

  return (
    <header className="border-b-2 border-slate-900 dark:border-slate-200 py-2.5 flex items-center justify-between gap-2">
      <div className="flex flex-col items-start gap-1.5 leading-none">
        <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
          <a
            href={getRouteHash("home")}
            onClick={(e) => {
              e.preventDefault();
              navigate("home");
            }}
            title="Alle spill"
            aria-label="Alle spill"
            className="text-base hover:text-green-600 dark:hover:text-green-400"
          >
            <FontAwesomeIcon icon={faHouse} />
          </a>
          <button
            type="button"
            onClick={onOpenInfo}
            title="Spillemåte"
            aria-label="Spillemåte"
            className="text-base hover:text-green-600 dark:hover:text-green-400 cursor-pointer"
          >
            <FontAwesomeIcon icon={faCircleQuestion} />
          </button>
        </div>
        <a
          href={getRouteHash(prevConfig.mode)}
          onClick={(e) => {
            e.preventDefault();
            navigate(prevConfig.mode);
          }}
          title={`Spill ${prevConfig.title}`}
          className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 whitespace-nowrap"
        >
          ← {prevConfig.title}
        </a>
      </div>

      <div className="text-center">
        <a
          href={getRouteHash("home")}
          onClick={(e) => {
            e.preventDefault();
            navigate("home");
          }}
          title="Til forsiden"
          className="hover:opacity-85"
        >
          <h1 className="text-[clamp(1.25rem,5.5vw,1.9rem)] font-extrabold uppercase tracking-wide leading-tight whitespace-nowrap">
            <BrandLogo mode={mode} />
          </h1>
        </a>
        <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Runde #{roundNumber}</span>
          {currentStreak > 0 && (
            <>
              <span>·</span>
              <span>Rekke: {currentStreak}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 leading-none">
        <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
          <button
            type="button"
            onClick={onOpenStats}
            title="Statistikk"
            aria-label="Statistikk"
            className="text-base hover:text-green-600 dark:hover:text-green-400 cursor-pointer"
          >
            <FontAwesomeIcon icon={faChartSimple} />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            title="Innstillinger"
            aria-label="Innstillinger"
            className="text-base hover:text-green-600 dark:hover:text-green-400 cursor-pointer"
          >
            <FontAwesomeIcon icon={faGear} />
          </button>
        </div>
        <a
          href={getRouteHash(nextConfig.mode)}
          onClick={(e) => {
            e.preventDefault();
            navigate(nextConfig.mode);
          }}
          title={`Spill ${nextConfig.title}`}
          className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 whitespace-nowrap"
        >
          {nextConfig.title} →
        </a>
      </div>
    </header>
  );
}
