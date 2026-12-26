import { useState } from "react";
import { Modal } from "./panels/Modal";

interface ResetDataButtonProps {
  onReset: () => void;
}

export function ResetDataButton({ onReset }: ResetDataButtonProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirm = () => {
    onReset();
    setConfirmOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="underline hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
      >
        Nullstill spilldata
      </button>

      <Modal
        title="Nullstill spilldata"
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
      >
        <p className="text-slate-700 dark:text-slate-300 mb-5">
          Vil du nullstille all spillhistorikk og statistikk for alle spill?
          Dette kan ikke angres.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="px-4 py-2 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer"
          >
            Avbryt
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 active:bg-red-700 text-white text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer"
          >
            Nullstill alt
          </button>
        </div>
      </Modal>
    </>
  );
}
