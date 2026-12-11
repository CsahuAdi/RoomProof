import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_DAYS, decodeSession, encodeSession } from "@/lib/session-token";

/** The signed-in student's id from the session cookie, or null. Request-time: call inside a Suspense boundary. */
export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await io(); // The expiry check reads the clock: keep it at request time.
  return decodeSession(token)?.userId ?? null;
}

export async function startSession(userId: string) {
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  (await cookies()).set(SESSION_COOKIE, encodeSession({ userId, exp: expires.getTime() }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Where a request with a cookie for a missing account goes: clears the cookie, then signs in again. */
export const END_SESSION_PATH = "/session/end";
