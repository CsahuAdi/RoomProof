import { execSync } from "node:child_process";
import { closeDb, MAIL_SINK, sql } from "./support";

/** Fresh demo data and an empty outbox before every run. */
export default async function globalSetup() {
  execSync("npm run -s db:seed", { stdio: "inherit" });
  await sql("delete from sign_in_codes");
  await closeDb();
  await fetch(MAIL_SINK, { method: "DELETE" }).catch(() => {});
}
