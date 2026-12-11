"use client";

import { useCallback, useSyncExternalStore } from "react";
import { flash } from "@/lib/flash";
import type { ManualStage, ViewerState, Visit } from "@/lib/types";
import {
  syncHelpful,
  syncNote,
  syncSaved,
  syncStage,
  syncVacancyAlerts,
  syncVisit,
  type SyncResult,
} from "@/lib/user-actions";

/**
 * Device stores. The screen reads and writes these synchronously; changes to
 * the student's own data are then sent to the server (`user-actions.ts`).
 * localStorage keeps a copy so the PWA can show the shortlist offline, and
 * `seedViewer` replaces it with the server's state on every full render of
 * the app shell. Compare is device-only.
 */

const PREFIX = "roomproof:";

function createPersisted<T>(name: string, empty: T) {
  const key = PREFIX + name;
  let cache: T | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const read = (): T => {
    if (cache !== null) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T) : empty;
    } catch {
      cache = empty;
    }
    return cache;
  };

  const write = (next: T) => {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or disabled (private mode): keep the in-memory value.
    }
    emit();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key && e.key !== null) return;
      cache = null;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  /** Drops the in-memory copy (after localStorage was cleared). */
  const forget = () => {
    cache = null;
    emit();
  };

  return { name, read, write, subscribe, forget, serverSnapshot: () => empty };
}

const EMPTY_LIST: readonly string[] = [];

function createPersistedSet(name: string, limit = Infinity) {
  const store = createPersisted<readonly string[]>(name, EMPTY_LIST);
  return {
    ...store,
    has: (id: string) => store.read().includes(id),
    /** Adds or removes `id`. Returns false when the set is full and `id` could not be added. */
    set: (id: string, on: boolean): boolean => {
      const current = store.read();
      if (current.includes(id) === on) return true;
      if (!on) {
        store.write(current.filter((x) => x !== id));
        return true;
      }
      if (current.length >= limit) return false;
      store.write([...current, id]);
      return true;
    },
    clear: () => store.write(EMPTY_LIST),
  };
}

function createPersistedRecord<T>(name: string) {
  const store = createPersisted<Readonly<Record<string, T>>>(name, {});
  return {
    ...store,
    set: (id: string, value: T | undefined) => {
      const next = { ...store.read() };
      if (value === undefined) delete next[id];
      else next[id] = value;
      store.write(next);
    },
  };
}

type PersistedSet = ReturnType<typeof createPersistedSet>;
type PersistedRecord<T> = ReturnType<typeof createPersistedRecord<T>>;

/* ------------------------------------------------------------------ */
/* Sending changes                                                      */
/* ------------------------------------------------------------------ */

const OFFLINE = "You're offline, so that change wasn't saved. Try again when you're connected.";

/** Changes not yet confirmed by the server, per "store:id". Seeding keeps the device's value for these. */
const inFlight = new Map<string, number>();
const bump = (key: string, by: 1 | -1) => {
  const next = (inFlight.get(key) ?? 0) + by;
  if (next > 0) inFlight.set(key, next);
  else inFlight.delete(key);
};
/** Server time of the last confirmed write per "store:id". */
const confirmedAt = new Map<string, number>();

/** True when the device's value is newer than a server snapshot taken at `asOf`. */
const deviceWins = (store: string, id: string, asOf: number) => {
  const key = `${store}:${id}`;
  return inFlight.has(key) || (confirmedAt.get(key) ?? 0) >= asOf;
};

async function send(key: string, run: () => Promise<SyncResult>): Promise<SyncResult> {
  bump(key, 1);
  try {
    const result = await run();
    if (result.ok) confirmedAt.set(key, Math.max(confirmedAt.get(key) ?? 0, result.at));
    return result;
  } catch {
    return { ok: false, error: OFFLINE };
  } finally {
    bump(key, -1);
  }
}

/** Sends now; on failure puts the old value back (unless it has changed again since) and says why. */
function sendOrRevert(key: string, run: () => Promise<SyncResult>, stillOurs: () => boolean, revert: () => void) {
  void send(key, run).then((result) => {
    if (result.ok) return;
    if (stillOurs()) revert();
    flash(result.error);
  });
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

/** Sends the latest value once typing pauses. A failure keeps the text on screen and says so. */
function sendLater(key: string, run: () => Promise<SyncResult>, delay = 700) {
  const existing = timers.get(key);
  if (existing) clearTimeout(existing);
  else bump(key, 1);
  timers.set(
    key,
    setTimeout(() => {
      timers.delete(key);
      void send(key, run).then((result) => {
        if (!result.ok) flash(result.error);
      });
      bump(key, -1);
    }, delay),
  );
}

/* ------------------------------------------------------------------ */
/* Saved                                                                */
/* ------------------------------------------------------------------ */

export const COMPARE_LIMIT = 3;

const savedStore = createPersistedSet("saved");
const compareStore = createPersistedSet("compare", COMPARE_LIMIT);

function useIds(store: PersistedSet) {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

function toggleSaved(id: string) {
  const on = !savedStore.has(id);
  savedStore.set(id, on);
  sendOrRevert(
    `saved:${id}`,
    () => syncSaved(id, on),
    () => savedStore.has(id) === on,
    () => savedStore.set(id, !on),
  );
}

export function useSaved() {
  const ids = useIds(savedStore);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, has, toggle: toggleSaved };
}

/* ------------------------------------------------------------------ */
/* Compare (this device only)                                           */
/* ------------------------------------------------------------------ */

const toggleCompare = (id: string) => compareStore.set(id, !compareStore.has(id));
const removeCompare = (id: string) => void compareStore.set(id, false);

export function useCompare() {
  const ids = useIds(compareStore);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  /** `toggle` returns false when Compare is full. */
  return { ids, has, toggle: toggleCompare, remove: removeCompare, clear: compareStore.clear };
}

const compareNote = createPersisted<string>("compare-note", "");

/** The student's free-text note about the current comparison. */
export function useCompareNote(): [string, (next: string) => void] {
  const note = useSyncExternalStore(compareNote.subscribe, compareNote.read, compareNote.serverSnapshot);
  return [note, compareNote.write];
}

/**
 * A listing the student tried to add while Compare was full. Compare shows a
 * notice and swaps it in as soon as a slot frees up.
 */
const PENDING_KEY = `${PREFIX}compare-pending`;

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
  if (!compareStore.set(id, true)) setPendingCompare(id);
}

/* ------------------------------------------------------------------ */
/* Notes, stages, visits                                                */
/* ------------------------------------------------------------------ */

const notesStore = createPersistedRecord<string>("notes");
const stagesStore = createPersistedRecord<ManualStage>("stages");
const visitsStore = createPersistedRecord<Visit>("visits");

function useRecord<T>(store: PersistedRecord<T>) {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

/** Private notes per listing ("Ask about inverter backup"). */
const setNote = (id: string, note: string) => {
  notesStore.set(id, note || undefined);
  sendLater(`notes:${id}`, () => syncNote(id, notesStore.read()[id] ?? ""));
};

export function useNotes(): [Readonly<Record<string, string>>, (id: string, note: string) => void] {
  return [useRecord(notesStore), setNote];
}

export function useStages(): Readonly<Record<string, ManualStage>> {
  return useRecord(stagesStore);
}

export function setStage(id: string, stage: ManualStage | undefined) {
  const before = stagesStore.read()[id];
  stagesStore.set(id, stage);
  sendOrRevert(
    `stages:${id}`,
    () => syncStage(id, stage ?? null),
    () => stagesStore.read()[id] === stage,
    () => stagesStore.set(id, before),
  );
}

export function useVisits(): Readonly<Record<string, Visit>> {
  return useRecord(visitsStore);
}

/** Creates the visit from `fallback` if there is none yet, then applies `patch`. */
export function updateVisit(fallback: Visit, patch: Partial<Omit<Visit, "listingId">>) {
  const id = fallback.listingId;
  const current = visitsStore.read()[id] ?? fallback;
  visitsStore.set(id, { ...current, ...patch });
  sendLater(`visits:${id}`, async () => {
    const visit = visitsStore.read()[id];
    return visit ? syncVisit(visit) : { ok: true, at: 0 };
  });
}

/* ------------------------------------------------------------------ */
/* Helpful votes and settings                                           */
/* ------------------------------------------------------------------ */

const helpfulStore = createPersistedSet("helpful");

/** Reviews this student marked helpful. */
export function useHelpful() {
  return useIds(helpfulStore);
}

export function toggleHelpful(id: string) {
  const on = !helpfulStore.has(id);
  helpfulStore.set(id, on);
  sendOrRevert(
    `helpful:${id}`,
    () => syncHelpful(id, on),
    () => helpfulStore.has(id) === on,
    () => helpfulStore.set(id, !on),
  );
}

export type Preference = "vacancyAlerts";

const prefsStore = createPersistedRecord<boolean>("prefs");
const PREF_DEFAULTS: Record<Preference, boolean> = { vacancyAlerts: true };
const PREF_SYNC: Record<Preference, (on: boolean) => Promise<SyncResult>> = { vacancyAlerts: syncVacancyAlerts };

export function usePreference(pref: Preference): [boolean, (next: boolean) => void] {
  const prefs = useRecord(prefsStore);
  const set = useCallback(
    (next: boolean) => {
      const before = prefsStore.read()[pref];
      prefsStore.set(pref, next);
      sendOrRevert(
        `prefs:${pref}`,
        () => PREF_SYNC[pref](next),
        () => prefsStore.read()[pref] === next,
        () => prefsStore.set(pref, before),
      );
    },
    [pref],
  );
  return [prefs[pref] ?? PREF_DEFAULTS[pref], set];
}

/* ------------------------------------------------------------------ */
/* Unread messages (in memory; the server's count arrives with the shell) */
/* ------------------------------------------------------------------ */

let unread = 0;
const unreadListeners = new Set<() => void>();

export function setUnreadMessages(next: number) {
  if (next === unread) return;
  unread = next;
  unreadListeners.forEach((l) => l());
}

export function useUnreadMessages(): number {
  return useSyncExternalStore(
    (l) => {
      unreadListeners.add(l);
      return () => unreadListeners.delete(l);
    },
    () => unread,
    () => 0,
  );
}

/* ------------------------------------------------------------------ */
/* Seeding from the server, signing out                                 */
/* ------------------------------------------------------------------ */

const OWNER_KEY = `${PREFIX}owner`;

/**
 * Server ids, except where this device changed an id after the snapshot (a
 * change still on its way, or confirmed later): the device's answer stands there.
 */
function mergeSet(store: PersistedSet, serverIds: readonly string[], asOf: number) {
  const local = store.read();
  const keep = (id: string) => (deviceWins(store.name, id, asOf) ? local.includes(id) : serverIds.includes(id));
  const next = [...serverIds.filter(keep), ...local.filter((id) => !serverIds.includes(id) && keep(id))];
  if (next.length !== local.length || next.some((id, i) => id !== local[i])) store.write(next);
}

function mergeRecord<T>(store: PersistedRecord<T>, server: Readonly<Record<string, T>>, asOf: number) {
  const local = store.read();
  const next: Record<string, T> = {};
  for (const id of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const value = deviceWins(store.name, id, asOf) ? local[id] : server[id];
    if (value !== undefined) next[id] = value;
  }
  if (JSON.stringify(next) !== JSON.stringify(local)) store.write(next);
}

/** Makes this device mirror the signed-in student's server-side state. */
export function seedViewer(state: ViewerState) {
  let owner: string | null = null;
  try {
    owner = window.localStorage.getItem(OWNER_KEY);
  } catch {
    // Storage disabled: nothing of another student's can be on this device.
  }
  if (owner !== state.userId) {
    // Another student's data is on this device: drop it. With no owner yet (first
    // load, or after sign-out already cleared), keep what this session just did.
    if (owner !== null) clearDeviceData();
    try {
      window.localStorage.setItem(OWNER_KEY, state.userId);
    } catch {
      // Ignore.
    }
  }
  const { pipeline, asOf } = state;
  mergeSet(savedStore, pipeline.savedIds, asOf);
  mergeRecord(notesStore, pipeline.notes, asOf);
  mergeRecord(stagesStore, pipeline.stages, asOf);
  mergeRecord(visitsStore, Object.fromEntries(pipeline.visits.map((v) => [v.listingId, v])), asOf);
  mergeSet(helpfulStore, state.helpfulIds, asOf);
  mergeRecord(prefsStore, state.preferences, asOf);
  setUnreadMessages(state.unreadMessages);
}

const ALL_STORES = [savedStore, compareStore, compareNote, notesStore, stagesStore, visitsStore, helpfulStore, prefsStore];

/** Removes everything RoomProof keeps on this device (on sign-out, or when another student signs in). */
export function clearDeviceData() {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
  inFlight.clear();
  confirmedAt.clear();
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith(PREFIX)) window.localStorage.removeItem(key);
    }
    window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // Storage disabled: only the in-memory copies exist.
  }
  ALL_STORES.forEach((store) => store.forget());
  setUnreadMessages(0);
}
