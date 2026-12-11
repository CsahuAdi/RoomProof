import "server-only";

import type {
  BoardPost,
  Campus,
  Listing,
  ListingDetail,
  ListingReviews,
  ListingWithDetail,
  ReportReason,
  ResidentReview,
  User,
  UserPipeline,
} from "@/lib/types";
import { DATA_AS_OF, DEMO_SIGN_IN_CODE, campus, currentUser, listings } from "./mock";
import { boardPosts, previewReviewMeta, ratings, residentReviews } from "./mock-community";
import { listingDetails } from "./mock-details";
import { pipeline } from "./mock-pipeline";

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

/** The student's saved places, stages, notes and visits, used to seed this device's copy. */
export async function getUserPipeline(): Promise<UserPipeline> {
  return pipeline;
}

export interface MySpaceData {
  /** Every listing that could be saved; the page shows the ones the student saved. */
  items: ListingWithDetail[];
  asOf: string;
}

export async function getMySpaceData(): Promise<MySpaceData> {
  return { items: listings.map(withDetail), asOf: DATA_AS_OF };
}

/* ------------------------------------------------------------------ */
/* Reviews, community board, reports                                    */
/* ------------------------------------------------------------------ */

export interface ReviewsPageData extends ListingPageData, ListingReviews {}

/** Category ratings and the full reviews behind a listing's "See all". */
export async function getListingReviews(slug: string): Promise<ReviewsPageData | undefined> {
  const page = await getListingPage(slug);
  if (!page) return undefined;
  const breakdown = ratings[slug];
  if (!breakdown) throw new Error(`No rating breakdown for listing "${slug}"`);
  const full: ResidentReview[] =
    residentReviews[slug] ??
    page.detail.reviews.map((r) => {
      const meta = previewReviewMeta[r.id];
      if (!meta) throw new Error(`No review meta for "${r.id}"`);
      return { ...r, ...meta };
    });
  return { ...page, ratings: breakdown, reviews: full };
}

export interface BoardData {
  posts: BoardPost[];
  user: User;
  asOf: string;
}

/** Posts from verified students of the signed-in student's college, newest first. */
export async function getBoardData(): Promise<BoardData> {
  const posts = [...boardPosts].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  return { posts, user: currentUser, asOf: DATA_AS_OF };
}

export type NewBoardPost = Omit<BoardPost, "id" | "authorId" | "authorName" | "authorTag" | "postedAt" | "photos">;

/** Mock: nothing is stored server-side; the device keeps the returned post. */
export async function createBoardPost(userId: string, post: NewBoardPost): Promise<BoardPost> {
  const author = userId === currentUser.id ? currentUser : null;
  if (!author) throw new Error("Unknown author");
  return {
    ...post,
    id: `p_${crypto.randomUUID()}`,
    authorId: author.id,
    authorName: author.firstName,
    authorTag: author.year,
    postedAt: new Date().toISOString(),
  };
}

/** Mock: accepted and dropped. A real backend queues it for the verification team. */
export async function createListingReport(
  userId: string,
  report: { slug: string; reason: ReportReason; note: string; photoCount: number },
): Promise<{ id: string }> {
  void userId;
  if (!listings.some((l) => l.slug === report.slug)) throw new Error(`Unknown listing "${report.slug}"`);
  return { id: `rep_${crypto.randomUUID()}` };
}

/** Mock: accepted and dropped. A real backend relays it to the other student's college email. */
export async function sendPeerMessage(userId: string, message: { to: string; context: string; text: string }) {
  void userId;
  void message;
  return { ok: true as const };
}

/* ------------------------------------------------------------------ */
/* Sign-in (mock: no email is sent; one demo code works for any address) */
/* ------------------------------------------------------------------ */

export interface SignInCodeResult {
  /** Present only in the mock build, so testers can finish signing in. */
  demoCode?: string;
}

export async function sendSignInCode(email: string): Promise<SignInCodeResult> {
  void email;
  return { demoCode: DEMO_SIGN_IN_CODE };
}

/** Returns the student the code belongs to, or null when it does not match. */
export async function verifySignInCode(email: string, code: string): Promise<User | null> {
  void email;
  return code === DEMO_SIGN_IN_CODE ? currentUser : null;
}
