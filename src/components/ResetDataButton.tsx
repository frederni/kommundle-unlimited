interface ResetDataButtonProps {
  onReset: () => void;
}

const RESET_CONFIRM_MESSAGE =
  "Vil du nullstille all spillhistorikk og statistikk for alle spill?";

export function ResetDataButton({ onReset }: ResetDataButtonProps) {
  const handleClick = () => {
    if (window.confirm(RESET_CONFIRM_MESSAGE)) {
      onReset();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="underline hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
    >
      Nullstill spilldata
    </button>
  );
}
