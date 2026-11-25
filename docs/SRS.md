# MohallaShop — Software Requirements Specification (SRS)

Version 1.0 · 25 Nov 2026 · Status: working document (reflects the current repository, not a finished product)

## 1. Purpose

Define the software requirements for MohallaShop, a hyper-local quick-commerce platform that connects neighbourhood shops, customers and delivery riders. This document is the engineering reference for the four frontends, the shared contracts and the canonical backend.

## 2. Scope

- Four independent frontends: `customer`, `seller`, `rider`, `admin` (under `apps/` plus their `src/` trees at the repository root).
- One shared code area (`shared/src/`) for contracts, HTTP client, auth helpers and SEO utilities.
- One canonical production backend: Supabase Postgres + Supabase Edge Function at `supabase/functions/api/`.
- A local Express/SQLite backend (`server/`) retained temporarily for development only.
- One deployed customer entry point (`index.html`, `vercel.json`) that switches module entry by host/path.

Out of scope: native mobile apps, third-party marketplace integrations, multi-city expansion beyond the current service area, and payment-provider settlement reporting.

## 3. Users

| Role | Description | Main entry |
|---|---|---|
| Customer | Resident browsing and ordering from nearby shops | `mohallashop.in` |
| Seller | Shop owner managing catalogue and incoming orders | `seller.mohallashop.in` |
| Rider / Partner | Delivery agent accepting and completing trips | `partner.mohallashop.in` |
| Admin | Platform operations, approvals, audit and SEO | `/admin` |

## 4. Functional requirements

### 4.1 Customer (FR-C)
- FR-C1 Browse home, shops, categories, search, offers and product detail pages.
- FR-C2 Maintain a session-based cart with guest merge on sign-in.
- FR-C3 OTP-based sign-in and address book (add, edit, delete, select).
- FR-C4 Checkout with UPI, card and cash-on-delivery; wallet balance and top-up.
- FR-C5 Place order, view confirmation, live tracking and order history/details.
- FR-C6 Cancel, report failed delivery and request return-to-seller where supported.
- FR-C7 Site access gate controlled by `SITE_ACCESS_ENABLED` and site token.

### 4.2 Seller (FR-S)
- FR-S1 Password login and profile/KYC state.
- FR-S2 Add, edit, disable products; manage stock, price and images.
- FR-S3 Receive, accept, reject and prepare incoming orders.
- FR-S4 View revenue, payouts and inventory alerts.

### 4.3 Rider (FR-R)
- FR-R1 Login, availability toggle and delivery task list.
- FR-R2 Pickup and drop confirmation with OTP.
- FR-R3 Live route/trip view and earnings summary.

### 4.4 Admin (FR-A)
- FR-A1 Seller/customer/rider management and approvals.
- FR-A2 Dashboard, analytics, audit logs, support and settings.
- FR-A3 Offers, categories, SEO diagnostics and sitemap tools.
- FR-A4 Role/permission checks, case-insensitive with wildcard support.

### 4.5 Common (FR-X)
- FR-X1 Every frontend uses `@shared/lib/http` `apiFetch` for `/api/*` calls, with deduplication, a single 20 s timeout and one canonical error shape (`ApiTimeoutError`).
- FR-X2 Public catalogue responses may be cached; private customer/seller responses must never be cached or shared across sessions.
- FR-X3 Auth state changes clear all in-flight requests and caches.
- FR-X4 All UI text is UTF-8; no mojibake. React is deduped across all Vite configs.

## 5. Non-functional requirements

| ID | Requirement | Status |
|---|---|---|
| NFR-1 | Home load ≤ 2.5 s LCP, CLS ≤ 0.1, INP ≤ 200 ms | Target only; not measured in this environment |
| NFR-2 | Warm navigation 100–200 ms | Not met (measured ~813 ms previously; duplicate scroll calls removed, re-measure pending) |
| NFR-3 | No duplicate API requests or uncontrolled polling | Enforced in `shared/src/lib/http.ts`; verified on local preview |
| NFR-4 | No unrelated module download for a frontend | Partially met; prerender inlines chunks, so code splitting had no effect |
| NFR-5 | RLS enabled; no service-role key in frontend; least-privilege grants | Required for every migration |
| NFR-6 | No destructive DB operation without explicit approval | Enforced by policy |
| NFR-7 | Typecheck, builds, tests and security checks pass in CI | `npm run verify:ci` and `npm run build` pass |

## 6. Interfaces and data

- REST-style JSON API under `/api/*`, served by Supabase Edge Function in production.
- Key entities: `shops`, `products`, `categories`, `addresses`, `cart_items`, `orders`, `order_items`, `order_tracking`, `wallet`, `profiles`, `notifications`.
- Local SQLite mirror in `server/database.ts` with indexes on hot filters.
- Frontends consume shared TypeScript types from `shared/src/`.

## 7. Constraints and assumptions

- No disposable Supabase environment is configured; destructive integration tests are blocked.
- Production is behind an access gate; authenticated production metrics are unavailable.
- Original image assets are kept alongside WebP conversions as a fallback.
- Express/SQLite must not be removed until endpoint, auth, business-rule and data parity are verified.

## 8. Verification

- Unit/CI: `npm run verify:ci`.
- Build: `npm run build` (19 prerendered routes).
- Browser: local preview on a scratch port with isolated local API; measure `performance.getEntriesByType`.
- Known blockers are listed in `docs/performance-report.md`.

## 9. Open items

1. Complete Express ↔ Supabase parity audit and integration tests; then remove Express/SQLite.
2. Verify external/static usage of the 10 Express-only endpoints via gateway logs.
3. Measure production Lighthouse/LCP/INP/CLS with access-gate credentials.
4. Split oversized CSS only after a visual regression baseline exists.
