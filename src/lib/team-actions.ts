"use server";

import { revalidatePath, updateTag } from "next/cache";
import { TAGS, getActionUser, recordListingCheck, resolveReport, vacancyAlertRecipients } from "@/lib/data";
import { pluralize } from "@/lib/format";
import { MAX_VACANCY } from "@/lib/listing";
import { sendEmail } from "@/lib/mailer";
import type { Listing, User } from "@/lib/types";

const NOT_TEAM = "Only the verification team can do this. Sign in again with your team account.";

async function teamUser(): Promise<User | null> {
  const user = await getActionUser();
  return user?.role === "team" ? user : null;
}

export type TeamResult = { ok: true } | { ok: false; error: string };

/** Closes a student's report: "fixed" after the listing was corrected, "dismissed" when it didn't hold up. */
export async function resolveReportAction(reportId: string, resolution: "fixed" | "dismissed"): Promise<TeamResult> {
  const user = await teamUser();
  if (!user) return { ok: false, error: NOT_TEAM };
  if (resolution !== "fixed" && resolution !== "dismissed") return { ok: false, error: "Choose fixed or dismissed." };
  const closed = await resolveReport(user.id, String(reportId), resolution);
  return closed ? { ok: true } : { ok: false, error: "Someone on the team already closed this report." };
}

export type RecheckResult = { ok: true; alerted: number } | { ok: false; error: string };

/**
 * Records a re-check of a listing's vacancy (and, after a site visit, today's
 * verification date). When beds or rooms open up, students who saved the
 * listing with vacancy alerts on are emailed.
 */
export async function recheckListing(input: { listingId: string; vacancyCount: number; verifiedToday: boolean }): Promise<RecheckResult> {
  const user = await teamUser();
  if (!user) return { ok: false, error: NOT_TEAM };
  const vacancyCount = Number(input.vacancyCount);
  if (!Number.isInteger(vacancyCount) || vacancyCount < 0 || vacancyCount > MAX_VACANCY) {
    return { ok: false, error: `Enter a whole number from 0 to ${MAX_VACANCY}.` };
  }
  const result = await recordListingCheck(String(input.listingId), { vacancyCount, verifiedToday: input.verifiedToday === true });
  if (!result) return { ok: false, error: "That listing no longer exists." };
  updateTag(TAGS.listings);
  // The listing pages are prerendered; without this the first visit after a check would still show the old count.
  revalidatePath("/", "layout");

  const opened = vacancyCount > 0 && vacancyCount > result.previousCount;
  if (!opened) return { ok: true, alerted: 0 };
  const recipients = await vacancyAlertRecipients(result.listing.id);
  const sent = await Promise.all(recipients.map((to) => emailVacancy(to, result.listing)));
  return { ok: true, alerted: sent.filter(Boolean).length };
}

/** Best-effort alert; a failed send is logged and the check still counts. */
async function emailVacancy(to: User, listing: Listing): Promise<boolean> {
  const base = process.env.APP_URL?.replace(/\/+$/, "");
  const free = pluralize(listing.vacancy.count, listing.vacancy.unit);
  const link = base ? `\n\nSee it: ${base}/listings/${listing.slug}` : "";
  try {
    await sendEmail({
      to: to.email,
      subject: `RoomProof: ${free} free at ${listing.name}`,
      text:
        `Hi ${to.firstName || "there"},\n\n` +
        `The RoomProof team just confirmed ${free} free at ${listing.name}, ${listing.locality}. ` +
        `You saved this place, so you're hearing first.${link}\n\n` +
        `Turn these emails off in Profile → Vacancy & visit alerts.`,
    });
    return true;
  } catch (error) {
    console.error("Vacancy alert email failed", error);
    return false;
  }
}
