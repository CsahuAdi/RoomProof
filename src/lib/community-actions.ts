"use server";

import { updateTag } from "next/cache";
import {
  MAX_POST_PHOTOS,
  MESSAGE_MAX,
  REPORT_NOTE_MAX,
  isPhotoDataUrl,
  isReportReason,
  splitNote,
  validatePost,
  type NewPostErrors,
  type NewPostInput,
} from "@/lib/board";
import {
  TAGS,
  createBoardPost,
  createListingReport,
  createMessage,
  createReply,
  getActionUser,
  markConversationRead,
  parseConversationKey,
  removeBoardPost,
} from "@/lib/data";
import { sendEmail } from "@/lib/mailer";
import type { BoardPost, User } from "@/lib/types";

const SIGNED_OUT = "Your session ended. Sign in again to continue.";

/** Today in IST, YYYY-MM-DD. */
function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

export type PostResult = { ok: true; post: BoardPost } | { ok: false; errors: NewPostErrors; message?: string };

export async function publishBoardPost(input: NewPostInput & { photos?: string[] }): Promise<PostResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, errors: {}, message: SIGNED_OUT };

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

  const photos = Array.isArray(input.photos) ? input.photos : [];
  if (photos.length > MAX_POST_PHOTOS || !photos.every(isPhotoDataUrl)) {
    return { ok: false, errors: {}, message: "One of the photos couldn't be used. Remove it and try again." };
  }

  const { title, body } = splitNote(clean.note, clean.area, clean.kind);
  const post = await createBoardPost(user, {
    kind: clean.kind,
    title,
    body,
    rent: clean.rent,
    area: clean.area,
    availableFrom: clean.availableFrom,
    preferences: [...new Set(clean.preferences)],
    photos,
  });
  updateTag(TAGS.board(user.campusId));
  return { ok: true, post };
}

export type SimpleResult = { ok: true } | { ok: false; error: string };

export async function removePost(postId: string): Promise<SimpleResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, error: SIGNED_OUT };
  const campusId = await removeBoardPost(user.id, String(postId));
  if (!campusId) return { ok: false, error: "That post was already removed." };
  updateTag(TAGS.board(campusId));
  return { ok: true };
}

export async function submitListingReport(input: {
  slug: string;
  reason: string;
  note: string;
  photo: string | null;
}): Promise<SimpleResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, error: SIGNED_OUT };
  if (!isReportReason(input.reason)) return { ok: false, error: "Choose what went wrong." };
  const note = String(input.note ?? "").trim();
  if (note.length > REPORT_NOTE_MAX) return { ok: false, error: `Keep the note under ${REPORT_NOTE_MAX} characters.` };
  const photo = input.photo ?? null;
  if (photo !== null && !isPhotoDataUrl(photo)) return { ok: false, error: "That photo couldn't be used. Try another." };

  const report = await createListingReport(user.id, { slug: String(input.slug), reason: input.reason, note, photo });
  if (!report) return { ok: false, error: "We couldn't find that listing. Go back and try again." };
  return { ok: true };
}

export type MessageSubject = { kind: "post" | "listing"; id: string };

/**
 * Stores the message and, for a board post, emails it to the author with the
 * sender's college address as Reply-To. Listing questions wait in the team's
 * queue for a verified resident. Phone numbers are never exchanged here.
 */
export async function sendMessage(input: { subject: MessageSubject; text: string }): Promise<SimpleResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, error: SIGNED_OUT };
  const text = String(input.text ?? "").trim();
  if (text.length < 2) return { ok: false, error: "Write a message first." };
  if (text.length > MESSAGE_MAX) return { ok: false, error: `Keep it under ${MESSAGE_MAX} characters.` };
  const kind = input.subject?.kind;
  if (kind !== "post" && kind !== "listing") return { ok: false, error: "That conversation isn't available." };

  const recipient = await createMessage(user, { subjectKind: kind, subjectId: String(input.subject.id), body: text });
  if (!recipient) return { ok: false, error: "That post or listing is no longer available." };
  if (recipient.user?.id === user.id) return { ok: true };

  if (recipient.user) await emailMessage(user, recipient.user, recipient.subject, text);
  return { ok: true };
}

/** Best-effort email copy of a message; it is stored either way and shows in Messages. */
async function emailMessage(from: User, to: User, subject: string, text: string) {
  const sender = [from.firstName, from.lastName].filter(Boolean).join(" ");
  try {
    await sendEmail({
      to: to.email,
      subject: `RoomProof: ${sender} about "${subject}"`,
      text: `${text}\n\n— ${[sender, from.year, from.course].filter(Boolean).join(", ")}\nReply in RoomProof Messages, or reply to this email to answer ${from.firstName} directly.`,
      replyTo: from.email,
    });
  } catch (error) {
    console.error("Message email failed", error);
  }
}

export async function replyToConversation(input: { key: string; text: string }): Promise<SimpleResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, error: SIGNED_OUT };
  const text = String(input.text ?? "").trim();
  if (text.length < 1) return { ok: false, error: "Write a message first." };
  if (text.length > MESSAGE_MAX) return { ok: false, error: `Keep it under ${MESSAGE_MAX} characters.` };
  const sent = await createReply(user, String(input.key), text);
  if (!sent) return { ok: false, error: "This conversation isn't available." };
  await emailMessage(user, sent.recipient, sent.postTitle, text);
  return { ok: true };
}

export type ReadResult = { ok: true; unread: number } | { ok: false };

export async function markRead(key: string): Promise<ReadResult> {
  const user = await getActionUser();
  const parsed = parseConversationKey(String(key));
  if (!user || !parsed) return { ok: false };
  return { ok: true, unread: await markConversationRead(user.id, parsed.postId, parsed.otherId) };
}
