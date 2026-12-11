"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatAgo, formatINR, pluralize } from "@/lib/format";
import { vacancyLine } from "@/lib/listing";
import { addToCompare } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { CHECKLIST, STAGE_LABEL, isUpcoming, photoCount, visitWhen, visitWhenShort } from "@/lib/visits";
import { ChecklistProgress, ListingThumb, StagePill, VerifiedBadge } from "./parts";
import type { SpaceEntry, VisitEntry } from "./use-my-space";

/** "Vacant: 2 beds (1d ago)" */
function vacancyShort(listing: Listing, asOf: string) {
  return `Vacant: ${pluralize(listing.vacancy.count, listing.vacancy.unit)} (${formatAgo(listing.vacancyConfirmedAt, asOf, "short")})`;
}

function NoteField({
  entry,
  onNote,
  className,
  inputClassName,
  labelHidden,
}: {
  entry: SpaceEntry;
  onNote: (id: string, note: string) => void;
  className?: string;
  inputClassName?: string;
  labelHidden?: boolean;
}) {
  const id = useId();
  return (
    <div className={cn("relative z-10 flex flex-col gap-1", className)}>
      <label htmlFor={id} className={labelHidden ? "sr-only" : "text-label text-muted"}>
        {labelHidden ? `Note about ${entry.listing.name}` : "Your note"}
      </label>
      <input
        id={id}
        type="text"
        value={entry.note}
        onChange={(e) => onNote(entry.listing.id, e.target.value)}
        placeholder="Add a quick note after calling..."
        maxLength={140}
        className={cn(
          "w-full rounded-sm border border-line bg-canvas px-[13px] text-body text-ink placeholder:text-muted focus:border-brand focus:outline-none",
          inputClassName,
        )}
      />
    </div>
  );
}

/** Mobile "Saved listing card" (Figma 9:861). The whole card opens the listing; the note stays editable. */
export function SavedCard({ entry, asOf, onNote }: { entry: SpaceEntry; asOf: string; onNote: (id: string, note: string) => void }) {
  const { listing, stage } = entry;
  return (
    <article className="relative flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel">
      <div className="flex items-start gap-3">
        <ListingThumb listing={listing} size={80} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            {stage && <StagePill stage={stage}>{STAGE_LABEL[stage]}</StagePill>}
            <VerifiedBadge listing={listing} asOf={asOf} className="ml-auto" />
          </div>
          <h2 className="text-section">
            <Link href={`/listings/${listing.slug}`} prefetch className="after:absolute after:inset-0 after:rounded-md">
              {listing.name}
            </Link>
          </h2>
          <p className="text-label text-muted">
            {listing.walkMinutes} min walk · {vacancyShort(listing, asOf)}
          </p>
        </div>
      </div>
      <p className="flex items-baseline justify-between gap-2 border-t border-line pt-[9px] whitespace-nowrap">
        <span className="text-body text-muted">Rent {formatINR(listing.rent)}</span>
        <span className="text-card">
          True monthly: <span className="text-brand">{formatINR(listing.trueMonthly)}</span>
        </span>
      </p>
      <NoteField entry={entry} onNote={onNote} inputClassName="min-h-11 py-3" />
    </article>
  );
}

/**
 * "Desktop/Listing card", My Space layout (Figma 78:1661). The selected card
 * is the one open in the visit planner drawer; the others show their note.
 */
export function DesktopSpaceCard({
  entry,
  asOf,
  selected,
  onSelect,
  onNote,
}: {
  entry: SpaceEntry;
  asOf: string;
  selected: boolean;
  onSelect: () => void;
  onNote: (id: string, note: string) => void;
}) {
  const { listing, stage, visit } = entry;
  const pill =
    stage === "visit-planned" && visit ? `${STAGE_LABEL[stage]} · ${visitWhenShort(visit)}` : stage ? STAGE_LABEL[stage] : null;
  return (
    <article
      aria-current={selected || undefined}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a, input, button")) return;
        onSelect();
      }}
      className={cn(
        "flex cursor-pointer flex-col gap-3 rounded-md border bg-surface p-[17px] shadow-aside",
        selected ? "border-brand" : "border-line hover:border-brand/40",
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Plan a visit to ${listing.name}`}
          className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ListingThumb listing={listing} size={96} />
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            {stage && pill && <StagePill stage={stage}>{pill}</StagePill>}
            <VerifiedBadge listing={listing} asOf={asOf} className="ml-auto" />
          </div>
          <h2 className="text-section">
            <Link href={`/listings/${listing.slug}`} prefetch className="hover:underline">
              {listing.name}
            </Link>
          </h2>
          <p className="text-label text-muted">
            {listing.walkMinutes} min walk · {vacancyLine(listing, asOf, "long")}
          </p>
        </div>
      </div>
      {selected ? (
        <p className="flex items-center justify-between gap-3 border-t border-line pt-[9px]">
          <span className="text-body text-muted">
            Rent {formatINR(listing.rent)} · True monthly {formatINR(listing.trueMonthly)}
          </span>
          <span className="text-label whitespace-nowrap text-brand">
            {visit ? "Editing visit plan →" : "Planning a visit →"}
          </span>
        </p>
      ) : (
        <NoteField entry={entry} onNote={onNote} labelHidden inputClassName="min-h-10 py-[10px]" />
      )}
    </article>
  );
}

/** "Visit card" (Figma 9:912): upcoming visits open the checklist, past ones go to Compare. */
export function VisitCard({
  entry,
  asOf,
  onOpenChecklist,
}: {
  entry: VisitEntry;
  asOf: string;
  /** Desktop opens the planner drawer in place; mobile navigates to the planner screen. */
  onOpenChecklist?: () => void;
}) {
  const router = useRouter();
  const { listing, detail, visit } = entry;
  const upcoming = isUpcoming(visit, asOf);
  const photos = photoCount(visit);
  const sub = upcoming
    ? [detail.address, visit.withFriend ? `With ${visit.friendName ?? "a friend"}` : null]
    : [listing.locality, photos > 0 ? `${pluralize(photos, "photo")} saved` : null];
  const compare = () => {
    addToCompare(listing.id);
    router.push("/compare");
  };
  const plannerHref = `/visits/${listing.slug}`;

  return (
    <article className="flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel lg:shadow-aside">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <p className={cn("text-label", upcoming ? "text-brand" : "text-muted")}>{visitWhen(visit)}</p>
          <h3 className="text-section">{listing.name}</h3>
          <p className="text-label text-muted">{sub.filter(Boolean).join(" · ")}</p>
        </div>
        <StagePill stage={upcoming ? "visit-planned" : "visited"}>{upcoming ? "Planned" : "Visited"}</StagePill>
      </div>
      <ChecklistProgress done={visit.checked.length} total={CHECKLIST.length} />
      {upcoming ? (
        <div className="flex gap-2 pt-1">
          <Button variant="secondary" className="flex-1 px-[17px]!" onClick={compare}>
            Compare
          </Button>
          {onOpenChecklist ? (
            <Button className="flex-1 px-4!" onClick={onOpenChecklist}>
              Open checklist
            </Button>
          ) : (
            <LinkButton href={plannerHref} className="flex-1 px-4!">
              Open checklist
            </LinkButton>
          )}
        </div>
      ) : (
        <div className="pt-1">
          <Button variant="secondary" className="w-full" onClick={compare}>
            Compare with others
          </Button>
        </div>
      )}
    </article>
  );
}
