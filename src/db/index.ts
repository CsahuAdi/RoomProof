import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * One connection pool per server process. In development the module is
 * re-evaluated on every edit, so the pool is kept on `globalThis`.
 */
const globalForDb = globalThis as unknown as { roomproofPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and start the database (npm run db:up).");
  }
  return new Pool({ connectionString, max: Number(process.env.DATABASE_POOL_MAX ?? 10) });
}

const pool = globalForDb.roomproofPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.roomproofPool = pool;

export const db = drizzle({ client: pool, schema, casing: "snake_case" });
export { schema };
