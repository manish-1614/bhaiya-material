# GEMINI.md — Agent Working Rules for Bhaiya Material

This file is read by Antigravity/Gemini before generating or editing code in this repo. It is a **constraint file, not a feature spec** — the PRD (`Bhaiya-Material-PRD-v1.1.md`) and TAD (`Bhaiya-Material-TAD-v1.1.md`) define *what* to build; this file defines *how* to build it consistently across every session. Read both docs before starting any phase of work.

If any instruction below conflicts with a request in a prompt, follow this file unless the human explicitly overrides it in that prompt.

---

## 0. Source of Truth

- PRD v1.1 = product behavior. TAD v1.1 = technical decisions. Do not re-derive architecture decisions already made in the TAD (e.g., don't suggest Firestore, don't suggest React Native yet, don't add a payment gateway) — treat those as closed decisions, not open questions.
- Build strictly in the phase order defined in TAD Section 7. Do not implement Phase 2+ scope (payment gateway, distance-based delivery pricing, GST, driver tracking) even if it seems easy to add while touching adjacent code. Flag it as a comment (`// Phase 2 per TAD Section 8 — not in scope`) instead of building it.
- If a request conflicts with something explicit in the PRD or TAD, stop and say so rather than silently picking one interpretation.

---

## 1. Project Structure

```
/app                      → Next.js App Router pages
  /admin/*                → admin-only routes, middleware-gated
  /order, /my-orders       → customer-facing routes
  /api/*                   → API routes
/db
  schema.ts                → Drizzle schema, single source of truth for tables
  /migrations               → Drizzle-generated migrations, never hand-edited
/lib
  auth.ts                   → Firebase Auth helpers + the sync route logic (TAD 5A)
  db.ts                     → Drizzle client singleton
/components                → shared UI components
/scripts
  seed-admins.ts            → one-time admin bootstrap script (TAD 4A)
```

- New tables go in `db/schema.ts` only. Never write raw SQL migrations by hand — generate via Drizzle Kit.
- Do not create a second ORM pattern, a second auth pattern, or a parallel folder structure "for now." One pattern per concern, everywhere.

---

## 2. Non-Negotiable Rules (from TAD gap fixes — do not regress these)

1. **Never trust a client-submitted price.** Any order-creation or draft→placed transition endpoint must look up `materials.price_per_unit` server-side and write it to `order_items.unit_price_at_order_time`. Never read a price value out of the request body and persist it as-is.
2. **Never trust a client-submitted role.** `role` checks for `/admin/*` must read from the `users` row in Postgres (via the authenticated session), never from a client-passed field.
3. **`users` rows are created in exactly one place**: the Firebase Auth sync route (`/api/auth/sync`, see TAD 5A), keyed on `firebase_uid`. No other code path inserts into `users`.
4. **Order status must include `draft`.** A row is created at `draft` when a customer reaches order review, and moves to `placed` only on explicit WhatsApp-confirmation action. Do not collapse this into a single "placed on submit" flow — it breaks the completion-rate metric (PRD Section 10).
5. **Order window (6 AM–9 PM) and other tunables live in `business_settings`, not hardcoded constants.** If you need a new configurable value, add a key to `business_settings`, not a `.env` var or a literal in code.

---

## 3. Conventions

**API routes**
- Every route returns a consistent shape: `{ data, error }`. Never return a bare array or bare object on success, and never throw an unhandled error that produces Next.js's default error page for an API route — catch and return `{ data: null, error: { message, code } }`.
- Validate all input with Zod at the top of the handler before touching the DB. Reject early.

**Database**
- All queries go through Drizzle — no raw SQL strings in application code except inside `scripts/` one-off files.
- Every write that matters for accountability (price change, status change) sets `updated_by` and `updated_at`. Don't skip this because it's "just a small edit."

**Error handling**
- User-facing errors get a plain-language message ("Ordering opens at 6 AM" not "400 Bad Request"). Log the technical detail server-side, don't surface stack traces to the client.

**Terminal commands**
- The developer's environment is Windows 11, running **Command Prompt (cmd.exe)** — not PowerShell, not WSL, not Git Bash. Every terminal command suggested or run must use `cmd.exe` syntax.
- Concretely: use `dir` not `ls`, `copy`/`del`/`move` not `cp`/`rm`/`mv`, `set VAR=value` not `$env:VAR="value"` or `export VAR=value`, `&&` to chain commands (not `;`), backslashes in paths (`src\db\schema.ts`), and `%VAR%` for variable expansion, not `$VAR` or `$env:VAR`.
- Do not default to PowerShell-style syntax (`$env:`, `Get-ChildItem`, `Remove-Item`) even if it seems more "modern" or cross-platform — it has been the direct cause of first-attempt command failures in this project.
- If a task genuinely requires a capability cmd.exe doesn't have (e.g., certain scripting logic), flag that explicitly and propose the workaround rather than silently switching shells.

**Naming**
- Tables/columns: `snake_case`. TypeScript variables/functions: `camelCase`. Enum values match the TAD exactly (e.g., `out_for_delivery`, not `outForDelivery`, in the DB — Drizzle handles the mapping).

**Testing**
- Any endpoint touching price, order status, or role checks needs at least one test covering the "hostile client" case (tampered price, tampered role) — these are the four things this project has already gotten wrong once; don't regress them silently.

---

## 4. What NOT to Do

- Don't add a payment gateway, GST fields, delivery geocoding, or driver tracking — all explicitly Phase 2/3 (TAD Section 8). If asked to build "just a small version" of one of these, flag that it's out of current phase scope rather than building a partial version that has to be redone properly later.
- Don't build an admin-promotion UI. Two admins, promoted once via the documented manual step (TAD 4A) — this is intentional, not a missing feature.
- Don't introduce a second state-management pattern, a second styling approach, or a new dependency for something the existing stack already covers. Check `package.json` before adding a library.
- Don't silently "improve" the schema (renaming columns, restructuring enums) without flagging the change — schema is shared source of truth across PRD, TAD, and code; drift here is expensive to catch later.

---

## 5. Session Discipline

- Work one phase at a time (TAD Section 7). Don't build ahead into the next phase because it's convenient while files are open.
- At the end of each phase, state what was built, what wasn't, and what in the TAD/PRD it maps to — so it can be reviewed against the spec, not just against "does it run."