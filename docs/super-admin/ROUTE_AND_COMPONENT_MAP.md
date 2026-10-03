# MohallaShop Super Admin — Route and Component Map

This document catalogs all client-side routes, layouts, pages, and components powering the MohallaShop Super Admin Control Center.

## Routing Architecture
The Super Admin is accessible via two entry mechanisms:
1. **Embedded Sub-Router**: Within the primary application at `/admin` (or any `admin.*` subdomain), managed via `src/components/admin/AdminPortalApp.tsx` and custom URL history synchronization in `admin/src/App.tsx`.
2. **Standalone Administrative Dev Server**: Running on `http://localhost:8448` via `admin/vite.config.ts`.

---

## Route & Page Component Registry

| Route Path | Page Component | File Location | Required Permission | Primary Operational Function |
|---|---|---|---|---|
| `/admin/login` | `LoginPage` | `admin/src/pages/LoginPage.tsx` | *Public* | Secure administrator authentication via username/email and password. |
| `/admin/dashboard` | `DashboardPage` | `admin/src/pages/DashboardPage.tsx` | `dashboard.view` | Operational KPIs, attention queue, sales curves, and live marketplace activity. |
| `/admin/sellers` | `SellersPage` | `admin/src/pages/SellersPage.tsx` | `sellers.view` | Seller directory, onboarding KYC approvals, document reviews, and suspension controls. |
| `/admin/products` | `ProductsPage` | `admin/src/pages/ProductsPage.tsx` | `products.view` | Product catalog, pricing overrides, publication status, and inventory updates. |
| `/admin/categories` | `CategoriesPage` | `admin/src/pages/CategoriesPage.tsx` | `categories.view` | Taxonomy hierarchy, category slugs, ordering, and icon mapping. |
| `/admin/inventory` | `InventoryPage` | `admin/src/pages/InventoryPage.tsx` | `inventory.view` | Real-time stock monitor, low-stock alerts, and manual inventory adjustments. |
| `/admin/orders` | `OrdersPage` | `admin/src/pages/OrdersPage.tsx` | `orders.view` | Central order monitor, fulfillment lifecycle tracking, and cancellation overrides. |
| `/admin/customers` | `CustomersPage` | `admin/src/pages/CustomersPage.tsx` | `customers.view` | Customer directory, 360 profile drawer, order history, and saved address inspection. |
| `/admin/delivery` | `DeliveryPage` *(Planned)* | `admin/src/pages/DeliveryPage.tsx` | `delivery.view` | Service areas, serviceable pincodes, delivery fees, and fleet assignment. |
| `/admin/offers` | `OffersPage` | `admin/src/pages/OffersPage.tsx` | `offers.view` | Coupon code generation, discount rules, expiry timers, and campaign monitoring. |
| `/admin/reviews` | `ReviewsPage` | `admin/src/pages/ReviewsPage.tsx` | `reviews.view` | Customer feedback moderation, ratings inspection, and review visibility toggles. |
| `/admin/payments` | `PaymentsPage` | `admin/src/pages/PaymentsPage.tsx` | `payments.view` | Transaction audit ledger, payment method breakdowns, and settlement volume tracking. |
| `/admin/payouts` | `PayoutsPage` | `admin/src/pages/PayoutsPage.tsx` | `payouts.view` | Merchant commission withholding, net disburse calculations, and NEFT/UTR logging. |
| `/admin/analytics` | `AnalyticsPage` | `admin/src/pages/AnalyticsPage.tsx` | `reports.view` | Gross volume, basket size, AOV trends, and daily sales histograms. |
| `/admin/reports` | `ReportsPage` | `admin/src/pages/ReportsPage.tsx` | `reports.export` | Preview and download CSV reports for accounting, tax, and inventory reconciliation. |
| `/admin/support` | `SupportPage` | `admin/src/pages/SupportPage.tsx` | `support.view` | Dispute resolution desk, ticket priority escalation, and internal staff notes. |
| `/admin/notifications` | `NotificationsPage` | `admin/src/pages/NotificationsPage.tsx` | `notifications.view` | Operational alerts, seller KYC submissions, and low-stock notification center. |
| `/admin/admins` | `AdminUsersPage` | `admin/src/pages/AdminUsersPage.tsx` | `admins.view` | Internal staff provisioning, status toggles, and RBAC assignment. |
| `/admin/roles` | `RolesPage` | `admin/src/pages/RolesPage.tsx` | `roles.view` | System roles inspection, permission matrix viewer, and security scope definitions. |
| `/admin/audit` | `AuditLogsPage` | `admin/src/pages/AuditLogsPage.tsx` | `audit.view` | Immutable audit trail recording administrative decisions and operational actions. |
| `/admin/settings` | `SettingsPage` | `admin/src/pages/SettingsPage.tsx` | `settings.view` | Platform-wide operational thresholds, commission percentages, and support contacts. |

---

## Layout and Shared Primitives

```
admin/src/
├── components/
│   ├── AdminLayout.tsx         # Main responsive shell containing Sidebar, Header, and content viewport
│   ├── Sidebar.tsx             # Desktop collapsible sidebar with purple branded theme and badge counts
│   ├── MobileSidebar.tsx       # Off-canvas navigation drawer for mobile and tablet screens
│   ├── Header.tsx              # Top bar with breadcrumbs, command search trigger, notifications, and profile menu
│   ├── DataTable.tsx           # High-density server-side paginated data table with mobile card fallback
│   ├── FilterBar.tsx           # Unified search input, dropdown filter chips, and clear actions
│   ├── KpiCard.tsx             # Metric card displaying primary KPI, trends, and descriptive subtitles
│   ├── Drawer.tsx              # Slide-over panel for 360-degree entity inspection
│   ├── ConfirmDialog.tsx       # Safety confirmation modal requiring mandatory reason for destructive operations
│   ├── StatusBadge.tsx         # Color-coded badge matching entity lifecycle states (active, pending, suspended, etc.)
│   ├── GlobalSearchModal.tsx   # Keyboard-driven command search (Ctrl+K / Cmd+K)
│   └── PermissionGate.tsx      # Declarative RBAC gate hiding UI or rendering permission denied screens
├── context/
│   ├── AdminAuthContext.tsx    # Manages user token, permissions, role caching, and login/logout lifecycle
│   ├── ThemeContext.tsx        # Manages light, dark, and system theme preferences
│   └── ToastContext.tsx        # Floating notification banners (success, error, warning, info)
└── lib/
    ├── adminApi.ts             # Typed HTTP client making authenticated requests to /api/admin/*
    └── permissions.ts          # RBAC definitions, role hierarchies, and permission checking logic
```
