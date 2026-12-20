import { afterEach, vi } from "vitest";

import { cleanupTestData } from "./helpers/db";
import { clearRequestHeaders, getRequestHeaders } from "./helpers/session";

vi.mock("next/headers", () => ({
  headers: async () => getRequestHeaders(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: () => undefined,
}));

afterEach(async () => {
  clearRequestHeaders();
  await cleanupTestData();
});
