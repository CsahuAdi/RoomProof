"use client";

import { useState } from "react";
import { pluralize } from "@/lib/format";
import type { ListingWithDetail } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";
import { LG_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { DesktopSpaceCard, SavedCard, VisitCard } from "./cards";
import { EmptyCard, ScreenHeader, SegmentedTabs } from "./parts";
import { MobilePlanner, PlannerDrawer } from "./planner";
import { useMySpace, type SpaceEntry, type VisitEntry } from "./use-my-space";

type Screen = "saved" | "visits" | "planner";
type Props = {
  items: ListingWithDetail[];
  asOf: string;
  screen: Screen;
  /** The listing whose visit planner is open (planner screen). */
  slug?: string;
};

/**
 * Saved, Visits and the visit planner read this device's shortlist from
 * localStorage, so they render after hydration. Phones get one screen per
 * route; from `lg` all three share the "My Space" split view.
 */
export function MySpaceScreen(props: Props) {
  const hydrated = useHydrated();
  const desktop = useMediaQuery(LG_QUERY);
  if (!hydrated) return null;
  if (desktop) return <DesktopMySpace {...props} />;
  if (props.screen === "planner") {
    const item = props.items.find((i) => i.listing.slug === props.slug);
    return item ? <MobilePlanner item={item} asOf={props.asOf} /> : null;
  }
  return props.screen === "visits" ? <MobileVisits {...props} /> : <MobileSaved {...props} />;
}

const EMPTY = {
  saved: {
    title: "No saved places yet",
    body: "Tap the heart on any place in Discover to keep it here with your notes.",
    action: { href: "/", label: "Start exploring" },
  },
  shortlisted: {
    title: "No shortlisted places yet",
    body: "Explore rooms near campus and save the ones you want to come back to.",
    action: { href: "/", label: "Start exploring" },
  },
  visits: {
    title: "No visits planned yet",
    body: "Open a saved place and tap Plan a visit to get a safety checklist for the day.",
    action: { href: "/saved", label: "See saved places" },
  },
} as const;

/* ------------------------------------------------------------------ */
/* Mobile: Saved / Shortlist (Figma 1:814, empty 25:1188)              */
/* ------------------------------------------------------------------ */

const MOBILE_TABS = [
  { id: "saved", label: "Saved" },
  { id: "shortlisted", label: "Shortlisted" },
] as const;

function MobileSaved({ items, asOf }: Props) {
  const space = useMySpace(items, asOf);
  const [tab, setTab] = useState<"saved" | "shortlisted">("saved");
  const list = tab === "saved" ? space.saved : space.shortlisted;
  const label = tab === "saved" ? `${pluralize(list.length, "place")} saved` : pluralize(list.length, "shortlisted place");

  return (
    <>
      <ScreenHeader label={label} title="Saved" />
      <main className="flex flex-col gap-4 px-4 pb-6">
        <SegmentedTabs
          tabs={MOBILE_TABS}
          value={tab}
          onChange={setTab}
          label="Saved lists"
          className="gap-1 p-1"
          tabClassName="min-h-11 flex-1 px-3 pt-[10.5px] pb-[11.5px]"
        />
        <section id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex flex-col gap-4">
          {list.length === 0 ? (
            <EmptyCard {...EMPTY[tab]} />
          ) : (
            list.map((entry) => <SavedCard key={entry.listing.id} entry={entry} asOf={asOf} onNote={space.setNote} />)
          )}
        </section>
      </main>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile: Visits (Figma 1:921)                                        */
/* ------------------------------------------------------------------ */

function VisitSections({
  upcoming,
  past,
  asOf,
  onOpen,
}: {
  upcoming: VisitEntry[];
  past: VisitEntry[];
  asOf: string;
  onOpen?: (entry: VisitEntry) => void;
}) {
  if (upcoming.length + past.length === 0) return <EmptyCard {...EMPTY.visits} />;
  const section = (title: string, list: VisitEntry[]) =>
    list.length > 0 && (
      <section className="flex flex-col gap-3" aria-labelledby={`visits-${title}`}>
        <h2 id={`visits-${title}`} className="text-card">
          {title}
        </h2>
        {list.map((entry) => (
          <VisitCard
            key={entry.listing.id}
            entry={entry}
            asOf={asOf}
            onOpenChecklist={onOpen ? () => onOpen(entry) : undefined}
          />
        ))}
      </section>
    );
  return (
    <div className="flex flex-col gap-6">
      {section("Upcoming", upcoming)}
      {section("Past", past)}
    </div>
  );
}

function MobileVisits({ items, asOf }: Props) {
  const space = useMySpace(items, asOf);
  return (
    <>
      <ScreenHeader label="Track your room checks" title="Visits" />
      <main className="px-4 pb-6">
        <VisitSections upcoming={space.upcoming} past={space.past} asOf={asOf} />
      </main>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop: My Space (Figma 77:1706)                                   */
/* ------------------------------------------------------------------ */

type DesktopTab = "saved" | "shortlisted" | "visits";

const DESKTOP_TABS = [
  { id: "saved", label: "Saved" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "visits", label: "Visits" },
] as const;

function DesktopMySpace({ items, asOf, screen, slug }: Props) {
  const space = useMySpace(items, asOf);
  const [tab, setTab] = useState<DesktopTab>(screen === "saved" ? "saved" : "visits");
  const [selectedId, setSelectedId] = useState<string | null>(
    () => items.find((i) => i.listing.slug === slug)?.listing.id ?? null,
  );

  // Until the student picks one, the planner shows their next visit, else their first saved place.
  const fallback = space.upcoming[0] ?? space.saved[0];
  const selected: ListingWithDetail | undefined =
    items.find((i) => i.listing.id === selectedId) ?? fallback;

  const cards = (list: SpaceEntry[]) =>
    list.map((entry) => (
      <DesktopSpaceCard
        key={entry.listing.id}
        entry={entry}
        asOf={asOf}
        selected={entry.listing.id === selected?.listing.id}
        onSelect={() => setSelectedId(entry.listing.id)}
        onNote={space.setNote}
      />
    ));

  return (
    <main className="mx-auto grid max-w-[1280px] grid-cols-12 items-start gap-6 px-6 py-6 xl:px-8">
      <div className="col-span-7 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-display">My Space</h1>
          <SegmentedTabs
            tabs={DESKTOP_TABS}
            value={tab}
            onChange={setTab}
            label="My Space"
            className="h-[50px] p-[5px]"
            tabClassName="min-h-10 px-4 pt-[8.5px] pb-[9.5px]"
          />
        </div>
        <section id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex flex-col gap-4">
          {tab === "visits" ? (
            <VisitSections
              upcoming={space.upcoming}
              past={space.past}
              asOf={asOf}
              onOpen={(entry) => setSelectedId(entry.listing.id)}
            />
          ) : space[tab].length === 0 ? (
            <EmptyCard {...EMPTY[tab]} />
          ) : (
            cards(space[tab])
          )}
        </section>
      </div>
      <div className="col-span-5">
        {selected ? (
          <PlannerDrawer key={selected.listing.id} item={selected} asOf={asOf} onDone={() => setTab("visits")} />
        ) : (
          <EmptyCard title="Plan a visit" body="Save a place first, then plan when to see it and run the on-site checklist here." />
        )}
      </div>
    </main>
  );
}
