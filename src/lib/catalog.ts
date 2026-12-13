import type { Country, Priority, Status } from "./types";

/**
 * Räume. `value` ist exakt der String, der in der Datenbank steht – bestehende
 * Einträge (inkl. "➕ Flur") bleiben dadurch unverändert gültig.
 */
export const ROOMS = [
  { name: "Wohnzimmer", emoji: "🛋", value: "🛋 Wohnzimmer" },
  { name: "Küche", emoji: "🍳", value: "🍳 Küche" },
  { name: "Schlafzimmer", emoji: "🛏", value: "🛏 Schlafzimmer" },
  { name: "Bad", emoji: "🚿", value: "🚿 Bad" },
  { name: "Vorraum", emoji: "🚪", value: "🚪 Vorraum" },
  { name: "Abstellraum", emoji: "📦", value: "📦 Abstellraum" },
  { name: "Büro", emoji: "💼", value: "💼 Büro" },
  { name: "Flur", emoji: "➕", value: "➕ Flur" },
  { name: "Waschküche", emoji: "🧺", value: "🧺 Waschküche" },
  { name: "Balkon", emoji: "🌿", value: "🌿 Balkon" },
  { name: "Garten", emoji: "🌳", value: "🌳 Garten" },
] as const;

export const DEFAULT_ROOM = ROOMS[0].value;

export const PRIORITIES: Priority[] = ["P0", "P1", "P2", "P3"];


export const COUNTRIES: { value: Country; flag: string; name: string }[] = [
  { value: "AT", flag: "🇦🇹", name: "Österreich" },
  { value: "XK", flag: "🇽🇰", name: "Kosovo" },
];

export const STATUSES: { value: Status; name: string }[] = [
  { value: "offen", name: "Offen" },
  { value: "gekauft", name: "Gekauft" },
];

/** "🛋 Wohnzimmer" → "Wohnzimmer" (entfernt führende Emojis/Zeichen). */
export function roomName(room: string): string {
  return room.replace(/^[^\p{L}\p{N}]+/u, "").trim() || room.trim();
}

export function roomEmoji(room: string): string {
  const name = roomName(room);
  const known = ROOMS.find((r) => r.name === name);
  if (known) return known.emoji;
  const lead = room.slice(0, room.length - name.length).trim();
  return lead || "🏠";
}

export function countryFlag(country: string): string {
  return COUNTRIES.find((c) => c.value === country)?.flag ?? "🏳️";
}

/** Spaltenreihenfolge der Pivot-Tabelle (wie bisher: P3 → P0). */
export const PIVOT_COLUMNS = ["P3", "P2", "P1", "P0"] as const;
