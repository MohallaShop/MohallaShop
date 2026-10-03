# MohallaShop Super Admin — Known Issues & Architectural Gaps

This document catalogs all defects, design limitations, missing workflows, and hardcoded data points discovered during the baseline audit of the existing codebase.

---

## 1. High-Priority Defects & Operational Bugs

### Issue 1: Unintended Deletion of Provisioned Admin Users on Server Restart
- **Location**: `server/database.mjs` (Line 649)
- **Code**:
  ```javascript
  database.prepare("DELETE FROM admin_users WHERE username != 'bhanujonwar'").run();
  ```
- **Impact**: Any administrative user provisioned by the Super Admin via `/admin/admins` is immediately deleted whenever the backend restarts or initializes database connections.
- **Remediation**: Remove the blanket deletion query; only ensure the default Super Admin record exists without purging legitimate secondary admins.

### Issue 2: Customer Account Status Hardcoded to "Active"
- **Location**: `admin/src/pages/CustomersPage.tsx` (Lines 122, 159, 225)
- **Impact**: Status badges for all customers in the directory and detail drawer display static `<StatusBadge status="active" />`. There are no operational controls to suspend, flag, or restore customer accounts.
- **Remediation**: Add a `status` column to the `users` table and implement `/api/admin/customers/:id/status` endpoint with real suspend/restore toggles and audit logging.

### Issue 3: Missing Customer 360 Profile Tabs
- **Location**: `admin/src/pages/CustomersPage.tsx`
- **Impact**: The customer detail drawer only features Orders, Transactions, and Addresses tabs. It lacks the required Activity, Support History, Security, and Audit tabs specified in Phase 4.
- **Remediation**: Expand `CustomerDetail` to include linked support tickets, security login timestamps, internal notes, and administrative action logs.

### Issue 4: Absence of Delivery, Service Areas & Geolocation Module (Phase 9)
- **Location**: `admin/src/components/Sidebar.tsx`, `admin/src/pages/`
- **Impact**: There is currently no administrative page or backend API to manage delivery zones, serviceable pincodes (e.g. Morena 476001), locality coverage, or delivery fee tiers.
- **Remediation**: Implement `DeliveryPage.tsx`, create the `delivery_zones` table, and expose `/api/admin/delivery/*` endpoints.

---

## 2. Medium-Priority Functional Gaps

### Issue 5: Seller Suspension Lacks Operational Safeguards
- **Location**: `server/admin-routes.mjs` (Lines 440-480)
- **Impact**: When an admin suspends a seller, the shop's `is_open` flag is set to 0, but no validation is performed regarding active unfulfilled orders, open customer return requests, or unsettled commission escrow balances.
- **Remediation**: Implement a pre-suspension safety check that queries pending orders and displays an operational warning to the Super Admin before freezing merchant operations.

### Issue 6: Product Catalog Lacks Multi-Variant Architecture
- **Location**: `admin/src/pages/ProductsPage.tsx`, `server/database.mjs`
- **Impact**: Products only support a single flat price and stock quantity. Variant attributes (e.g. 500g, 1kg, 2L, flavor, packaging type) are flattened into product names.
- **Remediation**: Introduce variant modeling or structured attribute support in product management.

### Issue 7: Hardcoded Chart Fallback in Operations Dashboard
- **Location**: `admin/src/pages/DashboardPage.tsx` (Lines 78-86)
- **Impact**: If backend analytics return empty performance arrays, the UI renders placeholder `Day 1` through `Day 7` points with 0 values rather than a clean, contextual empty state.
- **Remediation**: Replace fallback data with an informative empty state component indicating insufficient historical transaction data for the selected range.

### Issue 8: Payment Transactions Audit Lacks Deep Inspection & Refund Linkage
- **Location**: `admin/src/pages/PaymentsPage.tsx`
- **Impact**: The payments ledger displays a flat list of transactions without a slide-over detail drawer, order cross-referencing, or direct refund action triggers.
- **Remediation**: Add a payment detail modal with gateway payload inspection and a "Trigger Refund" button gated by finance permissions.

### Issue 9: Payout Settlements Lack Provider Integration or Failure Handling
- **Location**: `admin/src/pages/PayoutsPage.tsx`, `server/admin-routes.mjs`
- **Impact**: Settlements are processed as simple manual reference logs without payout status tracking (e.g., pending, processing, completed, failed) or automated retry mechanisms.
- **Remediation**: Add settlement status tracking, UTR verification, and failed payout retry workflows.

### Issue 10: Reports Center Missing Financial Reconciliation & Tax Exports
- **Location**: `admin/src/pages/ReportsPage.tsx`
- **Impact**: Only 4 generic CSV export types (sales, orders, sellers, inventory) are available. GST/tax reconciliation reports, platform fee statements, and customer refund summaries are absent.
- **Remediation**: Add financial reconciliation and tax export options to `ReportsPage.tsx`.
