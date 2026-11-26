# MohallaShop system integration audit — 26 November 2026

## Verdict and evidence boundaries

**The complete marketplace is PARTIALLY WORKING. It is not verified ready for unattended production operation.** The customer catalog and access controls work in the checks below. Several hosted administrative and rider workflows are incomplete, historical records contain broken relationships, and verified online payment processing is unavailable.

This audit includes safe source repairs, real read-only Supabase inspection, isolated backend/PostgreSQL tests, frontend rendering checks, and a production build. It does **not** claim a successful real customer → seller → rider → customer transaction. There is no disposable hosted project with approved test accounts configured for that exercise.

Status meanings: **VERIFIED WORKING** means the stated narrow check passed; **PARTIALLY WORKING** means some boundaries work but the full workflow is incomplete; **BROKEN** means a concrete failing contract was found; **NOT IMPLEMENTED** means the inspected hosted implementation does not provide the feature; **NOT VERIFIED** means adequate runtime evidence was unavailable. Source repairs to the Edge function are **not deployed**.

## 1. Backup and preservation

- Started on `main`, preserving five modified/untracked loading and routing files in checkpoint `63cb28b` (`checkpoint: before complete system integration audit`).
- Working branch: `audit/system-integration-2026-11-26`.
- No reset, force push, production deployment, production data write, table deletion, real payment/refund, OTP email, or customer notification was performed.
- No CSS files were edited. Layouts, component hierarchy, typography, colors, and navigation were preserved. Removing fabricated records changes displayed data, not visual design.
- A testing-only PostgreSQL engine was installed in the OS temporary directory; no project dependency was added for it.

## 2. Architecture assessment

Four React entry points are selected by `main.tsx`. The root Vite server supports customer, seller, rider, and admin paths; independent workspaces also exist. All clients share `shared/src/lib/http.ts`, which attaches site and role credentials, validates customer identity, caches public catalog reads, handles timeouts, and clears access after revoked credentials.

```mermaid
flowchart LR
  C[Customer] --> T[Shared HTTP transport]
  S[Seller] --> T
  R[Rider] --> T
  A[Admin] --> T
  T --> N[Node API / proxy]
  N --> E[Supabase Edge API]
  E --> P[PostgreSQL / Auth / private Storage]
  N -. local runtime .-> L[SQLite and local services]
```

**PARTIALLY WORKING:** Node/local and hosted Edge handlers are separate implementations with incomplete parity. Local functionality cannot establish that its hosted counterpart works. The observed development API forwards hosted behavior: live `/shops` returned nine rows although the database contains four stores, because hosted source adds curated records.

## 3. Customer-to-seller integration

| Feature | Status | Evidence / limitation |
|---|---|---|
| Customer homepage and public catalog reads | VERIFIED WORKING | Browser homepage rendered; actual `/health`, `/shops`, `/products`, and `/discovery/sections` returned 200. Products returned 34 rows. |
| Customer OTP registration/login | NOT VERIFIED | Supabase Auth integration inspected; no real OTP requested or test-account login performed. |
| Guest/customer cart identity isolation | VERIFIED WORKING | Transport and authorization tests reject forged IDs and unsafe cart sessions. Full browser cart persistence across a signed-in account remains unverified. |
| Product identity and price validation | VERIFIED WORKING | Shared tests prove server prices win and unknown, partial, ambiguous, and wrong-store product names cannot be substituted. Repair requires Edge deployment for hosted effect. |
| Address ownership | PARTIALLY WORKING | Live RLS restricts address rows to their owner; unauthorized API access rejected. Authenticated address CRUD/geolocation not exercised on real accounts. |
| COD order creation, inventory deduction and rollback | VERIFIED WORKING | Isolated PostgreSQL executed the actual checkout function: server totals, stock deduction, invalid-product rollback and out-of-stock rejection passed. This is not a hosted order-placement test. |
| Duplicate order retry | VERIFIED WORKING | PostgreSQL same-key replay returns the same order and does not deduct stock again; invalid signed sessions rejected. |
| Correct seller routing | PARTIALLY WORKING | New checkout stores shop/seller IDs; local seller listing isolation tested with two similarly named stores. Ten existing active orders have incomplete shop/seller linkage. |
| Seller accept/prepare/ready/reject controls | PARTIALLY WORKING | Alias mismatch and a legacy status-field authorization bypass repaired/tested. Terminal orders cannot be rejected repeatedly. Complete forward-only lifecycle and concurrent cancellation are not proven. |
| Stock restoration after cancellation/rejection | BROKEN | Hosted seller status handler updates status without a stock-restoration transaction. Source repair does not invent an unapproved refund/stock workflow. |
| New-order/customer status notifications | NOT VERIFIED | Local hooks exist; hosted checkout/status success does not prove a delivered notification. No email was sent. |

## 4. Seller-to-rider integration

| Feature | Status | Evidence / limitation |
|---|---|---|
| Rider offer discovery | BROKEN | Hosted query used columns absent from live `orders`, including assignment and customer-address fields. Source now queries real columns and assignment records; contract test passes. Deployment pending. |
| Assignment ownership and duplicate claims | VERIFIED WORKING | PostgreSQL test of the actual assignment function proves another rider cannot steal a claimed order and a same-rider retry does not increment active count twice. |
| Offline/inactive rider and unaccepted order rejection | PARTIALLY WORKING | Offline rejection existed. Inspected live function did not check inactive status or require seller acceptance. Separate pending migration adds these checks; isolated tests pass. |
| Assignment API success/failure consistency | PARTIALLY WORKING | A stored-procedure `success:false` previously became HTTP success. Source now returns 409; actual Edge-handler test passes. |
| Rider rejection of an offer | NOT IMPLEMENTED | Client calls a decline endpoint absent from the hosted handler. Local route exists. |
| Capacity rule | PARTIALLY WORKING | Hosted assignment permits two active deliveries; local handler limits one. The migration preserves the existing hosted limit instead of choosing a new business rule. |
| Seller-ready → rider notification | NOT VERIFIED | No hosted full-flow test or notification delivery evidence. |

## 5. Rider-to-customer integration

| Feature | Status | Evidence / limitation |
|---|---|---|
| Active-delivery response | BROKEN | Hosted response nested order fields under `orders`, while the rider UI expects flat fields. Source flattens order, address and coordinate fields; test passes; deployment pending. |
| Customer verification OTP privacy | VERIFIED WORKING | Rider active-delivery contract test confirms secret OTP and nested raw order payload are not returned. Customer-only access still requires its valid identity. |
| Pickup → out-for-delivery → completed progression | VERIFIED WORKING | PostgreSQL function rejects incorrect delivery OTP, credits earnings once, and makes delivery retry idempotent. Full mobile/browser journey remains unverified. |
| GPS updates and navigation | PARTIALLY WORKING | Input bounds and client calls exist. Device permissions, real GPS accuracy, map routing, stale location handling and customer display were not exercised. |
| Customer tracking consistency | PARTIALLY WORKING | Customer reads `deliveries` and tracking history; assignment/advance functions primarily update `delivery_assignments` and `orders`. End-to-end synchronization is not established. |
| Delivery failure reporting | NOT IMPLEMENTED | Client failure-report endpoint is absent from the hosted handler. Local implementation is not hosted proof. |
| Proof photo/signature | NOT VERIFIED | Schema fields exist; verified private upload/storage and hosted submission were not demonstrated. |
| Rider earnings/history/payout/support screens | BROKEN | Several client endpoints have no hosted handler. Creating a screen is not an implementation. |

## 6. Admin centralized control

**PARTIALLY WORKING.** The root `/admin/` login entry was previously repaired and the routing integration test still passes. A login screen does not establish management functionality.

- **Delivery list reads — BROKEN on deployed code.** Four existing frontend endpoints were missing: delivery zones, partners, assignments and rider payouts. Source repairs return the existing response keys and return 503 rather than empty success on database failure. Isolated actual-handler tests pass. Deployment pending.
- **Dashboard — PARTIALLY WORKING.** Hosted response omitted `totalSellers` and fabricated the customer count. Source now counts sellers/customers from database records. Revenue, chart points and several ranking summaries still use placeholder values and are not verified financial reports.
- **Customers, sellers, orders and products — PARTIALLY WORKING.** Read/write source paths exist, but not all mutations, pagination, approvals, stock changes and downstream effects were tested with authorized hosted test accounts.
- **KYC and rider administration — PARTIALLY WORKING.** Tables and some routes exist. Missing detail/status/dispatch operations, schema status differences and failure handling prevent complete verification.
- **Categories, coupons, support, finance, notifications and reports — PARTIALLY WORKING or NOT IMPLEMENTED on the hosted backend.** Several screens call missing routes or receive fixed/empty responses; production has no corresponding category/coupon/support/notification tables in the inspected public schema. No missing business subsystem was invented.
- **Role enforcement — PARTIALLY WORKING.** Source now enforces module read permissions at both API implementations and revalidates local administrator status/role. Non-super-admin writes remain conservatively restricted to match the hosted guard. Granular write permissions shown in the UI are not a completed backend contract.

## 7. Multi-seller order handling

**NOT IMPLEMENTED as a parent/child order workflow.** The actual checkout function explicitly rejects products from different stores. It creates one order for one shop. The shared/Edge validation preserves that rule. A cart containing multiple shops must be ordered separately; no new split-order, split-payment, or partial-refund architecture was introduced.

## 8. Actual Supabase audit

Read-only inspection of the matching MohallaShop project confirmed PostgreSQL 17, all inspected public tables with RLS enabled, primary keys, explicit foreign keys, private rider/seller document buckets, and service-only execution of the six critical checkout/inventory/OTP/delivery functions.

| Observation | Verified value |
|---|---:|
| Actual shops / products / sellers / customer profiles | 4 / 34 / 5 / 14 |
| Orders / order items / payment records | 98 / 230 / 91 |
| Riders / delivery assignments | 5 / 0 |
| Orders without shop ID / without seller ID | 8 / 10 |
| Active orders missing shop or seller linkage | 10 |
| Non-null product links pointing to absent products | 85 |
| Order items without a product ID | 10 |
| Orders without a payment record | 7 |
| Orphan products / negative-stock products | 0 / 0 |
| Public tables lacking primary keys or RLS | 0 / 0 |

Do not assume every historical order should have a current product link: deleted products and legacy imports need individual reconciliation. This audit did not fabricate replacements or rewrite historical financial data.

Applied migration history contains the security/atomic checkout migration. The two local wallet/seed migrations dated 25 November are not present in that history, and wallet tables are absent. Several older local files share migration-version prefixes; a complete fresh-instance replay is **NOT VERIFIED**. Latest security and repair migrations were tested and replayed in isolated PostgreSQL.

**High priority:** browser roles retain unnecessary `TRUNCATE` privileges on eight inspected tables. RLS does not govern whole-table truncation; this is a privilege-hardening gap, not proof of an exposed HTTP truncate route. The separate migration revokes these privileges without changing row-level CRUD grants or deleting data.

Security advisors: leaked-password protection disabled; three tables intentionally have no RLS policies and are restricted to server operations. Do not add public policies merely to silence those notices. Performance advisors reported 15 unindexed foreign-key notices, eight RLS initialization notices, 12 multiple-policy notices and 39 unused-index notices. No speculative index removal was performed.

References: [Supabase grants and RLS](https://supabase.com/docs/guides/api/securing-your-api), [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection), [RLS policy notice](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy).

## 9. Payment and financial verification

| Feature | Status | Evidence |
|---|---|---|
| COD order/payment-row creation | VERIFIED WORKING | Isolated PostgreSQL creates a pending payment linked to the order and server-calculated total. |
| Frontend payment-success claims rejected | VERIFIED WORKING | Security tests reject wallet funding/payment and online order payment without backend gateway verification. |
| Online payment initiation/verification/webhooks | NOT IMPLEMENTED as a verified gateway flow | Existing UI and legacy routes are not trusted; the security boundary disables them. |
| Real refunds, seller settlements, commission reconciliation | NOT VERIFIED | No financial transaction performed. Existing local wallet/refund logic does not establish a hosted settlement system. |
| COD collection at delivery and reporting reconciliation | NOT VERIFIED | Delivery/ledger tests are not proof of actual cash collection or correct financial reporting. |

## 10. Email and notification status

**PARTIALLY WORKING in source; delivery NOT VERIFIED.** Local SMTP templates cover OTPs and order/approval events; hosted OTP mail support exists. No test email or notification was sent. Hosted notification list returns an empty fixed response, and the inspected public schema has no generic notification/email-log table. No evidence establishes every requested registration, cancellation, refund, dispatch or exception notification.

Postgres Realtime publication contains no tables. Rider refresh uses polling. Therefore **instant cross-module database event delivery is NOT VERIFIED**, and the UI must not be treated as evidence of real-time synchronization.

## 11. API and authentication verification

Read-only requests through the running API returned:

- 200: health, shops, products, discovery sections.
- 404: categories and platform config.
- 401 without a valid role identity: wallet, customer orders, seller orders, rider profile, admin dashboard and admin delivery partners.

Those 401 results verify rejection of anonymous access, not authenticated success. Endpoint request/response contracts repaired in the actual Edge handler were exercised with isolated service responses; they were not tested against a deployed repaired function.

The source scan found no service-role/secret-key references in the four frontend source trees or shared frontend source. A legacy audit script contained an embedded administrator credential; it now requires explicit test-account configuration. Existing Git history was preserved, so credential rotation is still recommended.

## 12. Ranked findings and repair disposition

| # | Severity | Modules / concrete problem | Disposition / smallest safe repair |
|---|---|---|---|
| 1 | High | Local seller order query included other stores sharing a name prefix | Fixed: use authenticated shop/seller IDs; real isolated HTTP regression test. |
| 2 | High | Unknown cart products could resolve to the first or a partial-name product | Fixed: require an ID or unique exact name/store match; shared tests. |
| 3 | High | Admin backend module permissions were not enforced consistently; local suspended sessions stayed active | Fixed in source: module read checks, live local role/status validation; tests. Granular write parity remains incomplete. |
| 4 | High | Seller legacy `status` field bypassed allowed fulfillment statuses; rejection could replay a terminal order | Fixed: normalize both fields, reject invalid statuses and terminal-order mutation; tests. |
| 5 | High | Hosted offer query references nonexistent columns; assignment failures reported as success | Fixed in source and contract-tested. Hosted deployment pending. |
| 6 | High | Hosted active-delivery response does not match rider UI | Fixed in source; flatten real address/order fields and withhold secret OTP. Deployment pending. |
| 7 | High | Live assignment function permits inactive riders and unaccepted/rejected orders | Pending separate migration; actual function sandbox tests prove rejection, ownership and idempotency. |
| 8 | High | Unnecessary table-level truncation privileges survive RLS | Pending separate migration; tests prove revocation and preserved row SELECT. |
| 9 | High | Existing orders/items have missing shop, seller, product or payment relationships | Not auto-repaired: reconcile from authoritative history; never guess owner/product/payment. |
| 10 | High | Missing hosted rider decline/failure/earnings/history/support APIs and admin mutation parity | Remaining limitation: port existing contracts with sandbox coverage; do not claim working or invent workflows. |
| 11 | High | Hosted cancellation/rejection lacks atomic stock/payment/assignment reconciliation | Remaining limitation: requires reviewed transactional lifecycle repair and dedicated failure/concurrency tests. |
| 12 | High | Seller empty order list displays demo orders, fake totals/contacts; in-transit status displayed delivered | Fixed without changing design; real render regression test. |
| 13 | High | Shops API appends demo stores or replaces closed stores with curated open rows | Fixed in source: return database stores only. Customer network failures no longer create demo shops. |
| 14 | Medium | Admin fleet list requests return route-not-found | Four existing read contracts added/tested in source; database failures propagate. Hosted deployment pending. |
| 15 | Medium | Dashboard counts/financial graphs contain placeholders | Seller/customer counts repaired; financial/chart placeholders remain PARTIALLY WORKING. |
| 16 | Medium | Customer tracking, delivery assignment and notification paths are not proven synchronized | Remaining: test one authorized hosted COD lifecycle and interruption/cancellation cases. |
| 17 | Medium | Local/cloud wallet and migration histories diverge; fresh replay unknown | Remaining: validate baseline on a disposable project; no production migration assumed or applied. |
| 18 | Medium | Legacy audit script stores a real-looking administrator credential | Removed from script; rotate manually because history was retained. |
| 19 | Medium | Production bundle/CSS size and query/index notices | Recorded; no redesign, dependency migration or speculative refactor. |
| 20 | Low | Supabase leaked-password protection disabled | Configuration recommendation; not enabled automatically. |

## 13. Test/build results

| Check | Result / practical limit |
|---|---|
| `npm run verify:ci` | 25 automated tests passed; root and four module typechecks passed; six routing checks and six existing form/permission checks passed. Form checks simulate validation; they are not hosted account tests. |
| PostgreSQL security/checkout/delivery test with temporary PGlite | Passed, zero skipped: migration replay, prices, rollback, stock, duplicate checkout, OTP, single earning, OTP lockout, assignment eligibility and ownership, TRUNCATE revocation. |
| `node --test scripts/dev-routing.test.ts` | Passed: root app entry for role navigation, module requests preserved. |
| Edge-handler tests | Real source executed with isolated service responses. No hosted database/SMTP mutations. Includes four fleet contracts, real-only shop listing, invalid admin, failure propagation, offer schema, failed assignment and active-delivery shape. |
| Seller render regression | Passed: empty means empty, real records render, out-for-delivery is distinct from delivered. |
| `npm run build` | Passed, including 19 static prerendered routes. Existing large-chunk/CSS warnings remain. |
| `npm audit --omit=dev` | Zero reported production dependency vulnerabilities at audit time. |
| ESLint | NOT IMPLEMENTED as a configured project check; no linter/dependency added just for this audit. |
| React Doctor | Executed. Existing broad architecture/accessibility warnings remain; it is not a pass/fail proof of integration. New independent count reads were parallelized after its diagnostic. |
| Browser smoke | Customer homepage, seller landing, rider landing and admin login rendered without observed JavaScript errors. Role routing integration test passed. Authenticated dashboards and mobile devices remain NOT VERIFIED. |
| Legacy destructive integration suites | Deliberately not run against the existing project: they delete records, send OTPs, or assume old unauthenticated endpoints. |

## 14. Files modified by this audit

- `customer/src/App.tsx`: remove fabricated shops on network failure.
- `seller/src/components/seller/SellerOrders.tsx`: real empty/data states, correct in-transit status, wire item field support.
- `seller/src/types/seller.ts`: optional actual order-item fields.
- `server/security.ts`: strict product identity, seller status validation, shared admin access checks.
- `server/api.ts`: seller order listing isolation.
- `server/admin-routes.ts`: session revalidation and API permission enforcement.
- `supabase/functions/api/index.ts`: existing admin fleet read contracts, counts, rider schema/response fixes, actual shop records, error propagation.
- `backend/tests/health.test.ts`, `server/tests/security.test.ts`, `server/tests/database-security.test.ts`: expanded regressions.
- `server/tests/edge-integration.test.ts`, `server/tests/seller-orders.test.ts`: new isolated contract/render tests.
- `package.json`: include new safe tests in the normal verification command.
- `scripts/tmp-admin-audit.ts`: remove embedded credentials.
- `supabase/migrations/20261126170000_audit_assignment_and_truncate_permissions.sql`: separate pending repair.
- This report.

## 15. Database changes required

The new migration is **not applied to production**. It replaces the existing assignment function while preserving its transaction/locks and two-delivery capacity rule, adds rider/order eligibility validation, restricts execution to the existing server role, and revokes TRUNCATE on the eight specifically inspected tables. It performs no data migration, deletes no rows, disables no RLS policy, and retains ordinary row privileges. It was replayed twice against isolated PostgreSQL.

Historical orphan/link repair, wallet migration reconciliation, cancellation stock restoration, and full fresh-database initialization remain separate reviewed tasks. Applying a migration will not by itself implement missing APIs or notifications.

## 16. Recommended completion sequence

1. Review the source diff and separate SQL repair; deploy the repaired Edge function and approved migration together through the existing release process.
2. Establish a disposable Supabase project and test accounts for all four roles. Ensure its API server and credentials point only to that project before running write suites.
3. Port/test the existing missing rider/admin contracts; remove remaining fabricated financial/report outputs without changing the interface.
4. Implement a reviewed atomic cancel/reject/assignment/stock reconciliation path; test concurrent cancellation and delivery before enabling refunds.
5. Reconcile the ten incomplete active-order links and legacy product/payment history from real evidence, with a backup and an auditable mapping.
6. Run a complete COD transaction through customer, correct seller, approved online rider, customer OTP completion, history and earnings; also run rejection, unavailable rider, out-of-stock, duplicate retry, network interruption and reconnect cases.
7. Verify transactional notifications with a sandbox mail inbox. Enable online payments only after server-side gateway/webhook/refund tests and financial reconciliation pass.

**Not checked:** authenticated production writes, real OTP/mail delivery, real payment/refund settlement, device GPS, full migration baseline replay, and every administrative mutation. **Risk:** hosted users still run the deployed Edge code until the reviewed fixes are released; this audit is not an all-modules-working sign-off.
