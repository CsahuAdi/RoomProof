import "server-only";

import type { Campus, Listing, ListingDetail, ListingWithDetail, User } from "@/lib/types";
import { DATA_AS_OF, campus, currentUser, listings } from "./mock";
import { listingDetails } from "./mock-details";

/**
 * Data access layer. Every screen reads through these functions, so swapping
 * the mock for a real backend only touches this file.
 */

export interface DiscoverData {
  campus: Campus;
  user: User;
  listings: Listing[];
  asOf: string;
}

export async function getDiscoverData(): Promise<DiscoverData> {
  return { campus, user: currentUser, listings, asOf: DATA_AS_OF };
}

export async function getCurrentUser(): Promise<User> {
  return currentUser;
}

export async function getListingSlugs(): Promise<string[]> {
  return listings.map((l) => l.slug);
}

export async function getListing(slug: string): Promise<Listing | undefined> {
  return listings.find((l) => l.slug === slug);
}

function withDetail(listing: Listing): ListingWithDetail {
  const detail = listingDetails[listing.slug];
  if (!detail) throw new Error(`No detail record for listing "${listing.slug}"`);
  if (process.env.NODE_ENV !== "production") assertConsistent(listing, detail);
  return { listing, detail };
}

/** Catches mock edits that would make the cost card disagree with the Discover card. */
function assertConsistent(listing: Listing, detail: ListingDetail) {
  const extras = detail.monthlyExtras.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  if (listing.rent + extras !== listing.trueMonthly) {
    throw new Error(`${listing.slug}: rent + extras = ${listing.rent + extras}, trueMonthly = ${listing.trueMonthly}`);
  }
  if ((detail.upfront.brokerage === 0) !== listing.noBrokerage) {
    throw new Error(`${listing.slug}: brokerage ${detail.upfront.brokerage} disagrees with noBrokerage`);
  }
}

export interface ListingPageData extends ListingWithDetail {
  asOf: string;
}

export async function getListingPage(slug: string): Promise<ListingPageData | undefined> {
  const listing = listings.find((l) => l.slug === slug);
  return listing ? { ...withDetail(listing), asOf: DATA_AS_OF } : undefined;
}

export interface CompareData {
  /** Every listing that can be compared; the page picks the ones the student ticked. */
  items: ListingWithDetail[];
  asOf: string;
}

export async function getCompareData(): Promise<CompareData> {
  return { items: listings.map(withDetail), asOf: DATA_AS_OF };
}
