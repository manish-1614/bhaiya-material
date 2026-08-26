import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAdminAuth } from "@/lib/firebase-admin";

// Auth helpers (GEMINI Section 1: lib/auth.ts owns this concern).
//
// GEMINI Section 2, rule 2: role checks NEVER trust client-passed values.
// The authoritative pattern for any authenticated context is
// getCurrentUser(): verify the httpOnly session cookie with firebase-admin,
// then read the role from the `users` row in Postgres keyed on firebase_uid.

export const SESSION_COOKIE_NAME = "session";
const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

/** Exchanges a fresh Firebase ID token for a long-lived session cookie value. */
export async function createSessionCookie(idToken: string): Promise<string> {
  return getAdminAuth().createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION_MS,
  });
}

export interface SessionUser {
  id: string;
  firebaseUid: string;
  phoneNumber: string;
  name: string | null;
  role: "customer" | "admin";
}

/**
 * Verifies the session cookie and resolves the full user (with role) from
 * Postgres. Returns null for anonymous/expired sessions. Every admin gate —
 * the /admin layout today, /api/admin/* routes later — must go through
 * this function rather than trusting any cookie/header value.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  let decoded;
  try {
    decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    return null;
  }

  try {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.firebaseUid, decoded.uid))
      .limit(1);

    if (!row) {
      // Authenticated in Firebase but never synced — treat as logged out;
      // the client should call /api/auth/sync again.
      return null;
    }

    return {
      id: row.id,
      firebaseUid: row.firebaseUid,
      phoneNumber: row.phoneNumber,
      name: row.name,
      role: row.role,
    };
  } catch (error) {
    console.error("getCurrentUser DB lookup failed:", error);
    return null;
  }
}
