# MohallaShop Super Admin Control Center — Master Implementation Plan

## Executive Summary
This document outlines the systematic, phased engineering roadmap to evolve the existing MohallaShop Admin panel into an enterprise-grade, production-ready **Super Admin Control Center**. 

The MohallaShop platform operates a dual-layer architecture:
1. **Frontend**: Vite 8 + React 19 + Tailwind CSS v4 in the root repository with an embedded `@admin` alias pointing to `admin/src`, as well as a standalone Vite configuration (`admin/vite.config.ts`) on port 8448.
2. **Backend**: Native Node.js `node:http` microservices in `server/api.mjs` and `server/admin-routes.mjs` on port 8787, backed by local high-speed `DatabaseSync` SQLite (`data/mohallamart.sqlite`), with parallel cloud synchronization to Supabase PostgreSQL (`https://egljvstltzqjqiwythaz.supabase.co`) and Supabase Edge Functions (`supabase/functions/api/index.ts`).

---

## Phased Implementation Lifecycle

```mermaid
graph TD
    P0[Phase 0: Discovery & Baseline Audit] --> P1[Phase 1: Engineering Standards & Safety]
    P1 --> P2[Phase 2: Professional UI/UX & Design System]
    P2 --> P3[Phase 3: Auth & RBAC Security Hardening]
    P3 --> P4[Phase 4: Customer 360 Management]
    P4 --> P5[Phase 5: Seller & Shop Lifecycle Engine]
    P5 --> P6[Phase 6: Products, Catalog & Inventory]
    P6 --> P7[Phase 7: Order Fulfillment & Timeline]
    P7 --> P8[Phase 8: Payments, Refunds & Settlements]
    P8 --> P9[Phase 9: Delivery, Service Areas & Geolocation]
    P9 --> P10[Phase 10: Promotions, Content & Notifications]
    P10 --> P11[Phase 11: Support, Moderation & Disputes]
    P11 --> P12[Phase 12: Analytics, Reconciliation & Automated QA]
```

---

## Detailed Phase Breakdown

### Phase 0: Discovery and Baseline Audit
- Comprehensive code audit of client (`admin/src`, `src`), backend (`server/`), database (`data/`, `supabase/migrations`), and build configurations.
- Verify production build states (`npm run build` and `npm run build:admin`).
- Inventory existing tables, foreign keys, seeds, and API route structures.
- Document baseline test results and known architectural gaps.

### Phase 1: Implementation Rules & Engineering Standards
- Establish strict zero-fake-control policy: every button, modal, toggle, and dropdown must execute verified backend logic.
- Standardize error handling, loading skeletons, validation schemas, and optimistic UI updates with rollback.
- Maintain backwards compatibility: preserve customer website (`/`), seller portal (`/seller`, `partner.mohallashop.in`), and existing checkout pipelines.

### Phase 2: Professional Super Admin Design System
- Unify styling tokens across all admin modules adhering to the MohallaShop purple and dark-navy palette (`#4A148C`, `#1E1B4B`, `#0B0F19`).
- Ensure high-density operational tables with mobile responsive card fallbacks, sticky headers, and clear typographic hierarchy.
- Standardize UI primitives: `DataTable`, `FilterBar`, `KpiCard`, `Drawer`, `ConfirmDialog`, `StatusBadge`, and `GlobalSearchModal`.

### Phase 3: Super Admin Authentication & Access Control
- Enforce backend session validation with token expiration and privilege verification.
- Fix bug where `server/database.mjs` was purging non-seed admin users on restart.
- Implement granular permission checks across all admin endpoints (`sellers.*`, `orders.*`, `finances.*`, `settings.*`).
- Provide re-authentication prompts for destructive actions (seller rejection, account bans, financial write-offs).

### Phase 4: Complete Customer Management
- Implement Customer 360 Profile: 8 tabs (`Overview`, `Orders`, `Payments`, `Addresses`, `Activity`, `Support`, `Security`, `Audit`).
- Add real account status controls (active, suspended, flagged) with audit logging.
- Support customer profile editing (permitted fields only), note taking, and session revocation.
- Prevent leakage of credentials or sensitive personal identifiable information (PII).

### Phase 5: Complete Seller and Shop Management
- Full lifecycle verification queue: approve, reject with reason, request KYC replacement.
- Shop operational controls: toggle live status, operating hours, commission tier override.
- Safe suspension workflows: evaluate active open orders, refunds, and unpaid settlements before freezing shop operations.
- Merchant audit ledger tracking every admin decision.

### Phase 6: Products, Categories, and Inventory
- Product approval queue for merchant catalog submissions.
- Real-time stock monitor with adjustment reasons and atomic decrement/increment.
- Central taxonomy management: category creation, icons, sorting orders, and subcategory associations.
- Bulk product updates and low-stock alerts.

### Phase 7: Order Management & Fulfillment
- Order monitoring center with status transitions (`placed` → `accepted` → `preparing` → `out_for_delivery` → `delivered` / `cancelled`).
- Order event timeline displaying actor, timestamp, and transition notes.
- Cancellation and return handling with mandatory operational reasons.
- Real-time dispatch and delivery assignment view.

### Phase 8: Payments, Refunds, Commissions & Settlements
- Central transaction audit ledger linking orders, gateways, payment methods, and statuses.
- Refund processing engine: partial and full refunds with reason codes and balance integrity checks.
- Merchant payout settlements: automated commission deduction (5% default, configurable), NEFT/UPI reference tracking, and settlement history.
- Financial reconciliation summary distinguishing GMV, refunds, platform commissions, and net payables.

### Phase 9: Delivery, Service Areas, and Geolocation
- Delivery zone management: configure serviceable pincodes (e.g. Morena 476001, Gwalior clusters), delivery fees, and minimum order values.
- Delivery partner directory and active order assignment tracking.
- Service area availability toggles per shop and platform-wide emergency delivery halts.

### Phase 10: Coupons, Content, and Notifications
- Coupon creation: percentage/flat discounts, minimum spend, expiry date, and usage limits.
- Broadcast alert center: push operational notifications to customers or merchants.
- Marketing banners and platform announcement banners management.

### Phase 11: Support, Moderation, and Disputes
- Integrated ticket resolution console: filter by priority, category, and requester.
- Internal administrative notes and resolution history.
- Customer review moderation: approve, hide, or flag abusive feedback.

### Phase 12: Analytics, Reporting & Automated QA
- Marketplace analytics dashboard with date range pickers (Today, 7D, 30D, 90D).
- Real data aggregation: GMV, Net Revenue, AOV, category performance, top sellers.
- CSV export engine for orders, payouts, taxes, and merchant records.
- End-to-end automated test suite verifying all admin modules against live APIs.
