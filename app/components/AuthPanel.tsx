import ProfileCard from "@/app/components/ProfileCard";
import SignInCard from "@/app/components/SignInCard";
import { fetchGitHubUser } from "@/lib/github";
import { getAccessToken } from "@/lib/session";
import type { AuthError, GitHubUser } from "@/lib/types";

import styles from "./AuthPanel.module.css";

/**
 * Holds all of the app's request-time data — the session cookie and the
 * `?error=` query string — which is why page.tsx renders it inside Suspense.
 * A Server Component, so the token is spent here and never sent to the browser.
 */

type SearchParams = { [key: string]: string | string[] | undefined };

const AUTH_ERRORS: readonly AuthError[] = [
  "denied",
  "state",
  "exchange",
  "profile",
  "provider",
];

/** Narrows an untrusted `?error=` value to one we have copy for. */
function parseError(raw: string | string[] | undefined): AuthError | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return AUTH_ERRORS.includes(value as AuthError) ? (value as AuthError) : null;
}

export default async function AuthPanel({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const accessToken = await getAccessToken();

  let user: GitHubUser | null = null;
  let error = parseError(params.error);

  if (accessToken) {
    try {
      user = await fetchGitHubUser(accessToken);
    } catch (cause) {
      // Usually a revoked or expired token.
      console.error("[oauth] profile request failed:", cause);
      error = "profile";
    }
  }

  return user ? <ProfileCard user={user} /> : <SignInCard error={error} />;
}

export function AuthPanelFallback() {
  return <div className={styles.skeleton} aria-hidden="true" />;
}
