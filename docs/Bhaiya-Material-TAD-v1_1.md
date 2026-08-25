# Technical Architecture Document (TAD): Bhaiya Material
**Version:** 1.1
**Date:** July 5, 2026
**Decision makers:** Manish Prajapati, Ashish
**Companion doc:** Bhaiya-Material-PRD-v1.1

---

## Changelog from v1.0

Four gaps identified during pre-build review, all closed below:

| # | Gap | Resolution |
|---|---|---|
| 1 | No spec for syncing Firebase Auth UID → NeonDB `users` row | New Section 5A: upsert-on-first-login pattern, explicit trigger point |
| 2 | No path to get the first 2 admins into the `admin` role (chicken-and-egg) | New Section 4A: manual one-time DB seed step, documented as a deploy runbook item, not left implicit |
| 3 | Order price could be trusted from client cart state, enabling tampering | Section 6 now states explicitly: price is re-fetched server-side from `materials` table at order-creation time, never trusted from request body |
| 4 | `orders.status` enum had no state for "reviewed cart, not yet WhatsApp-confirmed" — undefined source for the PRD's 80% completion metric | Section 5 enum gains a `draft` state; Section 6 defines exactly when a row moves `draft` → `placed` |

Also aligned with PRD v1.1: delivery is not pincode-gated (Section 1), no MOQ in MVP (Section 1), UPI-manual is MVP scope (Section 3).

---

## 1. Scope & Ground Truth

This document assumes the following constraints from validated answers, not aspirations:

- **Current fulfillment capacity: zero formal infrastructure.** Business runs today on informal, known-network demand. The app is being built *ahead of* operational scale, not to digitize an existing high-volume operation.
- **Target: 50 orders/day** — this is a growth target, not current load. Architecture must be cheap to run at 0–5 orders/day and not need a rebuild at 50/day.
- **2 admins** (Manish, Ashish) — both need order + pricing access. No customer-facing staff roles yet.
- **Order window: 6 AM – 9 PM daily.** Outside this window, ordering is disabled, not just unadvertised.
- **No minimum order quantity, no delivery radius restriction beyond "reachable from Kadru."** Address entry is free-text; unusual addresses are handled by admin judgment, not a validation rule.
- **Payment: Cash and UPI, decided at order time, no gateway lock-in required for MVP** (UPI is "pay to this QR/number" manually — not a payment gateway integration yet).
- **No domain, no GST info yet.** Both are pre-launch/operational tasks, not technical blockers.
- **Web app now, Android app later** → this is an explicit constraint on framework choice (see Section 3).

---

## 2. System Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Customer   │────▶│  Next.js App  │────▶│   NeonDB    │
│  (Browser)   │◀────│  (Vercel)     │◀────│  (Postgres) │
└─────────────┘     └──────┬───────┘     └─────────────┘
                            │
                    ┌───────┴────────┐
                    │                │
              ┌─────▼─────┐   ┌──────▼──────┐
              │ Firebase   │   │   S3        │
              │ Auth (OTP) │   │ (images)    │
              └────────────┘   └─────────────┘
                            │
                    ┌───────▼────────┐
                    │ wa.me deep-link │
                    │ (order confirm) │
                    └─────────────────┘
```

Single Next.js application serving three surfaces from one codebase:
- Public storefront (`/`)
- Customer order flow + order history (`/order`, `/my-orders`)
- Admin panel (`/admin`, middleware-gated, 2 users only)

---

## 3. Framework & Platform Decisions

| Decision | Choice | Reasoning |
|---|---|---|
| Frontend framework | **Next.js 14, App Router, TypeScript** | Matches your existing stack across all ventures. SSR gives SEO benefit for local search. |
| Mobile path | **PWA-first, React Native later — NOT React Native now** | Since Android app is explicitly "later," a PWA now means the same Next.js app is installable via "Add to Home Screen" immediately. When native Android comes, the API layer (Section 5) is reused — don't rebuild the backend. |
| Database | **NeonDB (Postgres) + Drizzle ORM** | Reused from Prompt Vault — you already know this pattern. Relational model fits orders → order_items → materials cleanly. |
| Auth | **Firebase Auth, phone OTP only** | Indian phone OTP is the right login pattern for this audience (no email friction). Free tier covers this volume easily. |
| File storage | **S3 (presigned uploads)** | Reused from Prompt Vault pattern — for material photos, and later, delivery proof-of-delivery photos in Phase 2. |
| Hosting | **Vercel** | Zero-config Next.js deploys, generous free tier, matches Shasha Homestay/Shiv Tour pattern. |
| Order notification | **`wa.me` deep-link + manual admin status update** | Zero cost, zero third-party approval delay. Automation (Twilio/Meta Cloud API) is explicitly Phase 2. |
| Payment | **COD + manual UPI (static QR/UPI ID shown at checkout)** | No gateway integration needed for MVP since both cash and UPI-at-delivery avoid the need for a payment API. Razorpay/PhonePe becomes necessary only if you want "pay now online." |

**Trade-off flagged explicitly**: Firebase Auth + NeonDB means two separate systems instead of one. Accepted because rebuilding phone OTP from scratch is not worth your time, and Postgres is the right fit for order data. Section 5A below defines exactly how these two systems stay consistent with each other — this was the one part of the trade-off left unspecified in v1.0.

---

## 4. Access Control (2 Admins)

Since only you and Ashish touch the admin panel:

- Both authenticate via the **same Firebase phone OTP flow** as customers, but a `role` field in the `users` table (`customer` / `admin`) gates access to `/admin/*` routes via Next.js middleware.
- No need for granular permission tiers (e.g., "Ashish can edit prices but not delete orders") at this stage — both admins get full access. Revisit only if a conflict actually happens in practice.
- Admin actions (price change, order status change) should be logged with `updated_by` (user id) and `updated_at` — cheap to build now, saves you a "who changed this price" argument later.

### 4A. Bootstrapping the First 2 Admins (closes v1.0 gap)

There is no in-app UI to promote a user to `admin` — by design, since there's no admin-of-admins. The `role` column defaults every new signup to `customer`. This means:

1. Deploy the app with Phase 0 complete.
2. Manish and Ashish each complete phone OTP login once as ordinary customers — this creates their `users` rows.
3. Manually update those two rows via the NeonDB SQL console (or a one-off seed script committed to the repo as `scripts/seed-admins.ts`, run once):
   ```sql
   UPDATE users SET role = 'admin' WHERE phone_number IN ('<manish_number>', '<ashish_number>');
   ```
4. Document this as a **deploy runbook step**, not tribal knowledge — add it to the project README under "First-time setup," so it isn't rediscovered the hard way if the project is handed to anyone else later.

This is a one-time manual step, acceptable for a 2-admin system. Do not build promotion UI for this — it's not worth the surface area for two people.

---

## 5. Data Model (NeonDB / Postgres)

```sql
-- Core catalog
materials (
  id, name, unit (enum: bag/ton/trolley/truckload/piece_1000),
  price_per_unit, is_available, image_url, description, updated_by, updated_at
)

-- Users (customers + admins, same table, differentiated by role)
users (
  id, firebase_uid, phone_number, name, role (enum: customer/admin),
  created_at
)

-- Addresses (customer can have multiple)
addresses (
  id, user_id, label, full_address, landmark, pincode
)

-- Orders
orders (
  id, user_id, address_id,
  status (enum: draft/placed/confirmed/out_for_delivery/delivered/cancelled),
  delivery_slot (enum: morning/afternoon/evening), scheduled_date,
  payment_mode (enum: cod/upi), delivery_charge, total_amount,
  created_at, confirmed_at, updated_by, updated_at
)

-- Order line items
order_items (
  id, order_id, material_id, quantity, unit_price_at_order_time, subtotal
)

-- Configurable business rules (no redeploy needed to change)
business_settings (
  key, value, updated_by, updated_at
)
```

**Why `unit_price_at_order_time` is stored separately from `materials.price_per_unit`**: prices change daily. If you don't snapshot the price at order time, a price change tomorrow will silently rewrite yesterday's order history.

**Why `firebase_uid` is on `users` (closes v1.0 gap)**: this is the join key between Firebase Auth and Postgres — see Section 5A.

**Why `status` starts at `draft`, not `placed` (closes v1.0 gap)**: the PRD's 80% "WhatsApp confirmation completion rate" metric needs a real denominator. A `draft` row is created the moment a customer reaches the order-review screen (Section 3.1 step 6 in the PRD); it becomes `placed` only once they actually complete the WhatsApp confirmation step (Section 6 below). Abandoned drafts stay queryable in the DB instead of vanishing — this is the difference between a metric you can trust and one you're guessing at from client-side analytics alone.

### 5A. Firebase Auth ↔ NeonDB Sync (closes v1.0 gap)

Firebase Auth owns identity (phone number verification, session tokens). NeonDB owns everything else (orders, roles, addresses). These two systems need one explicit sync rule, not an implicit one:

- **Trigger**: on every successful OTP verification (i.e., every time the Firebase client SDK returns a valid ID token), the app calls a single server-side route (e.g., `POST /api/auth/sync`) before proceeding to any authenticated page.
- **Logic**: that route verifies the Firebase ID token server-side, extracts `uid` and `phone_number`, then:
  - `SELECT` a `users` row by `firebase_uid`.
  - If none exists, `INSERT` a new row (`role` defaults to `customer`).
  - If one exists, proceed (no-op update, or refresh `phone_number` if Firebase ever returns a changed one — rare, but don't silently drop it).
- **Why phone_number is not the lookup key**: `firebase_uid` is guaranteed stable and unique per Firebase account; a phone number could theoretically be reused across accounts in edge cases. Join on `firebase_uid`, use `phone_number` for display/business logic only.
- This sync route is the **only** place a `users` row is created. No other code path should insert into `users`.

---

## 6. Order Creation & Status Transition Rules

**Price integrity (closes v1.0 gap)**: the order-creation API must never trust a price sent by the client. When an order moves from `draft` to `placed`, the server re-reads each `order_items.material_id` against the current `materials.price_per_unit` and writes that value into `unit_price_at_order_time` — the client's cart display price is for UX only, not a data source. This is a one-line rule but it's the difference between "prices can be changed daily" being a feature and being a client-side price-tampering vector.

**Draft → Placed transition (closes v1.0 gap)**:
- `draft` row is created when the customer reaches order review (after address + slot selection, before WhatsApp confirmation).
- Row transitions to `placed` (server-side price snapshot happens here, per above) only when the customer completes the WhatsApp confirmation step — detected via the `wa.me` link's return/click-through, or, if that's unreliable in practice, a simple "I've sent the WhatsApp message" confirmation tap in the UI that calls a `PATCH /api/orders/:id/confirm` route.
- `draft` rows older than a set window (e.g., 24 hours) with no transition to `placed` can be periodically cleaned up or simply left as abandoned-cart data — useful for the completion-rate metric either way.

**Order window enforcement (6 AM – 9 PM)**:
- API route for order creation (the `draft` → `placed` transition) checks current server time (IST) against the window stored in `business_settings`.
- If outside window: UI shows "Ordering opens at 6 AM" rather than a broken/silent failure.
- Stored as a configurable value, not hardcoded — a `business_settings` row (`key`, `value`) covers this without needing a redeploy.

---

## 7. Build Phases (Technical, Sequenced)

| Phase | Scope | Exit Criteria |
|---|---|---|
| **0. Foundation** | NeonDB schema, Drizzle setup, Firebase Auth integration + sync route (Section 5A), Next.js project scaffold, Vercel deploy pipeline, admin bootstrap (Section 4A) | Empty app deploys, phone OTP login works end-to-end, both admin accounts confirmed working in `/admin` |
| **1. Storefront (read-only)** | Material catalog page, pricing display, material images via S3 | Public can browse materials with live admin-set prices |
| **2. Ordering flow** | Cart, address entry (free-text, no pincode gate), delivery slot picker, order window enforcement, `draft` order creation | Customer can reach order review and a `draft` row lands in NeonDB |
| **3. WhatsApp confirmation + admin order view** | `wa.me` deep-link generation, draft→placed transition with server-side price snapshot, admin `/admin/orders` dashboard with manual status update | You and Ashish can see and manage real, price-verified orders |
| **4. Admin pricing panel** | `/admin/materials` — add/edit/toggle materials and prices; `business_settings` toggle for "pause new orders" | Daily price updates take under 1 minute, no dev involvement |
| **5. Customer accounts + order history** | `/my-orders`, saved addresses, reorder button | Repeat customers can reorder in 2 taps |
| **6. Hardening & launch prep** | Domain purchase + DNS, basic analytics, error monitoring, load-test for reasonable concurrent order volume | Ready for real-world traffic beyond known-network testing |

Phases 0–4 constitute a genuine MVP. Phase 5 is what makes it retain contractors. Phase 6 is what makes it safe to publicly announce.

---

## 8. What This Document Deliberately Does NOT Cover Yet

The following are explicitly out of scope and will get their own doc when you're ready:

- Payment gateway integration (Razorpay/PhonePe)
- WhatsApp Business API automation (Meta Cloud API / Twilio)
- Delivery distance-based charge calculation (geocoding)
- Android native app (React Native)
- GST invoicing logic
- Driver/vehicle assignment and route optimization

---

## 9. Open Risks Carried Forward

1. **Demand-capacity mismatch**: Nothing in this architecture prevents 50 orders landing on day 1 with no trucks to fulfill them. This is an operations problem, not a tech problem, but the admin panel should let you toggle "pause new orders" quickly if fulfillment falls behind — this is now explicitly scoped into Phase 4 via `business_settings`.
2. **GST unknown**: Schema has no tax fields yet. If GST registration happens later, expect a schema migration (adding `gst_number`, `tax_amount` to orders) — not a rebuild, just noting it now so it isn't a surprise.
3. **No domain**: Vercel default subdomain (`bhaiya-material.vercel.app`) is fine for testing with your known network, but should not be the public-facing URL at real launch — domain purchase should happen before Phase 6.
4. **WhatsApp click-through reliability**: the `draft`→`placed` transition depends on detecting that a customer actually sent the WhatsApp message, which is not perfectly verifiable from the web app's side (see Section 6). Treat the "I've sent the message" tap as a reasonable MVP proxy, not a guarantee — revisit if the completion-rate metric looks suspiciously inflated or deflated once real data comes in.

---

*End of TAD v1.1. Next step: Phase 0 build — schema implementation, Firebase sync route, admin bootstrap, Next.js scaffold.*
