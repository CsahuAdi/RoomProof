"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny persisted set store (localStorage + cross-tab sync). Backs "saved" and
 * "compare" until there is a real backend; components only see the hooks.
 */
function createPersistedSet(key: string, limit = Infinity) {
  const EMPTY: readonly string[] = [];
  let cache: readonly string[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): readonly string[] => {
    if (cache) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as string[]) : EMPTY;
    } catch {
      cache = EMPTY;
    }
    return cache;
  };

  const write = (next: readonly string[]) => {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or disabled (private mode): keep the in-memory value.
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      cache = null;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    subscribe,
    getSnapshot: read,
    getServerSnapshot: () => EMPTY,
    has: (id: string) => read().includes(id),
    /** Returns false when the set is full and `id` could not be added. */
    toggle: (id: string): boolean => {
      const current = read();
      if (current.includes(id)) {
        write(current.filter((x) => x !== id));
        return true;
      }
      if (current.length >= limit) return false;
      write([...current, id]);
      return true;
    },
    remove: (id: string) => write(read().filter((x) => x !== id)),
    clear: () => write(EMPTY),
  };
}

export const COMPARE_LIMIT = 3;

const savedStore = createPersistedSet("roomproof:saved");
const compareStore = createPersistedSet("roomproof:compare", COMPARE_LIMIT);

function useSetStore(store: ReturnType<typeof createPersistedSet>) {
  const ids = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, has, toggle: store.toggle, remove: store.remove, clear: store.clear };
}

export function useSaved() {
  return useSetStore(savedStore);
}

export function useCompare() {
  return useSetStore(compareStore);
}
