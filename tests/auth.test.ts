import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "@/db";
import { sessionTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import { createTestUser, TEST_PASSWORD } from "./helpers/session";

describe("autenticação", () => {
  it("regista um utilizador com email e palavra-passe e cria uma sessão", async () => {
    const user = await createTestUser();

    const sessions = await db
      .select()
      .from(sessionTable)
      .where(eq(sessionTable.userId, user.id));
    expect(sessions).toHaveLength(1);

    const session = await auth.api.getSession({
      headers: new Headers({ cookie: user.cookie }),
    });
    expect(session?.user.id).toBe(user.id);
  });

  it("faz login com as credenciais certas", async () => {
    const user = await createTestUser();

    const result = await auth.api.signInEmail({
      body: { email: user.email, password: TEST_PASSWORD },
    });

    expect(result.user.id).toBe(user.id);
  });

  it("recusa o login com a palavra-passe errada", async () => {
    const user = await createTestUser();

    await expect(
      auth.api.signInEmail({
        body: { email: user.email, password: "palavra-passe-errada" },
      }),
    ).rejects.toThrow();
  });

  it("recusa registar um email que já existe", async () => {
    const user = await createTestUser();

    await expect(
      auth.api.signUpEmail({
        body: { name: "Outro", email: user.email, password: TEST_PASSWORD },
      }),
    ).rejects.toThrow();
  });
});
