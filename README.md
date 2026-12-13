# MoveMate

Persönlicher Einkaufsplaner für die neue Wohnung – als iPhone-Web-App (PWA).
Produkte pro Raum mit Priorität (P0–P3), Preis, bezahltem Preis, Kaufort, Status, Bild und Link.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · TanStack Query · Radix Dialog · Supabase (Auth, Tabelle `items`, Storage-Bucket `position-images`) · Vercel

## Entwicklung

```bash
npm install
cp .env.example .env.local   # Supabase-URL und Anon-Key eintragen
npm run dev
```

| Befehl          | Zweck                         |
| --------------- | ----------------------------- |
| `npm run dev`   | Entwicklungsserver            |
| `npm run build` | Typprüfung + Produktions-Build |
| `npm run lint`  | ESLint                        |
| `npm test`      | Unit-Tests (Vitest)           |

## Architektur in Kürze

- **Daten**: Eine einzige Abfrage `items` (nur benötigte Spalten), gemeinsam genutzt von Liste und Pivot über TanStack Query. Der Cache wird in `localStorage` gespeichert → die App startet sofort mit den letzten Daten und aktualisiert still im Hintergrund.
- **Optimistische UI**: Anlegen, Bearbeiten, Status-Wechsel und Löschen sind sofort sichtbar und werden bei einem Fehler automatisch zurückgerollt (`src/hooks/useItems.ts`).
- **Lazy Loading**: Seiten und Formulare sind eigene JS-Chunks; Bibliotheken liegen in separaten, lange cachebaren Dateien. Bilder laden erst, wenn sie sichtbar werden, und werden vor dem Upload auf max. 1600 px verkleinert.
- **Datenbank**: Indizes in `supabase/migrations/` (rein additiv, mehrfach ausführbar).
- **iOS**: Safe Areas, kein Gummiband-Scrollen, kein Zoom (Eingaben ≥ 17 px, `touch-action: manipulation`), native Muster wie große Titel, Bottom-Sheets, Wisch-Aktionen und Action Sheets.

## Datenbank-Migration ausführen

Supabase Dashboard → **SQL Editor** → Inhalt von `supabase/migrations/20261213120000_items_indexes.sql` einfügen → **Run**.
