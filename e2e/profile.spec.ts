import { expect, test } from "@playwright/test";
import { enterCode, requestCode, signIn, sql } from "./support";

const NEW_STUDENT = "meera.k@college.edu";

test.afterAll(async () => {
  await sql("delete from users where email = $1", [NEW_STUDENT]);
});

test("a new student adds their year and course after first sign-in", async ({ page }) => {
  await sql("delete from users where email = $1", [NEW_STUDENT]);
  await enterCode(page, await requestCode(page, NEW_STUDENT));

  await page.waitForURL(/\/profile\/details\?setup=1/);
  await expect(page.getByRole("heading", { name: "Tell classmates who you are" })).toBeVisible();
  // The first name is guessed from the email.
  await expect(page.getByLabel("First name")).toHaveValue("Meera");

  await page.getByRole("button", { name: "Save and continue" }).click();
  await expect(page.getByText("Choose your year.")).toBeVisible();
  await expect(page.getByText("Enter your course, e.g. Computer Engg.")).toBeVisible();

  await page.getByLabel("Last name").fill("Kapoor");
  await page.getByLabel("Course").fill("BMS");
  await page.getByRole("button", { name: "2nd yr" }).click();
  await page.getByRole("button", { name: "Save and continue" }).click();

  await page.waitForURL("/");
  await expect(page.getByText("Welcome, Meera!")).toBeVisible();
  expect(await sql("select last_name, year, course from users where email = $1", [NEW_STUDENT])).toEqual([
    { last_name: "Kapoor", year: "2nd yr", course: "BMS" },
  ]);

  await page.goto("/profile");
  await expect(page.getByText("2nd yr · BMS · meera.k@college.edu")).toBeVisible();
});

test("returning students skip the setup step", async ({ page }) => {
  await signIn(page);
  await expect(page).toHaveURL("/");
});

test("a student edits their details from Profile", async ({ page }) => {
  await signIn(page);
  await page.goto("/profile");
  await page.getByRole("link", { name: "Edit details" }).click();
  await page.waitForURL("/profile/details");
  await expect(page.getByLabel("Course")).toHaveValue("Computer Engg");

  await page.getByLabel("Course").fill("Computer Engg (Hons)");
  await page.getByRole("button", { name: "Save details" }).click();
  await page.waitForURL("/profile");
  await expect(page.getByText("3rd yr · Computer Engg (Hons) · aarav.m@college.edu")).toBeVisible();

  await sql("update users set course = 'Computer Engg' where id = 'u_aarav'");
});
