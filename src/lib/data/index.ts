import "server-only";

import type { Campus, Listing, User } from "@/lib/types";
import { DATA_AS_OF, campus, currentUser, listings } from "./mock";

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
