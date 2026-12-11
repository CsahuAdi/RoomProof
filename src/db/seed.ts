/**
 * Loads the demo content into an empty (or demo) database:
 *   npm run db:seed
 *
 * Replaces the seeded campus, listings, reviews, demo students and their data.
 * Accounts created by real sign-ins are kept. Refuses to run in production.
 */
import { loadEnvConfig } from "@next/env";
import { inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { boardPosts, previewReviewMeta, ratings, residentReviews, seedMessages, seedReports } from "./seed-data/community";
import { listingDetails } from "./seed-data/details";
import { SNAPSHOT_AT, campus, listings, users } from "./seed-data/listings";
import { pipeline } from "./seed-data/pipeline";

loadEnvConfig(process.cwd());

// --if-empty seeds only a database with no listings yet (the first deploy of a demo), so it's safe anywhere.
const ifEmpty = process.argv.includes("--if-empty");
if (process.env.NODE_ENV === "production" && !process.argv.includes("--force") && !ifEmpty) {
  console.error("Refusing to seed a production database (pass --force if you really mean it).");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (see .env.example).");
  process.exit(1);
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle({ client: pool, schema, casing: "snake_case" });

  /* Shift every seeded date so relative labels read the same as in the designs. */
  const shiftMs = Date.now() - Date.parse(SNAPSHOT_AT);
  const DAY = 86_400_000;
  const shiftDays = Math.round(shiftMs / DAY);
  const at = (iso: string) => new Date(Date.parse(iso) + shiftMs);
  const atIso = (iso: string) => at(iso).toISOString();
  const day = (ymd: string) => new Date(Date.parse(`${ymd}T00:00:00Z`) + shiftDays * DAY).toISOString().slice(0, 10);

  if (ifEmpty) {
    const [{ n }] = (await db.execute(sql`select count(*)::int as n from listings`)).rows as { n: number }[];
    if (n > 0) {
      console.log(`Database already has ${n} listings; not seeding.`);
      await pool.end();
      return;
    }
  }

  const seededUserIds = users.map((u) => u.id);

  await db.transaction(async (tx) => {
    // The demo students and everything they created are replaced wholesale. Listings are
    // upserted so real students' shortlists and visits survive a re-seed.
    await tx.delete(schema.users).where(inArray(schema.users.id, seededUserIds));
    await tx
      .insert(schema.campuses)
      .values(campus)
      .onConflictDoUpdate({
        target: schema.campuses.id,
        set: { name: campus.name, locality: campus.locality },
      });

    await tx.insert(schema.users).values(
      users.map((u) => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        avatar: u.avatar ?? null,
        campusId: u.campusId,
        year: u.year,
        course: u.course,
        role: u.role ?? "student",
      })),
    );

    await tx
      .insert(schema.listings)
      .values(
        listings.map((l, position) => {
          const { id, slug, ...card } = l;
          const detail = listingDetails[slug];
          const breakdown = ratings[slug];
          if (!detail || !breakdown) throw new Error(`Missing detail or ratings for ${slug}`);
          const { reviews: _previews, slug: _slug, ...detailDoc } = detail;
          void _previews;
          void _slug;
          return {
            id,
            slug,
            campusId: campus.id,
            position,
            card: {
              ...card,
              verifiedOn: day(card.verifiedOn),
              vacancyConfirmedAt: atIso(card.vacancyConfirmedAt),
            },
            detail: detailDoc,
            ratings: breakdown,
          };
        }),
      )
      .onConflictDoUpdate({
        target: schema.listings.id,
        set: {
          slug: sql`excluded.slug`,
          position: sql`excluded.position`,
          card: sql`excluded.card`,
          detail: sql`excluded.detail`,
          ratings: sql`excluded.ratings`,
          updatedAt: sql`now()`,
        },
      });

    // Reviews: full reviews where we have them (their listing-page quote kept as the highlight),
    // otherwise the preview reviews with their stay details.
    const reviewRows: (typeof schema.reviews.$inferInsert)[] = [];
    for (const l of listings) {
      const previews = listingDetails[l.slug].reviews;
      const full = residentReviews[l.slug];
      if (full) {
        full.forEach((r, i) =>
          reviewRows.push({
            id: r.id,
            listingId: l.id,
            author: r.author,
            year: r.year,
            status: r.status,
            stayed: r.stayed,
            writtenOn: day(r.date),
            text: r.text,
            highlight: previews[i]?.text ?? null,
            helpfulBase: r.helpful,
            photo: r.photo ?? null,
            featured: i < previews.length ? i : null,
          }),
        );
      } else {
        previews.forEach((r, i) => {
          const meta = previewReviewMeta[r.id];
          if (!meta) throw new Error(`Missing review meta for ${r.id}`);
          reviewRows.push({
            id: r.id,
            listingId: l.id,
            author: r.author,
            year: r.year,
            status: r.status,
            stayed: meta.stayed,
            writtenOn: day(meta.date),
            text: r.text,
            helpfulBase: meta.helpful,
            featured: i,
          });
        });
      }
    }
    await tx.delete(schema.reviews).where(
      inArray(
        schema.reviews.listingId,
        listings.map((l) => l.id),
      ),
    );
    await tx.insert(schema.reviews).values(reviewRows);

    const ids = new Set([...pipeline.savedIds, ...Object.keys(pipeline.stages), ...Object.keys(pipeline.notes)]);
    const savedAt = (id: string) => at(SNAPSHOT_AT).getTime() - pipeline.savedIds.indexOf(id) * 3_600_000;
    await tx.insert(schema.shortlist).values(
      [...ids].map((listingId) => ({
        userId: "u_aarav",
        listingId,
        savedAt: pipeline.savedIds.includes(listingId) ? new Date(savedAt(listingId)) : null,
        stage: pipeline.stages[listingId] ?? null,
        note: pipeline.notes[listingId] ?? null,
      })),
    );

    await tx.insert(schema.visits).values(
      pipeline.visits.map((v) => ({
        userId: "u_aarav",
        listingId: v.listingId,
        date: day(v.date),
        time: v.time,
        withFriend: v.withFriend,
        friendName: v.friendName ?? null,
        checked: v.checked,
        photos: v.photos,
        photoCountExtra: v.photoCountExtra ?? 0,
      })),
    );

    await tx.insert(schema.boardPosts).values(
      boardPosts.map((p) => ({
        id: p.id,
        campusId: campus.id,
        authorId: p.authorId,
        kind: p.kind,
        title: p.title,
        body: p.body,
        rent: p.rent,
        area: p.area,
        walkMinutes: p.walkMinutes ?? null,
        availableFrom: p.availableFrom ? day(p.availableFrom) : null,
        preferences: p.preferences,
        postedAt: at(p.postedAt),
      })),
    );

    await tx.insert(schema.messages).values(
      seedMessages.map((m) => ({
        id: m.id,
        senderId: m.senderId,
        subjectKind: "post" as const,
        subjectId: m.postId,
        recipientId: m.recipientId,
        body: m.body,
        createdAt: at(m.createdAt),
        readAt: m.read ? at(m.createdAt) : null,
      })),
    );

    await tx.insert(schema.reports).values(
      seedReports.map((r) => ({ id: r.id, userId: r.userId, listingId: r.listingId, reason: r.reason, note: r.note, createdAt: at(r.createdAt) })),
    );
  });

  console.log(
    `Seeded ${listings.length} listings, ${users.length} accounts, ${boardPosts.length} board posts and ${seedReports.length} open report (dates shifted by ${shiftDays} days).`,
  );
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
