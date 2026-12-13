import { useMemo } from "react";
import { useItems } from "../hooks/useItems";
import { useStoredState } from "../hooks/useStoredState";
import { formatEuro } from "../lib/format";
import { buildPivot } from "../lib/items";
import { NavBar } from "../components/NavBar";
import { TabBar, TabBarSpacer } from "../components/TabBar";
import { PivotTable } from "../components/PivotTable";
import { PIVOT_COLUMNS } from "../lib/catalog";
import { Segmented } from "../components/ui/Segmented";

type View = "offen" | "gekauft" | "alle";

export default function Pivot() {
  // Gleicher Cache wie die Liste → kein zweiter Request beim Tab-Wechsel.
  const { data: items = [], isPending } = useItems();
  const [{ view }, setState] = useStoredState<{ view: View }>("movemate-pivot", { view: "offen" });

  const pivot = useMemo(
    () =>
      buildPivot(
        view === "alle" ? items : items.filter((i) => i.status === view),
        PIVOT_COLUMNS,
      ),
    [items, view],
  );

  const count = pivot.rows.reduce((n, r) => n + r.items.length, 0);

  return (
    <div className="min-h-dvh">
      <NavBar title="Pivot" />

      <main className="mx-auto max-w-xl space-y-4 px-4">
        <Segmented<View>
          ariaLabel="Ansicht"
          value={view}
          onChange={(v) => setState({ view: v })}
          options={[
            { value: "offen", label: "Offen" },
            { value: "gekauft", label: "Gekauft" },
            { value: "alle", label: "Alle" },
          ]}
        />

        <div className="flex items-baseline justify-between px-1">
          <p className="text-[13px] uppercase text-label-2">
            {count} {count === 1 ? "Produkt" : "Produkte"} · Räume × Priorität
          </p>
          <p className="tabular text-[15px] font-semibold">{formatEuro(pivot.total)}</p>
        </div>

        {isPending && items.length === 0 ? (
          <div className="skeleton h-64 rounded-[14px] bg-surface" />
        ) : (
          <PivotTable pivot={pivot} />
        )}

        <p className="px-4 text-[13px] text-label-2">
          {view === "offen"
            ? "Geplante Preise der offenen Produkte."
            : view === "gekauft"
              ? "Tatsächlich bezahlte Beträge (sonst Listenpreis)."
              : "Offen zum Listenpreis, gekauft zum bezahlten Betrag."}{" "}
          Tippe auf einen Raum für die einzelnen Produkte.
        </p>

        <TabBarSpacer />
      </main>

      <TabBar />
    </div>
  );
}
