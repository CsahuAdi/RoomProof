"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sendSignInCode, verifySignInCode } from "@/lib/data";
import { collegeEmailError, normaliseEmail } from "@/lib/college-email";
import { ONBOARDED_COOKIE, SESSION_COOKIE, SESSION_DAYS, encodeSession, safeNext } from "@/lib/session-token";

export interface SignInState {
  step: "email" | "code";
  email: string;
  error?: string;
  /** "Code sent" confirmation after a resend. */
  notice?: string;
  demoCode?: string;
  /** When the current code was sent; restarts the resend countdown. */
  sentAt?: number;
}

/**
 * One action for the whole sign-in card, driven by the submit button's
 * `intent`: send a code, resend it, go back to change the email, or verify.
 */
export async function signIn(prev: SignInState, formData: FormData): Promise<SignInState> {
  const intent = String(formData.get("intent") ?? "");
  const email = normaliseEmail(String(formData.get("email") ?? prev.email));

  if (intent === "change") return { step: "email", email };

  if (intent === "send" || intent === "resend") {
    const error = collegeEmailError(email);
    if (error) return { step: "email", email, error };
    const { demoCode } = await sendSignInCode(email);
    return {
      step: "code",
      email,
      demoCode,
      sentAt: Date.now(),
      notice: intent === "resend" ? `New code sent to ${email}.` : undefined,
    };
  }

  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ...prev, step: "code", email, notice: undefined, error: "Enter the 6-digit code from your email." };
  const user = await verifySignInCode(email, code);
  if (!user) {
    return { ...prev, step: "code", email, notice: undefined, error: "That code doesn't match. Check your latest email or resend it." };
  }

  const cookieStore = await cookies();
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  cookieStore.set(SESSION_COOKIE, encodeSession({ userId: user.id, exp: expires.getTime() }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  cookieStore.set(ONBOARDED_COOKIE, "1", { sameSite: "lax", path: "/", maxAge: 365 * 86_400 });
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/sign-in");
}
