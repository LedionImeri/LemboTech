import { NextResponse, type NextRequest } from "next/server";
import { loginPath } from "@/lib/return-path";

// Auth.js adds the prefix on HTTPS.
const SESSION_COOKIES = ["__Secure-authjs.session-token", "authjs.session-token"];

/**
 * Sends visitors without a session to the login page before anything renders. This is
 * a shortcut, not the protection: `requireUser` and `requireAdmin` check the session.
 */
export function proxy(request: NextRequest) {
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) {
    return NextResponse.next();
  }
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(loginPath(pathname + search), request.url));
}

export const config = { matcher: ["/checkout/:path*", "/llogaria/:path*", "/admin/:path*"] };
