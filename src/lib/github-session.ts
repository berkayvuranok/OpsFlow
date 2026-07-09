import { cookies } from "next/headers";

const COOKIE_NAME = "github_access_token";
const STATE_COOKIE = "github_oauth_state";

export async function setGitHubToken(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function getGitHubToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export async function clearGitHubToken() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function setOAuthState(state: string) {
  const cookieStore = await cookies();
  cookieStore.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
}

export async function getOAuthState(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(STATE_COOKIE)?.value ?? null;
}

export async function clearOAuthState() {
  const cookieStore = await cookies();
  cookieStore.delete(STATE_COOKIE);
}

export function generateState(): string {
  return crypto.randomUUID();
}
