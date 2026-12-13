-- MoveMate: Indizes für die Tabelle public.items
-- ------------------------------------------------------------------
-- Rein additiv: legt nur Indizes an, ändert/löscht keine Daten oder Spalten.
-- Kann gefahrlos mehrfach ausgeführt werden (IF NOT EXISTS).
-- Ausführen: Supabase Dashboard → SQL Editor → einfügen → Run.

-- 1) Die App lädt die Liste immer mit ORDER BY created_at DESC.
--    Ohne Index muss Postgres bei jedem Laden die ganze Tabelle sortieren.
create index if not exists items_created_at_idx
  on public.items (created_at desc);

-- 2) Falls die Tabelle eine user_id-Spalte hat (typisch für Row Level Security
--    mit auth.uid() = user_id), filtert jede Abfrage danach. Dann hilft ein
--    kombinierter Index für "meine Produkte, neueste zuerst".
--    Existiert die Spalte nicht, passiert hier nichts.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'items' and column_name = 'user_id'
  ) then
    execute 'create index if not exists items_user_id_created_at_idx
               on public.items (user_id, created_at desc)';
  end if;
end $$;

-- Statistiken aktualisieren, damit der Planer die neuen Indizes sofort nutzt.
analyze public.items;

-- Bewusst KEINE Indizes auf room / priority / status / country:
-- Gefiltert wird im Browser auf bereits geladenen Daten (eine Abfrage pro Sitzung),
-- solche Indizes würden nur Schreibzugriffe verlangsamen.
