"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { collegeEmailError, normaliseEmail } from "@/lib/college-email";
import { profileComplete } from "@/lib/profile";
import { CODE_MAX_ATTEMPTS, CODE_TTL_MINUTES, discardSignInCode, issueSignInCode, verifySignInCode } from "@/lib/data";
import { EmailNotConfiguredError, devMailbox, sendEmail } from "@/lib/mailer";
import { endSession, startSession } from "@/lib/session";
import { ONBOARDED_COOKIE, safeNext } from "@/lib/session-token";

export interface SignInState {
  step: "email" | "code";
  email: string;
  error?: string;
  /** "Code sent" confirmation after a resend. */
  notice?: string;
  /** Local development without an email provider only: the code, shown on screen. */
  demoCode?: string;
  /** When the current code was sent; restarts the resend countdown. */
  sentAt?: number;
}

async function sendCode(email: string, intent: "send" | "resend"): Promise<SignInState> {
  const issued = await issueSignInCode(email);
  if (!issued.ok) {
    return {
      step: "code",
      email,
      notice: `A code was just sent to ${email}. You can ask for a new one in ${issued.retryInSeconds}s.`,
    };
  }
  try {
    await sendEmail({
      to: email,
      subject: `${issued.code} is your RoomProof code`,
      text: `Your RoomProof sign-in code is ${issued.code}.\n\nIt works for ${CODE_TTL_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
    });
  } catch (error) {
    console.error("Sign-in email failed", error);
    // Nobody received this code: drop it so trying again isn't throttled.
    await discardSignInCode(email);
    return {
      step: "email",
      email,
      error:
        error instanceof EmailNotConfiguredError
          ? "Sign-in emails aren't set up on this server yet. Please try again later."
          : "We couldn't send the code. Check the address and try again in a minute.",
    };
  }
  return {
    step: "code",
    email,
    demoCode: devMailbox() ? issued.code : undefined,
    sentAt: Date.now(),
    notice: intent === "resend" ? `New code sent to ${email}.` : undefined,
  };
}

const VERIFY_ERRORS = {
  invalid: "That code doesn't match. Check your latest email or resend it.",
  expired: "That code has expired. Resend a new one.",
  locked: `Too many wrong tries (${CODE_MAX_ATTEMPTS}). Resend a new code to try again.`,
} as const;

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
    const next = await sendCode(email, intent);
    // A throttled resend keeps the code (and countdown) the student already has.
    return next.sentAt || next.error ? next : { ...prev, ...next, error: undefined };
  }

  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ...prev, step: "code", email, notice: undefined, error: "Enter the 6-digit code from your email." };
  const result = await verifySignInCode(email, code);
  if (!result.ok) return { ...prev, step: "code", email, notice: undefined, error: VERIFY_ERRORS[result.reason] };

  await startSession(result.user.id);
  (await cookies()).set(ONBOARDED_COOKIE, "1", { sameSite: "lax", path: "/", maxAge: 365 * 86_400 });
  const next = safeNext(String(formData.get("next") ?? ""));
  // New students add their year and course first; classmates see them on posts.
  const ready = result.user.role === "team" || profileComplete(result.user);
  redirect(ready ? next : `/profile/details?setup=1&next=${encodeURIComponent(next)}`);
}

export async function signOut() {
  await endSession();
  redirect("/sign-in");
}
