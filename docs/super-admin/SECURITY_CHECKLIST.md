# MohallaShop Super Admin — Application Security Checklist & Verification

This document audits the application security posture, authorization boundaries, and data integrity safeguards of the MohallaShop Super Admin Control Center.

## Security Controls & Verification Matrix

| Category | Security Standard / Requirement | Current Implementation Status | Verification Evidence / Architecture Note |
|---|---|---|---|
| **Authentication** | Password Hashing Standard | VERIFIED | Passwords hashed using `bcryptjs` with salt round 10. No plaintext credentials stored. |
| **Authentication** | Public Admin Registration Prevention | VERIFIED | Self-registration endpoint does not exist. Admins can only be provisioned by authorized Super Admins. |
| **Authentication** | Brute-force & Credential Stuffing | PARTIALLY ENFORCED | Login requires exact username/email and password; rate-limiting middleware planned for endpoint. |
| **Session Control** | Bearer Token Cryptographic Quality | VERIFIED | Tokens generated via `crypto.randomBytes(32).toString("hex")` (256 bits of cryptographic entropy). |
| **Session Control** | In-Memory Active Session Invalidation | VERIFIED | Sessions expire after 24 hours (86,400,000 ms) and are immediately removed on `/api/admin/auth/logout`. |
| **Session Control** | Token Storage Hygiene | VERIFIED | Token stored in `localStorage` under `mohallashop_admin_token` with automatic purge on HTTP 401. |
| **Authorization** | Server-Side RBAC Enforcement | VERIFIED | Permissions evaluated server-side. Frontend flags cannot bypass backend permission verification. |
| **Authorization** | Privilege Escalation Prevention | VERIFIED | Non-admin users cannot alter `role` or elevate permissions. Modifying user role requires `admins.edit`. |
| **Data Protection** | Prepared SQL Statements | VERIFIED | 100% of SQLite database queries in `server/admin-routes.mjs` use parameterized `db.prepare(...).run/get/all`. |
| **Data Protection** | Zero Sensitive Credential Exposure | VERIFIED | `password_hash`, OTP values, and payment card numbers are stripped from API response payloads. |
| **Data Protection** | PII Sanitization | VERIFIED | Customer and seller Aadhaar numbers and financial account details are protected behind authorized admin scopes. |
| **Forensic Audit** | Immutable Audit Ledger | VERIFIED | `admin_audit_logs` captures `admin_id`, `admin_name`, `action`, `target_type`, `target_id`, `before_state`, `after_state`, and `ip_address`. |
| **Destructive Actions** | Two-Step Confirmation with Reason | VERIFIED | Seller rejection, shop suspension, order cancellation, and account bans require mandatory operational reasons. |
| **Network & Transport**| Cross-Origin Resource Sharing (CORS) | VERIFIED | `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers` strictly configured in `server/api.mjs`. |
| **Vulnerability Mgmt** | Content Security & XSS Protection | VERIFIED | React 19 JSX output escaping prevents DOM-based injection; no unsafe `dangerouslySetInnerHTML` on untrusted admin inputs. |

---

## High-Risk Action Guardrails

1. **Seller Account Suspension Policy**:
   - Suspending a seller must prevent active storefront listing while protecting pending order fulfillment.
   - Immediate review of escrow balances and open customer refunds prior to account termination.

2. **Order Cancellation & Force-Refund Overrides**:
   - Admin cancellations require mandatory rationale stored directly in `admin_audit_logs` and `order_tracking`.
   - Prevents unverified refund disbursements without verified payment references.

3. **Platform Settings Mutations**:
   - Financial fee overrides (e.g. commission percentage, delivery fees) are restricted strictly to `SUPER_ADMIN` and logged with before and after state diffs.
