import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import { useEffect, useId, useRef } from "react";

interface ModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ title, isOpen, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (isOpen) {
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
      className="m-auto p-0 w-[calc(100%-2rem)] max-w-lg max-h-[85vh] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-2 border-slate-300 dark:border-slate-700 shadow-2xl backdrop:bg-slate-950/60"
    >
      {isOpen && (
        <div className="max-h-[85vh] overflow-y-auto p-5">
          <header className="flex items-center justify-between border-b-2 border-slate-200 dark:border-slate-700 pb-3 mb-4">
            <h2
              id={titleId}
              className="text-xl font-bold uppercase tracking-wide"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Lukk"
              className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </header>
          <div className="text-sm leading-relaxed">{children}</div>
        </div>
      )}
    </dialog>
  );
}
