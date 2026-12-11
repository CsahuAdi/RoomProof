"use client";

import Image from "next/image";
import Link from "next/link";
import { PhotoTag, StatusBadge } from "@/components/ui/badges";
import { LinkButton } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { typeTag, vacancyLine, verificationLabel, verificationTone, walkLine } from "@/lib/listing";
import { COMPARE_LIMIT, useCompare } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { SaveButton } from "./save-button";

/**
 * Listing card.
 * Below `lg`: mobile "Discover listing card" (photo on top, heart over photo).
 * From `lg`:  "Desktop/Listing card" body (heart by title, badge + vacancy row,
 *             stacked prices, Compare + Quick view) with the photo either beside
 *             it (Layout=Row) or above it (Layout=Grid).
 */
export function ListingCard({
  listing,
  asOf,
  desktopLayout = "row",
  highlighted = false,
  priority = false,
  onHighlight,
}: {
  listing: Listing;
  asOf: string;
  desktopLayout?: "row" | "grid";
  highlighted?: boolean;
  priority?: boolean;
  onHighlight?: (id: string | null) => void;
}) {
  const row = desktopLayout === "row";
  const fresh = verificationTone(listing, asOf) === "fresh";
  const href = `/listings/${listing.slug}`;
  const compare = useCompare();
  const inCompare = compare.has(listing.id);
  const compareFull = !inCompare && compare.ids.length >= COMPARE_LIMIT;

  return (
    <article
      id={`listing-${listing.slug}`}
      aria-label={listing.name}
      onMouseEnter={() => onHighlight?.(listing.id)}
      onMouseLeave={() => onHighlight?.(null)}
      onFocus={() => onHighlight?.(listing.id)}
      className={cn(
        "relative flex w-full scroll-mt-24 flex-col overflow-clip rounded-md border bg-surface p-px shadow-card transition-[border-color,box-shadow]",
        highlighted ? "border-brand" : "border-line",
        "lg:p-[2px] lg:shadow-card-desktop",
        row && "lg:flex-row",
      )}
    >
      {/* Photo */}
      <div
        className={cn(
          "relative h-[180px] w-full shrink-0 overflow-hidden",
          row ? "lg:h-auto lg:min-h-[229px] lg:w-[204px] lg:rounded-l-[12px]" : "lg:h-[150px] lg:rounded-t-[12px]",
        )}
      >
        <Image
          src={listing.photo.src}
          alt={listing.photo.alt}
          fill
          priority={priority}
          sizes={row ? "(min-width: 1024px) 204px, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 320px, (min-width: 768px) 50vw, 100vw"}
          className="object-cover"
        />
        <PhotoTag className="bottom-3 left-3 lg:bottom-2 lg:left-2">{typeTag(listing)}</PhotoTag>
        <SaveButton
          id={listing.id}
          name={listing.name}
          variant="overlay"
          className="absolute! top-3 right-3 lg:hidden"
        />
      </div>

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-section">
              {/* Stretched link: the whole card opens the listing; buttons sit above it (z-10). */}
              <Link href={href} prefetch className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:outline-2 focus-visible:after:outline-brand">
                {listing.name}
              </Link>
            </h3>
            <StatusBadge tone={fresh ? "success" : "warning"} className="mt-0.5 lg:hidden">
              {verificationLabel(listing)}
            </StatusBadge>
            <SaveButton id={listing.id} name={listing.name} variant="plain" className="-mt-1.5 -mr-2 hidden lg:flex" />
          </div>
          <p className="flex items-center gap-1 text-label text-muted">
            <Icon src="/icons/m/walk-sm.svg" size={14} className="lg:hidden" />
            {walkLine(listing)}
          </p>
          <div className="hidden flex-wrap items-center gap-1 pt-1 lg:flex">
              <StatusBadge tone={fresh ? "success" : "warning"} withIcon={false}>
                {verificationLabel(listing)}
              </StatusBadge>
              <span className={cn("text-label", fresh ? "text-success" : "text-warning")}>
                {vacancyLine(listing, asOf, "short")}
              </span>
          </div>
        </div>

        <p className={cn("flex items-center gap-1 text-label", fresh ? "text-success" : "text-warning", "lg:hidden")}>
          <Icon src={fresh ? "/icons/m/bed-success.svg" : "/icons/m/bed-warning.svg"} size={15} />
          {vacancyLine(listing, asOf, "long")}
        </p>

        <div
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-3 border-t border-line pt-[13px]",
            "lg:mt-auto lg:flex-col lg:items-start lg:justify-start lg:gap-0 lg:pt-3",
          )}
        >
          <p className="text-body text-muted lg:text-label">Rent {formatINR(listing.rent)}</p>
          <p className="text-card">
            <span className="lg:text-brand">True monthly: </span>
            <span className="text-brand">{formatINR(listing.trueMonthly)}</span>
          </p>
        </div>

        <div className="-ml-px hidden items-center gap-2 lg:flex">
            <Checkbox
              label="Compare"
              ariaLabel={`Compare ${listing.name}`}
              checked={inCompare}
              disabled={compareFull}
              onChange={() => compare.toggle(listing.id)}
              className="z-10"
            />
            <LinkButton href={href} variant="soft" size="md" className="relative z-10">
              Quick view
            </LinkButton>
        </div>
      </div>
    </article>
  );
}
