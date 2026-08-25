import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getAdminAuth } from "@/lib/firebase-admin";

// TAD Section 5A: Firebase Auth <-> NeonDB sync.
// Called by the client after every successful phone-OTP login, before any
// authenticated page. This is the ONLY place a `users` row is created
// (GEMINI Section 2, rule 3). Lookup key is `firebase_uid`, never
// `phone_number` — a uid is stable/unique per Firebase account; a phone
// number is display/business data only.

const syncRequestSchema = z.object({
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

  const parsed = syncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: { message: "Invalid request", code: "BAD_REQUEST" } },
      { status: 400 }
    );
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(parsed.data.idToken, true);

    if (!decoded.phone_number) {
      // Phone OTP is the only sign-in method; a token without a phone
      // number means an unexpected auth provider was used.
      return NextResponse.json(
        {
          data: null,
          error: {
            message: "Sign-in must use a phone number",
            code: "NO_PHONE_NUMBER",
          },
        },
        { status: 400 }
      );
    }

    const [user] = await db
      .insert(users)
      .values({
        firebaseUid: decoded.uid,
        phoneNumber: decoded.phone_number,
        name: decoded.name ?? null,
        // role defaults to 'customer' — admins are promoted only via the
        // one-time seed script (TAD Section 4A), never through this route.
      })
      .onConflictDoUpdate({
        target: users.firebaseUid,
        set: { phoneNumber: decoded.phone_number },
      })
      .returning();

    return NextResponse.json({
      data: {
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          name: user.name,
          role: user.role,
        },
      },
      error: null,
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : "";

    if (code.startsWith("auth/") || code === "ID_TOKEN_EXPIRED" || code === "TOKEN_EXPIRED") {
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

    console.error("POST /api/auth/sync failed:", error);
    return NextResponse.json(
      {
        data: null,
        error: {
          message: "Something went wrong while signing you in. Please try again.",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
