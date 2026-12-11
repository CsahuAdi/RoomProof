import "server-only";

import { randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { and, asc, count, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import { authorTag } from "@/lib/board";
import { END_SESSION_PATH, getSessionUserId } from "@/lib/session";
import { keyedHash } from "@/lib/session-token";
import type {
  BoardPost,
  BoardPostKind,
  BoardPreference,
  Campus,
  Listing,
  ListingReviews,
  ListingWithDetail,
  ManualStage,
  ReportReason,
  ResidentReview,
  Review,
  User,
  UserPipeline,
  ViewerState,
  Visit,
} from "@/lib/types";

/**
 * Data access layer. Every screen and server action reads and writes through
 * these functions; nothing else touches the database.
 *
 * Public content (listings, reviews, the board) is cached and tagged; writes
 * call `updateTag` with the same tags from their server actions.
 * Per-student data is read at request time and is always scoped to the
 * session's user.
 */

export const TAGS = {
  listings: "listings",
  reviews: (slug: string) => `reviews:${slug}`,
  board: (campusId: string) => `board:${campusId}`,
} as const;

const { campuses, users, listings, reviews, helpfulVotes, shortlist, visits, boardPosts, reports, messages, signInCodes } =
  schema;

/* ------------------------------------------------------------------ */
/* Mapping                                                              */
/* ------------------------------------------------------------------ */

type UserRow = typeof users.$inferSelect;
type ListingRow = typeof listings.$inferSelect;
type ReviewRow = typeof reviews.$inferSelect;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    avatar: row.avatar ?? undefined,
    campusId: row.campusId,
    year: row.year,
    course: row.course,
    email: row.email,
    role: row.role,
  };
}

function toListing(row: ListingRow): Listing {
  return { id: row.id, slug: row.slug, ...row.card };
}

/** "Rohan Kulkarni" → "Rohan K." (listing-page cards show initials only). */
function shortAuthor(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last && !last.endsWith(".") ? `${first} ${last[0]}.` : name;
}

function toPreview(row: ReviewRow): Review {
  return { id: row.id, author: shortAuthor(row.author), year: row.year, status: row.status, text: row.highlight ?? row.text };
}

function withDetail(row: ListingRow, featured: ReviewRow[]): ListingWithDetail {
  return {
    listing: toListing(row),
    detail: { slug: row.slug, ...row.detail, reviews: featured.map(toPreview) },
  };
}

/* ------------------------------------------------------------------ */
/* Campus and listings (public, cached)                                 */
/* ------------------------------------------------------------------ */

/**
 * The pilot runs on one campus. Every account is created on it, and the
 * public pages show its listings. PILOT_CAMPUS_ID picks it when there are several.
 */
async function pilotCampus(): Promise<Campus> {
  const wanted = process.env.PILOT_CAMPUS_ID;
  const [row] = wanted
    ? await db.select().from(campuses).where(eq(campuses.id, wanted))
    : await db.select().from(campuses).orderBy(asc(campuses.id)).limit(1);
  if (!row) throw new Error("No campus in the database. Run `npm run db:seed`.");
  return row;
}

export interface CampusListings {
  campus: Campus;
  items: ListingWithDetail[];
  /** When this snapshot was read; relative labels ("1d ago") are computed against it. */
  asOf: string;
}

/** Every listing on the pilot campus with its detail, in feed order. */
export async function getCampusListings(): Promise<CampusListings> {
  "use cache";
  cacheTag(TAGS.listings);
  cacheLife("minutes");

  const campus = await pilotCampus();
  const rows = await db.select().from(listings).where(eq(listings.campusId, campus.id)).orderBy(asc(listings.position));
  const featured = rows.length
    ? await db
        .select()
        .from(reviews)
        .where(and(inArray(reviews.listingId, rows.map((r) => r.id)), isNotNull(reviews.featured)))
        .orderBy(asc(reviews.featured))
    : [];
  return {
    campus,
    items: rows.map((row) => withDetail(row, featured.filter((r) => r.listingId === row.id))),
    asOf: new Date().toISOString(),
  };
}

export interface DiscoverData {
  campus: Campus;
  listings: Listing[];
  asOf: string;
}

/** The Discover feed. Public and cached; the greeting's name is read separately. */
export async function getDiscoverData(): Promise<DiscoverData> {
  const { campus, items, asOf } = await getCampusListings();
  return { campus, listings: items.map((i) => i.listing), asOf };
}

export async function getListingSlugs(): Promise<string[]> {
  return (await getCampusListings()).items.map((i) => i.listing.slug);
}

export async function getListing(slug: string): Promise<Listing | undefined> {
  return (await getCampusListings()).items.find((i) => i.listing.slug === slug)?.listing;
}

export interface ListingPageData extends ListingWithDetail {
  asOf: string;
}

export async function getListingPage(slug: string): Promise<ListingPageData | undefined> {
  const { items, asOf } = await getCampusListings();
  const item = items.find((i) => i.listing.slug === slug);
  return item ? { ...item, asOf } : undefined;
}

/** A listing to illustrate onboarding: the first in the feed. */
export async function getExampleListing(): Promise<ListingPageData> {
  const { items, asOf } = await getCampusListings();
  if (!items[0]) throw new Error("No listings in the database. Run `npm run db:seed`.");
  return { ...items[0], asOf };
}

export interface CompareData {
  /** Every listing that can be compared or saved; the page picks the ones the student chose. */
  items: ListingWithDetail[];
  asOf: string;
}

export async function getCompareData(): Promise<CompareData> {
  const { items, asOf } = await getCampusListings();
  return { items, asOf };
}

export type MySpaceData = CompareData;

export async function getMySpaceData(): Promise<MySpaceData> {
  return getCompareData();
}

/* ------------------------------------------------------------------ */
/* Reviews (public, cached)                                             */
/* ------------------------------------------------------------------ */

export interface ReviewsPageData extends ListingPageData, ListingReviews {}

/** Category ratings and every review of a listing, newest first. `helpful` is the imported base count only; see getReviewVotes. */
export async function getListingReviews(slug: string): Promise<ReviewsPageData | undefined> {
  "use cache";
  cacheTag(TAGS.listings, TAGS.reviews(slug));
  cacheLife("minutes");

  const [row] = await db.select().from(listings).where(eq(listings.slug, slug));
  if (!row) return undefined;
  const rows = await db.select().from(reviews).where(eq(reviews.listingId, row.id)).orderBy(desc(reviews.writtenOn));
  const full: ResidentReview[] = rows.map((r) => ({
    id: r.id,
    author: r.author,
    year: r.year,
    status: r.status,
    stayed: r.stayed,
    date: r.writtenOn,
    text: r.text,
    helpful: r.helpfulBase,
    photo: r.photo ?? undefined,
  }));
  const featured = rows.filter((r) => r.featured !== null).sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));
  return { ...withDetail(row, featured), asOf: new Date().toISOString(), ratings: row.ratings, reviews: full };
}

export interface ReviewVotes {
  /** Helpful votes cast on RoomProof per review, the signed-in student's included. */
  counts: Record<string, number>;
  /** Reviews the signed-in student voted for. */
  mine: string[];
}

/** Live helpful votes for a listing's reviews (request-time, so read inside Suspense). */
export async function getReviewVotes(slug: string): Promise<ReviewVotes> {
  const user = await getCurrentUser();
  const rows = await db
    .select({ reviewId: helpfulVotes.reviewId, votes: count(), mine: sql<boolean>`bool_or(${helpfulVotes.userId} = ${user.id})` })
    .from(helpfulVotes)
    .innerJoin(reviews, eq(reviews.id, helpfulVotes.reviewId))
    .innerJoin(listings, eq(listings.id, reviews.listingId))
    .where(eq(listings.slug, slug))
    .groupBy(helpfulVotes.reviewId);
  return {
    counts: Object.fromEntries(rows.map((r) => [r.reviewId, r.votes])),
    mine: rows.filter((r) => r.mine).map((r) => r.reviewId),
  };
}

/** Returns the listing slug the review belongs to, or null if there is no such review. */
export async function setHelpful(userId: string, reviewId: string, helpful: boolean): Promise<string | null> {
  const [row] = await db
    .select({ slug: listings.slug })
    .from(reviews)
    .innerJoin(listings, eq(listings.id, reviews.listingId))
    .where(eq(reviews.id, reviewId));
  if (!row) return null;
  if (helpful) await db.insert(helpfulVotes).values({ userId, reviewId }).onConflictDoNothing();
  else await db.delete(helpfulVotes).where(and(eq(helpfulVotes.userId, userId), eq(helpfulVotes.reviewId, reviewId)));
  return row.slug;
}

/* ------------------------------------------------------------------ */
/* The signed-in student                                                */
/* ------------------------------------------------------------------ */

async function findUser(id: string): Promise<User | null> {
  const [row] = await db.select().from(users).where(eq(users.id, id));
  return row ? toUser(row) : null;
}

/**
 * The signed-in student. Request-time (reads the session cookie), so call it
 * inside a Suspense boundary. A cookie for an account that no longer exists
 * is cleared and the visitor signs in again.
 */
export const getCurrentUser = cache(async (): Promise<User> => {
  const id = await getSessionUserId();
  const user = id ? await findUser(id) : null;
  if (!user) redirect(END_SESSION_PATH);
  return user;
});

/** For server actions: the session's student, or null (actions answer with an error instead of redirecting). */
export async function getActionUser(): Promise<User | null> {
  const id = await getSessionUserId();
  return id ? findUser(id) : null;
}

/** Everything the device mirrors for the signed-in student: shortlist, notes, visits, votes, settings. */
export async function getViewerState(): Promise<ViewerState> {
  const user = await getCurrentUser();
  const asOf = Date.now();
  const [rows, visitRows, votes, [prefs], unread] = await Promise.all([
    db.select().from(shortlist).where(eq(shortlist.userId, user.id)).orderBy(asc(shortlist.savedAt)),
    db.select().from(visits).where(eq(visits.userId, user.id)),
    db.select({ id: helpfulVotes.reviewId }).from(helpfulVotes).where(eq(helpfulVotes.userId, user.id)),
    db.select({ vacancyAlerts: users.vacancyAlerts }).from(users).where(eq(users.id, user.id)),
    unreadCount(user.id),
  ]);
  const pipeline: UserPipeline = {
    savedIds: rows.filter((r) => r.savedAt).map((r) => r.listingId),
    stages: Object.fromEntries(rows.flatMap((r) => (r.stage ? [[r.listingId, r.stage]] : []))),
    notes: Object.fromEntries(rows.flatMap((r) => (r.note ? [[r.listingId, r.note]] : []))),
    visits: visitRows.map(
      (v): Visit => ({
        listingId: v.listingId,
        date: v.date,
        time: v.time,
        withFriend: v.withFriend,
        friendName: v.friendName ?? undefined,
        checked: v.checked,
        photos: v.photos,
        photoCountExtra: v.photoCountExtra || undefined,
      }),
    ),
  };
  return {
    userId: user.id,
    asOf,
    pipeline,
    helpfulIds: votes.map((v) => v.id),
    preferences: { vacancyAlerts: prefs?.vacancyAlerts ?? true },
    unreadMessages: unread,
  };
}

async function listingExists(listingId: string): Promise<boolean> {
  const [row] = await db.select({ id: listings.id }).from(listings).where(eq(listings.id, listingId));
  return Boolean(row);
}

/** Upserts one field of the student's row for a place. Returns false for an unknown listing. */
async function updateShortlist(
  userId: string,
  listingId: string,
  patch: Partial<Pick<typeof shortlist.$inferInsert, "savedAt" | "stage" | "note">>,
): Promise<boolean> {
  if (!(await listingExists(listingId))) return false;
  await db
    .insert(shortlist)
    .values({ userId, listingId, ...patch })
    .onConflictDoUpdate({ target: [shortlist.userId, shortlist.listingId], set: { ...patch, updatedAt: sql`now()` } });
  return true;
}

export function setSaved(userId: string, listingId: string, saved: boolean) {
  return updateShortlist(userId, listingId, { savedAt: saved ? new Date() : null });
}

export function setStage(userId: string, listingId: string, stage: ManualStage | null) {
  return updateShortlist(userId, listingId, { stage });
}

export function setNote(userId: string, listingId: string, note: string) {
  return updateShortlist(userId, listingId, { note: note || null });
}

/** Creates or replaces the student's visit to a place. Returns false for an unknown listing. */
export async function saveVisit(userId: string, visit: Omit<Visit, "photoCountExtra">): Promise<boolean> {
  if (!(await listingExists(visit.listingId))) return false;
  const values = {
    date: visit.date,
    time: visit.time,
    withFriend: visit.withFriend,
    friendName: visit.friendName ?? null,
    checked: visit.checked,
    photos: visit.photos,
  };
  await db
    .insert(visits)
    .values({ userId, listingId: visit.listingId, ...values })
    .onConflictDoUpdate({ target: [visits.userId, visits.listingId], set: { ...values, updatedAt: sql`now()` } });
  return true;
}

/** Saves the student's name, year and course. Returns the updated student. */
export async function updateProfile(
  userId: string,
  profile: Pick<User, "firstName" | "lastName" | "year" | "course">,
): Promise<User | null> {
  const [row] = await db.update(users).set(profile).where(eq(users.id, userId)).returning();
  return row ? toUser(row) : null;
}

export async function setVacancyAlerts(userId: string, on: boolean) {
  await db.update(users).set({ vacancyAlerts: on }).where(eq(users.id, userId));
}

/* ------------------------------------------------------------------ */
/* Community board                                                      */
/* ------------------------------------------------------------------ */

const postColumns = {
  post: boardPosts,
  authorName: users.firstName,
  authorYear: users.year,
};

type PostRow = { post: typeof boardPosts.$inferSelect; authorName: string; authorYear: string };

function toPost({ post, authorName, authorYear }: PostRow): BoardPost {
  return {
    id: post.id,
    kind: post.kind,
    authorId: post.authorId,
    authorName,
    authorTag: authorTag(authorYear),
    title: post.title,
    body: post.body,
    rent: post.rent,
    area: post.area,
    walkMinutes: post.walkMinutes ?? undefined,
    availableFrom: post.availableFrom ?? undefined,
    preferences: post.preferences,
    postedAt: post.postedAt.toISOString(),
    photos: post.photos.length ? post.photos : undefined,
  };
}

async function campusPosts(campusId: string): Promise<{ posts: BoardPost[]; asOf: string }> {
  "use cache";
  cacheTag(TAGS.board(campusId));
  cacheLife("minutes");
  const rows = await db
    .select(postColumns)
    .from(boardPosts)
    .innerJoin(users, eq(users.id, boardPosts.authorId))
    .where(and(eq(boardPosts.campusId, campusId), isNull(boardPosts.removedAt)))
    .orderBy(desc(boardPosts.postedAt))
    .limit(200);
  return { posts: rows.map(toPost), asOf: new Date().toISOString() };
}

export interface BoardData {
  posts: BoardPost[];
  user: User;
  asOf: string;
}

/** Posts from verified students of the signed-in student's college, newest first. */
export async function getBoardData(): Promise<BoardData> {
  const user = await getCurrentUser();
  const { posts, asOf } = await campusPosts(user.campusId);
  return { posts, user, asOf };
}

/** The signed-in student's own live posts. */
export async function getMyPosts(): Promise<{ posts: BoardPost[]; asOf: string }> {
  const user = await getCurrentUser();
  const rows = await db
    .select(postColumns)
    .from(boardPosts)
    .innerJoin(users, eq(users.id, boardPosts.authorId))
    .where(and(eq(boardPosts.authorId, user.id), isNull(boardPosts.removedAt)))
    .orderBy(desc(boardPosts.postedAt));
  return { posts: rows.map(toPost), asOf: new Date().toISOString() };
}

export interface NewBoardPost {
  kind: BoardPostKind;
  title: string;
  body: string;
  rent: number;
  area: string;
  availableFrom: string;
  preferences: BoardPreference[];
  photos: string[];
}

export async function createBoardPost(author: User, post: NewBoardPost): Promise<BoardPost> {
  const [row] = await db
    .insert(boardPosts)
    .values({ id: `p_${randomUUID()}`, campusId: author.campusId, authorId: author.id, ...post })
    .returning();
  return toPost({ post: row, authorName: author.firstName, authorYear: author.year });
}

/** Soft-deletes the post when it belongs to `userId`. Returns the campus to refresh, or null. */
export async function removeBoardPost(userId: string, postId: string): Promise<string | null> {
  const [row] = await db
    .update(boardPosts)
    .set({ removedAt: new Date() })
    .where(and(eq(boardPosts.id, postId), eq(boardPosts.authorId, userId), isNull(boardPosts.removedAt)))
    .returning({ campusId: boardPosts.campusId });
  return row?.campusId ?? null;
}

/* ------------------------------------------------------------------ */
/* Reports and messages                                                 */
/* ------------------------------------------------------------------ */

export async function createListingReport(
  userId: string,
  report: { slug: string; reason: ReportReason; note: string; photo: string | null },
): Promise<{ id: string } | null> {
  const [listing] = await db.select({ id: listings.id }).from(listings).where(eq(listings.slug, report.slug));
  if (!listing) return null;
  const id = `rep_${randomUUID()}`;
  await db
    .insert(reports)
    .values({ id, userId, listingId: listing.id, reason: report.reason, note: report.note, photo: report.photo });
  return { id };
}

export interface MessageRecipient {
  /** Null for listings: the team routes those to a verified current resident. */
  user: User | null;
  subject: string;
}

/**
 * Stores a message about a board post (for its author) or a listing (for a
 * current resident). Returns who it is for, or null when the subject does not exist.
 */
export async function createMessage(
  sender: User,
  message: { subjectKind: "post" | "listing"; subjectId: string; body: string },
): Promise<MessageRecipient | null> {
  let recipient: MessageRecipient;
  if (message.subjectKind === "post") {
    const [row] = await db
      .select({ title: boardPosts.title, author: users })
      .from(boardPosts)
      .innerJoin(users, eq(users.id, boardPosts.authorId))
      .where(and(eq(boardPosts.id, message.subjectId), isNull(boardPosts.removedAt)));
    if (!row) return null;
    recipient = { user: toUser(row.author), subject: row.title };
  } else {
    const [row] = await db.select({ card: listings.card }).from(listings).where(eq(listings.id, message.subjectId));
    if (!row) return null;
    recipient = { user: null, subject: row.card.name };
  }
  await db.insert(messages).values({
    id: `msg_${randomUUID()}`,
    senderId: sender.id,
    subjectKind: message.subjectKind,
    subjectId: message.subjectId,
    recipientId: recipient.user?.id ?? null,
    body: message.body,
  });
  return recipient;
}

/* ------------------------------------------------------------------ */
/* Verification team                                                    */
/* ------------------------------------------------------------------ */

/** The signed-in team member; anyone else gets a 404 (the console isn't advertised). */
export async function getTeamUser(): Promise<User> {
  const user = await getCurrentUser();
  if (user.role !== "team") notFound();
  return user;
}

export interface TeamReport {
  id: string;
  listing: { id: string; slug: string; name: string };
  reason: ReportReason;
  note: string;
  photo: string | null;
  reporter: string;
  createdAt: string;
  resolution: "fixed" | "dismissed" | null;
  resolvedAt: string | null;
}

/** Open reports oldest first, then the last few resolved ones. */
export async function getTeamReports(): Promise<{ open: TeamReport[]; recent: TeamReport[]; asOf: string }> {
  await getTeamUser();
  const base = () =>
    db
      .select({ report: reports, card: listings.card, slug: listings.slug, reporter: users.firstName, reporterLast: users.lastName })
      .from(reports)
      .innerJoin(listings, eq(listings.id, reports.listingId))
      .innerJoin(users, eq(users.id, reports.userId));
  const [openRows, recentRows] = await Promise.all([
    base().where(eq(reports.status, "open")).orderBy(asc(reports.createdAt)).limit(200),
    base().where(eq(reports.status, "resolved")).orderBy(desc(reports.resolvedAt)).limit(10),
  ]);
  const toReport = (r: (typeof openRows)[number]): TeamReport => ({
    id: r.report.id,
    listing: { id: r.report.listingId, slug: r.slug, name: r.card.name },
    reason: r.report.reason,
    note: r.report.note,
    photo: r.report.photo,
    reporter: [r.reporter, r.reporterLast].filter(Boolean).join(" "),
    createdAt: r.report.createdAt.toISOString(),
    resolution: r.report.resolution ?? null,
    resolvedAt: r.report.resolvedAt?.toISOString() ?? null,
  });
  return { open: openRows.map(toReport), recent: recentRows.map(toReport), asOf: new Date().toISOString() };
}

/** Closes an open report. Returns false when it was already closed or doesn't exist. */
export async function resolveReport(teamUserId: string, reportId: string, resolution: "fixed" | "dismissed"): Promise<boolean> {
  const rows = await db
    .update(reports)
    .set({ status: "resolved", resolution, resolvedBy: teamUserId, resolvedAt: new Date() })
    .where(and(eq(reports.id, reportId), eq(reports.status, "open")))
    .returning({ id: reports.id });
  return rows.length > 0;
}

export interface ListingCheckResult {
  listing: Listing;
  previousCount: number;
}

/**
 * Records a re-check of a listing: the beds or rooms free now, and (when
 * the team visited) today's verification date. Returns null for an unknown listing.
 */
export async function recordListingCheck(
  listingId: string,
  check: { vacancyCount: number; verifiedToday: boolean },
): Promise<ListingCheckResult | null> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(listings).where(eq(listings.id, listingId)).for("update");
    if (!row) return null;
    const now = new Date();
    const todayIST = new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
    const card = {
      ...row.card,
      vacancy: { ...row.card.vacancy, count: check.vacancyCount },
      vacancyConfirmedAt: now.toISOString(),
      ...(check.verifiedToday ? { verifiedOn: todayIST } : {}),
    };
    const [updated] = await tx.update(listings).set({ card, updatedAt: now }).where(eq(listings.id, listingId)).returning();
    return { listing: toListing(updated), previousCount: row.card.vacancy.count };
  });
}

/** Students who saved the listing and want vacancy alerts. */
export async function vacancyAlertRecipients(listingId: string): Promise<User[]> {
  const rows = await db
    .select({ user: users })
    .from(shortlist)
    .innerJoin(users, eq(users.id, shortlist.userId))
    .where(and(eq(shortlist.listingId, listingId), isNotNull(shortlist.savedAt), eq(users.vacancyAlerts, true)));
  return rows.map((r) => toUser(r.user));
}

/** Open report counts per listing, for the console's listing list. */
export async function openReportCounts(): Promise<Record<string, number>> {
  const rows = await db
    .select({ listingId: reports.listingId, n: count() })
    .from(reports)
    .where(eq(reports.status, "open"))
    .groupBy(reports.listingId);
  return Object.fromEntries(rows.map((r) => [r.listingId, r.n]));
}

/* ------------------------------------------------------------------ */
/* Conversations (messages about board posts)                           */
/* ------------------------------------------------------------------ */

/** A conversation is one board post between two students: "<postId>--<otherUserId>". */
export function conversationKey(postId: string, otherId: string): string {
  return `${postId}--${otherId}`;
}

export function parseConversationKey(key: string): { postId: string; otherId: string } | null {
  const match = /^([\w-]{1,80}?)--([\w-]{1,80})$/.exec(key);
  return match ? { postId: match[1], otherId: match[2] } : null;
}

type Person = Pick<User, "id" | "firstName" | "lastName" | "avatar" | "year" | "course">;

const toPerson = (u: UserRow): Person => ({
  id: u.id,
  firstName: u.firstName,
  lastName: u.lastName,
  avatar: u.avatar ?? undefined,
  year: u.year,
  course: u.course,
});

export interface ConversationSummary {
  key: string;
  post: { id: string; title: string; removed: boolean };
  other: Person;
  last: { body: string; at: string; fromMe: boolean };
  unread: number;
}

/** Messages between two different students about a post, one of them `me`. */
const involves = (me: string) =>
  and(
    eq(messages.subjectKind, "post"),
    isNotNull(messages.recipientId),
    sql`${messages.senderId} <> ${messages.recipientId}`,
    sql`(${messages.senderId} = ${me} or ${messages.recipientId} = ${me})`,
  );

/** The signed-in student's conversations, most recent first. */
export async function getConversations(): Promise<{ conversations: ConversationSummary[]; asOf: string }> {
  const me = (await getCurrentUser()).id;
  const rows = await db
    .select({ message: messages, title: boardPosts.title, removedAt: boardPosts.removedAt })
    .from(messages)
    .innerJoin(boardPosts, eq(boardPosts.id, messages.subjectId))
    .where(involves(me))
    .orderBy(desc(messages.createdAt))
    .limit(500);

  const byKey = new Map<string, { summary: Omit<ConversationSummary, "other">; otherId: string }>();
  for (const { message: m, title, removedAt } of rows) {
    const otherId = m.senderId === me ? m.recipientId! : m.senderId;
    const key = conversationKey(m.subjectId, otherId);
    let entry = byKey.get(key);
    if (!entry) {
      entry = {
        otherId,
        summary: {
          key,
          post: { id: m.subjectId, title, removed: removedAt !== null },
          last: { body: m.body, at: m.createdAt.toISOString(), fromMe: m.senderId === me },
          unread: 0,
        },
      };
      byKey.set(key, entry);
    }
    if (m.recipientId === me && m.readAt === null) entry.summary.unread += 1;
  }

  const ids = [...new Set([...byKey.values()].map((e) => e.otherId))];
  const people = ids.length ? await db.select().from(users).where(inArray(users.id, ids)) : [];
  const personById = new Map(people.map((u) => [u.id, toPerson(u)]));
  const conversations = [...byKey.values()].flatMap(({ summary, otherId }) => {
    const other = personById.get(otherId);
    return other ? [{ ...summary, other }] : [];
  });
  return { conversations, asOf: new Date().toISOString() };
}

export interface ConversationMessage {
  id: string;
  body: string;
  at: string;
  fromMe: boolean;
}

export interface Conversation {
  key: string;
  post: { id: string; title: string; rent: number; area: string; kind: BoardPostKind; removed: boolean; mine: boolean };
  other: Person;
  messages: ConversationMessage[];
  asOf: string;
}

/** Only participants can open a conversation; anyone else (or a bad key) gets null. */
export async function getConversation(key: string): Promise<Conversation | null> {
  const parsed = parseConversationKey(key);
  if (!parsed) return null;
  const me = (await getCurrentUser()).id;
  const { postId, otherId } = parsed;
  if (otherId === me) return null;

  const [post] = await db.select().from(boardPosts).where(eq(boardPosts.id, postId));
  const [other] = await db.select().from(users).where(eq(users.id, otherId));
  if (!post || !other) return null;
  const rows = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.subjectKind, "post"),
        eq(messages.subjectId, postId),
        sql`((${messages.senderId} = ${me} and ${messages.recipientId} = ${otherId}) or (${messages.senderId} = ${otherId} and ${messages.recipientId} = ${me}))`,
      ),
    )
    .orderBy(asc(messages.createdAt))
    .limit(500);
  if (rows.length === 0) return null;

  return {
    key,
    post: {
      id: post.id,
      title: post.title,
      rent: post.rent,
      area: post.area,
      kind: post.kind,
      removed: post.removedAt !== null,
      mine: post.authorId === me,
    },
    other: toPerson(other),
    messages: rows.map((m) => ({ id: m.id, body: m.body, at: m.createdAt.toISOString(), fromMe: m.senderId === me })),
    asOf: new Date().toISOString(),
  };
}

/** Marks what `otherId` sent `userId` about the post as read. Returns the student's remaining unread count. */
export async function markConversationRead(userId: string, postId: string, otherId: string): Promise<number> {
  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(messages.subjectKind, "post"),
        eq(messages.subjectId, postId),
        eq(messages.senderId, otherId),
        eq(messages.recipientId, userId),
        isNull(messages.readAt),
      ),
    );
  return unreadCount(userId);
}

export async function unreadCount(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(messages)
    .where(
      and(
        eq(messages.recipientId, userId),
        isNull(messages.readAt),
        eq(messages.subjectKind, "post"),
        sql`${messages.senderId} <> ${messages.recipientId}`,
      ),
    );
  return row?.n ?? 0;
}

/**
 * A reply inside an existing conversation. Returns the recipient and post
 * title, or null when there is no such conversation for this sender.
 */
export async function createReply(
  sender: User,
  key: string,
  body: string,
): Promise<{ recipient: User; postTitle: string } | null> {
  const parsed = parseConversationKey(key);
  if (!parsed || parsed.otherId === sender.id) return null;
  const { postId, otherId } = parsed;
  const [existing] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(
      and(
        eq(messages.subjectKind, "post"),
        eq(messages.subjectId, postId),
        sql`((${messages.senderId} = ${sender.id} and ${messages.recipientId} = ${otherId}) or (${messages.senderId} = ${otherId} and ${messages.recipientId} = ${sender.id}))`,
      ),
    )
    .limit(1);
  if (!existing) return null;
  const [[post], [other]] = await Promise.all([
    db.select({ title: boardPosts.title }).from(boardPosts).where(eq(boardPosts.id, postId)),
    db.select().from(users).where(eq(users.id, otherId)),
  ]);
  if (!post || !other) return null;
  await db.insert(messages).values({
    id: `msg_${randomUUID()}`,
    senderId: sender.id,
    subjectKind: "post",
    subjectId: postId,
    recipientId: otherId,
    body,
  });
  return { recipient: toUser(other), postTitle: post.title };
}

/* ------------------------------------------------------------------ */
/* Sign-in codes                                                        */
/* ------------------------------------------------------------------ */

export const CODE_TTL_MINUTES = 10;
export const CODE_MAX_ATTEMPTS = 5;
export const CODE_RESEND_SECONDS = 30;

const codeHash = (email: string, code: string) => keyedHash(`signin:${email}:${code}`);

export type IssueCodeResult = { ok: true; code: string } | { ok: false; retryInSeconds: number };

/** Creates a fresh 6-digit code for the email (replacing any earlier one), at most once per 30 s. */
export async function issueSignInCode(email: string): Promise<IssueCodeResult> {
  const [existing] = await db.select({ sentAt: signInCodes.sentAt }).from(signInCodes).where(eq(signInCodes.email, email));
  if (existing) {
    const wait = CODE_RESEND_SECONDS - Math.floor((Date.now() - existing.sentAt.getTime()) / 1000);
    if (wait > 0) return { ok: false, retryInSeconds: wait };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const values = {
    codeHash: codeHash(email, code),
    expiresAt: new Date(Date.now() + CODE_TTL_MINUTES * 60_000),
    attempts: 0,
    sentAt: new Date(),
  };
  await db
    .insert(signInCodes)
    .values({ email, ...values })
    .onConflictDoUpdate({ target: signInCodes.email, set: values });
  return { ok: true, code };
}

/** Forgets an issued code (its email could not be sent). */
export async function discardSignInCode(email: string): Promise<void> {
  await db.delete(signInCodes).where(eq(signInCodes.email, email));
}

export type VerifyCodeResult = { ok: true; user: User } | { ok: false; reason: "invalid" | "expired" | "locked" };

/** Checks the code; on success it is used up and the student's account is found or created. */
export async function verifySignInCode(email: string, code: string): Promise<VerifyCodeResult> {
  const [row] = await db.select().from(signInCodes).where(eq(signInCodes.email, email));
  if (!row || row.expiresAt.getTime() < Date.now()) return { ok: false, reason: "expired" };
  if (row.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, reason: "locked" };

  const given = Buffer.from(codeHash(email, code));
  const expected = Buffer.from(row.codeHash);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    await db
      .update(signInCodes)
      .set({ attempts: sql`${signInCodes.attempts} + 1` })
      .where(eq(signInCodes.email, email));
    return { ok: false, reason: row.attempts + 1 >= CODE_MAX_ATTEMPTS ? "locked" : "invalid" };
  }

  // Delete-returning makes the code single-use even if two requests race.
  const [used] = await db.delete(signInCodes).where(eq(signInCodes.email, email)).returning({ email: signInCodes.email });
  if (!used) return { ok: false, reason: "expired" };
  return { ok: true, user: await findOrCreateUser(email) };
}

/** "aarav.mehta@nmims.edu.in" → "Aarav" (until the student edits their profile). */
function nameFromEmail(email: string): string {
  const local = email.split("@")[0].split(/[._+-]/)[0] ?? "";
  const letters = local.replace(/[^a-z]/gi, "");
  return letters ? letters[0].toUpperCase() + letters.slice(1).toLowerCase() : "Student";
}

async function findOrCreateUser(email: string): Promise<User> {
  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) return toUser(existing);
  const campus = await pilotCampus();
  const [created] = await db
    .insert(users)
    .values({ id: `u_${randomUUID()}`, email, firstName: nameFromEmail(email), campusId: campus.id })
    .onConflictDoNothing({ target: users.email })
    .returning();
  if (created) return toUser(created);
  // Created by a parallel sign-in a moment ago.
  const [row] = await db.select().from(users).where(eq(users.email, email));
  return toUser(row);
}
