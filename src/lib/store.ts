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

/** Plain persisted string (localStorage), same subscribe model as the sets above. */
function createPersistedText(key: string) {
  let cache: string | null = null;
  const listeners = new Set<() => void>();
  const read = () => {
    if (cache !== null) return cache;
    try {
      cache = window.localStorage.getItem(key) ?? "";
    } catch {
      cache = "";
    }
    return cache;
  };
  const write = (next: string) => {
    cache = next;
    try {
      if (next) window.localStorage.setItem(key, next);
      else window.localStorage.removeItem(key);
    } catch {
      // Storage disabled: keep the in-memory value.
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return { subscribe, read, write };
}

const compareNote = createPersistedText("roomproof:compare-note");

/** The student's free-text note about the current comparison. */
export function useCompareNote(): [string, (next: string) => void] {
  const note = useSyncExternalStore(compareNote.subscribe, compareNote.read, () => "");
  return [note, compareNote.write];
}

/**
 * A listing the student tried to add while Compare was full. Compare shows a
 * notice and swaps it in as soon as a slot frees up.
 */
const PENDING_KEY = "roomproof:compare-pending";

export function setPendingCompare(id: string) {
  try {
    window.sessionStorage.setItem(PENDING_KEY, id);
  } catch {
    // Ignore: the notice is a nicety.
  }
}

export function readPendingCompare(): string | null {
  try {
    return window.sessionStorage.getItem(PENDING_KEY);
  } catch {
    return null;
  }
}

export function clearPendingCompare() {
  try {
    window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // Ignore.
  }
}

/** Adds `id` to Compare if there is room; otherwise remembers it as pending. */
export function addToCompare(id: string) {
  if (compareStore.has(id)) return;
  if (!compareStore.toggle(id)) setPendingCompare(id);
}
