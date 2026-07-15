import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "../../lib/utils";

export interface Toast {
  id: number;
  message: string;
  tone: "success" | "error";
}

/** File de toasts locale au dashboard, sans dépendance. */
export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const pushToast = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, tone }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return { toasts, pushToast };
}

export function ToastViewport({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.p
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            className={cn(
              "flex w-full max-w-md items-start gap-2.5 rounded-2xl border p-4 text-sm font-medium shadow-xl",
              toast.tone === "success"
                ? "border-success/30 bg-dark-card text-white"
                : "border-danger/40 bg-dark-card text-white",
            )}
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            )}
            {toast.message}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
