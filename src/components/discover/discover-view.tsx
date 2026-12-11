"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { NoticeBanner } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Sheet } from "@/components/ui/sheet";
import { SEARCH_INPUT_ID } from "@/components/shell/top-nav";
import type { DiscoverData } from "@/lib/data";
import { activeFilterCount, applyFilters, DEFAULT_FILTERS, type Filters, type SortKey } from "@/lib/filters";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCompare } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { LG_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { CompareTray } from "./compare-tray";
import { ListMapSwitch, QuickFilters, SearchField, SortSelect, SortText, ViewToggle } from "./controls";
import { FilterSheetFields, FilterSidebar } from "./filter-panel";
import { ListingCard } from "./listing-card";
import { RING_MINUTES, WalkingMap } from "./walking-map";

const SAFETY_NOTE = "Never pay a visit fee before seeing the room.";

/** `firstName` streams in after the feed (it needs the session). */
export function DiscoverView({ campus, listings, asOf, firstName }: DiscoverData & { firstName: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortKey>("walk");
  const [desktopLayout, setDesktopLayout] = useState<"row" | "grid">("row");
  const [mobileMapOpen, setMobileMapOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isDesktop = useMediaQuery(LG_QUERY);
  const compare = useCompare();

  const results = useMemo(() => applyFilters(listings, filters, sort, asOf), [listings, filters, sort, asOf]);
  const draftCount = useMemo(() => applyFilters(listings, draft, sort, asOf).length, [listings, draft, sort, asOf]);
  const activeCount = activeFilterCount(filters);

  const visibleIds = new Set(results.map((l) => l.id));
  const highlightedId =
    hoveredId ?? (selectedId && visibleIds.has(selectedId) ? selectedId : null) ?? (isDesktop ? (results[0]?.id ?? null) : null);

  // The top-nav search button links here with ?focus=search when on another page.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("focus") === "search") {
      document.getElementById(SEARCH_INPUT_ID)?.focus();
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const openSheet = () => {
    setDraft(filters);
    setSheetOpen(true);
  };
  const applySheet = () => {
    setFilters(draft);
    setSheetOpen(false);
  };
  const resetAll = () => setFilters({ ...DEFAULT_FILTERS, query: filters.query });

  const selectFromMap = (listing: Listing) => {
    setSelectedId(listing.id);
    document
      .getElementById(`listing-${listing.slug}`)
      ?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  };

  const gridView = desktopLayout === "grid";
  const placesLabel = pluralize(results.length, "verified place");

  return (
    <>
      <main
        className={cn(
          "mx-auto w-full max-w-[1280px] px-4 pt-4 pb-8 sm:px-6 lg:pt-6 lg:pb-24 xl:px-8",
          compare.ids.length > 0 && "lg:pb-32",
        )}
      >
        {/* Mobile app header */}
        <header className="flex items-start justify-between pb-3 lg:hidden">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-1 text-label text-muted">
              <Icon src="/icons/m/location.svg" size={14} />
              Near {campus.name}
            </p>
            <h1 className="text-display">
              Hey {firstName},
              <br />
              find your spot
            </h1>
          </div>
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface shadow-[0_2px_4px_#1f2a2a0a]"
          >
            <Icon src="/icons/m/profile.svg" size={22} />
          </Link>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,396px)] lg:items-start lg:gap-4 xl:grid-cols-12 xl:gap-6">
          {/* Filter sidebar (xl) */}
          <div className="hidden xl:sticky xl:top-[97px] xl:col-span-3 xl:block">
            <FilterSidebar value={filters} onChange={setFilters} onReset={resetAll} onMoreFilters={openSheet} />
          </div>

          {/* Feed */}
          <section
            aria-label="Places"
            className={cn("flex min-w-0 flex-col gap-4", gridView ? "lg:col-span-2 xl:col-span-9" : "xl:col-span-5")}
          >
            {/* lg heading row (1024 layout) */}
            <div className="hidden items-center justify-between gap-4 lg:flex xl:hidden">
              <h1 className="text-display">{placesLabel}</h1>
              <Button variant="secondary" className="min-h-11 px-4" onClick={openSheet} aria-haspopup="dialog">
                Filters{activeCount > 0 && ` (${activeCount})`}
              </Button>
            </div>
            {/* xl heading */}
            <h1 className="hidden text-hero xl:block">Discover near campus</h1>

            <div className="-mt-2 flex items-center gap-2 lg:mt-0 xl:-mt-2">
              <div className="min-w-0 flex-1">
                <SearchField
                  value={filters.query}
                  onChange={(query) => setFilters((f) => ({ ...f, query }))}
                  onOpenFilters={openSheet}
                  activeFilters={activeCount}
                />
              </div>
              {/* lg (1024): sort + layout share the search row */}
              <div className="hidden items-center gap-2 lg:flex xl:hidden">
                <SortSelect value={sort} onChange={setSort} />
                <ViewToggle value={desktopLayout} onChange={setDesktopLayout} />
              </div>
            </div>

            {/* Mobile: quick filters, map, safety note */}
            <div className="flex flex-col gap-4 lg:hidden">
              <QuickFilters value={filters} onChange={setFilters} onOpenFilters={openSheet} />
              <section aria-label="Walking map" className="overflow-hidden rounded-md border border-line bg-surface shadow-card">
                <div className={cn("flex items-center justify-between px-4 pt-3 pb-[13px]", mobileMapOpen && "border-b border-line")}>
                  <h2 className="flex items-center gap-2 text-card">
                    <Icon src="/icons/m/walk.svg" size={18} />
                    {RING_MINUTES} min walk radius
                  </h2>
                  <ListMapSwitch mapOpen={mobileMapOpen} onChange={setMobileMapOpen} />
                </div>
                {mobileMapOpen && (
                  <WalkingMap
                    shape="compact"
                    listings={results}
                    highlightedId={highlightedId}
                    onPinSelect={selectFromMap}
                  />
                )}
              </section>
              <NoticeBanner>{SAFETY_NOTE}</NoticeBanner>
            </div>

            {/* Results header */}
            <div className="flex items-center justify-between gap-3 lg:hidden xl:flex">
              <h2 className="text-card lg:hidden" aria-live="polite">
                {placesLabel} nearby
              </h2>
              <h2 className="hidden text-card xl:block" aria-live="polite">
                {placesLabel}
              </h2>
              <div className="lg:hidden">
                <SortText value={sort} onChange={setSort} />
              </div>
              <div className="ml-auto hidden items-center gap-2 xl:flex">
                <SortSelect value={sort} onChange={setSort} />
                <ViewToggle value={desktopLayout} onChange={setDesktopLayout} />
              </div>
            </div>

            <NoticeBanner className="hidden lg:flex">{SAFETY_NOTE}</NoticeBanner>

            {results.length > 0 ? (
              <ul
                className={cn(
                  "grid gap-4 md:grid-cols-2",
                  gridView ? "lg:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]" : "lg:grid-cols-1 lg:gap-3",
                )}
              >
                {results.map((listing, i) => (
                  <li key={listing.id} className="flex">
                    <ListingCard
                      listing={listing}
                      asOf={asOf}
                      desktopLayout={desktopLayout}
                      highlighted={isDesktop && listing.id === highlightedId}
                      priority={i < 2}
                      onHighlight={isDesktop ? setHoveredId : undefined}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState onReset={resetAll} />
            )}
          </section>

          {/* Map panel (lg+, list view) */}
          {!gridView && (
            <aside
              aria-label="Campus walking map"
              className="sticky top-[97px] hidden overflow-hidden rounded-md border border-line bg-surface p-px shadow-card-desktop lg:block xl:col-span-4"
            >
              <div className="flex items-center justify-between border-b border-line px-4 pt-3 pb-[13px]">
                <h2 className="flex items-center gap-1 text-card">
                  <Icon src="/icons/d/walk.svg" size={18} />
                  {RING_MINUTES} min walk radius
                </h2>
                <p className="text-label text-muted">{campus.locality}</p>
              </div>
              <WalkingMap
                shape="tall"
                listings={results}
                highlightedId={highlightedId}
                onPinSelect={selectFromMap}
                onPinHover={setHoveredId}
              />
            </aside>
          )}
        </div>
      </main>

      <CompareTray listings={listings} />

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        footer={
          <div className="grid grid-cols-3 gap-3">
            <Button variant="secondary" onClick={() => setDraft({ ...DEFAULT_FILTERS, query: draft.query })}>
              Reset
            </Button>
            <Button className="col-span-2" onClick={applySheet} disabled={draftCount === 0}>
              {draftCount === 0 ? "No matches" : `Show ${pluralize(draftCount, "place")}`}
            </Button>
          </div>
        }
      >
        <FilterSheetFields value={draft} onChange={setDraft} />
      </Sheet>
    </>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="text-card">No places match these filters</p>
      <p className="max-w-sm text-body text-muted">
        Try a wider walk time or budget. New rooms are verified every week.
      </p>
      <Button variant="secondary" onClick={onReset}>
        Reset filters
      </Button>
    </div>
  );
}
