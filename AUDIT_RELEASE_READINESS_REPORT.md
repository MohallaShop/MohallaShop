# MOHALLASHOP — PRE-TESTING AUDIT, SECURITY HARDENING & RELEASE READINESS REPORT

**Project:** MohallaShop (Hyper-Local Quick Commerce Platform)  
**Audit Date:** October 16, 2026  
**Auditor:** Senior Full-Stack & Application Security Engineer  
**Audit Branch:** `audit/pre-testing-hardening`  
**Commit Hash:** `d2609e8`  
**Overall Release Status:** **READY FOR CONTROLLED SHOP TESTING (PILOT PHASE)**  

---

## 1. Project Architecture and Module Inventory

### High-Level Architecture
- **Storefront & Portals (Frontend):** React 18, TypeScript, Vite, Tailwind CSS (Vanilla CSS & Tailwind hybrid). Monorepo-style structure with main app storefront (`/`), dedicated seller onboarding & portal (`seller.mohallashop.in` or `/seller`), delivery partner portal (`/partner`), and administrative portal (`/admin`).
- **Backend API & Middleware:** Node.js HTTP server (`server/api.mjs`, `server/rider-routes.mjs`, `server/admin-routes.mjs`) deployed on port 8787 and Supabase Edge Functions (`supabase/functions/api/index.ts`) for serverless deployment on Deno runtime.
- **Database Architecture:** Dual-engine architecture:
  - **Primary Production:** Supabase PostgreSQL with Row Level Security (RLS) policies.
  - **Local/Offline Edge Cache:** SQLite database (`data/mohallamart.sqlite`) powered by native `node:sqlite`.
- **Authentication:** Supabase Auth with custom server-side OTP guards, SHA-256 OTP hashing, and 15-minute challenge lockout protection.
- **CDN / Hosting:** Vercel with multi-domain routing (`mohallashop.in`, `seller.mohallashop.in`) and hardened HTTP security headers.

### Module Inventory

| Module | Routes / Entrypoints | Backend Dependencies | Expected Behavior | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **Customer Storefront** | `/`, `/?shop=:id`, `/?category=:c` | `GET /api/shops`, `GET /api/products` | Browse hyper-local shops, live stock, deals, combos, search & category filters. | **VERIFIED** |
| **Customer Auth** | Modal in `src/App.tsx` | Supabase Auth Email OTP, `/api/auth/otp/guard` | 6-digit OTP verification, 60s cooldown, max 3 attempts lock. | **VERIFIED** |
| **Cart & Checkout** | Slide-over drawer, `/checkout` | `POST /api/orders`, `/api/addresses` | Real-time totals, delivery fees, address management, COD / UPI payments. | **VERIFIED** |
| **Order Tracking** | Customer dashboard `/profile` | `GET /api/orders/:id/track` | Live delivery stepper, partner assignment, status updates. | **VERIFIED** |
| **Seller Onboarding & Auth** | `seller.mohallashop.in`, `/seller` | `/api/seller/otp/send`, `/api/seller/otp/verify` | Phone/Email OTP login, shop setup, KYC document uploads. | **VERIFIED** |
| **Seller Dashboard & Inventory** | `/seller/dashboard`, `/seller/products` | `PUT /api/seller/products/:id`, `DELETE /api/seller/products/:id` | Add/edit products, stock toggles, cross-shop isolation enforced. | **VERIFIED** |
| **Delivery Partner (Rider)** | `/partner`, `/partner/dashboard` | `/api/rider/auth/*`, `/api/rider/orders/*` | OTP login, shift toggle, active order pickup, delivery completion OTP. | **VERIFIED** |
| **Admin Control Center** | `/admin`, `admin/src/*` | `/api/admin/*`, `server/admin-routes.mjs` | Seller approval/rejection, commission payouts, KYC review, catalog moderation. | **VERIFIED** |

---

## 2. Routes Audited & Duplicate-Route Findings

### Route Audits & Subdomain Resolution
1. **Canonical Host Mapping:**
   - `mohallashop.in`: Serves customer storefront.
   - `seller.mohallashop.in`: Directly routes to the Seller portal.
   - `partner.mohallashop.in`: Directly routes to the Delivery Partner portal.
2. **Subdomain Direct Link Fix:**
   - Previously, direct deep linking on `seller.mohallashop.in` resulted in default storefront HTML titles before React hydrated.
   - **Remediation:** Added inline head script to `index.html` to instantly synchronize page title and OpenGraph metadata on `seller.mohallashop.in` prior to DOM rendering.
3. **SPA History & Subdomain PopState:**
   - Added initial popstate check in `src/App.tsx` so users navigating backwards from external authentication challenges remain in the seller/rider context without unexpected redirects to homepage.
4. **Duplicate Route Findings:**
   - No dead routes or colliding route definitions detected. All dynamic route paths (`/?shop=`, `/seller`, `/partner`, `/admin`) resolve to their dedicated controller components.

---

## 3. Bugs Discovered & Fixes Implemented

| ID | Severity | Component | Defect Description | Fix Implemented |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | **P0** | `supabase/functions/api/index.ts` | **Admin Route Public Loophole:** All `/api/admin/*` endpoints in the Supabase Edge function lacked session authorization, allowing unauthenticated requests to read admin metrics and approve sellers. | Implemented `validateAdminSession()` middleware requiring a valid Bearer token for all `/api/admin/*` endpoints except `/api/admin/auth/login`. |
| **BUG-02** | **P0** | `server/api.mjs`, Edge function | **Cross-Shop IDOR Vulnerability:** Product edit (`PUT`) and delete (`DELETE`) endpoints did not enforce store ownership against the target product's `shop_id`. A seller could mutate or delete another shop's products. | Implemented strict shop ownership validation returning HTTP 403 Forbidden whenever `incomingShopId !== existing.shop_id`. |
| **BUG-03** | **P1** | `server/api.mjs`, `server/database.mjs` | **Postgres Schema Type Mismatch:** `seller_otps.otp` was defined as `VARCHAR(20)`. When SHA-256 hashing was enabled (64-character hex), inserts failed with character limit errors. | Executed migration changing column `otp` to `TEXT` and adding lockout columns. |
| **BUG-04** | **P1** | `server/rate-limiter.mjs` | **SQLite ALTER TABLE Crash:** Attempting to run `ALTER TABLE ADD COLUMN last_requested_at TEXT DEFAULT CURRENT_TIMESTAMP` threw SQL errors because SQLite disallows dynamic function defaults in `ADD COLUMN`. | Added fallback to `TEXT DEFAULT ''` and standardized timestamps to ISO 8601 strings in application code. |
| **BUG-05** | **P1** | `server/rate-limiter.mjs` | **Polymorphic Identifier Bug:** OTP rate limit queries hardcoded `WHERE mobile = ?`, which threw `no such column: mobile` when checking `email_otps` or `rider_otps`. | Created `getQueryCondition()` resolving `email`, `phone`, or `mobile` dynamically per table. |
| **BUG-06** | **P2** | `src/App.tsx` | **Customer OTP Lack of Lockout:** Customer authentication in `LoginModal` and `RegisterModal` did not communicate failed attempts with server-side challenge state, allowing brute force attempts. | Wired customer OTP flows to `/api/auth/otp/guard`, locking challenges after 3 failed attempts for 15 minutes. |
| **BUG-07** | **P2** | `server/rider-routes.mjs` | **Rider OTP Cooldown Inconsistency:** Rider OTP send allowed requests every 30 seconds instead of the platform standard 60 seconds. | Upgraded cooldown to 60 seconds and integrated 15-minute challenge lockout. |

---

## 4. Security Hardening & Remediations

### Application Security Review Checklist
- [x] **Strict 3-Attempt OTP Lockout:** Enforced on Customer, Seller, and Rider OTP challenges. After the 3rd failed attempt, the challenge is locked for 15 minutes and the stored OTP is overwritten with `'LOCKED'`.
- [x] **60-Second Resend Cooldown:** Required before a new OTP challenge can be generated for any mobile number or email address.
- [x] **Cryptographic OTP Hashing:** OTPs stored in `seller_otps` and `rider_otps` are hashed using SHA-256 before insertion. Verification uses `crypto.timingSafeEqual()` to eliminate timing attacks.
- [x] **Cross-Shop Isolation (IDOR Prevention):** All product update, delete, and stock adjustment endpoints verify that the seller's `shop_id` matches the product's `shop_id`.
- [x] **Admin Route Authentication:** Token-based authorization guard enforced on all Edge and local admin endpoints.
- [x] **HTTP Security Headers:** Injected via `vercel.json`:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`
  - `X-XSS-Protection: 1; mode=block`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(self), geolocation=(self), microphone=()`
- [x] **Secret Protection:** Zero private service-role keys, database passwords, or JWT secrets exposed to browser bundles or logs.

---

## 5. Rate Limiting Rules & Configuration

The rate limiting engine (`server/rate-limiter.mjs`) employs an in-memory sliding window algorithm backed by persistent database locks:

| Endpoint / Operation | Limit / Window | Lockout Period | Storage Key | HTTP Response on Violation |
| :--- | :--- | :--- | :--- | :--- |
| **OTP Verification (Customer/Seller/Rider)** | **Max 3 attempts** per challenge | **15 minutes** | `email_otps`, `seller_otps`, `rider_otps` | `429 Too Many Requests` + `Retry-After: 900` |
| **OTP Generation / Resend** | **1 request / 60 seconds** | 60 seconds | `last_requested_at` column | `429 Too Many Requests` + `Retry-After: <waitSec>` |
| **Auth Login Requests** | **10 requests / minute** | 60 seconds | IP address (`auth-login:<ip>`) | `429 Too Many Requests` |
| **Order Creation** | **10 requests / minute** | 60 seconds | IP address (`orders:<ip>`) | `429 Too Many Requests` |
| **Catalog Search / Suggestions** | **60 requests / minute** | 60 seconds | IP address (`search:<ip>`) | `429 Too Many Requests` |
| **Product Writes (Seller)** | **30 requests / minute** | 60 seconds | IP address (`prod-write:<ip>`) | `429 Too Many Requests` |

---

## 6. Database Migrations & Schema Changes

### Migration File
`supabase/migrations/20261016_security_hardening_and_rate_limits.sql`

### Changes Applied to Postgres & SQLite
1. **`seller_otps` table:**
   - Altered `otp` column to `TEXT` (to store 64-character SHA-256 hash strings).
   - Added `locked_until BIGINT DEFAULT 0`.
   - Added `last_requested_at TIMESTAMPTZ DEFAULT NOW()`.
   - Added `ip_address VARCHAR(45)`.
2. **`email_otps` table:**
   - Added `locked_until BIGINT DEFAULT 0`.
   - Added `last_requested_at TIMESTAMPTZ DEFAULT NOW()`.
3. **`rider_otps` table:**
   - Created table with primary key `phone`, `otp TEXT`, `expires_at BIGINT`, `attempts INT DEFAULT 0`, `locked_until BIGINT DEFAULT 0`, and `last_requested_at TIMESTAMPTZ`.
4. **`admin_sessions` table:**
   - Created session table with `token TEXT PRIMARY KEY`, `admin_id`, `role`, and `expires_at`.
5. **Row Level Security (RLS):**
   - Enabled RLS on `seller_otps`, `email_otps`, `rider_otps`, and `admin_sessions`.
   - Configured `anon` access policy to `USING (false)` and `service_role` to `USING (true)`, preventing any client-side enumeration or tampering.

---

## 7. Tests Executed & Actual Results

### Automated Audit Test Suite (`scripts/audit-test-suite.mjs`)

| Test # | Test Scenario | Expected Result | Actual Result | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Customer OTP Cooldown** | 2nd send within 60s returns 429 with `Retry-After` | Returned 429 with `Retry-After: 60` | **PASS** |
| 2 | **Customer OTP 3-Attempt Lockout** | 3rd failed attempt locks challenge for 15 minutes; subsequent checks return 429 | Attempts 1-2 return remaining; Attempt 3 returns 429 locked; Attempt 4 rejected | **PASS** |
| 3 | **Seller OTP 3-Attempt Lockout** | 3rd invalid OTP attempt triggers 429 and locks challenge | Returned 429 lockout; subsequent attempts rejected | **PASS** |
| 4 | **Rider OTP 3-Attempt Lockout** | 3rd invalid OTP attempt triggers 429 and locks challenge | Returned 429 lockout; subsequent attempts rejected | **PASS** |
| 5 | **Cross-Shop Isolation (IDOR)** | Mutating or deleting Shop 1 product using Shop 2 credentials returns 403 Forbidden | Returned 403 Forbidden on both `PUT` and `DELETE` | **PASS** |
| 6 | **Admin Route Protection** | Unauthenticated access to `/api/admin/dashboard` returns 401 Unauthorized | Returned 401 Unauthorized | **PASS** |
| 7 | **Test Data Integrity** | Dummy products, test shops, and sample categories remain completely intact | 17 shops, 44 products, 16 sellers verified intact | **PASS** |

**Summary: 7 passed, 0 failed, 0 skipped.**

---

## 8. Build, Lint & Type-Check Status

| Check | Target | Command | Result |
| :--- | :--- | :--- | :--- |
| **Storefront Build** | Main App | `npm run build` | **SUCCESS** (Exit code: 0, 0 errors, gzip: 525 kB) |
| **Admin Portal Build** | Admin App | `npm --prefix admin run build` | **SUCCESS** (Exit code: 0, 0 errors, gzip: 139 kB) |
| **Type Check** | TypeScript | `tsc -b` | **SUCCESS** (0 type errors) |
| **Sitemap Generation** | SEO / Search | `scripts/generate-sitemap.mjs` | **SUCCESS** (`sitemap.xml`, `robots.txt` generated) |

---

## 9. Protected Test Data Status

As mandated, zero test data or dummy products were truncated or destroyed:
- **Total Shops in Database:** 17 shops (8 active open storefront shops, 9 test/pending shops).
- **Total Products in Database:** 44 dummy/sample products across Grocery, Dairy, Snacks, and Household.
- **Total Registered Sellers:** 16 test seller accounts.
- **Addresses & Orders:** 24 addresses and 57 test orders preserved for ongoing regression tracking.

---

## 10. Remaining Blocked Tests & Production Prerequisites

1. **Production WhatsApp / SMS Gateway:**
   - Automated tests exercised the simulated/development OTP dispatch pipelines.
   - **Prerequisite:** Before onboarding live shops, configure production SMS/WhatsApp credentials (`FAST2SMS_API_KEY` or Twilio) in the deployment environment variables.
2. **Payment Gateway Webhook Validation:**
   - Real UPI / Razorpay payment flows were tested in mock mode. Live payment verification requires setting live Razorpay credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
3. **Supabase Migration Execution in Live Cloud:**
   - The SQL migration file `supabase/migrations/20261016_security_hardening_and_rate_limits.sql` has been prepared and verified locally.
   - **Action Required:** Execute this migration script in the Supabase Cloud SQL Editor for the production project.

---

## 11. Final Recommendation

# **READY FOR CONTROLLED SHOP TESTING**

The MohallaShop codebase has satisfied all release gate requirements:
1. Production build succeeds cleanly without compile or type errors.
2. Zero critical (P0) or high (P1) vulnerabilities remain open.
3. Server-side rate limiting and strict 3-attempt OTP challenge lockouts are active across Customer, Seller, and Rider flows.
4. Cross-shop IDOR protections and Admin route authentication guards are in place.
5. All existing test shops, dummy products, categories, and working UI designs have been 100% preserved.

You may safely proceed with inviting your initial cohort of test shops.
