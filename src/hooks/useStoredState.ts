import { useEffect, useState } from "react";

/** useState, der den Wert in localStorage behält (z. B. aktive Filter). */
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? ({ ...initial, ...JSON.parse(raw) } as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Speicher voll / privat – egal */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
