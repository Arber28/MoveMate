import { memo, useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Trash2 } from "lucide-react";
import { countryFlag, roomEmoji, roomName } from "../lib/catalog";
import { formatEuro } from "../lib/format";
import { effectivePrice } from "../lib/items";
import type { Item } from "../lib/types";
import { Thumb } from "./Thumb";

const ACTION_WIDTH = 84;
const ACTIONS_TOTAL = ACTION_WIDTH;

type Props = {
  item: Item;
  onOpen: (item: Item) => void;
  onPreview: (item: Item) => void;
  onDelete: (item: Item) => void;
};

/**
 * Listenzeile: Tippen = bearbeiten, Bild = Vorschau,
 * nach links wischen = Löschen (wie in iOS Mail).
 */
export const ItemRow = memo(function ItemRow({
  item,
  onOpen,
  onPreview,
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
        className="relative flex touch-pan-y items-center gap-3 bg-surface py-3 pl-3 pr-4 active:bg-surface-2"
        style={{
          transform: `translate3d(${offset}px,0,0)`,
          transition: dragging ? "none" : "transform 380ms var(--ease-ios)",
          opacity: pending ? 0.6 : 1,
        }}
      >
        <button
          type="button"
          aria-label={`Bild von ${item.title} vergrößern`}
          onClick={guard(() => onPreview(item))}
          className="shrink-0 rounded-[10px]"
        >
          <Thumb src={item.image_url} alt={item.title} size={60} />
        </button>

        <button
          type="button"
          onClick={guard(() => onOpen(item))}
          className="flex min-w-0 flex-1 items-stretch gap-3 self-stretch text-left"
        >
          {/* Mitte: Name, darunter Priorität · Raum · Land */}
          <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
            <p className="truncate text-[17px] font-semibold leading-[22px]">{item.title}</p>
            <div className="flex min-w-0 items-center gap-1.5 text-[14px] text-label-2">
              <span className="w-[26px] shrink-0 rounded-[5px] bg-accent-soft py-[1px] text-center text-[12px] font-semibold text-accent-text">
                {item.priority}
              </span>
              <span className="truncate">
                {roomEmoji(item.room)} {roomName(item.room)}
              </span>
              <span className="shrink-0">{countryFlag(item.country)}</span>
            </div>
          </div>

          {/* Rechts: Preis oben, Status unten – immer an derselben Stelle */}
          <div className="flex w-[92px] shrink-0 flex-col items-end justify-between py-1">
            <span className={`tabular text-[17px] font-semibold leading-[22px] ${bought ? "text-green" : "text-label"}`}>
              {formatEuro(effectivePrice(item))}
            </span>
            <span
              className={`flex h-[22px] w-[78px] items-center justify-center gap-0.5 rounded-full text-[12px] font-semibold ${
                bought ? "bg-green/15 text-green" : "bg-orange/15 text-orange"
              }`}
            >
              {bought && <Check size={12} strokeWidth={3.2} />}
              {bought ? "Gekauft" : "Offen"}
            </span>
          </div>
        </button>

      </div>
    </div>
  );
});
