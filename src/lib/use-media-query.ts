"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Matches a media query; returns `false` during SSR and hydration, then the live value. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Tailwind `lg` breakpoint (64rem). */
export const LG_QUERY = "(min-width: 64rem)";
