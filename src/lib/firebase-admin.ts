import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Server-only. Uses a service account so API routes can verify the ID token
// a client sends after phone OTP login.
//
// Initialization is LAZY: module import must never throw, or `next build`
// fails while collecting page data for routes that merely import this file
// (env vars are absent at build time by design). Credentials are only
// required when an auth operation actually runs.

function getAdminApp(): App {
  const existing = getApps();
  if (existing.length) return existing[0];

  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      // Private key is stored with literal \n characters in env vars;
      // this restores real newlines.
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}
