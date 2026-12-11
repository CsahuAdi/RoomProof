import { expect, test } from "@playwright/test";
import { AARAV, emailsTo, signIn, sql } from "./support";

const TEAM = "team@college.edu";

test("the console is only for the verification team", async ({ page }) => {
  await signIn(page);
  await page.goto("/team");
  await expect(page.getByText("This page could not be found")).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Profile & settings" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Verification console/ })).toHaveCount(0);
});

test("a team member closes a student's report", async ({ page }) => {
  await signIn(page, TEAM);
  await page.goto("/profile");
  await page.getByRole("link", { name: /Verification console/ }).click();
  await page.waitForURL("/team");

  const reports = page.getByRole("list", { name: "Open reports" });
  await expect(reports.getByText("Went on Sunday, the warden said all beds are taken")).toBeVisible();
  await page.getByRole("button", { name: "Mark report on Nehru Nagar Ladies PG fixed" }).click();
  await expect(page.getByRole("button", { name: "Mark report on Nehru Nagar Ladies PG fixed" })).toHaveCount(0);
  expect(await sql("select status, resolution, resolved_by from reports where id = 'rep_seed_1'")).toEqual([
    { status: "resolved", resolution: "fixed", resolved_by: "u_team_riya" },
  ]);
  await page.getByText(/^Recently closed/).click();
  await expect(page.getByText("Nehru Nagar Ladies PG · Not vacant")).toBeVisible();
});

test("raising a vacancy emails students who saved the listing", async ({ page }) => {
  // Aarav saved Shanti Niketan in the seed; make sure their alerts are on.
  await sql("update users set vacancy_alerts = true where id = 'u_aarav'");
  const [{ count }] = await sql<{ count: number }>("select (card->'vacancy'->>'count')::int as count from listings where id = 'l_shanti'");
  const raised = count + 2;
  const since = Date.now();

  await signIn(page, TEAM);
  await page.goto("/team");
  const form = page.getByRole("form", { name: "Re-check Shanti Niketan PG" });
  await form.getByRole("spinbutton", { name: "Beds free" }).fill(String(raised));
  await form.getByText("Verified on site today").click();
  await form.getByRole("button", { name: "Save check" }).click();
  await expect(form.getByRole("status")).toHaveText(/^Saved\. \d+ students? with alerts on (was|were) emailed\.$/);

  await expect
    .poll(async () =>
      (await emailsTo(AARAV)).filter(
        (m) => m.subject === `RoomProof: ${raised} beds free at Shanti Niketan PG` && Date.parse((m as unknown as { receivedAt: string }).receivedAt) >= since,
      ).length,
    )
    .toBe(1);
  const [row] = await sql<{ verified_on: string }>("select card->>'verifiedOn' as verified_on from listings where id = 'l_shanti'");
  expect(row.verified_on).toBe(new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10));

  await page.goto("/listings/shanti-niketan-pg");
  await expect(page.getByText(`Vacant: ${raised} beds`).filter({ visible: true }).first()).toBeVisible();

  // Marking it full sends nothing and reads "No beds free".
  await page.goto("/team");
  await form.getByRole("spinbutton", { name: "Beds free" }).fill("0");
  await form.getByRole("button", { name: "Save check" }).click();
  await expect(form.getByRole("status")).toHaveText("Saved.");
  await expect(page.getByRole("list", { name: "Listings" }).getByText("No beds free")).toBeVisible();
});
