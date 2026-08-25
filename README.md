# Bhaiya Material — Web App

Construction material ordering + delivery app for Bhaiya Material, Kadru, Ranchi.

Companion docs: `docs/Bhaiya-Material-PRD-v1_1.md` (product), `docs/Bhaiya-Material-TAD-v1_1.md` (technical), `GEMINI.md` (agent constraints).

## Current status

| Phase | Status |
|---|---|
| 0 — Foundation | Schema + sync route + admin bootstrap built; OTP login UI & Vercel pipeline pending |
| 1 — Storefront (read-only) | Core Sample design storefront built; needs live DB to show real rates |
| 2+ | Not started (TAD Section 7 order) |

## First-time setup

1. Copy `.env.example` → `.env.local` and fill values.
2. Create a Neon project at [console.neon.tech](https://console.neon.tech); paste the connection string as `DATABASE_URL`.
3. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com):
   - Enable **Phone** sign-in under Authentication → Sign-in method.
   - Register a Web app; copy config into `NEXT_PUBLIC_FIREBASE_*`.
   - Project Settings → Service Accounts → Generate new private key; copy into `FIREBASE_ADMIN_*`.
4. Apply schema and seeds:
   ```cmd
   npx drizzle-kit migrate
   npx tsx src/db/seed/business-settings.ts
   npx tsx src/db/seed/materials.ts
   ```
5. Run dev server:
   ```cmd
   npm run dev
   ```

## Promoting the first 2 admins (runbook — TAD Section 4A)

There is deliberately **no** admin-promotion UI. After Manish and Ashish each log in once via phone OTP (which creates their `users` rows via `/api/auth/sync`):

```cmd
npx tsx scripts/seed-admins.ts 91XXXXXXXXXX 91YYYYYYYYYY
```

Pass phone numbers with country code, exactly as Firebase returns them.

## Deploying

```cmd
npx vercel
```

Add all `.env.local` keys as environment variables in the Vercel dashboard first. The default `.vercel.app` subdomain is fine for testing; domain purchase is a Phase 6 task (TAD Section 9).
