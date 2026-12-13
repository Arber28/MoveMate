import { useRef, type PointerEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** linke/rechte Aktion in der Kopfzeile (iOS: "Abbrechen" / "Fertig") */
  leading?: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** "large" = fast Vollbild, "auto" = Höhe nach Inhalt */
  size?: "large" | "auto";
};

/**
 * iOS-artiges Bottom-Sheet: Griff oben, nach unten ziehen zum Schließen,
 * Hintergrund gesperrt, Inhalt scrollt nur innerhalb des Sheets.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  leading,
  trailing,
  children,
  footer,
  size = "large",
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; lastY: number; lastT: number; v: number } | null>(null);

  const setOffset = (y: number, animate: boolean) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 380ms var(--ease-ios)" : "none";
    el.style.transform = y ? `translate3d(0, ${y}px, 0)` : "";
  };

  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    // nach oben leicht gebremst, nach unten 1:1
    setOffset(dy > 0 ? dy : dy / 6, false);
  };

  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dy = e.clientY - d.startY;
    const height = panelRef.current?.offsetHeight ?? 600;
    if (dy > height * 0.3 || (dy > 40 && d.v > 0.6)) {
      setOffset(height, true);
      onOpenChange(false);
      // erst nach der Schließ-Animation zurücksetzen, sonst springt das Sheet kurz hoch
      setTimeout(() => setOffset(0, false), 420);
    } else {
      setOffset(0, true);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[150] bg-black/55" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="sheet-content fixed inset-x-0 bottom-0 z-[160] mx-auto max-w-xl outline-none"
        >
          <div
            ref={panelRef}
            className="flex flex-col overflow-hidden rounded-t-[14px] bg-surface shadow-[0_-10px_40px_rgb(0_0_0/0.45)]"
            style={{
              maxHeight: "calc(100dvh - env(safe-area-inset-top) - 10px)",
              height: size === "large" ? "calc(100dvh - env(safe-area-inset-top) - 10px)" : undefined,
            }}
          >
            <div
              className="shrink-0 touch-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <div className="flex justify-center pt-[5px]">
                <div className="h-[5px] w-9 rounded-full bg-label-3" />
              </div>
              <div className="grid h-12 grid-cols-[1fr_auto_1fr] items-center px-4">
                <div className="justify-self-start">{leading}</div>
                <Dialog.Title className="truncate text-[17px] font-semibold">{title}</Dialog.Title>
                <div className="justify-self-end">{trailing}</div>
              </div>
            </div>

            <div className="scroll-contain min-h-0 flex-1 overflow-y-auto">{children}</div>

            {footer && <div className="shrink-0 hairline-t pb-safe">{footer}</div>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SheetTextButton({
  children,
  onClick,
  bold,
  disabled,
  type = "button",
  form,
}: {
  children: ReactNode;
  onClick?: () => void;
  bold?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  form?: string;
}) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={disabled}
      className={`-mx-2 rounded-lg px-2 py-1.5 text-[17px] text-accent-text transition-opacity active:opacity-40 disabled:text-label-3 ${
        bold ? "font-semibold" : ""
      }`}
    >
      {children}
    </button>
  );
}
