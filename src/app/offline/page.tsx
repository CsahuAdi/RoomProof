import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline" };

/** Precached by the service worker; shown when a page was never visited and the network is down. */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-section text-brand">RoomProof</p>
      <h1 className="text-display">You&apos;re offline</h1>
      <p className="text-body text-muted">
        This page hasn&apos;t been saved on your phone yet. Places you&apos;ve already opened still work. Reconnect
        to keep browsing.
      </p>
      {/* A plain link forces a full reload, which re-tries the network. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- intentional hard reload */}
      <a href="/" className="mt-2 inline-flex min-h-12 items-center rounded-md bg-brand px-6 text-card text-white">
        Try again
      </a>
    </main>
  );
}
