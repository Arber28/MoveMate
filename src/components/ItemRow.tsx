import { memo, useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, RotateCcw, Trash2 } from "lucide-react";
import { countryFlag, roomEmoji, roomName } from "../lib/catalog";
import { formatEuro } from "../lib/format";
import { effectivePrice } from "../lib/items";
import type { Item } from "../lib/types";
import { Thumb } from "./Thumb";

const ACTION_WIDTH = 74;
const ACTIONS_TOTAL = ACTION_WIDTH * 2;

type Props = {
  item: Item;
  onOpen: (item: Item) => void;
  onPreview: (item: Item) => void;
  onToggleStatus: (item: Item) => void;
  onDelete: (item: Item) => void;
};

/**
 * Listenzeile: Tippen = bearbeiten, Bild = Vorschau, Kreis = gekauft/offen,
 * nach links wischen = Status / Löschen (wie in iOS Mail/Erinnerungen).
 */
export const ItemRow = memo(function ItemRow({
  item,
  onOpen,
  onPreview,
  onToggleStatus,
  onDelete,
}: Props) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; base: number; axis: "x" | "y" | null } | null>(
    null,
  );
  const suppressClick = useRef(false);

  const bought = item.status === "gekauft";
  const pending = item.id < 0;

  // Offene Wisch-Aktionen schließen, sobald woanders hingetippt wird.
  useEffect(() => {
    if (offset === 0) return;
    const close = (e: Event) => {
      if (!rowRef.current?.contains(e.target as Node)) setOffset(0);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [offset]);

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gesture.current = { x: e.clientX, y: e.clientY, base: offset, axis: null };
  };

  const onPointerMove = (e: PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (g.axis === "x") {
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }
    }
    if (g.axis !== "x") return;
    let next = g.base + dx;
    if (next > 0) next = next / 4; // Widerstand nach rechts
    if (next < -ACTIONS_TOTAL) next = -ACTIONS_TOTAL + (next + ACTIONS_TOTAL) / 3;
    setOffset(next);
  };

  const onPointerUp = () => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.axis !== "x") return;
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
    setDragging(false);
    setOffset((o) => (o < -ACTIONS_TOTAL / 2 ? -ACTIONS_TOTAL : 0));
  };

  const guard = (fn: () => void) => () => {
    if (suppressClick.current) return;
    if (offset !== 0) {
      setOffset(0);
      return;
    }
    fn();
  };

  return (
    <div ref={rowRef} className="relative overflow-hidden">
      {/* Aktionen hinter der Zeile (nur sichtbar, solange gewischt wird) */}
      <div
        className={`absolute inset-y-0 right-0 flex ${offset === 0 && !dragging ? "invisible" : ""}`}
        aria-hidden={offset === 0}
      >
        <button
          type="button"
          tabIndex={offset === 0 ? -1 : 0}
          onClick={() => {
            setOffset(0);
            onToggleStatus(item);
          }}
          className={`flex flex-col items-center justify-center gap-1 text-[13px] font-medium text-white ${
            bought ? "bg-orange" : "bg-green"
          }`}
          style={{ width: ACTION_WIDTH }}
        >
          {bought ? <RotateCcw size={20} /> : <Check size={22} />}
          {bought ? "Offen" : "Gekauft"}
        </button>
        <button
          type="button"
          tabIndex={offset === 0 ? -1 : 0}
          onClick={() => {
            setOffset(0);
            onDelete(item);
          }}
          className="flex flex-col items-center justify-center gap-1 bg-red text-[13px] font-medium text-white"
          style={{ width: ACTION_WIDTH }}
        >
          <Trash2 size={20} />
          Löschen
        </button>
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative flex touch-pan-y items-center gap-3 bg-surface py-2.5 pl-3 pr-4 active:bg-surface-2"
        style={{
          transform: `translate3d(${offset}px,0,0)`,
          transition: dragging ? "none" : "transform 380ms var(--ease-ios)",
          opacity: pending ? 0.6 : 1,
        }}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={bought}
          aria-label={bought ? "Als offen markieren" : "Als gekauft markieren"}
          onClick={guard(() => onToggleStatus(item))}
          className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center"
        >
          <span
            className={`flex h-[24px] w-[24px] items-center justify-center rounded-full transition-all duration-200 ${
              bought ? "bg-green" : "ring-[1.5px] ring-label-3 ring-inset"
            }`}
          >
            {bought && <Check size={15} strokeWidth={3.2} className="text-black" />}
          </span>
        </button>

        <button
          type="button"
          aria-label={`Bild von ${item.title} vergrößern`}
          onClick={guard(() => onPreview(item))}
          className="shrink-0 rounded-[10px]"
        >
          <Thumb src={item.image_url} alt={item.title} size={56} />
        </button>

        <button
          type="button"
          onClick={guard(() => onOpen(item))}
          className="flex min-w-0 flex-1 items-center gap-2 self-stretch text-left"
        >
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 break-words text-[17px] font-medium leading-[22px]">{item.title}</p>
            <p className="mt-0.5 truncate text-[14px] text-label-2">
              {roomEmoji(item.room)} {roomName(item.room)} · {countryFlag(item.country)}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span
              className={`tabular text-[16px] font-semibold ${bought ? "text-green" : "text-label"}`}
            >
              {formatEuro(effectivePrice(item))}
            </span>
            <span className="rounded-[5px] bg-accent-soft px-1.5 py-[1px] text-[12px] font-semibold text-accent-text">
              {item.priority}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
});
