"use client";

import { useSyncExternalStore } from "react";

/**
 * One-shot confirmation shown after a flow hands back to another screen
 * ("Report sent"). Lives in memory: it only needs to survive a client navigation.
 */
let message: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function flash(next: string) {
  message = next;
  emit();
}

export function dismissFlash() {
  message = null;
  emit();
}

export function useFlash(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => message,
    () => null,
  );
}
