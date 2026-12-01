import { NextResponse } from "next/server";

import { appOrigin } from "@/lib/env";
import { SESSION_COOKIE, expireCookie } from "@/lib/session";

/**
 * POST, not GET: a GET would let any image tag or link prefetch sign the user
 * out. 303 makes the browser follow the redirect with a GET, so refreshing the
 * landing page does not re-submit the form.
 */
export async function POST() {
  const response = NextResponse.redirect(new URL("/", appOrigin()), {
    status: 303,
  });

  expireCookie(response, SESSION_COOKIE);

  return response;
}
