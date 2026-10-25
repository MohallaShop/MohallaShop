# MohallaShop REST API (v1) Documentation

All endpoints are hosted under `/api/v1` (with backward-compatible aliases under `/api`).

## Authentication & OTP
- `POST /api/v1/auth/otp/guard`
  - Body: `{ email?: string, mobile?: string, action: "send" | "fail" }`
  - Enforces 60-second cooldown on resends (`429 Too Many Requests` + `Retry-After: 60`).
  - Enforces 3-attempt lockout for 15 minutes (`429 Too Many Requests` + `{ locked: true }`).

## Marketplace Shops & Catalog
- `GET /api/v1/shops`
  - Query: `?category=...&all=true`
  - Returns: `{ success: true, data: { shops: Shop[] } }`
- `GET /api/v1/products`
  - Query: `?shopId=...&category=...`
  - Returns: `{ success: true, data: { products: ProductItem[] } }`

## Shopping Cart
- `GET /api/v1/cart?sessionId=...&userId=...`
  - Returns normalized merged cart items.
- `POST /api/v1/cart`
  - Body: `{ item: CartItem, userId?: number, sessionId: string, qty: number }`

## Customer Orders
- `POST /api/v1/orders`
  - Creates a new order with payment method (`cod` | `phonepe_upi`), items, and address snapshot.
- `GET /api/v1/orders/:orderNumber/track`
  - Returns live tracking stepper and rider coordinates.

## Merchant (Seller) Portal
- `POST /api/v1/seller/auth/login`
- `GET /api/v1/seller/products`
- `PUT /api/v1/seller/products/:id` (Enforces cross-shop IDOR store ownership check)
- `DELETE /api/v1/seller/products/:id`

## Delivery Partner (Rider) Fleet
- `POST /api/v1/rider/auth/login`
- `POST /api/v1/rider/orders/:orderId/accept`
- `POST /api/v1/rider/orders/:orderId/complete` (Requires 4-digit customer delivery OTP)

## Administrative Control Center
- `POST /api/v1/admin/auth/login`
- `GET /api/v1/admin/dashboard` (Requires Bearer token)
- `POST /api/v1/admin/sellers/:id/approve`
- `POST /api/v1/admin/seo/inspect-url` (Google Search Console URL inspection)
