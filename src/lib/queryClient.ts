import { QueryClient } from "@tanstack/react-query";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

const DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Daten gelten 30 s als frisch; danach wird im Hintergrund still aktualisiert.
      staleTime: 30_000,
      // Im Speicher/LocalStorage bis zu 7 Tage behalten → App startet sofort mit Daten.
      gcTime: 7 * DAY,
      retry: 2,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const persister = createSyncStoragePersister({
  storage: typeof window !== "undefined" ? window.localStorage : undefined,
  key: "movemate-cache",
  throttleTime: 1000,
});

/** Erhöhen, wenn sich die Datenform ändert – alter Cache wird dann verworfen. */
export const CACHE_BUSTER = "v2";
export const CACHE_MAX_AGE = 7 * DAY;
