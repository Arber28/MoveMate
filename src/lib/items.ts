import { roomName } from "./catalog";
import type { Filters, Item } from "./types";

/** Tatsächlicher Betrag: bei gekauften Produkten der bezahlte Preis, sonst der Listenpreis. */
export function effectivePrice(item: Pick<Item, "status" | "price" | "paid_price">): number {
  return item.status === "gekauft" ? item.paid_price ?? item.price : item.price;
}

export function activeFilterCount(f: Filters): number {
  return f.rooms.length + f.priorities.length + f.statuses.length + f.countries.length;
}

export function filterItems(items: Item[], search: string, f: Filters): Item[] {
  const q = search.trim().toLocaleLowerCase("de");

  return items.filter((item) => {
    if (q && !item.title.toLocaleLowerCase("de").includes(q)) return false;
    if (f.priorities.length && !f.priorities.includes(item.priority)) return false;
    if (f.rooms.length && !f.rooms.includes(roomName(item.room))) return false;
    if (f.statuses.length && !f.statuses.includes(item.status)) return false;
    if (f.countries.length && !f.countries.includes(item.country)) return false;
    return true;
  });
}

export type Stats = {
  budget: number;
  spent: number;
  saved: number;
  bought: number;
  open: number;
  total: number;
  progress: number;
};

export function computeStats(items: Item[]): Stats {
  let budget = 0;
  let spent = 0;
  let saved = 0;
  let bought = 0;
  let boughtBudget = 0;

  for (const item of items) {
    budget += item.price;
    if (item.status === "gekauft") {
      bought += 1;
      boughtBudget += item.price;
      spent += item.paid_price ?? item.price;
      if (item.paid_price != null) saved += item.price - item.paid_price;
    }
  }

  const total = items.length;
  return {
    budget,
    spent,
    saved,
    bought,
    open: total - bought,
    total,
    // Fortschritt nach Geld: Anteil des geplanten Budgets, der schon gekauft ist.
    progress: budget <= 0 ? 0 : Math.round((boughtBudget / budget) * 100),
  };
}

export type PivotRow = {
  room: string;
  emoji: string;
  items: Item[];
  byPriority: Record<string, number>;
  total: number;
};

export type Pivot = {
  rows: PivotRow[];
  byPriority: Record<string, number>;
  total: number;
};

/** Räume × Prioritäten, gruppiert nach Raumname (Emoji-Varianten landen in derselben Zeile). */
export function buildPivot(items: Item[], priorities: readonly string[]): Pivot {
  const rows = new Map<string, PivotRow>();
  const byPriority: Record<string, number> = Object.fromEntries(priorities.map((p) => [p, 0]));
  let total = 0;

  for (const item of items) {
    const name = roomName(item.room);
    let row = rows.get(name);
    if (!row) {
      row = {
        room: name,
        emoji: item.room.slice(0, item.room.length - name.length).trim(),
        items: [],
        byPriority: Object.fromEntries(priorities.map((p) => [p, 0])),
        total: 0,
      };
      rows.set(name, row);
    }
    const value = effectivePrice(item);
    row.items.push(item);
    row.total += value;
    total += value;
    if (item.priority in row.byPriority) {
      row.byPriority[item.priority] += value;
      byPriority[item.priority] += value;
    }
  }

  return {
    rows: [...rows.values()].sort((a, b) => b.total - a.total),
    byPriority,
    total,
  };
}
