"use server";

import { cookies } from "next/headers";
import {
  MESSAGE_MAX,
  REPORT_NOTE_MAX,
  isReportReason,
  splitNote,
  validatePost,
  type NewPostErrors,
  type NewPostInput,
} from "@/lib/board";
import { createBoardPost, createListingReport, sendPeerMessage } from "@/lib/data";
import { SESSION_COOKIE, decodeSession } from "@/lib/session-token";
import type { BoardPost } from "@/lib/types";

const SIGNED_OUT = "Your session ended. Sign in again to continue.";

async function sessionUserId(): Promise<string | null> {
  return decodeSession((await cookies()).get(SESSION_COOKIE)?.value)?.userId ?? null;
}

/** Today in IST, YYYY-MM-DD. */
function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

export type PostResult = { ok: true; post: BoardPost } | { ok: false; errors: NewPostErrors; message?: string };

export async function publishBoardPost(input: NewPostInput): Promise<PostResult> {
  const userId = await sessionUserId();
  if (!userId) return { ok: false, errors: {}, message: SIGNED_OUT };

  const clean: NewPostInput = {
    kind: input.kind,
    area: String(input.area ?? "").trim().slice(0, 80),
    rent: Math.round(Number(input.rent)),
    availableFrom: String(input.availableFrom ?? ""),
    note: String(input.note ?? "").trim(),
    preferences: Array.isArray(input.preferences) ? input.preferences : [],
  };
  const errors = validatePost(clean, todayIST());
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const { title, body } = splitNote(clean.note, clean.area, clean.kind);
  const post = await createBoardPost(userId, {
    kind: clean.kind,
    title,
    body,
    rent: clean.rent,
    area: clean.area,
    availableFrom: clean.availableFrom,
    preferences: clean.preferences,
  });
  return { ok: true, post };
}

export type SimpleResult = { ok: true } | { ok: false; error: string };

export async function submitListingReport(input: {
  slug: string;
  reason: string;
  note: string;
  photoCount: number;
}): Promise<SimpleResult> {
  const userId = await sessionUserId();
  if (!userId) return { ok: false, error: SIGNED_OUT };
  if (!isReportReason(input.reason)) return { ok: false, error: "Choose what went wrong." };
  const note = String(input.note ?? "").trim();
  if (note.length > REPORT_NOTE_MAX) return { ok: false, error: `Keep the note under ${REPORT_NOTE_MAX} characters.` };
  try {
    await createListingReport(userId, {
      slug: String(input.slug),
      reason: input.reason,
      note,
      photoCount: Math.max(0, Math.min(1, Number(input.photoCount) || 0)),
    });
  } catch {
    return { ok: false, error: "We couldn't find that listing. Go back and try again." };
  }
  return { ok: true };
}

export async function sendMessage(input: { to: string; context: string; text: string }): Promise<SimpleResult> {
  const userId = await sessionUserId();
  if (!userId) return { ok: false, error: SIGNED_OUT };
  const text = String(input.text ?? "").trim();
  if (text.length < 2) return { ok: false, error: "Write a message first." };
  if (text.length > MESSAGE_MAX) return { ok: false, error: `Keep it under ${MESSAGE_MAX} characters.` };
  await sendPeerMessage(userId, { to: String(input.to), context: String(input.context), text });
  return { ok: true };
}
