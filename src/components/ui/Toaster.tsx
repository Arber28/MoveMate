import { useSyncExternalStore } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { dismiss, toastStore } from "./toast";

export function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[300] flex flex-col items-center gap-2 px-4"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 8px)" }}
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismiss(t.id)}
          className="toast-enter glass pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full px-4 py-2.5 text-[15px] font-medium shadow-[0_8px_30px_rgb(0_0_0/0.5)] ring-[0.5px] ring-white/10"
        >
          {t.tone === "error" ? (
            <CircleAlert size={18} className="shrink-0 text-red" />
          ) : (
            <CircleCheck size={18} className="shrink-0 text-green" />
          )}
          <span className="text-left">{t.text}</span>
        </button>
      ))}
    </div>
  );
}
