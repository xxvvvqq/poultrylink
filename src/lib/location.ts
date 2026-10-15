import { useSyncExternalStore } from "react";
import { DEFAULT_LOCATION } from "@/lib/marketplace";

// The shopper's chosen location is shared across the homepage, marketplace
// and farms pages, and remembered on this device.
const KEY = "pl_location";
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string {
  if (cache === null) cache = localStorage.getItem(KEY) ?? DEFAULT_LOCATION;
  return cache;
}

export function setLocation(location: string) {
  // Guard against the stray empty change Radix Select fires during hydration.
  if (!location) return;
  cache = location;
  localStorage.setItem(KEY, location);
  listeners.forEach((l) => l());
}

export function useLocation(): string {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => DEFAULT_LOCATION,
  );
}
