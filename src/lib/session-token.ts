import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed session token: base64url(JSON payload) + "." + HMAC-SHA256.
 * Shared by the proxy (optimistic route checks) and the auth actions.
 * Kept free of `server-only` so the proxy can import it.
 */

export const SESSION_COOKIE = "roomproof_session";
export const ONBOARDED_COOKIE = "roomproof_onboarded";
export const SESSION_DAYS = 30;

export interface SessionPayload {
  userId: string;
  /** Expiry, ms since epoch. */
  exp: number;
}

const DEV_SECRET = "roomproof-dev-only-secret-change-me";

/** Real accounts live behind this secret, so production will not start signing without one. */
function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production (see .env.example).");
  }
  return DEV_SECRET;
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

/** Keyed hash for values stored server-side that must not be readable (sign-in codes). */
export function keyedHash(value: string): string {
  return sign(value);
}

export function encodeSession(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function decodeSession(token: string | undefined, now = Date.now()): SessionPayload | null {
  if (!token) return null;
  const [data, mac] = token.split(".");
  if (!data || !mac) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as SessionPayload;
    return typeof payload.userId === "string" && payload.exp > now ? payload : null;
  } catch {
    return null;
  }
}

/** Only same-site paths may be used as a post-sign-in destination. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/welcome") || next.startsWith("/sign-in")) return "/";
  return next;
}
