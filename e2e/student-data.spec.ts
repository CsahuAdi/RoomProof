import { expect, test } from "@playwright/test";
import { secondDevice, signIn, sql } from "./support";

const savedCount = async () =>
  Number((await sql<{ n: string }>("select count(*) as n from shortlist where user_id = 'u_aarav' and saved_at is not null"))[0].n);

test("saving a place reaches the server and shows on another device", async ({ page, context }) => {
  await signIn(page);
  const before = await savedCount();

  const save = page.getByRole("button", { name: /^Save / }).first();
  const name = (await save.getAttribute("aria-label"))!.replace(/^Save /, "");
  await save.click();
  await expect(page.getByRole("button", { name: `Remove ${name} from saved` }).first()).toBeVisible();
  await expect.poll(savedCount).toBe(before + 1);

  const other = await secondDevice(context);
  const page2 = await other.newPage();
  await page2.goto("/");
  await expect(page2.getByRole("button", { name: `Remove ${name} from saved` }).first()).toBeVisible();
  await other.close();

  await page.getByRole("button", { name: `Remove ${name} from saved` }).first().click();
  await expect.poll(savedCount).toBe(before);
});

test("helpful votes count once and follow the student", async ({ page, context }) => {
  await signIn(page);
  await page.goto("/listings/shanti-niketan-pg/reviews");
  const first = page.getByRole("button", { name: /^Helpful \(\d+\)$/ }).first();
  const before = Number((await first.textContent())!.match(/\((\d+)\)/)![1]);

  await first.click();
  await expect(page.getByRole("button", { name: `Helpful (${before + 1})`, pressed: true }).first()).toBeVisible();
  await expect.poll(async () => (await sql("select 1 from helpful_votes where user_id = 'u_aarav'")).length).toBe(1);

  // A reload counts the stored vote once, not twice.
  await page.reload();
  await expect(page.getByRole("button", { name: `Helpful (${before + 1})`, pressed: true }).first()).toBeVisible();

  const other = await secondDevice(context);
  const page2 = await other.newPage();
  await page2.goto("/listings/shanti-niketan-pg/reviews");
  await expect(page2.getByRole("button", { name: `Helpful (${before + 1})`, pressed: true }).first()).toBeVisible();
  await other.close();

  await page.getByRole("button", { name: `Helpful (${before + 1})` }).first().click();
  await expect.poll(async () => (await sql("select 1 from helpful_votes where user_id = 'u_aarav'")).length).toBe(0);
});

test("vacancy alerts setting is stored", async ({ page }) => {
  await signIn(page);
  await page.goto("/profile");
  const alerts = page.getByRole("switch", { name: /Vacancy & visit alerts/ });
  await expect(alerts).toBeChecked();
  await alerts.click();
  await expect.poll(async () => (await sql("select vacancy_alerts from users where id = 'u_aarav'"))[0]).toEqual({ vacancy_alerts: false });

  await page.reload();
  await expect(page.getByRole("switch", { name: /Vacancy & visit alerts/ })).not.toBeChecked();
  await page.getByRole("switch", { name: /Vacancy & visit alerts/ }).click();
  await expect.poll(async () => (await sql("select vacancy_alerts from users where id = 'u_aarav'"))[0]).toEqual({ vacancy_alerts: true });
});
