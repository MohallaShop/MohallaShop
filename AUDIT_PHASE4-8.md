# MohallaMart — Security Audit (Phases 4–8)

**Audit date:** 2026-09-16  
**Scope:** Authentication/user security, Supabase/RLS, payment security, orders, cart and pricing. Audit only: no code, policy, data, configuration, or secret was changed.  
**Evidence rule:** Findings below are confirmed by static code/migration inspection. Runtime/remote-state claims that could not be safely validated are marked **NOT VERIFIED — MANUAL CHECK REQUIRED**.

## Task checklist

- [x] Login, registration, OTP request/verify/resend/expiry, refresh restoration and logout
- [x] Client route protections and client-held identity/session state
- [x] Browser and server/Edge Supabase clients, environment-key usage and all ownership boundaries
- [x] Accessible RLS migration policies and service-role use
- [x] Payment initiation, provider hand-off, result handling, verification, callback/webhook and order creation
- [x] Cart → checkout → payment → order → history flow, idempotency, status and multi-write behavior
- [x] Cart state and every persisted client-controlled price/fee/total input
- [x] Separate list of checks requiring authorized runtime access

## Executive summary

The production API must be considered **unsafe for real customer/payment data** in its current form. The Edge Function accepts caller-supplied user IDs while JWT verification is disabled and uses a service-role client; several database policies also explicitly permit anonymous access. Non-COD payment is a client-side simulation and the API accepts client-supplied money values and marks payments paid. No provider webhook or server-side amount/signature verification exists.

## 1. Authentication and user-security findings

### AUTH-01 — CRITICAL — API identity is caller-controlled, not authenticated identity

**Evidence**

[`supabase/config.toml`](supabase/config.toml:1):

```toml
[functions.api]
enabled = true
verify_jwt = false
```

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:48):

```ts
const value =
  req.headers.get("x-user-id") ||
  url.searchParams.get("userId") ||
  data?.userId || null;
```

[`src/lib/api.ts`](src/lib/api.ts:20) sends that value directly from browser state:

```ts
if (userId && String(userId).trim()) {
  headers["X-User-Id"] = String(userId).trim();
}
```

**Root cause:** no Edge Function JWT verification/user extraction is performed; `Authorization` is optional and does not determine the acted-on user.

**Impact:** an unauthenticated caller can claim any UUID/legacy user ID. This is an authentication bypass that underpins the address/cart/order IDORs documented below.

---

### AUTH-02 — HIGH — A forged local session can unlock client-only account UI

**Evidence**

[`src/App.tsx`](src/App.tsx:71) trusts a localStorage object after only checking fields and a client clock:

```ts
const session = JSON.parse(raw) as StoredAuthSession;
if (!session.user || !session.token || session.expiresAt <= Date.now()) {
  localStorage.removeItem(AUTH_SESSION_KEY);
  return null;
}
return session;
```

[`src/App.tsx`](src/App.tsx:5035) creates the corresponding token locally rather than binding it to Supabase:

```ts
const session: StoredAuthSession = {
  user: u,
  token: createAuthToken(),
  expiresAt: Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
};
```

**Root cause:** the UI maintains a second, unsigned custom session alongside Supabase Auth.

**Impact:** modifying `mohallamart.auth.session` in browser storage can make the frontend render a chosen user/account state until Supabase session restoration completes. It does not need to defeat the backend because AUTH-01 already permits caller-chosen API identity.

---

### AUTH-03 — HIGH — “Change Password” is a client-only form; no password is changed

**Evidence**

[`src/components/AccountPages.tsx`](src/components/AccountPages.tsx:310) validates password fields, but the save handler only forwards profile data:

```ts
if (showPasswordChange || oldPassword || newPassword || confirmPassword) {
  // validation only
}
...
onUpdateUser?.(updatedUser);
setNotice("Personal details updated successfully!");
```

[`src/App.tsx`](src/App.tsx:5081) updates only user metadata/profile fields:

```ts
await supabase.auth.updateUser({
  data: { name: updated.name, mobile: updated.mobile, avatar: updated.avatar },
});
```

**Root cause:** the old/new password fields are not supplied to a password-update endpoint or `supabase.auth.updateUser({ password })`.

**Impact:** the interface reports a successful profile update even though credentials are unchanged; users may believe their account has been secured when it has not.

---

### AUTH-04 — MEDIUM — Access token and personally identifiable profile data are duplicated in localStorage

**Evidence**

[`src/App.tsx`](src/App.tsx:5156):

```ts
const newLocalSession: StoredAuthSession = {
  user: restoredUser,
  token: session.access_token || createAuthToken(),
  expiresAt: session.expires_at ? session.expires_at * 1000 : ...,
};
localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newLocalSession));
```

[`src/App.tsx`](src/App.tsx:107) also persists profiles keyed by user ID in localStorage:

```ts
profiles[userId] = profile;
localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
```

**Root cause:** bearer token, name, mobile, email and optional avatar are placed in script-readable persistent storage in addition to Supabase client persistence.

**Impact:** any same-origin XSS/browser extension with page access can read and exfiltrate the token and profile data. This storage also supports the forgery issue in AUTH-02.

---

### AUTH-05 — LOW — Account lookup exposes account-existence information

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:176) searches by supplied mobile and returns a distinct 404 for a missing account:

```ts
if (!profile?.email) {
  return json({
    error: "No account found with this mobile number. Please create an account first.",
    mobile: withPrefix,
  }, 404);
}
```

**Root cause:** unauthenticated account resolution is a public oracle.

**Impact:** callers can enumerate whether a mobile number is registered. Email lookup likewise returns profile metadata when known.

### OTP controls observed

Client OTP calls use `supabase.auth.signInWithOtp` and `verifyOtp`; invalid/expired messages are handled in [`src/App.tsx`](src/App.tsx:3660) and registration does the same at [4144](src/App.tsx:4144). The client re-enables resend after a 60-second UI timer. Actual OTP expiry, maximum attempts, provider anti-enumeration/rate-limits, and redirect configuration are **NOT VERIFIED — MANUAL CHECK REQUIRED** because those are remote Supabase Auth settings.

## 2. Supabase security findings

### SB-01 — CRITICAL — RLS migration policies allow anonymous reads/writes of protected records

**Evidence**

The committed migration explicitly allows `auth.uid() IS NULL` for sensitive tables. For example, [`supabase/migrations/20260913_initial_mohallamart_schema.sql`](supabase/migrations/20260913_initial_mohallamart_schema.sql:372):

```sql
CREATE POLICY "Users can view own addresses" ON public.addresses
  FOR SELECT USING (auth.uid() = user_id OR auth.uid() IS NULL);
...
CREATE POLICY "Users can update own addresses" ON public.addresses
  FOR UPDATE USING (auth.uid() = user_id OR auth.uid() IS NULL);
```

Orders have the same anonymous predicate at [418–429](supabase/migrations/20260913_initial_mohallamart_schema.sql:418), and cart policies allow any anonymous request whenever a `session_id` merely exists at [389–416](supabase/migrations/20260913_initial_mohallamart_schema.sql:389). Tracking is explicitly public:

```sql
CREATE POLICY "Users can view order tracking" ON public.order_tracking
  FOR SELECT USING (true);
```

**Root cause:** `auth.uid() IS NULL` is used as an allow condition rather than a deny/default-guest model tied to a verified session.

**Impact:** direct anonymous Supabase API access using the browser publishable key can read protected address/order data and potentially mutate addresses/orders/cart records, subject to the deployed policy matching this migration. This policy access is independent of the Edge Function bypass.

---

### SB-02 — CRITICAL — Service-role Edge Function bypasses RLS and omits ownership predicates

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:3):

```ts
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ...);
```

Address update/delete filter only by record ID ([659–674](supabase/functions/api/index.ts:659), [702–706](supabase/functions/api/index.ts:702)):

```ts
await supabase.from("addresses").update({...}).eq("id", addressId);
await supabase.from("addresses").delete().eq("id", addressId);
```

Single order fetch selects only by order ID/number ([782–805](supabase/functions/api/index.ts:782)); cancellation selects only by ID/number ([847–864](supabase/functions/api/index.ts:847)).

**Root cause:** a backend superuser is made externally callable without verified identity or owner constraints.

**Impact:** unauthenticated/foreign callers can read another customer’s order/address/phone details, change or delete an address, obtain delivery tracking, and cancel eligible orders.

---

### SB-03 — HIGH — Guest cart data is accessible by an unguessable-looking but unprotected session ID

**Evidence**

[`src/lib/api.ts`](src/lib/api.ts:12) creates/stores the guest ID in localStorage and sends it to the API:

```ts
sid = "sess-" + Math.random().toString(36).substring(2, 12);
localStorage.setItem("mohallamart.session_id", sid);
```

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:60) accepts it directly from a header/query/body and [69–80](supabase/functions/api/index.ts:69) queries on it:

```ts
return query.eq("session_id", sessionId);
```

**Root cause:** guest session ID is a bearer identifier with no signed binding, authentication, expiry, or server-generated/validated session record.

**Impact:** a caller who knows or supplies a session ID can read/change/clear its cart. SB-01’s anonymous cart RLS policy makes direct anonymous access additionally permissive.

---

### SB-04 — MEDIUM — No service-role secret was found in browser source; secret exposure through environment/deployment is not verified

**Evidence:** [`src/lib/supabase.ts`](src/lib/supabase.ts:3) uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; repository source search found no service-role value or `SUPABASE_SERVICE_ROLE_KEY` reference under `src/`. The service-role variable is referenced only in server/Edge code and `.env.local` is ignored by `.gitignore`.

**Conclusion:** **no confirmed frontend service-role-key exposure in tracked application source.** The actual hosting environment and git history/secrets scanning are **NOT VERIFIED — MANUAL CHECK REQUIRED**.

---

### SB-05 — HIGH — The local development API repeats caller-supplied identity authorization

**Evidence**

[`server/api.mjs`](server/api.mjs:35) derives its user from the same mutable request values:

```js
const rawId = request.headers["x-user-id"] || url?.searchParams?.get("userId") || body?.userId || null;
if (!rawId || rawId === "null" || rawId === "undefined") return null;
return String(rawId).trim();
```

It uses that value to fetch orders at [714–732](server/api.mjs:714) and to create them at [853–858](server/api.mjs:853).

**Impact:** local development/testing has the same identity spoofing risk as production. It must not be exposed to untrusted networks or used as evidence that authorization is enforced.

## 3. Payment security findings (most detailed)

### PAY-01 — CRITICAL — Payment “success” and “verification” are generated entirely in the frontend

**Evidence**

[`src/lib/payment.ts`](src/lib/payment.ts:83) returns success for UPI without calling a provider:

```ts
const txId = `UPI-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
return { success: true, paymentMethod: "upi", status: "paid", transactionId: txId };
```

The card/wallet/netbanking branches return the same fabricated successful result at [101–138](src/lib/payment.ts:101). Its so-called verification trusts that object:

```ts
if (!paymentResult.success) return { verified: false, ... };
if (paymentResult.status === "failed" || paymentResult.status === "cancelled") ...;
return { verified: true };
```

[`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:175) then creates the order after the local check:

```ts
const result = await paymentService.openPaymentGateway(...);
const verification = await paymentService.verifyPayment(result);
const response = await apiCreateOrder({ ..., paymentStatus: method === "cod" ? "pending" : "paid" });
```

**Root cause:** no provider API order, signed callback, webhook, signature check, or server-side verification exists.

**Impact:** non-COD payment can be treated as paid from frontend state/animation alone, with no money transfer.

---

### PAY-02 — CRITICAL — Backend accepts client-controlled amount, items, fees, total and treats any non-COD method as paid

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1019):

```ts
const itemsTotal = data.itemsTotal !== undefined ? Number(data.itemsTotal) : ...;
const deliveryFee = Number(data.deliveryFee) || ...;
const packagingFee = Number(data.packagingFee) || 7;
const platformFee = Number(data.platformFee) || 6;
const total = data.total !== undefined ? Number(data.total) : ...;
```

At [1060–1066](supabase/functions/api/index.ts:1060):

```ts
const paymentMethod = data.paymentMethod || "cod";
const paymentStatus = paymentMethod === "cod" ? "cod" : "paid";
```

At [1160–1190](supabase/functions/api/index.ts:1160), per-item product ID/name/price/quantity/total are built from request data rather than a server catalog.

**Root cause:** checkout has no trusted server-side pricing/catalog calculation, payment amount match, or verified gateway transaction input.

**Impact:** browser DevTools/API clients can submit arbitrary products, quantities, prices, fees, discounts and total (including zero/negative-compatible combinations) and create an order marked paid for any non-COD method.

---

### PAY-03 — HIGH — UPI deep links do not provide confirmed payment state, yet order creation is independent of their outcome

**Evidence**

[`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:103) builds a client UPI intent and redirects:

```ts
const baseParams = `pa=${pa}&pn=${pn}&...&am=${am}&...`;
window.location.href = `upi://pay?${baseParams}`;
```

There is no callback receiver or provider status fetch in the repository; `PaymentPage` separately calls the simulated payment service and then `apiCreateOrder` (PAY-01). `PhonePeGatewayModal` also calls `apiCreateOrder` after its local flow ([`src/components/PhonePeGatewayModal.tsx`](src/components/PhonePeGatewayModal.tsx:150)).

**Root cause:** an intent URL is treated as a gateway integration without a server-verified completion channel.

**Impact:** cancel, failure, pending, timeout, or redirect behavior from a UPI application cannot reliably block a paid order.

---

### PAY-04 — HIGH — Payment transaction IDs are fabricated and are not supplied as durable payment proof

**Evidence**

[`src/lib/payment.ts`](src/lib/payment.ts:86) generates an `UPI-*` string with `Date.now()` and `Math.random()`. The Edge Function ignores `paymentStatus` supplied by the client and independently writes a generated transaction ID at [`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1214):

```ts
transaction_id: paymentMethod === "cod" ? null : `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`
```

**Root cause:** stored transaction identifiers are server-generated labels, not provider transaction/order IDs or verified receipts.

**Impact:** reconciliation, refunds, disputes, duplicate-charge detection and proof of payment are impossible from these records.

---

### PAY-05 — MEDIUM — Replay/idempotency is only order-level and is not tied to provider events

**Evidence**

The request chooses `idempotencyKey` ([`src/lib/api.ts`](src/lib/api.ts:269)), and the Edge Function performs a lookup before creating the order ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:968)). The schema gives `orders.idempotency_key` a UNIQUE constraint ([migration line 227](supabase/migrations/20260913_initial_mohallamart_schema.sql:227)). No webhook endpoint, provider event ID, payment uniqueness constraint, or callback replay handler exists.

**Root cause:** idempotency is browser-generated and does not model a gateway payment/callback lifecycle.

**Impact:** provider callback replay handling is absent; an attacker can choose new keys to create separate orders. The unique database constraint should reject an exact simultaneous key collision, but the handler does not translate that error into a replay response, so concurrent duplicate submission behavior is not fully graceful.

### Payment state coverage

- **Confirmed:** client `verifyPayment` rejects only an object whose client-selected `success` is false or status is `failed`/`cancelled`; it has no `pending` state or provider query.
- **NOT VERIFIED — MANUAL CHECK REQUIRED:** actual PhonePe/Razorpay/Cashfree/UPI merchant account integration, webhook ingress, signature validation, payment/refund reconciliation, PCI scope, and live production callback configuration. No such implementation/configuration was found in the workspace.

## 4. Order-system findings

### ORD-01 — CRITICAL — Order details, tracking and cancellation have no owner check

**Evidence:** see SB-02. In particular, [`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:774) fetches an order solely by ID/order number and [837](supabase/functions/api/index.ts:837) cancels one solely by ID/order number.

**Impact:** any caller can access customer PII/order data and cancel another eligible order.

---

### ORD-02 — HIGH — An order can be committed with missing item/payment/delivery/tracking records

**Evidence**

The order row is inserted first ([`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1094)), then each related table is inserted separately. Item failure is logged but execution continues:

```ts
const { error: itemError } = await supabase.from("order_items").insert(itemsToInsert);
if (itemError) { console.error("Order items:", itemError); }
```

The payment, delivery, tracking and cart-deletion results are awaited but not checked ([1214–1274](supabase/functions/api/index.ts:1214)).

**Root cause:** no database transaction/RPC/compensation surrounds the aggregate order write.

**Impact:** partial orders may be returned as HTTP 201 and later have incomplete history, invoices, payment or tracking.

---

### ORD-03 — HIGH — Order/payment status can be internally inconsistent

**Evidence**

The order endpoint sets every non-COD order to `payment_status: "paid"` ([1060–1066](supabase/functions/api/index.ts:1060)) and always sets `order_status: "placed"`, `delivery_status: "pending"` ([1120–1125](supabase/functions/api/index.ts:1120)), regardless of provider status. The payments row uses that inferred status at [1221–1224](supabase/functions/api/index.ts:1221).

**Impact:** cancelled/failed/pending real-world payments can coexist with a placed, paid order and a pending delivery.

---

### ORD-04 — HIGH — Local SQLite fallback can assign an unauthenticated order to the first database user/address

**Evidence**

[`server/api.mjs`](server/api.mjs:1066):

```js
const addressId = Number(body.addressId || body.deliveryAddress?.id) ||
  (sqliteDb.prepare("SELECT id FROM addresses WHERE user_id = ? LIMIT 1").get(Number(userId) || 0)?.id ||
   sqliteDb.prepare("SELECT id FROM addresses LIMIT 1").get()?.id || 1);
const dbUserId = Number(userId) ||
  (sqliteDb.prepare("SELECT id FROM users LIMIT 1").get()?.id || 1);
```

**Root cause:** fallback defaults missing/invalid identity and address to the first SQLite rows.

**Impact:** a guest/invalid identity can create an order attributed to an unrelated first user and may associate that user’s address.

## 5. Cart and pricing findings

### CART-01 — CRITICAL — Cart price is client-provided and persisted without catalog validation

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:272):

```ts
const price = Number(data.price) || 0;
const mrp = Number(data.mrp) || Math.round(price * 1.15);
...
await supabase.from("cart_items").insert({ ..., name, price, mrp, qty: qtyToAdd, shop, ... });
```

The schema permits nullable `product_id` ([`supabase/migrations/20260913_initial_mohallamart_schema.sql`](supabase/migrations/20260913_initial_mohallamart_schema.sql:179)); order creation repeats client price/quantity instead of loading catalog values (PAY-02).

**Impact:** DevTools/API callers can add arbitrary products/shops/prices to a cart and have those values carried into an order.

---

### CART-02 — HIGH — Fee calculation treats explicit zero values as missing and applies fallback fees

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:1034):

```ts
const deliveryFee = Number(data.deliveryFee) || (itemsTotal >= 199 ? 0 : 40);
const packagingFee = Number(data.packagingFee) || 7;
const platformFee = Number(data.platformFee) || 6;
```

**Root cause:** JavaScript `||` substitutes defaults for legitimate `0` values.

**Impact:** a legitimate zero packaging/platform/delivery fee selected by the client (for example pickup/free promotion) is overwritten by the default fee. This creates UI/backend total mismatch; it does not mitigate the manipulation vulnerabilities because `total` itself is still accepted directly.

---

### CART-03 — HIGH — Cart identity and mutations are user/session/name based, not product-row based

**Evidence**

[`supabase/functions/api/index.ts`](supabase/functions/api/index.ts:293) searches existing cart rows by `name`, then updates by row ID; quantity updates/deletes also filter by `name` plus the caller-controlled user/session filter ([401–423](supabase/functions/api/index.ts:401), [448–457](supabase/functions/api/index.ts:448)).

**Root cause:** product identity is an unscoped display name, and identity filtering is not authenticated (AUTH-01).

**Impact:** same-named products from different shops can collide within a cart, and caller-supplied identity/session values permit tampering with another cart.

---

### CART-04 — HIGH — Development backend recalculates from attacker-controlled item prices, not the product catalog

**Evidence**

[`server/api.mjs`](server/api.mjs:903) recalculates totals but takes each submitted price as authoritative:

```js
const itemsTotal = body.items.reduce(
  (sum, i) => sum + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.qty || i.quantity || 1)),
  0
);
```

**Root cause:** recomputation is arithmetic-only; it does not look up product IDs/prices/stock from `products`.

**Impact:** development API callers can lower item prices before checkout and receive a recalculated but still manipulated total. Production Edge Function is weaker still because it also accepts the top-level total directly (PAY-02).

## 6. NOT VERIFIED — MANUAL CHECK REQUIRED

1. Whether the linked/deployed Supabase database currently has exactly the committed RLS policies; migrations were inspected locally but not applied/queried remotely.
2. Whether PostgREST direct browser access is enabled and which anon/publishable key restrictions, API schemas, rate limits and CORS settings are live.
3. Whether `.env.local`, deployment secrets, git history, CI logs, or a public build contain a service-role key or other secret. Current tracked frontend source has no confirmed service-role exposure.
4. Supabase Auth production settings: OTP lifetime, maximum verification attempts, CAPTCHA, anti-enumeration, SMTP sender, allowed redirects, MFA, password policy and session revocation.
5. Actual hosted SPA rewrite rules and live Edge Function deployment/version.
6. Any real external payment provider account, webhook, signing secret, callback processor, settlement/refund tooling or PCI controls. None are implemented in this workspace.
7. Runtime exploit execution against production/local database was intentionally not performed because it would read/alter user/order data; findings are source-evidence based.
