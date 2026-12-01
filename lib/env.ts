/**
 * Read through getters, not constants, so a missing variable throws on the
 * request that needs it rather than at import time — otherwise `next build`
 * fails on any machine without a .env.local.
 *
 * No NEXT_PUBLIC_ prefix, so none of these reach the client bundle.
 */

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Set it in .env.local locally, or in the Vercel project settings.`,
    );
  }

  return value;
}

export const env = {
  get clientId(): string {
    return required("GITHUB_CLIENT_ID");
  },

  get clientSecret(): string {
    return required("GITHUB_CLIENT_SECRET");
  },

  /** Differs per environment, so it is configuration rather than a constant. */
  get redirectUri(): string {
    return required("GITHUB_REDIRECT_URI");
  },
};

/**
 * Where to send the user after the callback finishes.
 *
 * Derived from the redirect URI rather than the incoming `request.url`,
 * because the dev server reports that as `localhost` even when the browser
 * asked for `127.0.0.1`. Those are different cookie origins, so redirecting to
 * the wrong one drops the session and loops back to a state error.
 */
export function appOrigin(): string {
  return new URL(env.redirectUri).origin;
}
