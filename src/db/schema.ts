import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type {
  BoardPostKind,
  BoardPreference,
  ChecklistItemId,
  Listing,
  ListingDetail,
  ManualStage,
  RatingBreakdown,
  ReportReason,
  Review,
} from "@/lib/types";

/**
 * RoomProof database (PostgreSQL).
 *
 * Listing content is curated by the verification team and read as a whole, so
 * the card and the detail page are kept as typed JSON documents. Everything
 * students create (accounts, shortlists, visits, posts, votes, reports,
 * messages) is relational.
 */

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const campuses = pgTable("campuses", {
  id: text().primaryKey(),
  name: text().notNull(),
  locality: text().notNull(),
});

export const users = pgTable("users", {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull().default(""),
  avatar: text(),
  campusId: text("campus_id")
    .notNull()
    .references(() => campuses.id),
  /** "3rd yr"; empty until the student adds it. */
  year: text().notNull().default(""),
  course: text().notNull().default(""),
  vacancyAlerts: boolean("vacancy_alerts").notNull().default(true),
  /** "team": the verification team (reviews reports, re-checks listings). Granted with `npm run team:add`. */
  role: text().$type<"student" | "team">().notNull().default("student"),
  createdAt: created(),
});

/** Detail fields stored as one document; reviews live in their own table. */
export type ListingDetailDoc = Omit<ListingDetail, "slug" | "reviews">;
/** Card fields stored as one document (id and slug are columns). */
export type ListingCardDoc = Omit<Listing, "id" | "slug">;

export const listings = pgTable(
  "listings",
  {
    id: text().primaryKey(),
    slug: text().notNull().unique(),
    campusId: text("campus_id")
      .notNull()
      .references(() => campuses.id),
    /** Feed order before the student sorts. */
    position: integer().notNull(),
    card: jsonb().$type<ListingCardDoc>().notNull(),
    detail: jsonb().$type<ListingDetailDoc>().notNull(),
    ratings: jsonb().$type<RatingBreakdown>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("listings_campus_idx").on(t.campusId, t.position)],
);

export const reviews = pgTable(
  "reviews",
  {
    id: text().primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    /** Full name; the listing page shortens it to "Rohan K.". */
    author: text().notNull(),
    year: text().notNull(),
    status: jsonb().$type<Review["status"]>().notNull(),
    stayed: text().notNull(),
    /** YYYY-MM-DD */
    writtenOn: text("written_on").notNull(),
    text: text().notNull(),
    /** Short quote for the listing page; falls back to `text`. */
    highlight: text(),
    /** Votes from before RoomProof tracked them per student. */
    helpfulBase: integer("helpful_base").notNull().default(0),
    photo: jsonb().$type<{ src: string; alt: string }>(),
    /** Order on the listing page; null = only on the Reviews screen. */
    featured: integer(),
  },
  (t) => [index("reviews_listing_idx").on(t.listingId, t.writtenOn)],
);

export const helpfulVotes = pgTable(
  "helpful_votes",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reviewId: text("review_id")
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    createdAt: created(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.reviewId] }), index("helpful_votes_review_idx").on(t.reviewId)],
);

/** One row per student and place they have touched: saved, stage, private note. */
export const shortlist = pgTable(
  "shortlist",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    /** Null when not saved. */
    savedAt: timestamp("saved_at", { withTimezone: true }),
    stage: text().$type<ManualStage>(),
    note: text(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
);

export const visits = pgTable(
  "visits",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    date: text().notNull(),
    time: text().notNull(),
    withFriend: boolean("with_friend").notNull().default(false),
    friendName: text("friend_name"),
    checked: jsonb().$type<ChecklistItemId[]>().notNull().default([]),
    /** Small JPEG data URLs (shrunk on the device). */
    photos: jsonb().$type<string[]>().notNull().default([]),
    photoCountExtra: integer("photo_count_extra").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
);

export const boardPosts = pgTable(
  "board_posts",
  {
    id: text().primaryKey(),
    campusId: text("campus_id")
      .notNull()
      .references(() => campuses.id),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text().$type<BoardPostKind>().notNull(),
    title: text().notNull(),
    body: text().notNull(),
    rent: integer().notNull(),
    area: text().notNull(),
    walkMinutes: integer("walk_minutes"),
    availableFrom: text("available_from"),
    preferences: jsonb().$type<BoardPreference[]>().notNull().default([]),
    photos: jsonb().$type<string[]>().notNull().default([]),
    postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
    removedAt: timestamp("removed_at", { withTimezone: true }),
  },
  (t) => [index("board_posts_campus_idx").on(t.campusId, t.postedAt), index("board_posts_author_idx").on(t.authorId)],
);

export const reports = pgTable("reports", {
  id: text().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  listingId: text("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  reason: text().$type<ReportReason>().notNull(),
  note: text().notNull().default(""),
  photo: text(),
  /** open → the verification team re-checks the place → resolved */
  status: text().$type<"open" | "resolved">().notNull().default("open"),
  createdAt: created(),
  /** How the team closed it: the listing was corrected, or the report didn't hold up. */
  resolution: text().$type<"fixed" | "dismissed">(),
  resolvedBy: text("resolved_by").references(() => users.id, { onDelete: "set null" }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export const messages = pgTable(
  "messages",
  {
    id: text().primaryKey(),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** What the message is about: a board post (goes to its author) or a listing (goes to a current resident). */
    subjectKind: text("subject_kind").$type<"post" | "listing">().notNull(),
    subjectId: text("subject_id").notNull(),
    /** Known for posts; for listings the team routes it to a verified resident. */
    recipientId: text("recipient_id").references(() => users.id, { onDelete: "set null" }),
    body: text().notNull(),
    createdAt: created(),
    /** When the recipient opened the conversation; null while unread. */
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (t) => [
    index("messages_recipient_idx").on(t.recipientId, t.readAt),
    index("messages_subject_idx").on(t.subjectKind, t.subjectId),
  ],
);

/** One pending sign-in code per email (hashed), replaced on every send. */
export const signInCodes = pgTable("sign_in_codes", {
  email: text().primaryKey(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  attempts: integer().notNull().default(0),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
});
