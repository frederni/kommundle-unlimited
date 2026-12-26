import { useEffect } from "react";

export interface ToastMessage {
  id: number;
  text: string;
  tone: "info" | "success" | "error";
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 2400);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const toneStyles: Record<ToastMessage["tone"], string> = {
    info: "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900",
    success: "bg-green-600 text-white",
    error: "bg-red-600 text-white",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 pointer-events-none"
    >
      <div
        className={`px-4 py-2 shadow-lg font-semibold text-sm text-center animate-reveal ${toneStyles[toast.tone]}`}
      >
        {toast.text}
      </div>
    </div>
  );
}
