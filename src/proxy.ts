import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Gates /admin/* per TAD Section 4: only 2 known admins (Manish, Ashish)
// should reach the admin panel. Both log in via the same phone-OTP flow
// as customers.
//
// NOTE on naming: this project runs Next.js 16, where the old `middleware`
// file convention is deprecated and renamed to `proxy`
// (see node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md).
//
// GEMINI Section 2, rule 2: a role check must NEVER trust a client-passed
// value. Cookies are client-controlled as far as this gate is concerned
// (any browser can send an arbitrary `role=admin` cookie), so it
// deliberately does NOT read a role from any cookie. It performs a cheap
// presence check on the httpOnly session cookie (issued by
// POST /api/auth/session after verifyIdToken) purely to redirect obvious
// logged-out traffic to /login.
//
// The authoritative role check — verifying the session token with
// firebase-admin and reading `users.role` from Postgres — MUST run in:
//   - the /admin layout (server component), and
//   - every /api/admin/* route,
// both of which are built alongside the admin panel itself.

export function proxy(request: NextRequest) {
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");

  if (!isAdminRoute) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("session")?.value;

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
