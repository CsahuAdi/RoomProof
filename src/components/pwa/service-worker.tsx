"use client";

import { useEffect } from "react";

/** Registers /sw.js in production builds (a dev-mode worker would cache stale bundles). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Registration failure only disables offline support; the app keeps working.
    });
  }, []);
  return null;
}
