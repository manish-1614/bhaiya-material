"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  type ConfirmationResult,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseClientConfigured } from "@/lib/firebase-client";

// Phone OTP login (PRD Section 3.1 / TAD Section 3: Firebase phone-OTP only).
// Flow: phone -> invisible reCAPTCHA -> SMS -> 6-digit code -> confirm ->
// POST /api/auth/sync (creates the users row, TAD 5A) ->
// POST /api/auth/session (httpOnly session cookie) -> redirect.

type LoginState = "phone" | "code" | "signing-in";

const isFirebaseConfigured = isFirebaseClientConfigured();

export default function LoginPage() {
  const router = useRouter();
  const recaptchaRef = useRef<HTMLDivElement>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const [state, setState] = useState<LoginState>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !recaptchaRef.current) return;

    const verifier = new RecaptchaVerifier(getFirebaseAuth(), recaptchaRef.current, {
      size: "invisible",
    });
    verifierRef.current = verifier;
    return () => {
      verifier.clear();
      verifierRef.current = null;
    };
  }, []);

  const sendCode = useCallback(async () => {
    setError(null);

    const digits = phone.replace(/\D/g, "");
    const valid = /^(6|7|8|9)\d{9}$/.test(digits);
    if (!valid) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    const verifier = verifierRef.current;
    if (!verifier) {
      setError("Login is still loading. Please try again in a moment.");
      return;
    }

    try {
      setState("code");
      confirmationRef.current = await signInWithPhoneNumber(
        getFirebaseAuth(),
        `+91${digits}`,
        verifier
      );
    } catch (err) {
      console.error("sendCode failed:", err);
      setState("phone");
      setError(
        "Couldn't send the code. Check the number and try again in a minute."
      );
    }
  }, [phone]);

  const verifyCode = useCallback(async () => {
    setError(null);
    const code = otp.replace(/\D/g, "");
    if (code.length !== 6) {
      setError("Enter the 6-digit code from the SMS.");
      return;
    }

    try {
      setState("signing-in");
      const confirmation = confirmationRef.current;
      if (!confirmation) throw new Error("no confirmation result");

      const cred = await confirmation.confirm(code);
      const idToken = await cred.user.getIdToken();

      // 1) Create/refresh the users row (the ONLY users-row creator).
      const syncRes = await fetch("/api/auth/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!syncRes.ok) throw new Error("sync failed");

      // 2) Establish the httpOnly session cookie.
      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!sessionRes.ok) throw new Error("session failed");

      // Honor ?redirect= set by the admin gate; otherwise home.
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.push(redirect && redirect.startsWith("/") ? redirect : "/");
      router.refresh();
    } catch (err) {
      console.error("verifyCode failed:", err);
      setState("code");
      setOtp("");
      setError("That code didn't match or has expired. Please try again.");
    }
  }, [otp, router]);

  async function cancelAndRestart() {
    try {
      await signOut(getFirebaseAuth());
    } catch {
      // best-effort only
    }
    confirmationRef.current = null;
    setOtp("");
    setError(null);
    setState("phone");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-20 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-mat-sand">
        Bhaiya Material · Sign in
      </p>
      <h1 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none tracking-tight text-foreground">
        Login to order
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        One mobile number, one-time password. No email, no passwords.
      </p>

      {!isFirebaseConfigured ? (
        <div className="mt-10 border border-mat-brick/50 bg-surface p-6">
          <h2 className="font-display text-2xl font-bold uppercase text-foreground">
            Login not configured yet
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Firebase credentials are missing on this deployment. The site owner
            needs to complete the Firebase setup steps in the README.
          </p>
        </div>
      ) : (
        <div className="mt-10 border border-border bg-surface p-6 sm:p-8">
          {state === "phone" && (
            <>
              <label
                htmlFor="phone"
                className="font-mono text-xs font-semibold uppercase tracking-widest text-muted"
              >
                Mobile number
              </label>
              <div className="mt-2 flex items-stretch border border-border focus-within:border-primary">
                <span className="flex items-center border-r border-border bg-surface-raised px-4 font-mono text-sm text-muted">
                  +91
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder="10-digit number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && sendCode()}
                  className="w-full bg-transparent px-4 py-3 font-mono text-lg tabular-nums text-foreground outline-none placeholder:text-muted/50"
                />
              </div>
              <button
                onClick={sendCode}
                className="mt-6 w-full bg-primary py-3.5 font-display text-xl font-bold uppercase tracking-wide text-background transition-colors hover:bg-primary-hover"
              >
                Send code
              </button>
            </>
          )}

          {(state === "code" || state === "signing-in") && (
            <>
              <label
                htmlFor="otp"
                className="font-mono text-xs font-semibold uppercase tracking-widest text-muted"
              >
                Enter 6-digit code sent to +91 {phone}
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => e.key === "Enter" && verifyCode()}
                autoFocus
                disabled={state === "signing-in"}
                className="mt-2 w-full border border-border bg-transparent px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] tabular-nums text-foreground outline-none placeholder:text-muted/50 focus:border-primary disabled:opacity-50"
              />
              <button
                onClick={verifyCode}
                disabled={state === "signing-in"}
                className="mt-6 w-full bg-primary py-3.5 font-display text-xl font-bold uppercase tracking-wide text-background transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                {state === "signing-in" ? "Signing in…" : "Verify & sign in"}
              </button>
              <button
                onClick={cancelAndRestart}
                disabled={state === "signing-in"}
                className="mt-3 w-full py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-primary"
              >
                Use a different number
              </button>
            </>
          )}

          {/* Invisible reCAPTCHA anchor — required by Firebase phone auth */}
          <div ref={recaptchaRef} />

          {error && (
            <p role="alert" className="mt-4 border-l-2 border-mat-brick pl-3 text-sm text-mat-brick">
              {error}
            </p>
          )}
        </div>
      )}

      <p className="mt-6 text-center text-xs text-muted">
        Trouble signing in?{" "}
        <a href="https://wa.me/919939452386" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary-hover">
          Message us on WhatsApp
        </a>{" "}
        or <Link href="/" className="text-primary hover:text-primary-hover">go back home</Link>.
      </p>
    </div>
  );
}
