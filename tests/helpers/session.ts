import { randomUUID } from "node:crypto";

import { auth } from "@/lib/auth";

export const TEST_EMAIL_DOMAIN = "test.bewear.local";
export const TEST_PASSWORD = "senha-de-teste-123";

let currentHeaders = new Headers();

export const getRequestHeaders = () => currentHeaders;

export const clearRequestHeaders = () => {
  currentHeaders = new Headers();
};

export const setSessionCookie = (cookie: string) => {
  currentHeaders = new Headers({ cookie });
};

export const testEmail = () => `${randomUUID()}@${TEST_EMAIL_DOMAIN}`;

export const cookieFromResponse = (response: Response) => {
  const setCookies = response.headers.getSetCookie();
  return setCookies.map((value) => value.split(";")[0]).join("; ");
};

export type TestUser = {
  id: string;
  email: string;
  cookie: string;
};

export const createTestUser = async (): Promise<TestUser> => {
  const email = testEmail();
  const response = await auth.api.signUpEmail({
    body: { name: "Cliente Teste", email, password: TEST_PASSWORD },
    asResponse: true,
  });
  if (!response.ok) {
    throw new Error(`Failed to sign up test user: ${response.status}`);
  }
  const body = (await response.json()) as { user: { id: string } };
  return { id: body.user.id, email, cookie: cookieFromResponse(response) };
};

export const signInAs = async () => {
  const user = await createTestUser();
  setSessionCookie(user.cookie);
  return user;
};

export const actAs = (user: TestUser) => {
  setSessionCookie(user.cookie);
};
