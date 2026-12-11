import type { Listing } from "@/lib/types";
import { daysBetween, formatAgo, formatDayMonth, pluralize } from "@/lib/format";

/** Verified within this many days shows the green badge; older shows amber. */
export const FRESH_VERIFICATION_DAYS = 7;
/** The "Verified in last 14 days" trust filter. */
export const RECENT_VERIFICATION_DAYS = 14;

export type VerificationTone = "fresh" | "aging";

export function verificationTone(listing: Listing, asOf: string): VerificationTone {
  return daysBetween(listing.verifiedOn, asOf) <= FRESH_VERIFICATION_DAYS ? "fresh" : "aging";
}

export function verificationLabel(listing: Listing): string {
  return `Verified ${formatDayMonth(listing.verifiedOn)}`;
}

/** "PG · Boys" */
export function typeTag(listing: Listing): string {
  return `${listing.type} · ${listing.gender}`;
}

/** "8 min walk · Vile Parle East" */
export function walkLine(listing: Listing): string {
  return `${listing.walkMinutes} min walk · ${listing.locality}`;
}

/**
 * long:  "Vacant: 2 beds · confirmed 1 day ago"
 * short: "Vacant: 2 beds · 1d ago"
 */
export function vacancyLine(listing: Listing, asOf: string, style: "long" | "short"): string {
  const units = pluralize(listing.vacancy.count, listing.vacancy.unit);
  const ago = formatAgo(listing.vacancyConfirmedAt, asOf, style);
  return style === "long" ? `Vacant: ${units} · confirmed ${ago}` : `Vacant: ${units} · ${ago}`;
}
