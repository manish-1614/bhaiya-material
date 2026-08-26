import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// Public config — safe to expose client-side (NEXT_PUBLIC_ prefix required
// for Next.js to inline these into the browser bundle).
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// LAZY initialization, same pattern as lib/firebase-admin.ts: importing this
// module must never throw (prerendering happens without these env values).
// Callers invoke getFirebaseAuth() only from browser event handlers/effects.
let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
  }
  return authInstance;
}

/** True when the deployment has the public Firebase config baked in. */
export function isFirebaseClientConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey);
}
