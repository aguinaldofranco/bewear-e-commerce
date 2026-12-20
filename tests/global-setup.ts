import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export default async function setup() {
  const env: Record<string, string> = {};
  config({ processEnv: env, quiet: true });
  const pool = new Pool({ connectionString: env.DATABASE_URL_TEST });
  const db = drizzle(pool);
  const result = await db.execute<{ table: string | null }>(
    sql`select to_regclass('public.cart')::text as table`,
  );
  if (!result.rows[0]?.table) {
    await migrate(db, { migrationsFolder: "./drizzle" });
  }
  await pool.end();
}
