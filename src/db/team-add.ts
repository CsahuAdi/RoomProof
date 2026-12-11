/**
 * Gives an account access to the verification console (/team), or takes it away:
 *   npm run team:add -- riya@college.edu
 *   npm run team:add -- riya@college.edu --remove
 *
 * The person signs in once with their college email first, so the account exists.
 */
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

loadEnvConfig(process.cwd());

async function main() {
  const email = process.argv.slice(2).find((a) => !a.startsWith("--"))?.trim().toLowerCase();
  const remove = process.argv.includes("--remove");
  if (!email) {
    console.error("Usage: npm run team:add -- <email> [--remove]");
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set (see .env.example).");
    process.exit(1);
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const db = drizzle({ client: pool, schema, casing: "snake_case" });
    const role = remove ? "student" : "team";
    const rows = await db.update(schema.users).set({ role }).where(eq(schema.users.email, email)).returning({ id: schema.users.id });
    if (rows.length === 0) {
      console.error(`No account for ${email}. Ask them to sign in once, then run this again.`);
      process.exitCode = 1;
      return;
    }
    console.log(remove ? `${email} is no longer on the verification team.` : `${email} can now open /team.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
