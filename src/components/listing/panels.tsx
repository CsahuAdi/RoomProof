import type { ReactNode } from "react";
import { OutlinePill, StatusBadge } from "@/components/ui/badges";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { curfewTime, priceBasis, upfrontTotal } from "@/lib/listing";
import type { CostItem, Listing, ListingDetail, Review } from "@/lib/types";

/** White mobile panel used by every section of the listing page (Figma 9:997, 9:1022, 9:1162, 9:1187). */
export function Panel({
  title,
  aside,
  children,
  className,
  id,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-card">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function CostRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-body text-muted">{term}</dt>
      <dd className="text-body whitespace-nowrap">{children}</dd>
    </div>
  );
}

const Included = ({ children = "Included" }: { children?: ReactNode }) => (
  <span className="text-label text-success">{children}</span>
);

function costTerm(item: CostItem) {
  return item.detail ? `${item.label} (${item.detail})` : item.label;
}

/** "Monthly cost breakdown" (Figma 9:997). */
export function MonthlyCostCard({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  return (
    <Panel title="True monthly cost" aside={<span className="text-label text-muted">{priceBasis(listing)}</span>}>
      <dl className="flex flex-col gap-2">
        <CostRow term="Headline rent">{formatINR(listing.rent)}</CostRow>
        {detail.monthlyExtras.map((item) => (
          <CostRow key={item.label} term={costTerm(item)}>
            {item.amount === null ? <Included /> : formatINR(item.amount)}
          </CostRow>
        ))}
        <div className="flex items-baseline justify-between border-t border-line pt-[13px]">
          <dt className="text-card">Total per month</dt>
          <dd className="text-section text-brand">{formatINR(listing.trueMonthly)}</dd>
        </div>
      </dl>
    </Panel>
  );
}

/** "One-time costs" (Figma 9:1022). */
export function OneTimeCostsCard({ detail }: { detail: ListingDetail }) {
  const { deposit, brokerage, agreementFee } = detail.upfront;
  return (
    <Panel title="One-time costs">
      <dl className="flex flex-col gap-2">
        <CostRow term="Refundable deposit">{formatINR(deposit)}</CostRow>
        <CostRow term="Brokerage">{brokerage === 0 ? <Included>₹0 (Direct)</Included> : formatINR(brokerage)}</CostRow>
        <CostRow term="Agreement fee">{formatINR(agreementFee)}</CostRow>
      </dl>
      <UpfrontTotal detail={detail} label="Total upfront" className="px-3 py-2" />
    </Panel>
  );
}

export function UpfrontTotal({ detail, label, className }: { detail: ListingDetail; label: string; className?: string }) {
  return (
    <p className={cn("flex items-center justify-between gap-3 rounded-sm bg-brand-subtle text-brand-strong", className)}>
      <span className="text-label">{label}</span>
      <span className="text-card">{formatINR(upfrontTotal(detail))}</span>
    </p>
  );
}

/** "Travel and walking preview" (Figma 9:1162). */
export function TravelCard({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  const { walkMeters, via, station, stationMinutes, bus } = detail.travel;
  return (
    <Panel title="Getting to college" id="location">
      <div className="relative h-[108px] overflow-clip rounded-sm border border-line bg-canvas">
        {/* eslint-disable-next-line @next/next/no-img-element -- static Figma SVG, stretched like the design */}
        <img src="/maps/detail-route.svg" alt="" aria-hidden width={324} height={106} className="block size-full" />
        <span className="absolute top-2 left-3 rounded-full border border-line bg-surface px-[9px] py-[5px] text-label">
          {listing.type}
        </span>
        <span className="absolute top-2 right-3 rounded-full bg-brand px-2 py-1 text-label text-white">College</span>
      </div>
      <ul className="flex flex-col gap-1 text-body">
        <li className="flex items-center gap-2">
          <Icon src="/icons/m/walk-route.svg" size={18} />
          {listing.walkMinutes} min walk ({walkMeters} m via {via})
        </li>
        <li className="flex items-center gap-2 text-muted">
          <Icon src="/icons/m/transit.svg" size={18} />
          {station} stn {stationMinutes} min · {bus}
        </li>
      </ul>
    </Panel>
  );
}

export function curfewText(listing: Listing, detail: ListingDetail): string {
  const time = curfewTime(listing.curfew);
  if (!time) return "No curfew";
  return detail.rules.curfewNote ? `${time} (${detail.rules.curfewNote})` : time;
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-label text-muted">{term}</dt>
      <dd className="text-body">{children}</dd>
    </div>
  );
}

/** "House rules panel" (Figma 9:1187). */
export function RulesCard({ listing, detail }: { listing: Listing; detail: ListingDetail }) {
  return (
    <Panel title="Rules" id="rules">
      <dl className="grid grid-cols-2 gap-3">
        <Fact term="Curfew">{curfewText(listing, detail)}</Fact>
        <Fact term="Visitors">{detail.rules.visitors}</Fact>
        <Fact term="Guests">{detail.rules.guests}</Fact>
        <Fact term="Cooking">{detail.rules.cooking}</Fact>
      </dl>
    </Panel>
  );
}

const HIGHLIGHT_ICON = {
  ventilation: { src: "/icons/m/ventilation.svg", width: 14.34 },
  water: { src: "/icons/m/water.svg", width: 15.48 },
  "street-light": { src: "/icons/m/street-light.svg", width: 17.89 },
} as const;

/** "Building & neighbourhood" (Figma 1:512). */
export function HighlightsCard({ detail }: { detail: ListingDetail }) {
  return (
    <Panel title="Building & neighbourhood">
      <ul className="flex flex-col gap-2">
        {detail.highlights.map((h) => {
          const icon = HIGHLIGHT_ICON[h.icon];
          return (
            <li key={h.text} className="flex items-start gap-2 text-body">
              <span className="flex h-5 shrink-0 items-start pt-[2px]">
                <Icon src={icon.src} width={icon.width} height={18} />
              </span>
              {h.text}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** "Resident review" card (Figma 9:956 mobile, 78:1835 desktop). Desktop sits on a white panel, so it flips to canvas. */
export function ReviewCard({ review, surface }: { review: Review; surface: "card" | "canvas" }) {
  return (
    <article
      className={cn(
        "flex flex-col gap-2 rounded-md border border-line p-[17px]",
        surface === "card" ? "bg-surface shadow-panel" : "bg-canvas",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-card">
          {review.author} · {review.year}
        </h3>
        {review.status.kind === "current" ? (
          <StatusBadge tone="success" withIcon={false}>
            Current tenant
          </StatusBadge>
        ) : (
          <OutlinePill className={surface === "card" ? "bg-canvas" : "bg-surface"}>Left in {review.status.leftIn}</OutlinePill>
        )}
      </div>
      <p className="text-body text-muted">{review.text}</p>
    </article>
  );
}
