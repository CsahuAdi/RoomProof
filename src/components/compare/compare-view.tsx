"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { NoticeBanner } from "@/components/ui/badges";
import { Button, LinkButton, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { optionLetter, upfrontInsight } from "@/lib/compare";
import { walkLine } from "@/lib/listing";
import {
  COMPARE_LIMIT,
  addToCompare,
  clearPendingCompare,
  readPendingCompare,
  useCompare,
  useCompareNote,
} from "@/lib/store";
import type { ListingWithDetail } from "@/lib/types";
import { CompareTable } from "./compare-table";

const noopSubscribe = () => () => {};

/** True after hydration; Compare reads localStorage, so the server render is only a shell. */
function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function CompareView({ items, asOf }: { items: ListingWithDetail[]; asOf: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const compare = useCompare();
  const [note, setNote] = useCompareNote();
  const pendingId = useSyncExternalStore(noopSubscribe, readPendingCompare, () => null);
  const [sheet, setSheet] = useState<"note" | "remove" | null>(null);
  const [draft, setDraft] = useState("");

  const selected = compare.ids
    .map((id) => items.find((i) => i.listing.id === id))
    .filter((i): i is ListingWithDetail => Boolean(i));
  const pending = pendingId && !compare.has(pendingId) ? items.find((i) => i.listing.id === pendingId) : undefined;
  const insight = upfrontInsight(selected);

  // A place tried from a listing page while Compare was full joins as soon as a slot frees up.
  useEffect(() => {
    if (!pendingId) return;
    if (compare.ids.includes(pendingId)) clearPendingCompare();
    else if (compare.ids.length < COMPARE_LIMIT) {
      addToCompare(pendingId);
      clearPendingCompare();
    }
  }, [pendingId, compare.ids]);

  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));
  const openNote = () => {
    setDraft(note);
    setSheet("note");
  };
  const remove = (id: string) => {
    compare.remove(id);
    if (compare.ids.length <= 1) setSheet(null);
  };

  const count = hydrated ? selected.length : 0;

  return (
    <>
      <ContextHeader
        start={
          <button type="button" onClick={goBack} aria-label="Back" className={roundIconButton}>
            <Icon src="/icons/m/back.svg" size={20} />
          </button>
        }
        end={
          <span className="shrink-0 rounded-full bg-brand-subtle px-2 py-1 text-label text-brand-strong">
            {count} of {COMPARE_LIMIT}
          </span>
        }
      >
        <h1 className="text-section">Compare</h1>
      </ContextHeader>

      <main className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 pt-4 pb-8 lg:gap-6 lg:px-6 lg:py-6 xl:px-8">
        <div className="hidden items-center justify-between gap-6 lg:flex">
          <div>
            <h1 className="text-display">Compare shortlisted places</h1>
            <p className="text-body text-muted">Best value in each row is highlighted in soft green.</p>
          </div>
          {count > 0 && <LinkButton href="/visits">Plan visits</LinkButton>}
        </div>

        {pending && (
          <NoticeBanner>
            Compare holds {COMPARE_LIMIT} places. Remove one to add {pending.listing.name}.
          </NoticeBanner>
        )}

        {!hydrated ? null : count === 0 ? (
          <EmptyState />
        ) : (
          <>
            <CompareTable items={selected} asOf={asOf} />

            {count === 1 && (
              <p className="text-body text-muted">
                Add one or two more places from Discover to see which is better value.
              </p>
            )}

            {note && (
              <section className="flex flex-col gap-1 rounded-md border border-line bg-surface p-[17px]">
                <div className="flex items-center justify-between">
                  <h2 className="text-card">Your note</h2>
                  <button type="button" onClick={openNote} className="text-label text-brand hover:underline">
                    Edit
                  </button>
                </div>
                <p className="text-body whitespace-pre-line text-muted">{note}</p>
              </section>
            )}

            <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center">
              {insight && (
                <p
                  role="note"
                  className="flex items-start gap-2 rounded-md border border-line bg-warning-bg px-[17px] py-[13px] text-body text-warning lg:min-w-0 lg:flex-1 lg:items-center"
                >
                  <span className="pt-[2px] lg:hidden">
                    <Icon src="/icons/m/info-warning.svg" size={20} />
                  </span>
                  <Icon src="/icons/d/info-warning.svg" size={20} className="hidden lg:block" />
                  <span>
                    <span className="lg:hidden">Option {optionLetter(insight.index)}</span>
                    <span className="hidden lg:inline">{selected[insight.index].listing.name}</span> costs{" "}
                    {insight.gap} more upfront than it looks.
                  </span>
                </p>
              )}
              <div className="grid grid-cols-2 gap-3 lg:ml-auto lg:flex">
                <Button variant="secondary" onClick={openNote} className="gap-1 lg:px-[62px]!">
                  <Icon src="/icons/m/note.svg" size={18} className="lg:hidden" />
                  {note ? "Edit note" : "Add note"}
                </Button>
                <button
                  type="button"
                  onClick={() => setSheet("remove")}
                  className={cn(
                    buttonClasses({ variant: "secondary" }),
                    "gap-1 border-line! text-ink! lg:border-brand! lg:px-[62px]! lg:text-brand!",
                  )}
                >
                  <Icon src="/icons/m/trash.svg" size={18} className="lg:hidden" />
                  Remove
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-4 pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
          <LinkButton href="/visits" className="w-full">
            Plan visits
          </LinkButton>
        </div>
      )}

      <Sheet
        open={sheet === "note"}
        onClose={() => setSheet(null)}
        title={note ? "Edit note" : "Add note"}
        footer={
          <Button
            className="w-full"
            onClick={() => {
              setNote(draft.trim());
              setSheet(null);
            }}
          >
            Save note
          </Button>
        }
      >
        <label className="flex flex-col gap-2">
          <span className="text-label text-muted">Only you can see this note. It stays on this device.</span>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={5}
            maxLength={500}
            placeholder="e.g. Ask if the brokerage is negotiable before the visit"
            className="w-full resize-none rounded-md border border-line bg-surface p-3 text-body placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </label>
      </Sheet>

      <Sheet
        open={sheet === "remove"}
        onClose={() => setSheet(null)}
        title="Remove from compare"
        footer={
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              compare.clear();
              setSheet(null);
            }}
          >
            Clear all
          </Button>
        }
      >
        <ul className="flex flex-col divide-y divide-line">
          {selected.map(({ listing }, i) => (
            <li key={listing.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-label text-brand">Option {optionLetter(i)}</p>
                <p className="truncate text-card">{listing.name}</p>
                <p className="text-label text-muted">{walkLine(listing)}</p>
              </div>
              <Button variant="ghost" size="md" onClick={() => remove(listing.id)} aria-label={`Remove ${listing.name}`}>
                <Icon src="/icons/m/trash.svg" size={18} />
                Remove
              </Button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}

function EmptyState() {
  return (
    <section className="flex flex-col items-start gap-3 rounded-md border border-line bg-surface p-6">
      <h2 className="text-section">Nothing to compare yet</h2>
      <p className="max-w-prose text-body text-muted">
        Tick Compare on up to {COMPARE_LIMIT} places in Discover to see true monthly cost, deposits, walk time and curfew side
        by side.
      </p>
      <LinkButton href="/" variant="secondary">
        Browse places
      </LinkButton>
    </section>
  );
}
