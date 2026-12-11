"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { BoardPost, ManualStage, UserPipeline, Visit } from "@/lib/types";

/**
 * Tiny persisted set store (localStorage + cross-tab sync). Backs "saved" and
 * "compare" until there is a real backend; components only see the hooks.
 */
function createPersistedSet(key: string, limit = Infinity) {
  const EMPTY: readonly string[] = [];
  let cache: readonly string[] | null = null;
  let seed: readonly string[] = EMPTY;
  const listeners = new Set<() => void>();

  const read = (): readonly string[] => {
    if (cache) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as string[]) : seed;
    } catch {
      cache = seed;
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
    /** Server-side starting value, used until this device writes its own. */
    setSeed: (next: readonly string[]) => {
      seed = next;
      cache = null;
      listeners.forEach((l) => l());
    },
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

/**
 * Persisted string-keyed record (localStorage + cross-tab sync), seeded from
 * the server until this device writes its own copy.
 */
function createPersistedRecord<T>(key: string) {
  const EMPTY: Readonly<Record<string, T>> = {};
  let cache: Readonly<Record<string, T>> | null = null;
  let seed: Readonly<Record<string, T>> = EMPTY;
  const listeners = new Set<() => void>();

  const read = (): Readonly<Record<string, T>> => {
    if (cache) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as Record<string, T>) : seed;
    } catch {
      cache = seed;
    }
    return cache;
  };
  const write = (next: Readonly<Record<string, T>>) => {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or disabled: keep the in-memory value.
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
    read,
    serverSnapshot: () => EMPTY,
    set: (id: string, value: T | undefined) => {
      const next = { ...read() };
      if (value === undefined) delete next[id];
      else next[id] = value;
      write(next);
    },
    setSeed: (next: Readonly<Record<string, T>>) => {
      seed = next;
      cache = null;
      listeners.forEach((l) => l());
    },
  };
}

const notesStore = createPersistedRecord<string>("roomproof:notes");
const stagesStore = createPersistedRecord<ManualStage>("roomproof:stages");
const visitsStore = createPersistedRecord<Visit>("roomproof:visits");

/** Starts this device from the student's server-side shortlist (only where it has no copy of its own). */
export function seedPipeline(pipeline: UserPipeline) {
  savedStore.setSeed(pipeline.savedIds);
  notesStore.setSeed(pipeline.notes);
  stagesStore.setSeed(pipeline.stages);
  visitsStore.setSeed(Object.fromEntries(pipeline.visits.map((v) => [v.listingId, v])));
}

function useRecord<T>(store: ReturnType<typeof createPersistedRecord<T>>) {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

/** Private notes per listing ("Ask about inverter backup"). */
const setNote = (id: string, note: string) => notesStore.set(id, note || undefined);

export function useNotes(): [Readonly<Record<string, string>>, (id: string, note: string) => void] {
  return [useRecord(notesStore), setNote];
}

export function useStages(): Readonly<Record<string, ManualStage>> {
  return useRecord(stagesStore);
}

export function setStage(id: string, stage: ManualStage | undefined) {
  stagesStore.set(id, stage);
}

export function useVisits(): Readonly<Record<string, Visit>> {
  return useRecord(visitsStore);
}

/** Creates the visit from `fallback` if there is none yet, then applies `patch`. */
export function updateVisit(fallback: Visit, patch: Partial<Omit<Visit, "listingId">>) {
  const current = visitsStore.read()[fallback.listingId] ?? fallback;
  visitsStore.set(fallback.listingId, { ...current, ...patch });
}

/* ------------------------------------------------------------------ */
/* Community: this device's board posts, helpful votes, settings        */
/* ------------------------------------------------------------------ */

const postsStore = createPersistedRecord<BoardPost>("roomproof:posts");
const helpfulStore = createPersistedSet("roomproof:helpful");
const prefsStore = createPersistedRecord<boolean>("roomproof:prefs");

/** Posts this student published from this device (the mock server keeps none). */
export function useMyPosts(): Readonly<Record<string, BoardPost>> {
  return useRecord(postsStore);
}

export function addMyPost(post: BoardPost) {
  postsStore.set(post.id, post);
}

export function removeMyPost(id: string) {
  postsStore.set(id, undefined);
}

/** Reviews this student marked helpful. */
export function useHelpful() {
  return useSyncExternalStore(helpfulStore.subscribe, helpfulStore.getSnapshot, helpfulStore.getServerSnapshot);
}

export function toggleHelpful(id: string) {
  helpfulStore.toggle(id);
}

export type Preference = "vacancyAlerts";

const PREF_DEFAULTS: Record<Preference, boolean> = { vacancyAlerts: true };

export function usePreference(pref: Preference): [boolean, (next: boolean) => void] {
  const prefs = useRecord(prefsStore);
  const set = useCallback((next: boolean) => prefsStore.set(pref, next), [pref]);
  return [prefs[pref] ?? PREF_DEFAULTS[pref], set];
}
