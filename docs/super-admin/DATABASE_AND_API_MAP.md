# MohallaShop Super Admin — Database and API Map

This document details the database schemas, table relationships, foreign key constraints, and REST API endpoints serving the MohallaShop Super Admin Control Center.

## Database Architecture
- **Primary Runtime (Local / Node.js)**: SQLite 3 via `node:sqlite` DatabaseSync at `data/mohallamart.sqlite`.
- **Primary Cloud Backend**: Supabase PostgreSQL (`https://egljvstltzqjqiwythaz.supabase.co`).
- **Synchronized Writes**: Core order and catalog operations are executed synchronously on SQLite and mirrored to Supabase when service-role credentials or client tokens are present.

---

## Database Table Catalog

| Table Name | Primary Key | Key Foreign Keys | Purpose |
|---|---|---|---|
| `admin_users` | `id` (INTEGER) | None | System administrators, credentials, roles, and last login timestamps. |
| `admin_roles` | `id` (INTEGER) | None | Role definitions and JSON arrays of granted permissions. |
| `admin_audit_logs` | `id` (INTEGER) | `admin_id` → `admin_users(id)` | Immutable ledger of administrative actions, before/after states, reasons. |
| `admin_support_tickets` | `id` (INTEGER) | None | Customer & merchant support inquiries, priority, status, and staff notes. |
| `admin_notifications` | `id` (INTEGER) | None | Operational alerts (new merchant KYC, low stock alerts, disputes). |
| `platform_settings` | `key` (TEXT) | None | Global key-value configurations (commission rates, delivery fees, maintenance mode). |
| `users` | `id` (INTEGER) | None | Registered customer profiles, phone numbers, emails, and wallet balances. |
| `addresses` | `id` (INTEGER) | `user_id` → `users(id)` | Customer delivery addresses with street, area, city, pincode, coordinates. |
| `shops` | `id` (INTEGER) | None | Store listings, categories, ratings, addresses, and operating status (`is_open`). |
| `sellers` | `id` (INTEGER) | None | Merchant business entities, KYC verification status, store associations. |
| `seller_documents` | `id` (INTEGER) | `seller_id` → `sellers(id)` | KYC compliance documents (Aadhaar, PAN, Bank Passbook, Shop Front). |
| `seller_otps` | `mobile` (TEXT) | None | Transient OTP tokens and rate limiting for merchant portal authentication. |
| `products` | `id` (INTEGER) | `shop_id` → `shops(id)` | Marketplace product catalog, prices, MRPs, images, stock quantities. |
| `cart_items` | `id` (INTEGER) | `user_id` → `users(id)` | Customer shopping cart sessions. |
| `orders` | `id` (INTEGER) | `user_id` → `users(id)` | Orders placed, order numbers, pricing totals, fulfillment statuses. |
| `order_items` | `id` (INTEGER) | `order_id` → `orders(id)` | Line items snapshotting product, unit price, quantity, and shop. |
| `payments` | `id` (INTEGER) | `order_id` → `orders(id)` | Payment transaction records, gateway references, and settlement statuses. |
| `deliveries` | `id` (INTEGER) | `order_id` → `orders(id)` | Fulfillment delivery assignments, tracking numbers, and delivery status. |
| `order_tracking` | `id` (INTEGER) | `order_id` → `orders(id)` | Sequential status history logs for customer-facing order timelines. |
| `offers` | `id` (INTEGER) | None | Promotional discount codes, rules, percentage/flat discounts, expiry limits. |
| `reviews` | `id` (INTEGER) | `shop_id` → `shops(id)` | Customer ratings and reviews for shops and items. |
| `admin_categories` | `id` (INTEGER) | None | Curated marketplace category taxonomy with icons and display ordering. |
| `wallet_transactions` | `id` (INTEGER) | `user_id` → `users(id)` | Customer wallet balance credits, debits, and promotional cashback. |
| `email_otps` | `email` (TEXT) | None | Email verification OTP records with expiry and attempt throttling. |

---

## Admin REST API Endpoint Registry

All administrative endpoints require an `Authorization: Bearer <token>` header containing a valid admin session token (except `/api/admin/auth/login`).

### 1. Authentication & Session
- `POST /api/admin/auth/login`
  - **Body**: `{ identifier: string, password: string }`
  - **Response**: `{ success: true, token: string, user: AdminUser }`
- `GET /api/admin/auth/me`
  - **Response**: `{ success: true, user: AdminUser, permissions: string[] }`
- `POST /api/admin/auth/logout`
  - **Response**: `{ success: true }`

### 2. Operations Dashboard
- `GET /api/admin/dashboard?range=today|7d|30d|90d`
  - **Response**: `{ kpis, operationalAttention, performance, topSellers, topProducts, topCategories, recentOrders, recentActivity }`

### 3. Merchant & Seller Management
- `GET /api/admin/sellers?search=&status=&category=&page=1&limit=15`
  - **Response**: `{ sellers: AdminSeller[], total: number, page: number, totalPages: number }`
- `GET /api/admin/sellers/:id`
  - **Response**: `{ seller: AdminSeller, documents: SellerDocument[], products: Product[], recentOrders: Order[], auditLogs: AuditLog[] }`
- `POST /api/admin/sellers/:id/status`
  - **Body**: `{ status: "approved" | "rejected" | "changes_requested" | "suspended" | "active", reason?: string }`
- `POST /api/admin/sellers/:id/documents/:docId/status`
  - **Body**: `{ status: "approved" | "rejected" | "replacement_requested", rejection_reason?: string }`

### 4. Product Catalog & Inventory
- `GET /api/admin/products?search=&category=&status=&stock=&page=1&limit=15`
  - **Response**: `{ products: AdminProduct[], total: number }`
- `POST /api/admin/products/:id/status`
  - **Body**: `{ status: "published" | "unpublished" | "rejected" | "archived", reason?: string }`
- `POST /api/admin/products/:id` (Update price / stock)
  - **Body**: `{ price?: number, stock?: number }`
- `GET /api/admin/inventory?search=&stock=&category=`
  - **Response**: `{ inventory: InventoryItem[] }`
- `POST /api/admin/inventory/:id/adjust`
  - **Body**: `{ adjustment: number, reason: string }`

### 5. Categories Taxonomy
- `GET /api/admin/categories`
  - **Response**: `{ categories: AdminCategory[] }`
- `POST /api/admin/categories`
  - **Body**: `{ name: string, slug?: string, icon?: string, sort_order?: number }`
- `PUT /api/admin/categories/:id`
  - **Body**: `{ name?: string, slug?: string, icon?: string, sort_order?: number, status?: string }`
- `DELETE /api/admin/categories/:id`
  - **Response**: `{ success: true, message: string }`

### 6. Orders & Fulfillment
- `GET /api/admin/orders?search=&status=&payment_status=&page=1&limit=15`
  - **Response**: `{ orders: AdminOrder[], total: number }`
- `GET /api/admin/orders/:id`
  - **Response**: `{ order: AdminOrder, items: OrderItem[], payments: Payment[], customerAddress: Address, auditLogs: AuditLog[] }`
- `POST /api/admin/orders/:id/status`
  - **Body**: `{ order_status?: string, delivery_status?: string, reason?: string }`

### 7. Customers
- `GET /api/admin/customers?search=&page=1&limit=15`
  - **Response**: `{ customers: AdminCustomer[], total: number }`
- `GET /api/admin/customers/:id`
  - **Response**: `{ customer: AdminCustomer, addresses: Address[], orders: Order[], transactions: WalletTx[] }`

### 8. Finance, Payments & Payouts
- `GET /api/admin/payments`
  - **Response**: `{ payments: AdminPayment[] }`
- `GET /api/admin/payouts`
  - **Response**: `{ payouts: AdminPayout[] }`
- `POST /api/admin/payouts/:sellerId/process`
  - **Body**: `{ amount: number, referenceNumber: string, notes?: string }`

### 9. Governance, RBAC & Audit
- `GET /api/admin/users`
  - **Response**: `{ users: AdminUser[] }`
- `POST /api/admin/users`
  - **Body**: `{ username: string, email: string, password: string, name: string, role: string }`
- `PUT /api/admin/users/:id`
  - **Body**: `{ status?: "active" | "suspended", role?: string }`
- `GET /api/admin/roles`
  - **Response**: `{ roles: AdminRole[] }`
- `GET /api/admin/audit-logs?action=&target_type=&page=1&limit=20`
  - **Response**: `{ logs: AuditLog[], total: number }`
- `GET /api/admin/settings`
  - **Response**: `{ settings: PlatformSetting[] }`
- `POST /api/admin/settings`
  - **Body**: `{ key: string, value: string }`
