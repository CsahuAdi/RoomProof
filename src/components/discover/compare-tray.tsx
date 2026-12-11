"use client";

import { Button, LinkButton } from "@/components/ui/button";
import { useCompare } from "@/lib/store";
import type { Listing } from "@/lib/types";

/** "Desktop/Compare tray": summarises ticked listings, offers Compare. Desktop only. */
export function CompareTray({ listings }: { listings: Listing[] }) {
  const compare = useCompare();
  const selected = compare.ids
    .map((id) => listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));

  if (selected.length === 0) return null;

  return (
    <aside
      aria-label="Compare tray"
      className="fixed inset-x-0 bottom-0 z-20 hidden border-t border-line bg-surface shadow-tray lg:block"
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3 xl:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <p className="text-card" aria-live="polite">
            Compare ({selected.length} selected)
          </p>
          <ul className="flex flex-wrap gap-2">
            {selected.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => compare.remove(l.id)}
                  aria-label={`Remove ${l.name} from compare`}
                  className="group flex items-center gap-1 rounded-full bg-brand-subtle px-3 py-1 text-label text-brand-strong"
                >
                  {l.name}
                  <span aria-hidden className="text-brand-strong/60 group-hover:text-brand-strong">
                    ×
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {selected.length >= 2 ? (
          <LinkButton href="/compare">Compare {selected.length} places</LinkButton>
        ) : (
          <Button disabled>Tick one more to compare</Button>
        )}
      </div>
    </aside>
  );
}
