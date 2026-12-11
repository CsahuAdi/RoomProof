"use client";

import { useEffect } from "react";
import { dismissFlash, useFlash } from "@/lib/flash";

/** Shows the latest flash message for a few seconds, above the mobile tab bar. */
export function FlashToast() {
  const message = useFlash();

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(dismissFlash, 5000);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-40 flex justify-center lg:bottom-8"
    >
      {message && (
        <p className="pointer-events-auto flex max-w-md items-center gap-3 rounded-md bg-ink py-3 pr-2 pl-4 text-body text-white shadow-float">
          <span className="flex-1">{message}</span>
          <button
            type="button"
            onClick={dismissFlash}
            className="min-h-9 rounded-sm px-2 text-label text-brand-subtle hover:bg-white/10"
          >
            Dismiss
          </button>
        </p>
      )}
    </div>
  );
}
