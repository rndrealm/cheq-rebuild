import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { AppRoutes, NEXT_PARAM } from "@/lib/routes";

/**
 * Optimistic auth check: a protected page requested without a session cookie
 * goes straight to sign in, with the page kept in `next` to return to after.
 * Only the cookie's presence is checked (no network call); the (protected)
 * layout verifies the session itself. The landing page and /auth aren't
 * matched, so they're never gated here.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const url = new URL(AppRoutes.auth.path, request.url);
  const { pathname, search } = request.nextUrl;
  url.searchParams.set(NEXT_PARAM, pathname + search);
  return NextResponse.redirect(url);
}

// The pages under src/app/(protected). Keep in step with it when adding one
// (the matcher has to be a literal, so it can't be built from AppRoutes).
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/feed/:path*",
    "/create-bet/:path*",
    "/bet/:path*",
    "/choose-username/:path*",
  ],
};
