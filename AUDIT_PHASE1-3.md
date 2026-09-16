# MohallaMart — Phase 1–3 Audit

**Audit date:** 2026-09-16  
**Scope:** Entire workspace; audit only. No application code, configuration, data, or migrations were modified.  
**Workspace state observed:** pre-existing uncommitted changes in `src/App.tsx`, several cart/payment components and styles, plus a rename from `src/lib/cartAnimation.ts` to `src/lib/cartAnimation.tsx`. Those changes were preserved.

## 1. Project structure and dependency map

### Structure

| Area | Contents / responsibility |
|---|---|
| Root | Vite app (`index.html`, `vite.config.ts`), `package.json`/`package-lock.json`, TypeScript config, README, four standalone Node test scripts, image download script. |
| `src/` | React 19 single-page client. `main.tsx` mounts `App`; `App.tsx` is the routing/state orchestrator. |
| `src/components/` | UI pages and reusable elements: catalog, account, cart, checkout, payment, location/address, order confirmation/details/tracking, header/footer/navigation/modals. |
| `src/lib/` | API client, Supabase browser client, simulated payment abstraction, localStorage wallet, geolocation/reverse-geocoding, cart animation. |
| `src/data/` | Static category, shop, deal and search catalog data. |
| `src/types/` | Shared client types (`User`, `Address`, `CartItem`, `OrderRecord`, views). |
| `src/styles/` | CSS token/base/layout/component/header/animation files. Tailwind v4 is integrated by the Vite plugin; there is no separate Tailwind config file. |
| `server/` | Local Node HTTP API, SQLite compatibility database, SMTP mail service, Supabase client, SQLite migration/export utilities. |
| `supabase/` | Edge Function API, Supabase config, email templates, and five SQL migrations (schema, seed, legacy user fixes, identity sequence sync). |
| `public/` and `src/imports/` | Product, QR and branded raster assets. |

### Tooling and configuration

- Package manager lockfile: `package-lock.json` (README also mentions pnpm, but no `pnpm-lock.yaml` exists).
- Scripts: `dev`, `dev:frontend`, `backend`, `db:init`, `build`, `preview`, `format`. No `lint`, `typecheck`, or `test` script is defined.
- Vite aliases `@` to `src`; dev server proxies `/api` to `http://localhost:8787`.
- TypeScript is strict, `noEmit`, and includes only `src` and `vite.config.ts`; `server/`, test scripts, and Supabase Edge Function TypeScript are outside that check.
- Environment keys present in ignored `.env.local` (values not inspected/reproduced): Vite Supabase URL/publishable key, Supabase URL/service-role key, and SMTP settings. There is no committed `.env.example`.
- No Vercel, Netlify, Docker, Compose, or CI deployment configuration was found. `supabase/config.toml` enables Edge Function `api` with `verify_jwt = false`.

### Dependency map

```text
index.html → src/main.tsx → App.tsx
                           ├─ view routing: local `View` state + history.pushState/popstate
                           ├─ catalog: mockData + Home/Search/AllShops/ProductCard/Shop detail
                           ├─ client state: user/session, cart, address, delivery option, payment method
                           ├─ cart/orders API: src/lib/api.ts
                           │    ├─ development: Vite /api proxy → server/api.mjs
                           │    └─ production: Supabase Edge Function /functions/v1/api
                           ├─ auth: Supabase browser SDK; account lookup through /api/auth/resolve-account
                           ├─ payment: PaymentPage / PhonePe modal → local paymentService → apiCreateOrder
                           └─ local-only services: wallet and auth/profile/cart fallbacks in localStorage

Supabase Edge Function → service-role Supabase client → PostgreSQL tables
  profiles, legacy_users, shops, products, addresses, cart_items, orders,
  order_items, payments, deliveries, order_tracking, email_otps

Local Node API → service-role Supabase client, with SQLite fallback/compatibility
```

**Boundary observations:** browser Supabase auth is separate from API authorization. `src/lib/api.ts` sends a bearer token when available, but the Edge Function creates a service-role client and derives the requested user from a caller-controlled header/query/body value rather than validating that token. Payment is client-side simulation, not a payment-provider backend integration.

## 2. Baseline results

Commands were run against the existing dirty workspace. PowerShell execution policy blocks `npm.ps1`/`npx.ps1`, so the equivalent `npm.cmd` and local `.cmd` binaries were used.

| Check | Command | Result |
|---|---|---|
| Build | `npm.cmd run build` | **PASS** — Vite 8.3.0 transformed 111 modules and built successfully in 4.24s. |
| Build warning | emitted by Vite | **WARN** — `dist/assets/index-*.js` is 1,042.20 kB (266.25 kB gzip), exceeding the 500 kB chunk warning threshold. |
| Lint | `npm.cmd run lint` | **NOT AVAILABLE / FAIL** — `npm error Missing script: "lint"`. |
| Typecheck | `node_modules\\.bin\\tsc.cmd --noEmit` | **FAIL** — strict TypeScript reports the diagnostics below. |
| Tests | `npm.cmd test` | **NOT AVAILABLE / FAIL** — `npm error Missing script: "test"`. |
| Standalone test files | `test_runtime_audit.mjs`, `test_order_flow.mjs`, `test_address_flow.mjs`, `test_email_otp.mjs` | **NOT RUN** — they issue writes/deletes and create orders/accounts through `localhost:8787` and/or Supabase; executing them would mutate data, contrary to this audit-only task. |

### TypeScript diagnostics (complete captured baseline)

```text
src/App.tsx(590,23): TS2339 avatar does not exist on { name: string }
src/App.tsx(591,34): TS2339 avatar does not exist on { name: string }
src/App.tsx(593,38): TS2339 email does not exist on { name: string }
src/App.tsx(598,43): TS2339 email does not exist on { name: string }
src/App.tsx(617,17): TS2741 mobile is missing from { name: string } required by User
src/App.tsx(2827,23), (2853,29), (3293,27), (3321,29): TS2554 expected 1 argument, got 2
src/App.tsx(4562,5): TS2304 cannot find name apiFetchAddresses
src/App.tsx(4563,14): TS7006 parameter list implicitly has any
src/App.tsx(4572,7): TS2448/TS2454 user used before declaration/assignment
src/App.tsx(5424,19), (5465,19): TS2322 SHOPS callback does not accept general Shop (optional dist mismatch)
src/App.tsx(5488,45): TS2322 Address | null is not assignable to Address | undefined
src/components/AccountPages.tsx(75,7): TS2741 pageInfo omits required refer section
src/components/AccountPages.tsx(1738,41): TS2345 cart item lacks shop, img, emoji
src/components/AllShopsPage.tsx(30,9): TS18048 shop.dist possibly undefined
src/components/CartPage.tsx(260,5): TS2722 onProceedToPay may be undefined
src/components/CheckoutPage.tsx(208,40): TS2345 PaymentMethod includes wallet, not accepted callback type
src/components/OrderConfirmationPage.tsx(342,19), (345,19/33/48), (348,19/32/67), (350,17/70): TS2339 address properties accessed on {}
src/components/OrderDetailModal.tsx(192,61), (194,21/35/50), (197,21/34/69): TS2339 address properties accessed on {}
src/components/OrderDetailModal.tsx(212,24), (214,27): TS2339 OrderRecord lacks delivery_option
src/components/OrderDetailsPage.tsx(380,21), (383,21/35/50), (386,21/34/69), (388,19), (390,33), (393,19), (395,60): TS2339 address properties accessed on {}
src/components/OrderInvoiceGenerator.tsx(211,65), (212,48/62), (213,48/61), (214,48/83), (216,21/83), (224,65), (225,48/62), (226,48/61), (227,48/83), (228,21/79): TS2339 address properties accessed on {}
src/components/PaymentPage.tsx(209,9): TS2322 PaymentMethod includes netbanking, not accepted order payment type
src/components/ProductCard.tsx(54,21), (82,23): TS2353 unit is not in Omit<ProductItem, "qty">
src/components/SearchPage.tsx(77,9): TS18048 s.dist possibly undefined
src/data/mockData.ts(881,6), (883,13): TS2304 SHOP_PRODUCTS not found
src/data/mockData.ts(883,33): TS7006 p implicitly has any
```

## 3. Confirmed functional issues

### Critical

1. **Production API allows caller-controlled user impersonation and unauthorised read/write/cancel of orders and addresses.**  
   **Evidence:** [`supabase/config.toml`](supabase/config.toml:1) sets `verify_jwt = false`; [`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:48) trusts `X-User-Id`, `userId` query parameter, or request body. The address update/delete queries filter only by `id` ([lines 659–674](supabase/functions/api/index.ts:659), [702–706](supabase/functions/api/index.ts:702)); single-order retrieval and cancellation select by order ID/number with no owner filter ([782–805](supabase/functions/api/index.ts:782), [847–864](supabase/functions/api/index.ts:847)).  
   **Root cause:** service-role database access is exposed without JWT validation and without ownership predicates.  
   **Impact:** any browser/client can supply another user ID or an order/address ID to read PII, modify/delete an address, retrieve tracking/order data, or cancel another customer’s eligible order.

### High

2. **Saved-address auto-sync calls a missing symbol for every signed-in user.**  
   **Evidence:** [`src/App.tsx`](src/App.tsx:27) imports only cart API functions; its effect invokes `apiFetchAddresses(user.id)` at [line 4562](src/App.tsx:4562). `apiFetchAddresses` is exported by [`src/lib/api.ts`](src/lib/api.ts:198) but not imported into `App.tsx`.  
   **Root cause:** omitted named import.  
   **Impact:** after a user session exists, the effect throws `ReferenceError`, so default-address synchronization fails (and creates an uncaught effect error).

3. **Payment success/verification is simulated entirely in the browser, then an order is marked paid.**  
   **Evidence:** [`src/lib/payment.ts`](src/lib/payment.ts:59) fabricates successful UPI/card/wallet/netbanking results; `verifyPayment` merely checks its supplied client-side object ([lines 143–153](src/lib/payment.ts:143)). [`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:165) calls those methods and then creates an order with `paymentStatus: "paid"` for non-COD at [line 210](src/components/PaymentPage.tsx:210).  
   **Root cause:** no provider order creation, callback/webhook signature verification, or server-side payment verification exists.  
   **Impact:** a buyer can complete the UI flow without a real charge and the backend records a paid order. This is not a production payment integration.

4. **Client-provided price, fees, total, and payment status are persisted without server-side recalculation or gateway validation.**  
   **Evidence:** [`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1019) accepts `data.itemsTotal`; [1034–1058](supabase/functions/api/index.ts:1034) accepts supplied fees/discount/total; [1060–1066](supabase/functions/api/index.ts:1060) derives paid status from the caller-selected method; these values are inserted at [1113–1123](supabase/functions/api/index.ts:1113).  
   **Root cause:** checkout authority remains with the client and the API does not load product prices or validate payment evidence.  
   **Impact:** orders can be submitted with manipulated totals and marked paid without an actual payment.

5. **Cart pay action can call an optional callback without a guard.**  
   **Evidence:** `onProceedToPay` is optional in [`src/components/CartPage.tsx`](src/components/CartPage.tsx:22), but [line 260](src/components/CartPage.tsx:260) invokes it directly after the address checks. Strict TypeScript reports TS2722 at this exact line.  
   **Root cause:** optional prop is treated as required.  
   **Impact:** any embedding that omits this callback reaches a `TypeError` when a signed-in user selects Pay.

### Medium

6. **The strict TypeScript baseline is failing across the application, masking regressions and permitting incompatible domain contracts.**  
   **Evidence:** the complete `tsc --noEmit` output above includes errors in `App`, catalog/search, account, cart/checkout/payment, and all order presentation components. Examples: `PaymentMethod` admits `wallet`/`netbanking` ([`src/lib/payment.ts`](src/lib/payment.ts:13)) but order payload accepts only cod/upi/card/wallet ([`src/lib/api.ts`](src/lib/api.ts:277)); `OrderRecord` lacks `delivery_option` while UI reads it; address snapshot is typed as `string` but UI reads it as an object.  
   **Root cause:** model/type changes were not propagated consistently across components and API contracts.  
   **Impact:** runtime type assumptions are unverified and CI cannot use TypeScript as a release gate.

7. **Direct deep-links are only handled after the SPA loads; no hosting rewrite/deployment configuration was found.**  
   **Evidence:** routes are implemented with client `history.pushState` and `popstate` in [`src/App.tsx`](src/App.tsx:4880) and [4961–5000](src/App.tsx:4961). The workspace contains no Vercel/Netlify/static-host rewrite configuration.  
   **Root cause:** custom client routing has no documented/deployed fallback rule.  
   **Impact:** on a static host without an implicit SPA fallback, refresh/direct navigation to `/cart`, `/orders/:id`, `/track-order/:id`, etc. returns a server 404 before React can execute. The production host behavior itself is **NOT VERIFIED**.

8. **The cart’s server synchronization overwrites local cart state with an empty fallback on API failure.**  
   **Evidence:** `apiFetchCart` catches network/API failure and returns `[]` when localStorage parsing also fails or server response fails ([`src/lib/api.ts`](src/lib/api.ts:58)); `App` unconditionally applies that result on mount and whenever the cart opens ([`src/App.tsx`](src/App.tsx:4597), [4606–4612]).  
   **Root cause:** API failure is represented identically to a confirmed empty cart.  
   **Impact:** if the backend is unreachable and no parseable fallback is available, state is reset to empty and the checkout guard redirects the customer away from checkout.

9. **The order creation flow can leave a partially-created order if child inserts fail.**  
   **Evidence:** after inserting `orders`, the Edge Function inserts `order_items`, `payments`, `deliveries`, and tracking as separate calls. It logs but does not fail/compensate when item insert fails ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1212) onwards); the remaining child operations’ results are awaited without error handling.  
   **Root cause:** no database transaction/RPC is used for the aggregate write.  
   **Impact:** transient/constraint failures can return success with an order missing items, payment, delivery, or tracking rows.

### Low

10. **`src/data/mockData.ts` cannot be imported because `SHOP_PRODUCTS` is undefined.**  
   **Evidence:** [`src/data/mockData.ts`](src/data/mockData.ts:880) evaluates `...SHOP_PRODUCTS` and calls `SHOP_PRODUCTS.some(...)`, while this module only declares `CATEGORIES`, `SHOPS`, and `DEALS_DATA`; repository search finds `SHOP_PRODUCTS` declared only as an unexported constant inside `App.tsx` at line 2884.  
   **Root cause:** a module-local catalog variable was referenced from a different module without definition/import.  
   **Impact:** any current or future import of this data module throws `ReferenceError: SHOP_PRODUCTS is not defined` during module evaluation. It is not imported by the presently reachable frontend, so application-mount impact was **NOT VERIFIED**.

11. **Production bundle is oversized.**  
   **Evidence:** build output reports `dist/assets/index-*.js` at 1,042.20 kB (266.25 kB gzip), above Vite’s 500 kB warning threshold.  
   **Root cause:** the SPA imports all pages/features eagerly; no route-level code splitting is present.  
   **Impact:** slower initial page load, especially on mobile networks.

12. **Project checks are incomplete and non-standard.**  
   **Evidence:** `package.json` defines no lint/typecheck/test commands, despite strict TypeScript configuration and four test-named files.  
   **Root cause:** validation tooling has not been wired into scripts/CI.  
   **Impact:** the type failures and runtime-only failures above are not caught by the documented normal workflow.

## 4. Not verified / requires an authorised runtime

- **NOT VERIFIED:** Supabase migrations were not applied against the linked project, and the schema/RLS state of the remote database was not queried. Static migration review shows RLS policies, but the Edge Function’s service-role client bypasses them.
- **NOT VERIFIED:** Real Supabase OTP email delivery, signup/login completion, SMTP configuration, and email templates. No external email or auth actions were initiated.
- **NOT VERIFIED:** The local Node server and SQLite fallback were not started. Its destructive standalone tests were deliberately not executed.
- **NOT VERIFIED:** Real payment-provider behavior. Code inspection confirms there is no integrated provider verification in the client/Edge Function path; no payment intent or UPI request was launched.
- **NOT VERIFIED:** External geocoding, browser geolocation permission, Leaflet tile availability, and map behavior; no network/browser session was used.
- **NOT VERIFIED:** Production deployment, domain, SPA rewrite behavior, Edge Function deployment/version, or environment secret correctness. No deployment configuration exists in this workspace.
- **NOT VERIFIED:** Browser-level visual behavior, accessibility, and responsive layout. The Vite build validates bundling only.

## Audit checklist completion

- [x] Workspace-wide file/configuration discovery (including `server`, `supabase`, assets, scripts, root files)
- [x] Entry-point, route, state, API/auth/database/payment dependency mapping
- [x] Environment key and deployment configuration inventory without exposing secrets
- [x] Build/lint/typecheck/test-script baseline attempted and recorded
- [x] Major catalog, cart, address, checkout, payment, order, tracking, auth, routing, and API flows inspected at code level
- [x] Only evidence-backed issues listed; unexecuted/environment-dependent items marked **NOT VERIFIED**
