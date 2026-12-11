import type { Curfew, Listing, ListingDetail, Sharing } from "@/lib/types";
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

/** Highest bed or room count the team console accepts for one listing. */
export const MAX_VACANCY = 50;

/** "Vacant: 2 beds", or "No beds free" once the team records it full. */
export function vacancyText(listing: Listing): string {
  const { count, unit } = listing.vacancy;
  return count > 0 ? `Vacant: ${pluralize(count, unit)}` : `No ${unit}s free`;
}

/**
 * long:  "Vacant: 2 beds · confirmed 1 day ago"
 * short: "Vacant: 2 beds · 1d ago"
 */
export function vacancyLine(listing: Listing, asOf: string, style: "long" | "short"): string {
  const ago = formatAgo(listing.vacancyConfirmedAt, asOf, style);
  return style === "long" ? `${vacancyText(listing)} · confirmed ${ago}` : `${vacancyText(listing)} · ${ago}`;
}

const SHARING_WORD: Record<Sharing, string> = { Single: "Single", Double: "Twin", Triple: "Triple" };

/** ["Double"] → "Twin sharing"; ["Single"] → "Single room"; ["Double","Triple"] → "Twin / Triple sharing" */
export function sharingLabel(listing: Listing): string {
  if (listing.sharing.length === 1 && listing.sharing[0] === "Single") return "Single room";
  return `${listing.sharing.map((s) => SHARING_WORD[s]).join(" / ")} sharing`;
}

/** "23:00" → "11:00 PM"; "none" → null */
export function curfewTime(curfew: Curfew): string | null {
  if (curfew === "none") return null;
  const [h, m] = curfew.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function upfrontTotal(detail: ListingDetail): number {
  const { deposit, brokerage, agreementFee } = detail.upfront;
  return deposit + brokerage + agreementFee;
}

/** "Per bed" / "Per room": what the rent and true monthly cost are quoted for. */
export function priceBasis(listing: Listing): string {
  return listing.vacancy.unit === "room" ? "Per room" : "Per bed";
}
