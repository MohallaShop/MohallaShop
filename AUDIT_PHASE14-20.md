# MohallaMart Audit — Phases 14–20

**Scope:** security hardening, error handling, UI/UX consistency, animation safety, dead code, code quality, and deployment readiness.

**Method:** static source/configuration inspection across the whole workspace, including `src/`, `server/`, `supabase/`, scripts, environment-file metadata, and deployment-root files. No code, database, environment, account, payment, or deployment state was changed. Findings below are **confirmed from source**. Remote Supabase/dashboard/deployment runtime state is explicitly marked **NOT VERIFIED**.

## Checklist

- [x] Search frontend, local server, and Supabase Edge Function code for hard-coded credentials, unsafe browser storage, redirects, and sensitive logging
- [x] Inspect client/server/Edge error paths, loading state behavior, and timeout handling
- [x] Compare established UI loading/error/status patterns where a concrete inconsistency exists
- [x] Trace payment/cart timers and animation components to order creation and payment-state updates
- [x] Trace every suspected-unused file through static imports, `import()`, routes, configs, and scripts
- [x] Inspect duplicated/dangerous implementation patterns and deployment/env/CORS configuration

## 1. Authentication, input, secrets, storage, and logging

### SH-01 — HIGH — SMTP-unconfigured fallback logs each OTP and recipient in plaintext

**Evidence:** [`server/email-service.mjs`](server/email-service.mjs:157) emits a development fallback log containing both the customer email and one-time code:

```js
console.warn(`Recipient: ${email}`);
console.warn(`OTP Code : [ ${otp} ]`);
```

**Impact:** any process log consumer (terminal capture, CI/log aggregator, host support access, or retained logs) can obtain valid OTPs and the target recipient while SMTP is absent/misconfigured. This permits account takeover during the OTP validity period.

**Root cause:** delivery fallback treats the secret OTP as diagnostic output.

### SH-02 — MEDIUM — API error text can be propagated from server/Edge responses into payment UI

**Evidence:** the client turns a response body’s raw `error` property into an exception ([`src/lib/api.ts`](src/lib/api.ts:297)), and PaymentPage renders that exception message ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:226)). Both server paths send raw caught error messages: local API ([`server/api.mjs`](server/api.mjs:1215)) and Edge Function ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1432)).

```ts
// src/lib/api.ts
if (!res.ok) throw new Error(err.error || "Failed to create order");

// server/api.mjs
send(response, 500, { error: error.message });
```

**Impact:** internal database/provider/parser details can reach customers in a checkout/payment screen and disclose implementation information useful for attack reconnaissance.

**Root cause:** internal exception text is used as the public API/UI error contract.

### Confirmed non-findings / scope boundaries

- No service-role key literal, SMTP credential literal, or private token was found in tracked frontend, server, Edge Function, migration, or script source. The service-role key is read from environment variables only ([`server/supabase.mjs`](server/supabase.mjs:29), [`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:4)).
- `.env.local` is ignored by Git; its values were inspected only as key names, non-empty/placeholder status, and length—not copied into this report. It contains a configured `SUPABASE_SERVICE_ROLE_KEY` and SMTP settings. This is correct *only if* the file never enters a frontend build/deployment bundle and deployment secrets are access-controlled.
- Existing sensitive browser-storage risk is already confirmed in Phase 4–8 as **AUTH-04**: the access token and profile are duplicated in `localStorage` ([`src/App.tsx`](src/App.tsx:61), [`src/App.tsx`](src/App.tsx:73)). It is not counted again here.
- No `eval`, `dangerouslySetInnerHTML`, or `innerHTML` sink was found in project source. Supabase query values inspected use query-builder predicates/bound SQLite statements rather than string-built SQL. Full runtime/fuzz verification is **NOT VERIFIED — MANUAL CHECK REQUIRED**.

## 2. Error handling

### EH-01 — MEDIUM — Critical client API requests have no timeout or cancellation path

**Evidence:** cart fetch uses a bare `fetch` with no `signal`/timeout ([`src/lib/api.ts`](src/lib/api.ts:45)); order creation likewise waits on a bare `fetch` ([`src/lib/api.ts`](src/lib/api.ts:286)). PaymentPage sets `loading` before awaiting that operation ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:155)) and only clears it when the promise settles ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:232)).

```ts
const res = await fetch(`${API_BASE}/orders`, {
  method: "POST",
  headers,
  body: JSON.stringify(payload),
});
```

**Impact:** a stalled network/Edge request can leave checkout/payment indefinitely in its processing state, without a deterministic failure or retry transition. A user may refresh/retry while the original order request is still unresolved.

**Root cause:** no `AbortController`, deadline, or server-side asynchronous payment/status reconciliation is present for these requests.

### EH-02 — MEDIUM — Edge Function exposes raw database operation errors on many normal API paths

**Evidence:** shop, product, cart, order, and address error branches return `error.message` directly; for example ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:212)):

```ts
if (error) {
  console.error("shops:", error);
  return json({ error: error.message }, 500);
}
```

The equivalent pattern appears throughout the function, including cart GET ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:264)), product GET ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:238)), and order write failures ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1146)).

**Impact/root cause:** this is an API-wide information-disclosure pattern, not only the checkout propagation in SH-02. Users and unauthenticated callers can receive internal Supabase/PostgREST error details.

### NOT VERIFIED

- Browser behavior under slow/offline/reconnecting networks and provider/Edge timeouts requires a controlled runtime test.
- No configured observability platform, alerting/retention policy, or production log redaction rule is in the repository, so whether the OTP logs are externally retained is **NOT VERIFIED — MANUAL CHECK REQUIRED**.

## 3. UI/UX consistency

### UX-01 — MEDIUM — Payment-confirmation copy derives “verified/paid” from method rather than verified payment state

**Evidence:** the confirmation component marks every non-COD order paid regardless of `payment_status` ([`src/components/PaymentConfirmation.tsx`](src/components/PaymentConfirmation.tsx:90)) and unconditionally presents “Payment Verified” ([`src/components/PaymentConfirmation.tsx`](src/components/PaymentConfirmation.tsx:94)).

```ts
const isPaid = order.payment_status === "paid" || order.payment_method !== "cod";
// ...
<span>Payment Verified</span>
```

**Impact:** a non-COD order with `pending`, `failed`, or missing payment state would still get success-style receipt wording. This creates a customer-facing status inconsistency and amplifies the Phase 4–8 payment-status vulnerabilities.

**Root cause:** UI status is inferred from the selected method instead of an authoritative payment status.

### Reviewed with no additional confirmed inconsistency

The common purple primary-action treatment, rounded cards, and skeleton patterns are broadly consistent in inspected major surfaces. Existing confirmed missing address error/empty handling is retained in Phase 9–13 MOD-03; it is not duplicated here. Visual spacing, hover/focus behavior, and real-device interaction consistency are **NEEDS MANUAL BROWSER TEST**.

## 4. Animation safety

### ANIM-01 — HIGH — The payment-success trigger is client simulation; receipt animation then displays that unverified result

This is the Phase 4–8 **PAY-01** defect traced to the concrete UI chain required for this phase.

**Evidence chain:**

1. [`src/lib/payment.ts`](src/lib/payment.ts:83) creates a successful `paid` UPI result locally; its verifier accepts any supplied object with `success` and a non-failed status ([`src/lib/payment.ts`](src/lib/payment.ts:147)).
2. [`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:175) calls that local function, then directly creates the order ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:193)) with `paymentStatus: "paid"` for every non-COD method ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:209)).
3. The resulting `confirmedOrder` renders [`src/components/PaymentConfirmation.tsx`](src/components/PaymentConfirmation.tsx:237). Its timers at lines 18–44 only advance printer/receipt animation; they do **not** make the order write.

`PhonePeGatewayModal` has the same unsafe path: it pauses for 1.4 seconds ([`src/components/PhonePeGatewayModal.tsx`](src/components/PhonePeGatewayModal.tsx:108)), accepts the same simulated local result, and creates an order at line 174. Its final 600ms timer only delays `onSuccess` ([`src/components/PhonePeGatewayModal.tsx`](src/components/PhonePeGatewayModal.tsx:176)).

**Impact:** the animation is not the primary authority, but it gives a credible “verified” experience after an unverified browser-created paid order. No gateway callback/webhook/server verification is present (also confirmed as PAY-01 through PAY-04 in Phase 4–8).

## 5. Unused files / dead code cleanup

Reference checks below searched static imports, dynamic `import()`, route references, scripts/configuration, and whole-workspace text references (excluding each file’s own declaration).

### Safe to delete (evidence included)

| File | Static import | Dynamic/lazy import | Route/config/script reference | Evidence |
|---|---|---|---|---|
| `src/components/Header.backup.tsx` | None | None | None | Repository-wide basename search has no reference outside this file. |
| `src/components/MobileBottomNav.tsx` | None | None | None | App imports `BottomNavBar` instead ([`src/App.tsx`](src/App.tsx:40)); workspace basename search finds only this component’s declaration. |
| `src/components/AmazonInvoiceModal.tsx` | None | None | None | It only re-exports `OrderInvoiceGenerator` ([`src/components/AmazonInvoiceModal.tsx`](src/components/AmazonInvoiceModal.tsx:1)); all invoice consumers import `OrderInvoiceGenerator` directly, e.g. [`src/components/OrderDetailsPage.tsx`](src/components/OrderDetailsPage.tsx:4). |
| `src/components/DeliveryStatusBanner.tsx` | None | None | None | The app uses its separate same-named local component declared in [`src/App.tsx`](src/App.tsx:1510), not this file; workspace search finds no import of the file. |

### Needs manual confirmation (usage unclear)

| Item | Why static evidence is insufficient |
|---|---|
| `test_runtime_audit.mjs`, `test_order_flow.mjs`, `test_address_flow.mjs`, `test_email_otp.mjs` | No `package.json` script references them, but their names indicate manual/CI/external invocation. Deleting them could remove a user-run test workflow. |
| `server/export_sqlite_to_sql.mjs`, `server/migrate_sqlite_to_supabase.mjs` | No npm scripts reference them, but they are explicit operational/migration utilities and may be invoked during data operations. |
| Pre-existing rename state `src/lib/cartAnimation.ts` (deleted) → `src/lib/cartAnimation.tsx` (untracked) | Current application imports the extensionless module and resolves the `.tsx` file, but this is a user’s existing uncommitted change. It must be reviewed/committed by its owner, not altered in this audit. |

## 6. Code quality and architecture

### CQ-01 — MEDIUM — Three divergent checkout/order-creation implementations encode payment and totals differently

**Evidence:**

- Frontend payment page passes client-calculated totals and sets non-COD `paymentStatus` to `paid` ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:193)).
- The Edge Function accepts top-level client `itemsTotal`, fees and `total` ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1019)) and derives payment status from method ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1060)).
- The local server recalculates fees/total, but from the caller’s item prices ([`server/api.mjs`](server/api.mjs:903)), then likewise sets every non-COD payment `paid` ([`server/api.mjs`](server/api.mjs:916)).
- `PhonePeGatewayModal` separately rebuilds its own fees/payload ([`src/components/PhonePeGatewayModal.tsx`](src/components/PhonePeGatewayModal.tsx:145)).

**Impact:** behavior changes according to which component/API deployment path receives the request. This duplicates the Phase 4–8 client-price/payment-trust security defects and makes totals/status handling fragile even after a payment provider is integrated.

**Root cause:** checkout, pricing, payment confirmation, and order persistence are not represented by a single authoritative server-side operation.

## 7. Deployment readiness

### DEP-01 — HIGH — Both API deployments permit any web origin and allow identity/auth-related headers

**Evidence:** local server responses use wildcard CORS and permit `Authorization`, `X-User-Id`, and `X-Session-Id` ([`server/api.mjs`](server/api.mjs:8)). The production Edge Function does the same ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:17)).

```ts
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers":
  "Content-Type, Authorization, X-User-Id, X-Session-Id, apikey",
```

**Impact:** any website can call the API from a browser. Combined with the already-confirmed Phase 4–8 caller-controlled identity and disabled Edge JWT checks, this removes origin-level friction for abuse and cross-origin testing of protected workflows.

**Root cause:** no origin allowlist or environment-specific CORS policy.

### Deployment observations / NOT VERIFIED

- No `vercel.json`, Netlify config, Dockerfile/Compose file, or other hosting configuration exists at the repository root. The previously confirmed SPA deep-link/rewrite risk is **ROUTE-01** in Phase 9–13. Actual hosting platform fallback behavior is **NOT VERIFIED — MANUAL CHECK REQUIRED**.
- `src/lib/api.ts` intentionally uses `/api` in development and a hosted Supabase Edge URL in production ([`src/lib/api.ts`](src/lib/api.ts:4)). The only `localhost:8787` API target found is Vite’s development proxy ([`vite.config.ts`](vite.config.ts:68)) and local-server startup log ([`server/api.mjs`](server/api.mjs:1222)); no confirmed production frontend localhost endpoint was found.
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optional `VITE_GOOGLE_MAPS_API_KEY` are browser-exposed by Vite naming. The Supabase publishable key is expected to be public; Google Maps key restrictions and deployment-secret scope are **NOT VERIFIED — MANUAL CHECK REQUIRED**.
- Verify in the deployment dashboard that `SUPABASE_SERVICE_ROLE_KEY`, SMTP credentials, and any payment-provider secret are Edge/server-only; this cannot be established from a local ignored `.env.local` file.

## Confirmed finding count for this report

| Severity | Count |
|---|---:|
| CRITICAL | 0 |
| HIGH | 3 |
| MEDIUM | 5 |
| LOW | 0 |

