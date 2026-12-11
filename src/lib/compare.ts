import type { ListingWithDetail } from "@/lib/types";
import { formatDayMonth, formatINR, formatINRCompact } from "@/lib/format";
import { curfewTime, upfrontTotal, verificationTone } from "@/lib/listing";

export interface CompareCell {
  text: string;
  /** Desktop wording when it differs, e.g. "No curfew" vs mobile "None". */
  textWide?: string;
  best: boolean;
  /** Amber text for stale data (verification older than a week). */
  warning?: boolean;
}

export interface CompareRow {
  key: string;
  label: string;
  /** Mobile label when the desktop one is too long for the 92px column. */
  labelShort?: string;
  cells: CompareCell[];
}

type Direction = "min" | "max";

/** Marks every cell that ties for the best value. No highlight when there is nothing to compare or all are equal. */
function markBest(scores: number[], direction: Direction): boolean[] {
  if (scores.length < 2) return scores.map(() => false);
  const best = direction === "min" ? Math.min(...scores) : Math.max(...scores);
  if (scores.every((s) => s === best)) return scores.map(() => false);
  return scores.map((s) => s === best);
}

function row(
  key: string,
  label: string,
  items: ListingWithDetail[],
  value: (item: ListingWithDetail) => { text: string; textWide?: string; score?: number; warning?: boolean },
  direction?: Direction,
  labelShort?: string,
): CompareRow {
  const values = items.map(value);
  const best = direction ? markBest(values.map((v) => v.score ?? 0), direction) : values.map(() => false);
  return {
    key,
    label,
    labelShort,
    cells: values.map((v, i) => ({ text: v.text, textWide: v.textWide, best: best[i], warning: v.warning && !best[i] })),
  };
}

/** "23:00" → minutes past noon; no curfew scores highest. */
function curfewScore(curfew: string): number {
  if (curfew === "none") return Number.POSITIVE_INFINITY;
  const [h, m] = curfew.split(":").map(Number);
  return h * 60 + m;
}

/** Rows of the comparison table (Figma 9:1134 mobile, 78:2218 desktop), best value per row tinted green. */
export function compareRows(items: ListingWithDetail[], asOf: string): CompareRow[] {
  return [
    row("monthly", "True monthly cost", items, ({ listing }) => ({ text: formatINR(listing.trueMonthly), score: listing.trueMonthly }), "min", "True monthly"),
    row("upfront", "Upfront cost", items, ({ detail }) => ({ text: formatINR(upfrontTotal(detail)), score: upfrontTotal(detail) }), "min"),
    row("walk", "Walk time", items, ({ listing }) => ({ text: `${listing.walkMinutes} min`, score: listing.walkMinutes }), "min"),
    row("deposit", "Deposit", items, ({ detail }) => ({ text: formatINR(detail.upfront.deposit), score: detail.upfront.deposit }), "min"),
    row("brokerage", "Brokerage", items, ({ detail }) => ({ text: formatINR(detail.upfront.brokerage), score: detail.upfront.brokerage }), "min"),
    row("safety", "Safety", items, ({ detail }) => ({ text: `${detail.safetyRating} / 5`, score: detail.safetyRating }), "max"),
    row(
      "curfew",
      "Curfew",
      items,
      ({ listing }) => {
        const time = curfewTime(listing.curfew);
        return { text: time ?? "None", textWide: time ?? "No curfew", score: curfewScore(listing.curfew) };
      },
      "max",
    ),
    row("food", "Food", items, ({ listing }) => ({ text: listing.foodIncluded ? "Included" : "Self-cook", score: listing.foodIncluded ? 1 : 0 }), "max"),
    row("roommates", "Roommates", items, ({ detail }) => ({ text: detail.roommates })),
    row(
      "verified",
      "Last verified",
      items,
      ({ listing }) => ({
        text: formatDayMonth(listing.verifiedOn),
        score: Date.parse(listing.verifiedOn),
        warning: verificationTone(listing, asOf) === "aging",
      }),
      "max",
      "Verified",
    ),
  ];
}

/** Option letters used in the mobile table headers. */
export const optionLetter = (index: number) => String.fromCharCode(65 + index);

/** Below this gap in upfront cost the callout stays quiet. */
const UPFRONT_GAP_WORTH_FLAGGING = 5000;

/**
 * The amber callout: the place whose upfront cost is furthest above the cheapest,
 * e.g. "Option B costs ₹16k more upfront than it looks."
 */
export function upfrontInsight(items: ListingWithDetail[]): { index: number; gap: string } | null {
  if (items.length < 2) return null;
  const totals = items.map(({ detail }) => upfrontTotal(detail));
  const max = Math.max(...totals);
  const gap = max - Math.min(...totals);
  if (gap < UPFRONT_GAP_WORTH_FLAGGING) return null;
  return { index: totals.indexOf(max), gap: formatINRCompact(gap) };
}
