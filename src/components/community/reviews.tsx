"use client";

import Image from "next/image";
import { useState, type ComponentProps } from "react";
import { StatusBadge, OutlinePill } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { toggleHelpful, useHelpful } from "@/lib/store";
import type { RatingBreakdown, ResidentReview } from "@/lib/types";
import { MessageSheet, type MessageTarget } from "./message-sheet";

const CATEGORIES: readonly { key: keyof RatingBreakdown; label: string }[] = [
  { key: "cleanliness", label: "Cleanliness" },
  { key: "food", label: "Food" },
  { key: "safety", label: "Safety" },
  { key: "value", label: "Value" },
  { key: "owner", label: "Owner behaviour" },
];

/** "Category ratings" (Figma 9:1319). Safety uses the green indicator. */
export function CategoryRatings({ overall, ratings }: { overall: number; ratings: RatingBreakdown }) {
  return (
    <section aria-label="Ratings" className="flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel">
      <p className="flex items-baseline justify-between">
        <span className="text-card">Overall score</span>
        <span className="text-section text-brand">{overall.toFixed(1)} / 5</span>
      </p>
      <dl className="flex flex-col gap-2">
        {CATEGORIES.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-2">
            <dt className="w-[110px] shrink-0 text-label text-muted">{label}</dt>
            <dd className="h-2 min-w-px flex-1 overflow-clip rounded-full border border-line bg-canvas" aria-hidden>
              <div
                className={cn("h-full rounded-full", key === "safety" ? "bg-success-indicator" : "bg-brand")}
                style={{ width: `${(ratings[key] / 5) * 100}%` }}
              />
            </dd>
            <dd className="w-8 shrink-0 text-right text-label">
              <span className="sr-only">{label}: </span>
              {ratings[key].toFixed(1)}
              <span className="sr-only"> out of 5</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "Resident review" (Figma 9:956), full version with stay length, photo and Helpful. */
export function ResidentReviewCard({
  review,
  helpful,
  onHelpful,
  count,
}: {
  review: ResidentReview;
  helpful: boolean;
  onHelpful: () => void;
  /** Undefined while live counts load. */
  count?: number;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-card">
            {review.author} · {review.year}
          </h2>
          <p className="text-label text-muted">
            Stayed {review.stayed} · {formatDate(review.date)}
          </p>
        </div>
        {review.status.kind === "current" ? (
          <StatusBadge tone="success" withIcon={false}>
            Current tenant
          </StatusBadge>
        ) : (
          <OutlinePill className="bg-canvas">Left in {review.status.leftIn}</OutlinePill>
        )}
      </div>
      <p className="text-body">{review.text}</p>
      {review.photo && (
        <Image
          src={review.photo.src}
          alt={review.photo.alt}
          width={112}
          height={80}
          className="h-20 w-28 rounded-sm border border-line object-cover"
        />
      )}
      <div className="flex items-center border-t border-line pt-[9px]">
        <button
          type="button"
          aria-pressed={helpful}
          onClick={onHelpful}
          className={cn(
            "-mx-2 flex min-h-9 items-center gap-1 rounded-sm px-2 text-label hover:bg-canvas",
            helpful ? "text-brand" : "text-muted",
          )}
        >
          <Icon src="/icons/m/thumbs-up.svg" size={16} />
          Helpful{count !== undefined && ` (${count})`}
        </button>
      </div>
    </article>
  );
}

export interface LiveVotes {
  counts: Record<string, number>;
  mine: string[];
}

/** `votes` are the live counts (absent while they load); this device's toggle replaces the student's own vote. */
export function ReviewList({ reviews, total, votes }: { reviews: ResidentReview[]; total: number; votes?: LiveVotes }) {
  const helpful = useHelpful();
  const countFor = (r: ResidentReview) => {
    if (!votes) return undefined;
    const others = (votes.counts[r.id] ?? 0) - (votes.mine.includes(r.id) ? 1 : 0);
    return r.helpful + others + (helpful.includes(r.id) ? 1 : 0);
  };
  return (
    <>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
        {reviews.map((r) => (
          <ResidentReviewCard
            key={r.id}
            review={r}
            count={countFor(r)}
            helpful={helpful.includes(r.id)}
            onHelpful={() => toggleHelpful(r.id)}
          />
        ))}
      </div>
      {total > reviews.length && (
        <p className="text-center text-label text-muted">
          Showing the {reviews.length} most recent of {total} reviews.
        </p>
      )}
    </>
  );
}

/** "Ask a current resident": messages someone living there now, through RoomProof. */
export function AskResidentButton({
  listingId,
  listingName,
  firstName,
  className = "w-full lg:w-auto",
  ...button
}: {
  listingId: string;
  listingName: string;
  firstName?: string;
  className?: string;
} & Pick<ComponentProps<typeof Button>, "variant" | "size">) {
  const [target, setTarget] = useState<MessageTarget | null>(null);
  const intro = firstName ? `I'm ${firstName}, a student looking at ${listingName}` : `I'm a student looking at ${listingName}`;
  return (
    <>
      <Button
        {...button}
        className={className}
        onClick={() =>
          setTarget({
            subject: { kind: "listing", id: listingId },
            title: "Ask a current resident",
            recipient: "A current resident",
            context: listingName,
            draft: `Hi! ${intro}. How are the water supply, food and the owner these days?`,
          })
        }
      >
        Ask a current resident
      </Button>
      <MessageSheet target={target} onClose={() => setTarget(null)} />
    </>
  );
}
