import { loadEnvConfig } from "@next/env";
import { expect, type BrowserContext, type Page } from "@playwright/test";
import { Pool } from "pg";

loadEnvConfig(process.cwd());

export const MAIL_SINK = `http://localhost:${process.env.MAIL_SINK_PORT ?? 3999}/emails`;
export const AARAV = "aarav.m@college.edu";

let pool: Pool | undefined;

/** Runs SQL against the test database and returns the rows. */
export async function sql<T = Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
  return (await pool.query(text, values)).rows as T[];
}

export async function closeDb() {
  await pool?.end();
  pool = undefined;
}

export interface SentEmail {
  from: string;
  to: string[];
  subject: string;
  text: string;
  reply_to?: string;
}

export async function emailsTo(address: string): Promise<SentEmail[]> {
  return (await fetch(`${MAIL_SINK}?to=${encodeURIComponent(address)}`)).json();
}

/** The code from the newest sign-in email to `address` sent after `since`. */
export async function latestCode(address: string, since: number): Promise<string> {
  let code: string | undefined;
  await expect
    .poll(
      async () => {
        const mail = (await emailsTo(address)).filter(
          (m) => /is your RoomProof code/.test(m.subject) && Date.parse((m as unknown as { receivedAt: string }).receivedAt) >= since,
        );
        code = mail.at(-1)?.subject.match(/^(\d{6})/)?.[1];
        return code;
      },
      { message: `sign-in email to ${address}` },
    )
    .toBeTruthy();
  return code!;
}

export async function requestCode(page: Page, email: string): Promise<string> {
  const since = Date.now();
  await page.goto("/sign-in");
  await page.getByRole("textbox", { name: "College email" }).fill(email);
  await page.getByRole("button", { name: /^(Sign in|Send OTP)$/ }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  return latestCode(email, since);
}

export async function enterCode(page: Page, code: string) {
  await page.getByRole("textbox", { name: "6-digit code" }).fill(code);
  await page.getByRole("button", { name: "Verify and continue" }).click();
}

/** Signs in through the real email-code flow and lands on Discover. */
export async function signIn(page: Page, email = AARAV) {
  await enterCode(page, await requestCode(page, email));
  await page.waitForURL("/");
}

/** A second "device": same session cookie, nothing in its storage. */
export async function secondDevice(from: BrowserContext): Promise<BrowserContext> {
  const browser = from.browser();
  if (!browser) throw new Error("No browser for a second context");
  const other = await browser.newContext({ baseURL: "http://localhost:3100" });
  await other.addCookies(await from.cookies());
  return other;
}

export const PHOTO = "public/images/listings/gulmohar.png";
