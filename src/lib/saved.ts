import { useSyncExternalStore } from "react";

// Saved listings are kept on this device until buyer accounts can store them.
const KEY = "pl_saved_listings";
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string {
  if (cache === null) cache = localStorage.getItem(KEY) ?? "[]";
  return cache;
}

export function toggleSaved(id: string) {
  const ids: string[] = JSON.parse(read());
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  cache = JSON.stringify(next);
  localStorage.setItem(KEY, cache);
  listeners.forEach((l) => l());
  return next.includes(id);
}

export function useSavedIds(): string[] {
  const raw = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "[]",
  );
  return JSON.parse(raw);
}
