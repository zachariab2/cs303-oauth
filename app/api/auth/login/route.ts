import { NextResponse } from "next/server";

import { buildAuthorizeUrl } from "@/lib/github";
import { STATE_COOKIE, stateCookieOptions } from "@/lib/session";

/**
 * Starts the flow: store a random `state` in a cookie and send the browser to
 * GitHub with the same value. A callback whose two copies do not match did not
 * originate here and is rejected.
 */
export async function GET() {
  const state = crypto.randomUUID();

  const response = NextResponse.redirect(buildAuthorizeUrl(state));
  response.cookies.set(STATE_COOKIE, state, stateCookieOptions);

  return response;
}
