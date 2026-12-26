import { ResetDataButton } from "./ResetDataButton";

interface QuizFooterProps {
  remainingInPool: number;
  poolSize: number;
  onResetAll: () => void;
}

export function QuizFooter({
  remainingInPool,
  poolSize,
  onResetAll,
}: QuizFooterProps) {
  return (
    <footer className="mt-8 pt-3 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
      <div>
        {remainingInPool} av {poolSize} kommuner igjen før ny stokking · Basert
        på{" "}
        <a
          href="https://kommundle.no"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-slate-800 dark:hover:text-slate-200"
        >
          Kommundle
        </a>
      </div>
      <div>
        <ResetDataButton onReset={onResetAll} />
      </div>
    </footer>
  );
}
