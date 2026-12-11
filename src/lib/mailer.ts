import "server-only";

/**
 * Outgoing email through Resend's HTTP API (https://resend.com/docs/api-reference/emails/send-email).
 * Without RESEND_API_KEY, development builds log instead of sending and the
 * sign-in screen shows the code; production refuses, so codes are never shown.
 */

export interface Email {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * True when codes may be shown on screen instead of emailed: local development,
 * or a demo deployment (NEXT_PUBLIC_DEMO_MODE=1) where anyone may sign in as anyone.
 */
export function devMailbox(): boolean {
  return !emailConfigured() && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_MODE === "1");
}

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("Email delivery is not configured (set RESEND_API_KEY and EMAIL_FROM).");
  }
}

export async function sendEmail(email: Email): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (devMailbox()) {
      console.info(`[dev mail] to=${email.to} subject="${email.subject}"`);
      return;
    }
    throw new EmailNotConfiguredError();
  }
  // RESEND_API_URL points end-to-end tests at a local mail sink (e2e/mail-sink.mjs).
  const response = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "roomproof/1.0",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "RoomProof <no-reply@example.com>",
      to: [email.to],
      subject: email.subject,
      text: email.text,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Email provider responded ${response.status}`);
  }
}
