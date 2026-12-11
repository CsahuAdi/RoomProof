"use client";

import { useOffline } from "next/offline";

/** Shown while Next.js detects the connection is down; pending navigations retry automatically. */
export function OfflineBanner() {
  const offline = useOffline();
  if (!offline) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-40 bg-ink px-4 py-2 text-center text-label text-white lg:top-[73px]"
    >
      You&apos;re offline. Showing saved results; we&apos;ll refresh when you reconnect.
    </div>
  );
}
