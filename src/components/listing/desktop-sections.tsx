import type { ReactNode } from "react";
import Link from "next/link";
import { AskResidentButton } from "@/components/community/reviews";
import { LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { curfewTime } from "@/lib/listing";
import type { CostItem, Listing, ListingDetail } from "@/lib/types";
import { DesktopListingActions } from "./listing-actions";
import { ReviewCard, UpfrontTotal } from "./panels";

/** White desktop panel. `full` = 1440 layout (25px padding, section title), compact = 1024 layout. */
function DesktopPanel({ id, title, aside, children }: { id: string; title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section
      id={id}
      className="flex scroll-mt-24 flex-col gap-2 rounded-md border border-line bg-surface p-[17px] xl:gap-3 xl:p-[25px]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-card xl:text-section">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** "Desktop/Getting to college" (Figma 78:2047). Shown at 1440 only; the 1024 design drops it. */
export function GettingToCollegePanel({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  const { walkMeters, via, station, stationMinutes, bus } = detail.travel;
  return (
    <div className="hidden xl:block">
      <DesktopPanel id="location" title="Getting to college">
        <p className="text-body">
          {listing.walkMinutes} min walk ({walkMeters} m via {via}) · {station} station {stationMinutes} min · {bus}
        </p>
      </DesktopPanel>
    </div>
  );
}

/** "Desktop/Rules and building" (Figma 78:2070): four columns at 1440, one summary line at 1024. */
export function RulesPanel({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  const curfew = curfewTime(listing.curfew);
  const summary = [
    curfew ? `${curfew} curfew` : "No curfew",
    `${detail.building.water} water`,
    detail.building.monsoonLong,
    detail.building.security,
  ].join(" · ");
  const facts = [
    { term: "Curfew", value: curfew ?? "No curfew" },
    { term: "Visitors", value: detail.rules.visitorsShort },
    { term: "Water", value: detail.building.water },
    { term: "Monsoon", value: detail.building.monsoon },
  ];
  return (
    <DesktopPanel id="rules" title="Rules & Building">
      <p className="text-body text-muted xl:hidden">{summary}</p>
      <dl className="hidden grid-cols-4 gap-3 xl:grid">
        {facts.map((f) => (
          <div key={f.term}>
            <dt className="text-label text-muted">{f.term}</dt>
            <dd className="text-body">{f.value}</dd>
          </div>
        ))}
      </dl>
    </DesktopPanel>
  );
}

/** "Desktop/Reviews section" (Figma 78:2114): two review cards at 1440, the top quote at 1024. */
export function ReviewsPanel({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  const [top] = detail.reviews;
  const status = top && (top.status.kind === "current" ? "Current tenant" : `Left in ${top.status.leftIn}`);
  return (
    <DesktopPanel
      id="reviews"
      title={`Resident reviews · ${detail.rating} / 5`}
      aside={
        <AskResidentButton
          listingId={listing.id}
          listingName={listing.name}
          variant="secondary"
          size="md"
          className="hidden! px-4! text-card! xl:inline-flex!"
        />
      }
    >
      {top && (
        <p className="text-body text-muted xl:hidden">
          &ldquo;{top.text}&rdquo; — {top.author} ({status})
        </p>
      )}
      <div className="mt-1 hidden grid-cols-2 gap-3 xl:grid">
        {detail.reviews.slice(0, 2).map((r) => (
          <ReviewCard key={r.id} review={r} surface="canvas" />
        ))}
      </div>
      <Link href={`/listings/${listing.slug}/reviews`} className="self-start text-label text-brand hover:underline">
        See all {detail.reviewCount} reviews
      </Link>
    </DesktopPanel>
  );
}

const shortCostLabel = (item: CostItem) => item.label.replace(/ \(est\.\)$/, "").replace(/ \/ mess$/, "");

function Row({ term, children, className }: { term: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <dt className="text-body text-muted">{term}</dt>
      <dd className="text-body whitespace-nowrap">{children}</dd>
    </div>
  );
}

/** "Desktop/Cost breakdown" (Figma 78:1814) in the sticky right column. */
export function CostAside({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  const charged = detail.monthlyExtras.filter((i): i is CostItem & { amount: number } => i.amount !== null);
  const extrasTotal = charged.reduce((sum, i) => sum + i.amount, 0);
  const upfrontParts = ["Deposit", detail.upfront.brokerage > 0 && "Brokerage", "Agreement"].filter(Boolean).join(" + ");

  return (
    <aside
      id="costs"
      aria-label="Costs"
      className="sticky top-24 flex scroll-mt-24 flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-aside xl:gap-4 xl:p-[25px]"
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-section">True monthly cost</h2>
        <dl className="flex flex-col gap-1">
          <Row term="Headline rent" className="hidden! xl:flex!">
            {formatINR(listing.rent)}
          </Row>
          <Row term="Rent" className="xl:hidden">
            {formatINR(listing.rent)}
          </Row>
          {charged.map((item) => (
            <Row key={item.label} term={item.label} className="hidden! xl:flex!">
              {formatINR(item.amount)}
            </Row>
          ))}
          {charged.length > 0 && (
            <Row term={charged.map(shortCostLabel).join(" + ")} className="xl:hidden">
              {formatINR(extrasTotal)}
            </Row>
          )}
          <div className="flex items-start justify-between border-t border-line pt-[9px]">
            <dt className="text-card">Total per month</dt>
            <dd className="text-card text-brand">{formatINR(listing.trueMonthly)}</dd>
          </div>
        </dl>
      </div>
      <UpfrontTotal detail={detail} label={`Total upfront (${upfrontParts})`} className="hidden! p-3 xl:flex!" />
      <UpfrontTotal detail={detail} label="Total upfront" className="p-2 xl:hidden" />
      <div className="flex flex-col gap-2">
        <LinkButton href={`/visits/${listing.slug}`} className="w-full">
          Plan a visit
        </LinkButton>
        <DesktopListingActions id={listing.id} name={listing.name} slug={listing.slug} />
      </div>
    </aside>
  );
}
