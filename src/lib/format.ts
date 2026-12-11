const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹11,800 (Indian digit grouping: ₹1,25,000). */
export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}

/** Compact price for map pins: ₹11.8k */
export function formatINRCompact(amount: number): string {
  const k = amount / 1000;
  return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-04" → "4 Dec" */
export function formatDayMonth(isoDate: string): string {
  const [, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** "2026-12-04" → "4 Dec 2026" */
export function formatDate(isoDate: string): string {
  const [y] = isoDate.slice(0, 4).split("-");
  return `${formatDayMonth(isoDate)} ${y}`;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(fromIso.length === 10 ? `${fromIso}T00:00:00+05:30` : fromIso);
  return Math.floor((Date.parse(toIso) - from) / DAY);
}

/**
 * Relative age against a reference time.
 * long:  "6 hrs ago", "1 day ago"   (mobile cards)
 * short: "6h ago",    "1d ago"      (desktop cards)
 */
export function formatAgo(fromIso: string, asOfIso: string, style: "long" | "short" = "long"): string {
  const ms = Math.max(0, Date.parse(asOfIso) - Date.parse(fromIso));
  if (ms < HOUR) return style === "long" ? "just now" : "now";
  if (ms < DAY) {
    const h = Math.floor(ms / HOUR);
    return style === "long" ? `${h} ${h === 1 ? "hr" : "hrs"} ago` : `${h}h ago`;
  }
  const d = Math.floor(ms / DAY);
  return style === "long" ? `${d} ${d === 1 ? "day" : "days"} ago` : `${d}d ago`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
