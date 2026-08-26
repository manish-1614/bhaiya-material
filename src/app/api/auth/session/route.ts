import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, createSessionCookie } from "@/lib/auth";
import { getAdminAuth } from "@/lib/firebase-admin";

// Issues the httpOnly session cookie after a successful OTP login.
// The client calls /api/auth/sync FIRST (that route creates the users row,
// per TAD 5A / GEMINI rule 3), then this route to establish the session.
//
// Logout: DELETE on this same route clears the cookie.

const sessionRequestSchema = z.object({
  idToken: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: { message: "Invalid request", code: "BAD_REQUEST" } },
      { status: 400 }
    );
  }

  const parsed = sessionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: { message: "Invalid request", code: "BAD_REQUEST" } },
      { status: 400 }
    );
  }

  try {
    // Verify the ID token is genuine and fresh before minting a session.
    await getAdminAuth().verifyIdToken(parsed.data.idToken, true);
    const sessionCookie = await createSessionCookie(parsed.data.idToken);

    const response = NextResponse.json({ data: { authenticated: true }, error: null });
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: sessionCookie,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 24 * 60 * 60,
    });
    return response;
  } catch (error) {
    console.error("POST /api/auth/session failed:", error);
    return NextResponse.json(
      {
        data: null,
        error: {
          message: "Your session has expired. Please log in again.",
          code: "INVALID_TOKEN",
        },
      },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ data: { authenticated: false }, error: null });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
