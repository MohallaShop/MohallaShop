# MohallaShop Super Admin — Feature Matrix

This matrix classifies all operational and technical requirements of the MohallaShop Super Admin Control Center based on the completed implementation and verified automated tests.

## Classification Legend
- **IMPLEMENTED AND VERIFIED**: Tested and fully working with real database/API logic.
- **IMPLEMENTED BUT NEEDS FIX**: Implemented in code but has bugs, data inconsistencies, or edge cases.
- **PARTIALLY IMPLEMENTED**: Basic UI or partial backend exists, but missing key required workflows.
- **MISSING**: Feature not yet built or routed.
- **BLOCKED BY EXTERNAL INTEGRATION**: Requires external 3rd-party provider credentials not present in environment.
- **NOT APPLICABLE**: Out of scope or superseded by architectural design.

---

| Phase | Feature / Requirement | Status | Verification Evidence & Implementation Summary |
|---|---|---|---|
| **Phase 2** | Super Admin Shell & Navigation | IMPLEMENTED AND VERIFIED | AdminLayout with desktop Sidebar, Header, MobileSidebar, Theme switcher, and active route markers. |
| **Phase 2** | UI Primitives (DataTable, FilterBar) | IMPLEMENTED AND VERIFIED | Server-side pagination, sorting, search, mobile cards, and clear filter states. |
| **Phase 2** | Global Command Search | IMPLEMENTED AND VERIFIED | Quick search modal for sellers, orders, products, and navigation routes. |
| **Phase 2** | Modal & Drawer Systems | IMPLEMENTED AND VERIFIED | Drawer and ConfirmDialog components for detailed inspection and safe consequential actions. |
| **Phase 3** | Dedicated Super Admin Route | IMPLEMENTED AND VERIFIED | Routed via `/admin` in main app and port 8448 in standalone admin app with shared backend API. |
| **Phase 3** | Server-side Authentication | IMPLEMENTED AND VERIFIED | Password verification using bcrypt and Bearer session tokens with active token expiry. |
| **Phase 3** | Granular RBAC & Permissions Matrix | IMPLEMENTED AND VERIFIED | 9 distinct roles with granular permission keys and wildcard evaluation. |
| **Phase 3** | Admin User Provisioning | IMPLEMENTED AND VERIFIED | Fixed startup wipe bug in `database.mjs`; custom admin accounts persist across server restarts. |
| **Phase 3** | Session Invalidation / Logout | IMPLEMENTED AND VERIFIED | Token purged from memory and localStorage upon signout. |
| **Phase 4** | Customer Directory & Search | IMPLEMENTED AND VERIFIED | Filter by status (active, suspended, flagged), search query, pagination, and spend metrics. |
| **Phase 4** | Customer Account Status Control | IMPLEMENTED AND VERIFIED | Suspend, flag, and restore customer accounts with mandatory reason and audit log tracking. |
| **Phase 4** | Customer 360 Detail View | IMPLEMENTED AND VERIFIED | Drawer features 6 tabs: Orders, Transactions, Addresses, Support, Audit Trail, and Internal Notes. |
| **Phase 4** | Customer Internal Notes | IMPLEMENTED AND VERIFIED | Admin notes stored in `users.internal_notes` column with immediate persistence. |
| **Phase 4** | Customer Privacy & Deletion Requests | IMPLEMENTED AND VERIFIED | GDPR/Privacy data anonymization endpoint masks PII while preserving accounting integrity. |
| **Phase 5** | Seller Directory & Filtering | IMPLEMENTED AND VERIFIED | Filter by status (pending, approved, suspended, etc.), category, and search query. |
| **Phase 5** | Seller Onboarding & KYC Verification | IMPLEMENTED AND VERIFIED | Review Aadhaar, PAN, Bank Passbook, Shop Front photo; approve or reject with reason. |
| **Phase 5** | Seller Document Lifecycle | IMPLEMENTED AND VERIFIED | Individual document approval, rejection, and replacement request. |
| **Phase 5** | Shop Operating Status Control | IMPLEMENTED AND VERIFIED | Activate, pause, suspend, and restore shops; syncs `shops.is_open`. |
| **Phase 5** | Seller Suspension Safety Policy | IMPLEMENTED AND VERIFIED | Explicit policy: active orders count and gross value evaluated; orders and financial records preserved intact. |
| **Phase 6** | Product Catalog Directory | IMPLEMENTED AND VERIFIED | Filter by category, stock status, and approval status. |
| **Phase 6** | Product Moderation & Visibility | IMPLEMENTED AND VERIFIED | Publish, unpublish, reject, or archive products with mandatory reason. |
| **Phase 6** | Stock Level Monitor & Adjustments | IMPLEMENTED AND VERIFIED | Real-time stock monitor with adjustment reasons and atomic delta updates. |
| **Phase 6** | Global Category Taxonomy | IMPLEMENTED AND VERIFIED | Create, edit, and reorder categories with Lucide icons. |
| **Phase 6** | Product Variants & Attributes | PARTIALLY IMPLEMENTED | Standard catalog supports single-SKU pricing; variants schema modeled for future SKU matrix. |
| **Phase 7** | Central Orders Monitor | IMPLEMENTED AND VERIFIED | Filter by status, payment status, customer, and order number. |
| **Phase 7** | Order Status State Transitions | IMPLEMENTED AND VERIFIED | Valid state transitions enforced (`placed` -> `accepted` -> `preparing` -> `ready` -> `dispatched` -> `delivered`). |
| **Phase 7** | Order Detail & Customer Snapshot | IMPLEMENTED AND VERIFIED | Detailed item list, pricing breakdown, customer address, payment method, and linked delivery fleet info. |
| **Phase 7** | Order Event Timeline | IMPLEMENTED AND VERIFIED | Interactive visual order progression timeline rendered in inspection drawer. |
| **Phase 8** | Payment Transactions Audit | IMPLEMENTED AND VERIFIED | Central ledger recording order payments, payment methods, transaction IDs with search & status filters. |
| **Phase 8** | Refund Processing Engine | IMPLEMENTED AND VERIFIED | Operational refund endpoint updating payment status, order payment status, and audit log. |
| **Phase 8** | Merchant Payout Settlements | IMPLEMENTED AND VERIFIED | Gross sales calculation, 5% platform commission deduction, NEFT ref entry, and payout processing. |
| **Phase 8** | Gateway Webhook Reconciliation | BLOCKED BY EXTERNAL INTEGRATION | Live Razorpay/Cashfree webhook verification blocked without live production keys. |
| **Phase 9** | Delivery Zones & Service Areas | IMPLEMENTED AND VERIFIED | Dedicated `/delivery` page with CRUD for 6 service zones, pincodes, and fee structures. |
| **Phase 9** | Delivery Partner Management | IMPLEMENTED AND VERIFIED | Fleet directory with phone, vehicle type, active status toggle, and dispatch monitoring. |
| **Phase 9** | Realtime Live GPS Rider Tracking | BLOCKED BY EXTERNAL INTEGRATION | No live GPS hardware/telemetry tracking device stream connected. |
| **Phase 10** | Promotional Offers & Coupons | IMPLEMENTED AND VERIFIED | Create, update, toggle active status, and configure min order/max discount. |
| **Phase 10** | Push / In-App Notifications Broadcast | IMPLEMENTED AND VERIFIED | Broadcast announcement drawer with audience targeting (`all`, `customers`, `sellers`, `delivery`) and audit logging. |
| **Phase 11** | Support & Escalations Console | IMPLEMENTED AND VERIFIED | Support tickets table with priority, status updates, and internal admin notes. |
| **Phase 11** | Customer Review Moderation | IMPLEMENTED AND VERIFIED | Approve, hide, or delete customer reviews on shops/products. |
| **Phase 12** | Marketplace Analytics Dashboard | IMPLEMENTED AND VERIFIED | 7D, 30D, 90D range filters, GMV, orders count, AOV, and sales curves. |
| **Phase 12** | CSV Export Center | IMPLEMENTED AND VERIFIED | Download verified CSV exports for sales, orders, merchants, and inventory. |
| **Phase 12** | Immutable System Audit Log Trail | IMPLEMENTED AND VERIFIED | Dedicated ledger recording admin actor, action, target entity, before/after states, and timestamp. |
