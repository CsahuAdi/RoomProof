import { NextResponse, type NextRequest } from "next/server";
import { ONBOARDED_COOKIE, SESSION_COOKIE, decodeSession } from "@/lib/session-token";

/** Reachable without signing in. */
const PUBLIC_PATHS = ["/welcome", "/sign-in", "/offline", "/session/end"];
/** Signed-in students skip these. */
const AUTH_PATHS = ["/welcome", "/sign-in"];

/**
 * Optimistic auth check: only verifies the signed cookie, no lookups.
 * Signed-out visitors go to onboarding (first time) or sign-in, and come
 * back to the page they asked for afterwards.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (session) {
    if (AUTH_PATHS.includes(pathname)) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next();

  const onboarded = request.cookies.has(ONBOARDED_COOKIE);
  const target = new URL(onboarded ? "/sign-in" : "/welcome", request.url);
  if (pathname !== "/") target.searchParams.set("next", pathname + search);
  return NextResponse.redirect(target);
}

export const config = {
  // Everything except build output, image optimisation and files with an extension (icons, sw.js, manifest).
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
