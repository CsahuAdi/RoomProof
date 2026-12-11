import type { BoardPost, BoardPostKind, BoardPreference, ReportReason } from "@/lib/types";

/** Board filter tabs (Figma "Board category tabs" 13:499). */
export type BoardCategory = "rooms" | "roommate" | "leaving";

export const BOARD_CATEGORIES: readonly { id: BoardCategory; label: string }[] = [
  { id: "rooms", label: "Rooms available" },
  { id: "roommate", label: "Need roommate" },
  { id: "leaving", label: "Seniors leaving" },
];

/** A senior handing over their room is also a room available. */
const CATEGORY_KINDS: Record<BoardCategory, readonly BoardPostKind[]> = {
  rooms: ["room", "handover"],
  roommate: ["roommate"],
  leaving: ["handover"],
};

export function inCategory(post: BoardPost, category: BoardCategory): boolean {
  return CATEGORY_KINDS[category].includes(post.kind);
}

export function isBoardCategory(value: string | null | undefined): value is BoardCategory {
  return BOARD_CATEGORIES.some((c) => c.id === value);
}

/** "Type of post" choices on the Post a Room form. */
export const POST_KINDS: readonly { id: BoardPostKind; label: string }[] = [
  { id: "room", label: "Room available" },
  { id: "roommate", label: "Need roommate" },
  { id: "handover", label: "Senior leaving" },
];

export const PREFERENCES: readonly BoardPreference[] = ["Boys", "Girls", "Veg / Non-veg OK"];

export const MAX_POST_PHOTOS = 4;

/** Board guidelines (Figma "Desktop/Board guidelines" 78:2365). */
export const BOARD_GUIDELINES = [
  "No broker listings allowed",
  "Always state true monthly rent",
  "Meet on campus before visiting",
] as const;

export interface NewPostInput {
  kind: BoardPostKind;
  area: string;
  rent: number;
  /** YYYY-MM-DD */
  availableFrom: string;
  note: string;
  preferences: BoardPreference[];
}

export type NewPostErrors = Partial<Record<"kind" | "area" | "rent" | "availableFrom" | "note", string>>;

export const NOTE_MAX = 280;

/** Shared by the form (instant feedback) and the server action (the real check). */
export function validatePost(input: NewPostInput, today: string): NewPostErrors {
  const errors: NewPostErrors = {};
  if (!POST_KINDS.some((k) => k.id === input.kind)) errors.kind = "Choose what you are posting.";
  if (input.area.trim().length < 3) errors.area = "Add the area, e.g. Irla, Vile Parle East.";
  if (!Number.isFinite(input.rent) || input.rent < 1000 || input.rent > 100000) {
    errors.rent = "Enter the true monthly rent between ₹1,000 and ₹1,00,000.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.availableFrom)) errors.availableFrom = "Pick a date.";
  else if (input.availableFrom < today) errors.availableFrom = "Pick today or a later date.";
  const note = input.note.trim();
  if (note.length < 20) errors.note = "Write at least a sentence so students know what to expect.";
  else if (note.length > NOTE_MAX) errors.note = `Keep it under ${NOTE_MAX} characters.`;
  return errors;
}

/**
 * Splits the note into the card title (its first sentence) and body (the rest),
 * so "1 bedroom opening in our 2BHK. Direct owner, …" reads as on seeded posts.
 */
export function splitNote(note: string, area: string, kind: BoardPostKind): { title: string; body: string } {
  const text = note.trim().replace(/\s+/g, " ");
  const match = text.match(/^(.{8,90}?[.!?])\s+(.+)$/);
  if (match) {
    const title = match[1].replace(/\.$/, "");
    const near = area.split(",")[0].trim();
    return { title: title.toLowerCase().includes(near.toLowerCase()) ? title : `${title} near ${near}`, body: match[2] };
  }
  const label = POST_KINDS.find((k) => k.id === kind)?.label ?? "Post";
  return { title: `${label} in ${area.split(",")[0].trim()}`, body: text };
}

/** "Irla, Vile Parle East" → "Vile Parle East" for the card footer (the last, broader part). */
export function areaLabel(area: string): string {
  const parts = area.split(",").map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? area;
}

const HOUR = 3_600_000;

function istDate(ms: number): string {
  return new Date(ms + 5.5 * HOUR).toISOString().slice(0, 10);
}

/** "just now", "2 hrs ago" (same day), "Yesterday", "3 days ago". */
export function formatPostedAgo(postedAt: string, asOf: string): string {
  const posted = Date.parse(postedAt);
  const now = Math.max(Date.parse(asOf), posted);
  const today = istDate(now);
  const day = istDate(posted);
  if (day === today) {
    const h = Math.floor((now - posted) / HOUR);
    if (h < 1) return "just now";
    return `${h} ${h === 1 ? "hr" : "hrs"} ago`;
  }
  const days = Math.round((Date.parse(today) - Date.parse(day)) / (24 * HOUR));
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

/** Report reasons (Figma "Report reasons" 9:1352). */
export const REPORT_REASONS: readonly { id: ReportReason; label: string }[] = [
  { id: "photos-mismatch", label: "Photos didn't match" },
  { id: "price-changed", label: "Price changed" },
  { id: "advance-payment", label: "Asked for advance payment" },
  { id: "not-vacant", label: "Not vacant" },
  { id: "safety", label: "Safety concern" },
];

export function isReportReason(value: string): value is ReportReason {
  return REPORT_REASONS.some((r) => r.id === value);
}

export const REPORT_NOTE_MAX = 500;
export const MESSAGE_MAX = 500;

/** Board author tag from the student's year: "Senior · 4th yr", "2nd yr", or "Student" when unknown. */
export function authorTag(year: string): string {
  if (!year) return "Student";
  const n = Number.parseInt(year, 10);
  return n >= 4 ? `Senior · ${year}` : year;
}

/** Photos travel as small JPEG data URLs shrunk on the device. */
export const MAX_PHOTO_BYTES = 400_000;

export function isPhotoDataUrl(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_PHOTO_BYTES && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
}
