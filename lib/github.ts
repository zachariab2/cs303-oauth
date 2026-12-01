import { env } from "@/lib/env";
import type { GitHubUser } from "@/lib/types";

/**
 * Everything GitHub-specific lives here. The route handlers call these three
 * functions and never talk to the provider directly.
 */

const AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const TOKEN_URL = "https://github.com/login/oauth/access_token";
const USER_URL = "https://api.github.com/user";

/**
 * Read-only, and the narrowest scope that still returns a profile worth
 * showing. Grants no write access and no access to repos, gists, or private
 * email addresses.
 */
export const OAUTH_SCOPE = "read:user";

/** GitHub rejects API requests that do not identify themselves. */
const USER_AGENT = "cs303-oauth";

/** `state` is echoed back by GitHub and re-checked in the callback. */
export function buildAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: env.clientId,
    redirect_uri: env.redirectUri,
    scope: OAUTH_SCOPE,
    state,
  });

  return `${AUTHORIZE_URL}?${params.toString()}`;
}

/**
 * Trades the single-use code for an access token. The only request carrying
 * the client secret, and it is server-to-server.
 */
export async function exchangeCodeForToken(code: string): Promise<string> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      // Without this, GitHub answers with a form-encoded body.
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({
      client_id: env.clientId,
      client_secret: env.clientSecret,
      code,
      redirect_uri: env.redirectUri,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Token exchange failed with status ${response.status}`);
  }

  // GitHub reports token errors with HTTP 200 and an `error` key, so checking
  // response.ok is not enough.
  const data: {
    access_token?: string;
    error?: string;
    error_description?: string;
  } = await response.json();

  if (data.error || !data.access_token) {
    throw new Error(
      `Token exchange rejected: ${data.error_description ?? data.error ?? "no access_token"}`,
    );
  }

  return data.access_token;
}

export async function fetchGitHubUser(
  accessToken: string,
): Promise<GitHubUser> {
  const response = await fetch(USER_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": USER_AGENT,
    },
    // One person's profile must never be cached and served to another.
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Profile request failed with status ${response.status}`);
  }

  return (await response.json()) as GitHubUser;
}
