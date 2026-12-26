import { useCallback, useRef, useState } from "react";
import type { ToastMessage } from "../components/Toast";

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const nextIdRef = useRef(0);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      nextIdRef.current += 1;
      setToast({ id: nextIdRef.current, text, tone });
    },
    [],
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return { toast, showToast, dismissToast };
}
