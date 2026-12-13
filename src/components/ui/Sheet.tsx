import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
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
 * iOS-artiges Bottom-Sheet: überall nach unten ziehen zum Schließen,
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
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });

  const setOffset = (y: number, animate: boolean) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 380ms var(--ease-ios)" : "none";
    el.style.transform = y ? `translate3d(0, ${y}px, 0)` : "";
  };

  const release = (dy: number, v: number) => {
    const height = panelRef.current?.offsetHeight ?? 600;
    if (dy > height * 0.25 || (dy > 30 && v > 0.5)) {
      setOffset(height, true);
      onOpenChangeRef.current(false);
      // erst nach der Schließ-Animation zurücksetzen, sonst springt das Sheet kurz hoch
      setTimeout(() => setOffset(0, false), 420);
    } else {
      setOffset(0, true);
    }
  };

  /**
   * Das ganze Sheet lässt sich nach unten ziehen: überall, solange der Inhalt
   * ganz oben ist (wie bei iOS). Touch-Events, weil nur damit das native
   * Scrollen sauber unterdrückt werden kann.
   */
  const attachPanel = (el: HTMLDivElement | null) => {
    cleanupRef.current?.();
    cleanupRef.current = null;
    panelRef.current = el;
    if (!el) return;

    let g: { x: number; y: number; lastY: number; lastT: number; v: number; mode: "drag" | "scroll" | null } | null =
      null;

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      g = { x: t.clientX, y: t.clientY, lastY: t.clientY, lastT: e.timeStamp, v: 0, mode: null };
    };

    const onMove = (e: TouchEvent) => {
      if (!g) return;
      const t = e.touches[0];
      const dy = t.clientY - g.y;
      const dx = t.clientX - g.x;
      if (!g.mode) {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        const atTop = (scrollRef.current?.scrollTop ?? 0) <= 0;
        const inScroller = scrollRef.current?.contains(e.target as Node) ?? false;
        g.mode = dy > 0 && Math.abs(dy) > Math.abs(dx) && (!inScroller || atTop) ? "drag" : "scroll";
      }
      if (g.mode !== "drag") return;
      e.preventDefault();
      const dt = Math.max(1, e.timeStamp - g.lastT);
      g.v = (t.clientY - g.lastY) / dt;
      g.lastY = t.clientY;
      g.lastT = e.timeStamp;
      setOffset(Math.max(0, dy), false);
    };

    const onEnd = () => {
      const cur = g;
      g = null;
      if (cur?.mode === "drag") release(cur.lastY - cur.y, cur.v);
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    cleanupRef.current = () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  };

  // Maus (Desktop): an der Kopfzeile ziehen
  const mouse = useRef<{ startY: number; lastY: number; lastT: number; v: number } | null>(null);

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch" || (e.target as HTMLElement).closest("button")) return;
    mouse.current = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    const d = mouse.current;
    if (!d) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    setOffset(Math.max(0, e.clientY - d.startY), false);
  };

  const onPointerUp = (e: PointerEvent) => {
    const d = mouse.current;
    mouse.current = null;
    if (d) release(e.clientY - d.startY, d.v);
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
            ref={attachPanel}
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

            <div ref={scrollRef} className="scroll-contain min-h-0 flex-1 overflow-y-auto">
              {children}
            </div>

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
