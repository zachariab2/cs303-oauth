import { NextResponse, type NextRequest } from "next/server";

import { appOrigin } from "@/lib/env";
import { exchangeCodeForToken } from "@/lib/github";
import {
  SESSION_COOKIE,
  STATE_COOKIE,
  expireCookie,
  readState,
  sessionCookieOptions,
} from "@/lib/session";
import type { AuthError } from "@/lib/types";

/**
 * Where GitHub sends the browser back with `?code=...&state=...`.
 *
 * Every exit goes to `/?error=...` rather than an error page, so the user
 * always lands somewhere they can retry from. The state cookie is expired on
 * all paths because it is single-use.
 */
export async function GET(request: NextRequest) {
  const incoming = new URL(request.url);

  function backToHome(error?: AuthError) {
    const destination = new URL("/", appOrigin());
    if (error) destination.searchParams.set("error", error);

    const response = NextResponse.redirect(destination);
    expireCookie(response, STATE_COOKIE);
    return response;
  }

  const providerError = incoming.searchParams.get("error");
  if (providerError) {
    return backToHome(providerError === "access_denied" ? "denied" : "provider");
  }

  const code = incoming.searchParams.get("code");
  const returnedState = incoming.searchParams.get("state");
  const storedState = await readState();

  if (!code || !returnedState || !storedState || returnedState !== storedState) {
    return backToHome("state");
  }

  let accessToken: string;
  try {
    accessToken = await exchangeCodeForToken(code);
  } catch (cause) {
    // Server-side only: the message can reference the client secret.
    console.error("[oauth] token exchange failed:", cause);
    return backToHome("exchange");
  }

  const response = backToHome();
  response.cookies.set(SESSION_COOKIE, accessToken, sessionCookieOptions);

  return response;
}
