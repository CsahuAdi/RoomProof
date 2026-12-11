import type { AccommodationType, Gender, Listing, Sharing } from "@/lib/types";
import { daysBetween } from "@/lib/format";
import { RECENT_VERIFICATION_DAYS } from "@/lib/listing";

export const BUDGET_FLOOR = 5000;
/** The top of the slider means "no upper limit" (₹25,000+). */
export const BUDGET_CAP = 25000;
export const BUDGET_STEP = 500;

export type WalkLimit = 10 | 15 | 20 | null;
export type Essential = "food" | "mess" | "wifi";
export type CurfewChoice = "none" | "22:30" | "late";
export type SortKey = "walk" | "price" | "verified";

export interface Filters {
  query: string;
  budget: [min: number, max: number];
  walkMax: WalkLimit;
  types: AccommodationType[];
  genders: Gender[];
  essentials: Essential[];
  curfew: CurfewChoice[];
  sharing: Sharing[];
  verifiedRecent: boolean;
  noBrokerage: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  query: "",
  budget: [BUDGET_FLOOR, BUDGET_CAP],
  walkMax: null,
  types: [],
  genders: [],
  essentials: [],
  curfew: [],
  sharing: [],
  verifiedRecent: true,
  noBrokerage: false,
};

export const OPTIONS = {
  walk: [
    { value: 10, label: "≤ 10 min" },
    { value: 15, label: "≤ 15 min" },
    { value: 20, label: "≤ 20 min" },
  ] as { value: Exclude<WalkLimit, null>; label: string }[],
  types: ["PG", "Hostel", "Shared flat"] as AccommodationType[],
  genders: ["Boys", "Girls", "Co-ed"] as Gender[],
  essentials: [
    { value: "food", label: "Food included" },
    { value: "mess", label: "Optional mess" },
    { value: "wifi", label: "Wi-Fi included" },
  ] as { value: Essential; label: string }[],
  curfew: [
    { value: "none", label: "No curfew" },
    { value: "22:30", label: "10:30 PM" },
    { value: "late", label: "11:00 PM or later" },
  ] as { value: CurfewChoice; label: string }[],
  sharing: ["Single", "Double", "Triple"] as Sharing[],
  sort: [
    { value: "walk", label: "Walk time" },
    { value: "price", label: "True monthly" },
    { value: "verified", label: "Recently verified" },
  ] as { value: SortKey; label: string }[],
};

export function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function matchesGender(listing: Listing, genders: Gender[]): boolean {
  if (genders.length === 0) return true;
  if (genders.includes(listing.gender)) return true;
  // A co-ed place accepts both boys and girls.
  return listing.gender === "Co-ed";
}

function matchesCurfew(listing: Listing, choices: CurfewChoice[]): boolean {
  if (choices.length === 0) return true;
  return choices.some((c) => {
    if (c === "none") return listing.curfew === "none";
    if (c === "22:30") return listing.curfew === "22:30";
    return listing.curfew === "23:00" || listing.curfew === "23:30";
  });
}

const ESSENTIAL_FIELD: Record<Essential, keyof Listing> = {
  food: "foodIncluded",
  mess: "optionalMess",
  wifi: "wifiIncluded",
};

export function matches(listing: Listing, f: Filters, asOf: string): boolean {
  const q = f.query.trim().toLowerCase();
  if (q && ![listing.name, listing.locality, listing.type].some((s) => s.toLowerCase().includes(q))) {
    return false;
  }
  const [min, max] = f.budget;
  if (listing.trueMonthly < min) return false;
  if (max < BUDGET_CAP && listing.trueMonthly > max) return false;
  if (f.walkMax !== null && listing.walkMinutes > f.walkMax) return false;
  if (f.types.length && !f.types.includes(listing.type)) return false;
  if (!matchesGender(listing, f.genders)) return false;
  if (!f.essentials.every((e) => listing[ESSENTIAL_FIELD[e]] === true)) return false;
  if (!matchesCurfew(listing, f.curfew)) return false;
  if (f.sharing.length && !listing.sharing.some((s) => f.sharing.includes(s))) return false;
  if (f.verifiedRecent && daysBetween(listing.verifiedOn, asOf) > RECENT_VERIFICATION_DAYS) return false;
  if (f.noBrokerage && !listing.noBrokerage) return false;
  return true;
}

const SORTERS: Record<SortKey, (a: Listing, b: Listing) => number> = {
  walk: (a, b) => a.walkMinutes - b.walkMinutes,
  price: (a, b) => a.trueMonthly - b.trueMonthly,
  verified: (a, b) => b.verifiedOn.localeCompare(a.verifiedOn),
};

export function applyFilters(listings: Listing[], f: Filters, sort: SortKey, asOf: string): Listing[] {
  return listings.filter((l) => matches(l, f, asOf)).sort(SORTERS[sort]);
}

/** Number of filter groups that differ from the defaults (search text excluded). */
export function activeFilterCount(f: Filters): number {
  const d = DEFAULT_FILTERS;
  return [
    f.budget[0] !== d.budget[0] || f.budget[1] !== d.budget[1],
    f.walkMax !== d.walkMax,
    f.types.length > 0,
    f.genders.length > 0,
    f.essentials.length > 0,
    f.curfew.length > 0,
    f.sharing.length > 0,
    f.verifiedRecent !== d.verifiedRecent,
    f.noBrokerage !== d.noBrokerage,
  ].filter(Boolean).length;
}

export function sortLabel(sort: SortKey): string {
  return OPTIONS.sort.find((o) => o.value === sort)!.label;
}
