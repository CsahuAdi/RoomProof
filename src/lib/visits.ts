import type { ChecklistItemId, ManualStage, PipelineStage, Visit } from "@/lib/types";

/** The on-site inspection checklist (Figma "Visit Planner"), in the order students walk through it. */
export const CHECKLIST: readonly { id: ChecklistItemId; label: string }[] = [
  { id: "matches-photos", label: "Room matches photos" },
  { id: "ventilation", label: "Ventilation and light" },
  { id: "damp", label: "Damp or leakage" },
  { id: "washroom", label: "Washroom and water" },
  { id: "ask-tenant", label: "Ask a tenant or watchman" },
  { id: "night-lighting", label: "Night lighting outside" },
  { id: "cost-in-writing", label: "Ask for total cost in writing" },
];

export const NO_FEE_WARNING = "Do not pay any visit, booking or 'visiting card' fee before seeing the room.";

/** Photos kept on this device per visit (each is a small JPEG data URL). */
export const MAX_VISIT_PHOTOS = 6;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return { weekday: WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], day: d, month: MONTHS[m - 1] };
}

/** "2026-12-12" → "Sat, 12 Dec" */
export function formatVisitDate(isoDate: string): string {
  const { weekday, day, month } = parts(isoDate);
  return `${weekday}, ${day} ${month}`;
}

/** "16:30" → "4:30 PM" */
export function formatVisitTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** "Sat, 12 Dec · 4:30 PM" */
export function visitWhen(visit: Visit): string {
  return `${formatVisitDate(visit.date)} · ${formatVisitTime(visit.time)}`;
}

/** "Sat 4:30 PM", for the compact "Visit planned · …" pill. */
export function visitWhenShort(visit: Visit): string {
  return `${parts(visit.date).weekday} ${formatVisitTime(visit.time)}`;
}

/** Visits are arranged on campus time (IST). */
function visitInstant(visit: Pick<Visit, "date" | "time">): number {
  return Date.parse(`${visit.date}T${visit.time}:00+05:30`);
}

export function isUpcoming(visit: Visit, asOf: string): boolean {
  return visitInstant(visit) >= Date.parse(asOf);
}

/** Upcoming soonest first, then past most recent first. */
export function splitVisits(visits: Visit[], asOf: string): { upcoming: Visit[]; past: Visit[] } {
  const upcoming = visits.filter((v) => isUpcoming(v, asOf)).sort((a, b) => visitInstant(a) - visitInstant(b));
  const past = visits.filter((v) => !isUpcoming(v, asOf)).sort((a, b) => visitInstant(b) - visitInstant(a));
  return { upcoming, past };
}

/** A new visit starts the next day at 4:30 PM, after classes. */
export function defaultVisit(listingId: string, asOf: string): Visit {
  const next = new Date(Date.parse(asOf) + 5.5 * 3_600_000 + 86_400_000);
  return {
    listingId,
    date: next.toISOString().slice(0, 10),
    time: "16:30",
    withFriend: true,
    checked: [],
    photos: [],
  };
}

export function photoCount(visit: Visit): number {
  return visit.photos.length + (visit.photoCountExtra ?? 0);
}

/**
 * Rejected always wins; an upcoming visit means "Visit planned"; otherwise
 * what the student marked ("Contacted"), and a finished visit last.
 */
export function pipelineStage(manual: ManualStage | undefined, visit: Visit | undefined, asOf: string): PipelineStage | null {
  if (manual === "rejected") return "rejected";
  if (visit && isUpcoming(visit, asOf)) return "visit-planned";
  if (manual) return manual;
  return visit ? "visited" : null;
}

export const STAGE_LABEL: Record<PipelineStage, string> = {
  contacted: "Contacted",
  "visit-planned": "Visit planned",
  visited: "Visited",
  rejected: "Rejected",
};

/** Shortlisted = saved places the student is actively pursuing. */
export function isShortlisted(stage: PipelineStage | null): boolean {
  return stage !== null && stage !== "rejected";
}
