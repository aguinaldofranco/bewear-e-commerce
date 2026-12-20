import path from "node:path";

import { config } from "dotenv";
import { defineConfig } from "vitest/config";

const env: Record<string, string> = {};
config({ processEnv: env, quiet: true });
const testDatabaseUrl = process.env.DATABASE_URL_TEST ?? env.DATABASE_URL_TEST;

if (!testDatabaseUrl) {
  throw new Error(
    "DATABASE_URL_TEST is not set. Tests never run against the production database.",
  );
}

if (testDatabaseUrl === env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL_TEST must point to a different database than DATABASE_URL.",
  );
}

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
    env: {
      DATABASE_URL: testDatabaseUrl,
      BETTER_AUTH_SECRET: "test-better-auth-secret-0123456789abcdef",
      BETTER_AUTH_URL: "http://localhost:3000",
      STRIPE_SECRET_KEY: "sk_test_bewear",
      STRIPE_WEBHOOK_SECRET: "whsec_test_bewear",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "test-google-client-id",
      GOOGLE_CLIENT_SECRET: "test-google-client-secret",
    },
  },
});
