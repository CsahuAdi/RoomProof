import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const MAIL_SINK_PORT = 3999;
const baseURL = `http://localhost:${PORT}`;

/**
 * End-to-end tests against a production build (`npm run build` first) and a
 * seeded database. Email goes to a local sink so tests can read sign-in codes.
 * Tests share the demo student's data, so they run one at a time.
 */
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    // Branded Chrome is preinstalled on GitHub's runners and most dev machines.
    channel: "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } }],
  webServer: [
    {
      command: "node e2e/mail-sink.mjs",
      url: `http://localhost:${MAIL_SINK_PORT}/`,
      env: { MAIL_SINK_PORT: String(MAIL_SINK_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx next start -p ${PORT}`,
      url: `${baseURL}/sign-in`,
      timeout: 60_000,
      env: {
        RESEND_API_KEY: "e2e-test-key",
        RESEND_API_URL: `http://localhost:${MAIL_SINK_PORT}/emails`,
        EMAIL_FROM: "RoomProof <no-reply@roomproof.test>",
      },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
