import {
  Fragment,
  Suspense,
  lazy,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ListFilter, Plus, Search, X, XCircle } from "lucide-react";
import { useAuth } from "../auth/context";
import { useCreateItem, useDeleteItem, useItems, useUpdateItem } from "../hooks/useItems";
import { useStoredState } from "../hooks/useStoredState";
import { countryFlag, roomEmoji } from "../lib/catalog";
import { activeFilterCount, computeStats, filterItems } from "../lib/items";
import { EMPTY_FILTERS, type Filters, type Item, type ItemInput } from "../lib/types";
import { NavBar, NavIconButton } from "../components/NavBar";
import { TabBar, TabBarSpacer } from "../components/TabBar";
import { Summary } from "../components/Summary";
import { ItemRow } from "../components/ItemRow";
import { ImageViewer } from "../components/ImageViewer";
import { ActionSheet } from "../components/ui/ActionSheet";

// Formulare werden erst beim ersten Öffnen geladen.
const loadItemSheet = () => import("../components/ItemSheet");
const ItemSheet = lazy(loadItemSheet);
const FilterSheet = lazy(() => import("../components/FilterSheet"));

function SkeletonRows() {
  return (
    <div className="overflow-hidden rounded-[14px] bg-surface">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-2.5 pl-3 pr-4">
          <div className="skeleton h-6 w-6 rounded-full bg-surface-2" />
          <div className="skeleton h-14 w-14 rounded-[10px] bg-surface-2" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-2/3 rounded bg-surface-2" />
            <div className="skeleton h-3 w-1/3 rounded bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const { session, signOut } = useAuth();
  const { data: items = [], isPending, isError, refetch } = useItems();
  // `mutate` ist stabil → Listenzeilen (memo) rendern nicht unnötig neu.
  const { mutate: createItem } = useCreateItem();
  const { mutate: updateItem } = useUpdateItem();
  const { mutate: deleteItem } = useDeleteItem();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [filters, setFilters] = useStoredState<Filters>("movemate-filters", EMPTY_FILTERS);

  const [editor, setEditor] = useState<{ open: boolean; item: Item | null; key: number }>({
    open: false,
    item: null,
    key: 0,
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterMounted, setFilterMounted] = useState(false);
  const [previewItem, setPreviewItem] = useState<Item | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Item | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const filtered = useMemo(
    () => filterItems(items, deferredSearch, filters),
    [items, deferredSearch, filters],
  );
  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const filterCount = activeFilterCount(filters);
  const isFiltered = filterCount > 0 || deferredSearch.trim() !== "";

  // Formular im Leerlauf vorladen, damit es beim ersten Tippen sofort da ist.
  useEffect(() => {
    const t = setTimeout(() => void loadItemSheet(), 1500);
    return () => clearTimeout(t);
  }, []);

  const openEditor = useCallback((item: Item | null) => {
    if (item && item.id < 0) return; // wird gerade gespeichert
    setEditor((e) => ({ open: true, item, key: e.key + 1 }));
  }, []);

  const preview = useCallback(
    (item: Item) => {
      if (!item.image_url) return openEditor(item);
      setPreviewItem(item);
      setPreviewOpen(true);
    },
    [openEditor],
  );

  const toggleStatus = useCallback(
    (item: Item) => {
      if (item.id < 0) return;
      updateItem({
        id: item.id,
        patch: { status: item.status === "gekauft" ? "offen" : "gekauft" },
      });
    },
    [updateItem],
  );

  const save = (input: ItemInput, id: number | null) => {
    if (id == null) createItem(input);
    else updateItem({ id, patch: input });
  };

  const confirmDelete = useCallback((item: Item) => {
    if (item.id < 0) return;
    setToDelete(item);
    setDeleteOpen(true);
  }, []);

  const removeChip = (group: keyof Filters, v: string) =>
    setFilters({ ...filters, [group]: (filters[group] as string[]).filter((x) => x !== v) });

  const chips: { group: keyof Filters; value: string; label: string }[] = [
    ...filters.rooms.map((v) => ({ group: "rooms" as const, value: v, label: `${roomEmoji(v)} ${v}` })),
    ...filters.priorities.map((v) => ({ group: "priorities" as const, value: v, label: v })),
    ...filters.statuses.map((v) => ({
      group: "statuses" as const,
      value: v,
      label: v === "gekauft" ? "Gekauft" : "Offen",
    })),
    ...filters.countries.map((v) => ({
      group: "countries" as const,
      value: v,
      label: `${countryFlag(v)} ${v === "AT" ? "Österreich" : "Kosovo"}`,
    })),
  ];

  const initial = (session?.user.email ?? "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-dvh">
      <NavBar
        title="MoveMate"
        trailing={
          <NavIconButton label="Produkt hinzufügen" onClick={() => openEditor(null)}>
            <Plus size={26} strokeWidth={2.2} />
          </NavIconButton>
        }
        largeTrailing={
          <button
            type="button"
            aria-label="Konto"
            onClick={() => setAccountOpen(true)}
            className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-[#9b6bff] to-[#6d35e8] text-[15px] font-semibold active:opacity-70"
          >
            {initial}
          </button>
        }
      />

      <main className="mx-auto max-w-xl space-y-4 px-4">
        {/* Suche + Filter */}
        <div className="flex items-center gap-2">
          <label className="flex h-9 flex-1 items-center gap-1.5 rounded-[10px] bg-fill px-2 text-label-2">
            <Search size={17} strokeWidth={2.2} className="shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Suchen"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-label outline-none placeholder:text-label-2 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                aria-label="Suche löschen"
                onClick={() => setSearch("")}
                className="-mr-1 flex h-8 w-8 items-center justify-center"
              >
                <XCircle size={17} className="fill-label-2 text-surface" />
              </button>
            )}
          </label>
          <button
            type="button"
            aria-label="Filter"
            onClick={() => {
              setFilterMounted(true);
              setFilterOpen(true);
            }}
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors active:opacity-60 ${
              filterCount ? "bg-accent text-white" : "bg-fill text-accent-text"
            }`}
          >
            <ListFilter size={19} strokeWidth={2.2} />
            {filterCount > 0 && (
              <span className="tabular absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-accent">
                {filterCount}
              </span>
            )}
          </button>
        </div>

        {chips.length > 0 && (
          <div className="no-scrollbar scroll-contain -mx-4 flex gap-2 overflow-x-auto px-4">
            {chips.map((c) => (
              <button
                key={`${c.group}-${c.value}`}
                type="button"
                onClick={() => removeChip(c.group, c.value)}
                className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-accent-soft pl-3 pr-2 text-[14px] font-medium text-accent-text active:opacity-60"
              >
                {c.label}
                <X size={14} strokeWidth={2.6} />
              </button>
            ))}
          </div>
        )}

        <Summary stats={stats} filtered={isFiltered} />

        {/* Liste */}
        {isPending && items.length === 0 ? (
          <SkeletonRows />
        ) : isError && items.length === 0 ? (
          <div className="rounded-[14px] bg-surface px-6 py-10 text-center">
            <p className="text-[17px] font-semibold">Keine Verbindung</p>
            <p className="mt-1 text-[15px] text-label-2">Die Produkte konnten nicht geladen werden.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 text-[17px] font-semibold text-accent-text active:opacity-40"
            >
              Erneut versuchen
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[14px] bg-surface px-6 py-10 text-center">
            <p className="text-[17px] font-semibold">
              {items.length === 0 ? "Noch keine Produkte" : "Keine Treffer"}
            </p>
            <p className="mt-1 text-[15px] text-label-2">
              {items.length === 0
                ? "Füge dein erstes Produkt für die neue Wohnung hinzu."
                : "Passe die Suche oder die Filter an."}
            </p>
            <button
              type="button"
              onClick={() => {
                if (items.length === 0) openEditor(null);
                else {
                  setSearch("");
                  setFilters(EMPTY_FILTERS);
                }
              }}
              className="mt-4 text-[17px] font-semibold text-accent-text active:opacity-40"
            >
              {items.length === 0 ? "Produkt hinzufügen" : "Filter zurücksetzen"}
            </button>
          </div>
        ) : (
          <section>
            <h2 className="mb-1.5 px-4 text-[13px] uppercase text-label-2">
              {filtered.length} {filtered.length === 1 ? "Produkt" : "Produkte"}
            </h2>
            <div className="overflow-hidden rounded-[14px] bg-surface">
              {filtered.map((item, i) => (
                <Fragment key={item.id}>
                  {i > 0 && <div className="ml-[124px] h-[0.5px] bg-separator" />}
                  <ItemRow
                    item={item}
                    onOpen={openEditor}
                    onPreview={preview}
                    onToggleStatus={toggleStatus}
                    onDelete={confirmDelete}
                  />
                </Fragment>
              ))}
            </div>
            <p className="mt-2 px-4 text-[13px] text-label-2">
              Tippen zum Bearbeiten · nach links wischen für mehr
            </p>
          </section>
        )}

        <TabBarSpacer />
      </main>

      <TabBar />

      {editor.key > 0 && (
        <Suspense fallback={null}>
          <ItemSheet
            key={editor.key}
            open={editor.open}
            item={editor.item}
            onOpenChange={(open) => setEditor((e) => ({ ...e, open }))}
            onSave={save}
            onDelete={(item) => {
              setEditor((e) => ({ ...e, open: false }));
              confirmDelete(item);
            }}
          />
        </Suspense>
      )}

      {filterMounted && (
        <Suspense fallback={null}>
          <FilterSheet
            open={filterOpen}
            onOpenChange={setFilterOpen}
            value={filters}
            onChange={setFilters}
            resultCount={filtered.length}
          />
        </Suspense>
      )}

      <ImageViewer
        open={previewOpen}
        src={previewItem?.image_url || null}
        title={previewItem?.title ?? ""}
        onClose={() => setPreviewOpen(false)}
      />

      <ActionSheet
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`„${toDelete?.title ?? ""}“ löschen?`}
        message="Das Produkt wird dauerhaft entfernt."
        confirmLabel="Löschen"
        destructive
        onConfirm={() => toDelete && deleteItem(toDelete.id)}
      />

      <ActionSheet
        open={accountOpen}
        onOpenChange={setAccountOpen}
        title={session?.user.email ?? "Konto"}
        confirmLabel="Abmelden"
        destructive
        onConfirm={() => void signOut()}
      />
    </div>
  );
}

