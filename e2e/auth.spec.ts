import { expect, test } from "@playwright/test";
import { AARAV, enterCode, requestCode, signIn, sql } from "./support";

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/saved");
  await expect(page).toHaveURL(/\/(welcome|sign-in)/);
});

test("rejects a wrong code, then signs in with the emailed one (once)", async ({ page }) => {
  const code = await requestCode(page, AARAV);

  await enterCode(page, code === "000000" ? "111111" : "000000");
  await expect(page.getByText("That code doesn't match")).toBeVisible();
  expect((await sql("select attempts from sign_in_codes where email = $1", [AARAV]))[0]).toEqual({ attempts: 1 });

  await enterCode(page, code);
  await page.waitForURL("/");
  await expect(page.getByRole("link", { name: "Profile and settings for Aarav" })).toBeVisible();
  // Used codes are deleted, so the same code can't sign in twice.
  expect(await sql("select 1 from sign_in_codes where email = $1", [AARAV])).toHaveLength(0);
});

test("a new college address gets an account", async ({ page }) => {
  await signIn(page, "meera.k@college.edu");
  await expect(page.getByRole("link", { name: "Profile and settings for Meera" })).toBeVisible();
  expect(await sql("select first_name from users where email = $1", ["meera.k@college.edu"])).toEqual([{ first_name: "Meera" }]);
  await sql("delete from users where email = $1", ["meera.k@college.edu"]);
});

test("signing out ends the session and clears this device", async ({ page }) => {
  await signIn(page);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL(/\/sign-in/);
  const leftover = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("roomproof:")));
  expect(leftover).toEqual([]);
  await page.goto("/saved");
  await expect(page).toHaveURL(/\/(welcome|sign-in)/);
});
