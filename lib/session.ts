import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

/**
 * Both cookies are httpOnly, so no client-side script can read them.
 *
 *   oauth_state    CSRF guard, alive only between the redirect out and the
 *                  callback coming back
 *   github_token   the access token, spent server-side on each render
 */

export const STATE_COOKIE = "oauth_state";
export const SESSION_COOKIE = "github_token";

const STATE_MAX_AGE = 10 * 60;
const SESSION_MAX_AGE = 60 * 60;

/**
 * `secure` is conditional because the local redirect URI is plain HTTP on
 * 127.0.0.1, where a secure cookie would never be stored.
 *
 * `sameSite` must be "lax", not "strict": the callback arrives as a cross-site
 * navigation from github.com, and "strict" would withhold the state cookie at
 * exactly the moment we need to compare it.
 */
const baseOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export const stateCookieOptions = {
  ...baseOptions,
  maxAge: STATE_MAX_AGE,
} as const;

export const sessionCookieOptions = {
  ...baseOptions,
  maxAge: SESSION_MAX_AGE,
} as const;

async function read(name: string): Promise<string | null> {
  const store = await cookies();
  return store.get(name)?.value ?? null;
}

export function readState(): Promise<string | null> {
  return read(STATE_COOKIE);
}

export function getAccessToken(): Promise<string | null> {
  return read(SESSION_COOKIE);
}

/**
 * Uses maxAge 0 with the original attributes rather than `.delete()`, so the
 * clearing cookie matches what was set — otherwise the browser may keep it.
 */
export function expireCookie(response: NextResponse, name: string): void {
  response.cookies.set(name, "", { ...baseOptions, maxAge: 0 });
}
