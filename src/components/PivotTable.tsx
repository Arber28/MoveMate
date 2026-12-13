import { Fragment, useState } from "react";
import { ChevronRight } from "lucide-react";
import { formatEuroShort } from "../lib/format";
import { effectivePrice, type Pivot } from "../lib/items";
import { PIVOT_COLUMNS } from "../lib/catalog";


function Cell({ value, strong }: { value: number; strong?: boolean }) {
  return (
    <td className={`tabular px-1 py-2.5 text-right ${strong ? "font-semibold" : ""}`}>
      {value > 0 ? formatEuroShort(value) : <span className="text-label-3">–</span>}
    </td>
  );
}

export function PivotTable({ pivot }: { pivot: Pivot }) {
  const [open, setOpen] = useState<string[]>([]);

  const toggle = (room: string) =>
    setOpen((o) => (o.includes(room) ? o.filter((r) => r !== room) : [...o, room]));

  if (pivot.rows.length === 0) {
    return (
      <div className="rounded-[14px] bg-surface px-6 py-10 text-center text-[15px] text-label-2">
        Keine Produkte in dieser Ansicht.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[14px] bg-surface">
      <table className="w-full table-fixed border-collapse text-[13px]">
        <colgroup>
          <col />
          {PIVOT_COLUMNS.map((p) => (
            <col key={p} className="w-[12%]" />
          ))}
          <col className="w-[16%]" />
        </colgroup>
        <thead>
          <tr className="hairline-b text-[12px] font-semibold uppercase text-label-2">
            <th className="py-2.5 pl-3 text-left font-semibold">Raum</th>
            {PIVOT_COLUMNS.map((p) => (
              <th key={p} className="px-1 py-2.5 text-right font-semibold">
                {p}
              </th>
            ))}
            <th className="py-2.5 pl-1 pr-3 text-right font-semibold">€</th>
          </tr>
        </thead>

        <tbody>
          {pivot.rows.map((row) => {
            const isOpen = open.includes(row.room);
            return (
              <Fragment key={row.room}>
                <tr
                  onClick={() => toggle(row.room)}
                  aria-expanded={isOpen}
                  className="hairline-b cursor-pointer active:bg-surface-2"
                >
                  <td className="py-2.5 pl-2">
                    <div className="flex min-w-0 items-center gap-1">
                      <ChevronRight
                        size={14}
                        strokeWidth={2.6}
                        className={`shrink-0 text-label-3 transition-transform duration-200 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                      <span className="line-clamp-2 break-words font-medium leading-[17px]">
                        {row.emoji} {row.room}
                      </span>
                    </div>
                  </td>
                  {PIVOT_COLUMNS.map((p) => (
                    <Cell key={p} value={row.byPriority[p]} />
                  ))}
                  <td className="tabular py-2.5 pl-1 pr-3 text-right font-semibold text-accent-text">
                    {formatEuroShort(row.total)}
                  </td>
                </tr>

                {isOpen &&
                  row.items.map((item) => {
                    const v = effectivePrice(item);
                    return (
                      <tr key={item.id} className="hairline-b bg-black/25 text-label-2">
                        <td className="py-2 pl-7 pr-1">
                          <span className="line-clamp-2 break-words leading-[17px]">{item.title}</span>
                        </td>
                        {PIVOT_COLUMNS.map((p) => (
                          <td key={p} className="tabular px-1 py-2 text-right">
                            {item.priority === p ? formatEuroShort(v) : ""}
                          </td>
                        ))}
                        <td className="tabular py-2 pl-1 pr-3 text-right">{formatEuroShort(v)}</td>
                      </tr>
                    );
                  })}
              </Fragment>
            );
          })}
        </tbody>

        <tfoot>
          <tr className="bg-surface-2/60 font-semibold">
            <td className="py-3 pl-3">Gesamt</td>
            {PIVOT_COLUMNS.map((p) => (
              <Cell key={p} value={pivot.byPriority[p]} strong />
            ))}
            <td className="tabular py-3 pl-1 pr-3 text-right font-bold text-accent-text">
              {formatEuroShort(pivot.total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
