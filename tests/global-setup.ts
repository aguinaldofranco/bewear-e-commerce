import { execFileSync } from "node:child_process";

import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

export default async function setup() {
  const env: Record<string, string> = {};
  config({ processEnv: env, quiet: true });
  const testDatabaseUrl =
    process.env.DATABASE_URL_TEST ?? env.DATABASE_URL_TEST;
  if (!testDatabaseUrl || testDatabaseUrl === env.DATABASE_URL) {
    throw new Error("Refusing to prepare a database that is not the test one.");
  }
  const pool = new Pool({ connectionString: testDatabaseUrl });
  const db = drizzle(pool);
  const result = await db.execute<{ table: string | null }>(
    sql`select to_regclass('public.cart')::text as table`,
  );
  await pool.end();
  if (!result.rows[0]?.table) {
    execFileSync("npx", ["drizzle-kit", "push", "--force"], {
      env: { ...process.env, DATABASE_URL: testDatabaseUrl },
      stdio: "inherit",
    });
  }
}
