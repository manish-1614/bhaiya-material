# Product Requirements Document: Bhaiya Material
**Version:** 1.1
**Date:** July 5, 2026
**Author:** Manish Prajapati
**Business:** Bhaiya Material, Kadru, Ranchi, Jharkhand | 9939452386
**Companion doc:** Bhaiya-Material-TAD-v1.1

---

## Changelog from v1.0

This revision resolves four contradictions found between PRD v1.0 and TAD v1.0 during technical review. TAD v1.0 answered PRD v1.0's own open questions (Section 11) — this version brings the PRD in line with those resolved answers.

| # | v1.0 issue | v1.1 resolution |
|---|---|---|
| 1 | UPI listed as Phase 2 only, but TAD scoped a no-gateway manual UPI into MVP | Split into "UPI — manual" (MVP) and "UPI — gateway" (Phase 2) in Section 4 |
| 2 | Delivery pincode-gated in flow (3.1) vs. "no radius restriction" in TAD | Removed pincode gating; address entry is free-text, admin reviews unusual/out-of-range addresses manually |
| 3 | MOQ required in Section 7 vs. "no MOQ" resolved in TAD | Removed MOQ requirement from MVP scope |
| 4 | Order review step showed an "estimated delivery charge" with no defined source | Order review now shows "Delivery charge confirmed via WhatsApp" — no number is invented client-side |

---

## 1. Problem Statement & Market Context

Construction material procurement in Ranchi today runs almost entirely on phone calls, word-of-mouth, and walk-ins to local depots. This creates three recurring pain points:

- **Price opacity**: Rates for cement, sand, boulder, chips, and dust fluctuate weekly based on local supply, fuel cost, and monsoon-driven quarry shutdowns. Buyers have no way to compare or verify a fair price before ordering.
- **Delivery unreliability**: Truck/trolley availability is informal. Customers often wait days without a firm delivery commitment, and there's no tracking once an order is placed.
- **Quality inconsistency**: Sand and chips quality (grain size, moisture, contamination) varies by source, and there's no standard grading a buyer can rely on before the truck arrives.

Ranchi's construction activity (residential self-build, small contractor projects) is high but served by fragmented, unbranded local suppliers. A single depot with a **modern ordering experience + reliable delivery promise** has room to become the default choice for repeat buyers — especially contractors who order the same materials weekly.

**Core bet**: There's no dominant "Zomato for construction material" in tier-2 cities like Ranchi. Bhaiya Material can win locally by being the first supplier with an app-like, trustworthy ordering flow — not by out-competing on raw material price.

---

## 2. User Personas

| Persona | Profile | Key Need | Order Pattern |
|---|---|---|---|
| **Homeowner (Self-Build)** | Building/renovating own house, 1st-time or infrequent buyer, price-sensitive, needs hand-holding on quantities | "How much sand/cement do I actually need?" + trust that delivery will show up | One-off or few large orders over months |
| **Contractor / Mistri** | Manages 2–5 active sites, orders weekly/biweekly, knows exact quantities, values speed over guidance | Fast reorder, credit/ledger tracking, multiple delivery addresses | High-frequency, recurring, bulk |
| **Small Builder/Developer** | Runs multi-unit projects, orders large volumes, needs invoicing | Bulk pricing, GST invoice, dependable large-vehicle delivery slots | Large volume, scheduled in advance |

MVP should prioritize **Contractor/Mistri** — they drive repeat revenue and are the easiest to retain with a good app experience, even though Homeowners are the better discovery/SEO audience.

---

## 3. Core User Flows

### 3.1 Browse & Order (Primary Flow)
1. Land on homepage → see material catalog (cement, boulder, bricks, sand, chips, dust) with today's rate per unit
2. Tap a material → select unit (bag/ton/trolley/truckload) and quantity
3. Add to cart → repeat for multiple materials
4. Enter delivery address (free-text: full address, landmark, pincode — **no pincode gate**; Bhaiya Material serves anywhere practically reachable from Kadru, and reviews unusual addresses manually rather than blocking them at entry)
5. Choose delivery slot (Today / Tomorrow / Schedule date) — no false promises on exact time given informal logistics; use time windows (Morning/Afternoon/Evening)
6. Review order summary — delivery charge shown as **"Delivery charge to be confirmed via WhatsApp"**, not an auto-calculated estimate (no system in MVP computes a real number; showing one would be a guess presented as fact)
7. Confirm via **WhatsApp order confirmation** (order details auto-populate a WhatsApp message to the business number) — this is deliberate: WhatsApp is the trust layer Ranchi customers already use, don't fight it
8. Payment: Cash on Delivery (default) or UPI — pay via displayed QR code / UPI ID at delivery time (manual, no gateway in MVP)
9. Order status: Placed → Confirmed by Bhaiya Material → Out for Delivery → Delivered

### 3.2 Repeat Order (Contractor Flow)
1. Login → "Reorder Last" button on past orders
2. Adjust quantity if needed → same checkout flow, saved addresses

### 3.3 Admin/Dealer Flow (see Section 5)

---

## 4. Feature List: MVP vs Phase 2 vs Phase 3

| Feature | MVP | Phase 2 | Phase 3 | Rationale |
|---|:---:|:---:|:---:|---|
| Material catalog with live pricing | ✅ | | | Core value prop |
| Cart + multi-material order | ✅ | | | Needed for any real order |
| WhatsApp order confirmation | ✅ | | | Zero-cost trust layer, avoids building a full order-management backend on day 1 |
| Address entry (free-text, no radius gate) | ✅ | | | No formal delivery zone defined yet; admin reviews edge cases manually |
| COD payment | ✅ | | | Default local payment mode, no integration cost |
| UPI — manual (static QR/ID at delivery) | ✅ | | | No gateway needed; just a displayed payment target |
| UPI — gateway (Razorpay/PhonePe, pay-now online) | | ✅ | | Adds integration cost/approval time; not blocking for launch |
| Order status (manual admin update) | ✅ | | | Admin marks status; no live GPS tracking needed yet |
| Admin panel: inventory + pricing update | ✅ | | | You need to update daily rates yourself |
| Customer accounts + order history | | ✅ | | Needed once repeat-order volume justifies it |
| Delivery charge auto-calc by distance | | ✅ | | Needs geocoding; manual quote works fine at low volume |
| Live driver/vehicle tracking | | | ✅ | High effort, low ROI until delivery volume is high |
| Contractor credit ledger (pay later) | | ✅ | | High-value for retention once trust is established |
| GST invoicing for builders | | | ✅ | Needed only once B2B/bulk segment is meaningful |
| Ratings/reviews per delivery | | | ✅ | Nice-to-have trust signal, not launch-blocking |
| SMS/WhatsApp order status auto-updates | | ✅ | | Automate once order volume makes manual updates painful |
| Loyalty/referral program | | | ✅ | Growth lever after product-market fit |

**MVP philosophy**: Ship the ordering experience and let WhatsApp + manual admin absorb the operational complexity you don't need to automate on day 1. Automate only what breaks first under real order volume.

---

## 5. Admin/Dealer Panel Requirements (MVP)

A single, password-protected admin view (not public-facing) with:

- **Inventory**: mark materials in-stock/out-of-stock per day
- **Pricing**: edit price per unit per material (rates change often — this must be a 30-second task, not a deploy)
- **Orders dashboard**: list of incoming orders with status (Placed → Confirmed → Out for Delivery → Delivered → Cancelled), sortable by date/status
- **Manual status update**: tap to move an order to the next stage
- **Basic order details view**: customer name, phone, address, materials + quantities, delivery slot, payment mode

Explicitly **not in MVP**: vehicle/driver assignment UI, route optimization, multi-admin permission tiers (both admins — Manish, Ashish — get equal full access; see TAD Section 4).

---

## 6. Tech Stack Recommendation

| Layer | Option A | Option B | Recommendation |
|---|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind | Same | **Next.js 14 + TS** — matches your existing stack (Shasha Homestay, Shiv Tour), fast SSR for SEO |
| Database | Firebase Firestore | NeonDB (Postgres) + Drizzle ORM | **NeonDB + Drizzle** — this is relational data (orders → line items → materials), Firestore's document model fights you here; you're already using NeonDB for Prompt Vault |
| Auth | Firebase Auth (phone OTP) | NextAuth + custom OTP | **Firebase Auth (phone OTP)** — best-in-class free phone OTP for Indian numbers, don't reinvent this |
| Hosting | Vercel | Azure App Service | **Vercel** — zero-config Next.js deploys, generous free tier for this traffic scale |
| Admin panel | Same Next.js app, `/admin` route, middleware-gated | Separate app | **Same app, gated route** — one codebase, less overhead for a solo founder |
| Order notification | WhatsApp deep-link (`wa.me`) | Twilio WhatsApp API | **`wa.me` deep-link for MVP** — zero cost, zero approval wait; move to Twilio/Meta Cloud API only in Phase 2 when you need automated status pushes |

**Trade-off called out directly**: Mixing Firebase Auth with NeonDB means you're managing two separate systems (auth in Firebase, everything else in Postgres) instead of one unified backend. Accept this for MVP — Firebase phone OTP is genuinely hard to replicate cheaply, and NeonDB's relational model is the right call for order data. Don't let stack purity slow down launch. (See TAD Section 5A for exactly how these two systems stay in sync.)

---

## 7. Pricing & Unit Logic

This is the trickiest non-obvious part of the product:

- **Materials don't share a pricing unit.** Cement = per bag (50kg), boulder/chips/dust = per ton or per trolley (varies by local convention), sand = per trolley/truck, bricks = per 1000-piece unit. The catalog data model must support **per-material custom units**, not a single global "price per kg."
- **Rates fluctuate**: you (as admin) need to update prices at will, ideally daily. This is why the admin pricing edit must be dead simple — no code deploy, no developer needed after handoff.
- **Delivery charge is distance-based and often informal** (further from Kadru = higher). MVP shows "Delivery charge to be confirmed via WhatsApp" rather than any calculated number — Phase 2 can add real distance-based logic once you've observed real delivery cost patterns.
- **No minimum order quantity in MVP.** Confirmed via TAD Section 1 — do not build MOQ validation logic yet. Revisit only if real order volume shows a genuine per-material profitability floor (e.g., quarter-trolley sand orders).

---

## 8. Local SEO & Discovery Strategy

- **Google Business Profile** for "Bhaiya Material" at Kadru, Ranchi — this alone likely drives more initial discovery than the app itself. Get this live before or alongside the app.
- **Ranchi-specific SEO landing pages** (matching the pattern you used for Shiv Tour & Travels): `/cement-price-ranchi`, `/sand-delivery-ranchi`, `/boulder-supplier-kadru` — each targeting a real local search query with genuine content (not thin doorway pages)
- **WhatsApp catalog** as a parallel, zero-dev-effort discovery channel — many contractors will never open the app and will just message the WhatsApp Business number directly. Don't treat this as a failure mode; treat it as a valid channel and route it into the same order flow conceptually.
- **Local directory listings** (JustDial, local Ranchi building-material forums/groups)

---

## 9. Trust & Credibility Elements

- Business address, phone number, and GST (if applicable) visible on every page footer — construction buyers are wary of anonymous online sellers
- "Order confirmed via WhatsApp" flow reinforces that a real person is on the other end, not a faceless system
- Delivery slot commitment language should be honest (windows, not exact times) to avoid broken-promise complaints
- Consider a simple "material quality" note per product (e.g., "River sand, washed, from [source]") to differentiate from unbranded competitors

---

## 10. Success Metrics — First 90 Days

| Metric | Target | Measured from |
|---|---|---|
| Orders placed via app | 50+ | Count of orders reaching `status = placed` or later |
| Repeat order rate (contractors) | 30%+ of contractor orders are reorders | `orders` table, same `user_id` appearing 2+ times |
| WhatsApp confirmation completion rate | 80%+ of started orders reach WhatsApp confirmation | `draft`-status orders (cart reviewed) that transition to `placed` (see TAD Section 5, order status enum) — this is now a real, queryable number, not a client-side-only estimate |
| Avg. time from order to delivery | Tracked, not necessarily optimized yet | `delivered_at` − `created_at` on `orders` |
| Organic search traffic to SEO pages | 200+ monthly visits by month 3 | Analytics on `/*-ranchi` landing pages |

---

## 11. Key Risks & Open Questions

**Risks:**
- **Delivery capacity mismatch**: the app can generate demand faster than your actual trucks/trolleys can fulfill. Cap daily order slots if needed rather than overpromise (TAD Section 9 adds a "pause new orders" admin toggle for this).
- **Price update discipline**: if you forget to update daily rates, customers see stale prices and disputes happen at delivery. This is an operational risk, not just a tech one.
- **WhatsApp dependency**: `wa.me` links don't work well if the customer doesn't have WhatsApp installed on desktop, or if your phone is unreachable during busy hours — need a fallback (call button) on every order confirmation.

**Remaining open questions (all others resolved in TAD v1.1):**
1. Fixed daily supply capacity as an actual order cap — not yet implemented, tracked as a Phase-4 admin toggle (TAD Section 9, item 1).
2. GST registration timeline — schema is forward-compatible (TAD Section 9, item 2) but no target date set yet.

---

*End of PRD v1.1. Next step: Phase 0 build (see TAD v1.1 Section 7) — schema implementation and Next.js scaffold.*
