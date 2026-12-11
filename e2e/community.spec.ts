import { expect, test } from "@playwright/test";
import { emailsTo, PHOTO, signIn, sql } from "./support";

test("a board post with a photo goes live and its author can remove it", async ({ page }) => {
  const title = `E2E room ${Date.now() % 100000}`;
  await signIn(page);

  await page.goto("/board/new");
  await page.getByLabel("Area near college").fill("Irla");
  await page.getByLabel("Monthly rent (₹)").fill("12000");
  await page.getByLabel("Short note").fill(`${title}. Sunny room, five minutes from the gate, owner is fine with students.`);
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await expect(page.getByRole("list", { name: "Attached photos" })).toBeVisible();
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your post is live" })).toBeVisible();

  const [row] = await sql<{ id: string; photos: number }>(
    "select id, jsonb_array_length(photos) as photos from board_posts where author_id = 'u_aarav' and title like $1",
    [`${title}%`],
  );
  expect(row.photos).toBe(1);

  await page.goto("/board");
  await expect(page.getByRole("heading", { name: new RegExp(title) })).toBeVisible();

  await page.goto("/profile/posts");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("article", { hasText: title }).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText(title)).toHaveCount(0);
  expect((await sql("select removed_at is not null as removed from board_posts where id = $1", [row.id]))[0]).toEqual({ removed: true });

  await page.goto("/board");
  await expect(page.getByRole("heading", { name: "Community board" })).toBeVisible();
  await expect(page.getByText(title)).toHaveCount(0);
});

test("messaging a post's author stores it and emails them", async ({ page }) => {
  await signIn(page);
  const countToKunal = async () =>
    (await sql("select 1 from messages where sender_id = 'u_aarav' and recipient_id = 'u_kunal'")).length;
  const before = await countToKunal();
  await page.goto("/board");
  const message = page.getByRole("button", { name: /^Message Kunal about / }).first();
  const subject = (await message.getAttribute("aria-label"))!.replace(/^Message Kunal about /, "");
  await message.click();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent")).toBeVisible();

  expect(await countToKunal()).toBe(before + 1);
  await expect.poll(async () => (await emailsTo("kunal.s@college.edu")).at(-1)?.subject ?? "").toContain(subject);
  expect((await emailsTo("kunal.s@college.edu")).at(-1)?.reply_to).toBe("aarav.m@college.edu");
});

test("a report with a photo is stored", async ({ page }) => {
  await signIn(page);
  await page.goto("/listings/shanti-niketan-pg/report");
  await page.getByText("Price changed", { exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await expect(page.getByRole("list", { name: "Attached photos" })).toBeVisible();
  await page.getByRole("button", { name: "Submit report" }).click();
  await page.waitForURL(/\/listings\/shanti-niketan-pg$/);
  expect(
    await sql("select 1 from reports where user_id = 'u_aarav' and reason = 'price-changed' and photo like 'data:image/%'"),
  ).toHaveLength(1);
});

test("a listing card opens its listing", async ({ page }) => {
  await signIn(page);
  const card = page.getByRole("link", { name: "Shanti Niketan PG" }).first();
  await card.click();
  await page.waitForURL(/\/listings\/shanti-niketan-pg$/);
  await expect(page.getByRole("heading", { level: 1, name: "Shanti Niketan PG" })).toBeVisible();
});
