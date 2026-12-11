"use server";

import { isPhotoDataUrl } from "@/lib/board";
import {
  getActionUser,
  saveVisit as saveVisitRecord,
  setHelpful,
  setNote as setNoteRecord,
  setSaved as setSavedRecord,
  setStage as setStageRecord,
  setVacancyAlerts,
} from "@/lib/data";
import type { ChecklistItemId, ManualStage, Visit } from "@/lib/types";
import { CHECKLIST, MAX_VISIT_PHOTOS } from "@/lib/visits";

/**
 * Writes behind the device stores in `src/lib/store.ts`. The store updates
 * the screen first; these persist the change for the signed-in student.
 */

/** `at`: server time of the write, so the device can tell it from older snapshots. */
export type SyncResult = { ok: true; at: number } | { ok: false; error: string };

const SIGNED_OUT: SyncResult = { ok: false, error: "Your session ended. Sign in again to keep your changes." };
const NOT_FOUND: SyncResult = { ok: false, error: "That place is no longer listed." };
const ok = (): SyncResult => ({ ok: true, at: Date.now() });

const isId = (value: unknown): value is string => typeof value === "string" && /^[\w-]{1,80}$/.test(value);

export async function syncSaved(listingId: string, saved: boolean): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  if (!isId(listingId)) return NOT_FOUND;
  return (await setSavedRecord(user.id, listingId, Boolean(saved))) ? ok() : NOT_FOUND;
}

const STAGES: readonly ManualStage[] = ["contacted", "rejected"];

export async function syncStage(listingId: string, stage: ManualStage | null): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  if (!isId(listingId) || (stage !== null && !STAGES.includes(stage))) return NOT_FOUND;
  return (await setStageRecord(user.id, listingId, stage)) ? ok() : NOT_FOUND;
}

const NOTE_LIMIT = 500;

export async function syncNote(listingId: string, note: string): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  if (!isId(listingId)) return NOT_FOUND;
  const text = String(note ?? "").slice(0, NOTE_LIMIT);
  return (await setNoteRecord(user.id, listingId, text)) ? ok() : NOT_FOUND;
}

const CHECK_IDS = new Set<string>(CHECKLIST.map((c) => c.id));

export async function syncVisit(visit: Visit): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  if (!visit || !isId(visit.listingId)) return NOT_FOUND;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(visit.date)) || !/^\d{2}:\d{2}$/.test(String(visit.time))) {
    return { ok: false, error: "Pick a valid date and time for the visit." };
  }
  const photos = Array.isArray(visit.photos) ? visit.photos.filter(isPhotoDataUrl).slice(0, MAX_VISIT_PHOTOS) : [];
  const checked = Array.isArray(visit.checked)
    ? (visit.checked.filter((c) => CHECK_IDS.has(c)) as ChecklistItemId[])
    : [];
  const saved = await saveVisitRecord(user.id, {
    listingId: visit.listingId,
    date: visit.date,
    time: visit.time,
    withFriend: Boolean(visit.withFriend),
    friendName: visit.friendName ? String(visit.friendName).slice(0, 60) : undefined,
    checked: [...new Set(checked)],
    photos,
  });
  return saved ? ok() : NOT_FOUND;
}

export async function syncHelpful(reviewId: string, helpful: boolean): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  if (!isId(reviewId)) return { ok: false, error: "That review is no longer available." };
  // Counts are read live (getReviewVotes), so there is no cache to refresh.
  const slug = await setHelpful(user.id, reviewId, Boolean(helpful));
  return slug ? ok() : { ok: false, error: "That review is no longer available." };
}

export async function syncVacancyAlerts(on: boolean): Promise<SyncResult> {
  const user = await getActionUser();
  if (!user) return SIGNED_OUT;
  await setVacancyAlerts(user.id, Boolean(on));
  return ok();
}
