import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createItem, deleteItem, fetchItems, updateItem } from "../lib/api";
import { itemsKey } from "../lib/queryKeys";
import type { Item, ItemInput } from "../lib/types";
import { toast } from "../components/ui/toast";

export function useItems() {
  return useQuery({ queryKey: itemsKey, queryFn: fetchItems });
}

type Snapshot = { previous?: Item[] };

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "Unbekannter Fehler";
}

let tempId = -1;

/** Neues Produkt – erscheint sofort in der Liste, wird im Hintergrund gespeichert. */
export function useCreateItem() {
  const qc = useQueryClient();

  return useMutation<Item, unknown, ItemInput, Snapshot & { id: number }>({
    mutationFn: createItem,
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const previous = qc.getQueryData<Item[]>(itemsKey);
      const id = tempId--;
      const optimistic: Item = { ...input, id, created_at: new Date().toISOString() };
      qc.setQueryData<Item[]>(itemsKey, (old = []) => [optimistic, ...old]);
      return { previous, id };
    },
    onSuccess: (saved, _input, ctx) => {
      qc.setQueryData<Item[]>(itemsKey, (old = []) =>
        old.map((i) => (i.id === ctx?.id ? saved : i)),
      );
    },
    onError: (error, _input, ctx) => {
      qc.setQueryData(itemsKey, ctx?.previous);
      toast.error(`Speichern fehlgeschlagen: ${errorMessage(error)}`);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: itemsKey }),
  });
}

/** Bearbeiten (auch Status-Wechsel) – sofort sichtbar, bei Fehler zurückgerollt. */
export function useUpdateItem() {
  const qc = useQueryClient();

  return useMutation<Item, unknown, { id: number; patch: Partial<ItemInput> }, Snapshot>({
    mutationFn: ({ id, patch }) => updateItem(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const previous = qc.getQueryData<Item[]>(itemsKey);
      qc.setQueryData<Item[]>(itemsKey, (old = []) =>
        old.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      );
      return { previous };
    },
    onSuccess: (saved) => {
      qc.setQueryData<Item[]>(itemsKey, (old = []) =>
        old.map((i) => (i.id === saved.id ? saved : i)),
      );
    },
    onError: (error, _vars, ctx) => {
      qc.setQueryData(itemsKey, ctx?.previous);
      toast.error(`Änderung nicht gespeichert: ${errorMessage(error)}`);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: itemsKey }),
  });
}

/** Löschen – verschwindet sofort, kommt bei Fehler zurück. */
export function useDeleteItem() {
  const qc = useQueryClient();

  return useMutation<void, unknown, number, Snapshot>({
    mutationFn: deleteItem,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const previous = qc.getQueryData<Item[]>(itemsKey);
      qc.setQueryData<Item[]>(itemsKey, (old = []) => old.filter((i) => i.id !== id));
      return { previous };
    },
    onError: (error, _id, ctx) => {
      qc.setQueryData(itemsKey, ctx?.previous);
      toast.error(`Löschen fehlgeschlagen: ${errorMessage(error)}`);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: itemsKey }),
  });
}
