const eur = new Intl.NumberFormat("de-AT", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const eurWhole = new Intl.NumberFormat("de-AT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

// de-DE für Tabellen: Tausenderpunkt ("1.250") statt schmalem Leerzeichen.
const eurRound = new Intl.NumberFormat("de-DE", {
  maximumFractionDigits: 0,
});

/** "€ 1.299" bei ganzen Beträgen, sonst "€ 12,50". */
export const formatEuro = (value: number) =>
  Number.isInteger(Math.round(value * 100) / 100) ? eurWhole.format(value) : eur.format(value);

/** Kompakt für Tabellen: "1.250" (ohne Nachkommastellen, ohne Symbol). */
export const formatEuroShort = (value: number) => eurRound.format(value);

/**
 * Liest Preise wie "12,50", "12.50", "1.250,00" oder "€ 99".
 * Gibt `null` zurück, wenn nichts Sinnvolles eingegeben wurde.
 */
export function parsePrice(input: string): number | null {
  let s = input.replace(/[^\d.,-]/g, "").trim();
  if (!s) return null;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");

  if (lastComma > -1 && lastDot > -1) {
    // Das letzte Trennzeichen ist das Dezimaltrennzeichen.
    const decimal = lastComma > lastDot ? "," : ".";
    const thousands = decimal === "," ? "." : ",";
    s = s.split(thousands).join("").replace(decimal, ".");
  } else if (lastComma > -1) {
    s = s.replace(/,/g, ".");
  }

  // Punkte ohne Komma als Tausendertrennzeichen: "1.250.000" oder "1.250"
  // (deutsche Schreibweise); "12.50" bleibt 12,5.
  if ((s.match(/\./g) ?? []).length > 1 || /^\d{1,3}\.\d{3}$/.test(s)) {
    s = s.replace(/\./g, "");
  }

  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

/** Zahl → Eingabetext im deutschen Format ("12,5"). */
export function priceToInput(value: number | null | undefined): string {
  if (value == null || value === 0) return "";
  return String(value).replace(".", ",");
}

/** Mehrere Links stehen zeilenweise im Textfeld `link` (abwärtskompatibel). */
export function splitLinks(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function joinLinks(links: string[]): string {
  return links
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}
