import { expect, test } from "@playwright/test";
import { emailsTo, signIn, sql } from "./support";

const KEY = "p_irla_2bhk--u_kunal";

test("the inbox shows unread replies and opening one marks it read", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("button", { name: "Notifications, 1 unread messages" })).toBeVisible();

  await page.getByRole("button", { name: /^Notifications/ }).click();
  await page.getByRole("link", { name: "Open messages" }).click();
  await page.waitForURL("/messages");
  const row = page.getByRole("link", { name: /^Kunal Shah about 1 bedroom opening in our 2BHK near Irla, 1 unread$/ });
  await expect(row).toBeVisible();

  await row.click();
  await page.waitForURL(`/messages/${KEY}`);
  await expect(page.getByText("Thursday after 5 works", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Notifications" })).toBeVisible();
  await expect
    .poll(async () => (await sql("select 1 from messages where recipient_id = 'u_aarav' and read_at is null")).length)
    .toBe(0);
});

test("replies go both ways, in the app and by email", async ({ page, browser }) => {
  await signIn(page);
  await page.goto(`/messages/${KEY}`);
  const reply = `Thursday 5:30 works, see you then (${Date.now() % 10000})`;
  await page.getByRole("textbox", { name: "Reply to Kunal" }).fill(reply);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("list", { name: "Messages" }).getByText(reply)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Reply to Kunal" })).toHaveValue("");
  await expect.poll(async () => (await emailsTo("kunal.s@college.edu")).at(-1)?.text ?? "").toContain(reply);

  // Kunal sees it as unread and answers.
  const kunal = await browser.newContext({ baseURL: "http://localhost:3100", viewport: { width: 1440, height: 900 } });
  const k = await kunal.newPage();
  await signIn(k, "kunal.s@college.edu");
  await k.goto("/messages");
  await k.getByRole("link", { name: /^Aarav Mehta about .*, \d+ unread$/ }).click();
  await expect(k.getByRole("list", { name: "Messages" }).getByText(reply)).toBeVisible();
  await k.getByRole("textbox", { name: "Reply to Aarav" }).fill("Great, I'll be at the gate.");
  await k.getByRole("button", { name: "Send" }).click();
  await expect(k.getByRole("list", { name: "Messages" }).getByText("Great, I'll be at the gate.")).toBeVisible();
  await kunal.close();

  await page.reload();
  await expect(page.getByRole("list", { name: "Messages" }).getByText("Great, I'll be at the gate.")).toBeVisible();
});

test("students can't open other people's conversations", async ({ page }) => {
  await signIn(page);
  for (const key of ["p_irla_2bhk--u_neha", "p_silver_oak--u_neha", "not-a-key"]) {
    await page.goto(`/messages/${key}`);
    await expect(page.getByText(/could not be found/i).first()).toBeVisible();
    await expect(page.getByRole("list", { name: "Messages" })).toHaveCount(0);
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("the board header links to messages with the unread count", async ({ page }) => {
    await sql("update messages set read_at = null where id = 'msg_seed_2'");
    await signIn(page);
    await page.goto("/board");
    await page.getByRole("link", { name: "Messages, 1 unread" }).click();
    await page.waitForURL("/messages");
    await expect(page.getByRole("heading", { name: "Messages" })).toBeVisible();
  });
});
