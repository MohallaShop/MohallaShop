# MohallaShop — Product Requirements Document (PRD)

Version 1.0 · 25 Nov 2026 · Status: working document

## 1. Problem

Neighbourhood shops are reachable mostly by phone or walk-in. Customers cannot reliably see what is open, what is in stock, the price, or whether anyone can deliver it quickly. Shop owners have no simple order queue; riders have no reliable trip list.

## 2. Product vision

A single local marketplace where a resident can order daily essentials from a nearby verified shop and receive them in ~15–30 minutes, while the shop owner and rider each get a purpose-built portal for their side of the same order.

## 3. Target users

- **Customer** — household shopper, mobile-first, low patience for slow pages.
- **Seller** — kirana/grocery owner, manages catalogue and orders from a phone or desktop.
- **Rider** — delivery partner who needs clear pickup/drop instructions and earnings.
- **Admin** — platform operator who approves sellers, watches metrics and resolves disputes.

## 4. Product scope (MVP)

| Area | Included | Not included |
|---|---|---|
| Discovery | Home, shops, categories, search, offers, product detail | National catalogue, third-party sellers |
| Cart & checkout | Guest cart, sign-in merge, addresses, UPI/card/COD, wallet | EMI, coupons engine, gift cards |
| Fulfilment | Order placement, seller acceptance, rider assignment, live tracking, delivery OTP | Multi-warehouse routing, drone delivery |
| After-sale | Cancel, failed delivery, return to seller, notifications | Automated refunds, insurance claims |
| Portals | Seller, rider, admin with role-based access | Native apps, seller mobile SDK |

## 5. Key user journeys

1. **Guest → order** — open home → browse shops/categories → add items → sign in with OTP → choose address → pay (UPI/card/COD) → see confirmation → track.
2. **Seller** — log in → see incoming order → accept → mark packed → hand to rider.
3. **Rider** — go online → accept trip → collect pickup OTP → deliver with drop OTP → see earnings.
4. **Admin** — review seller onboarding → monitor dashboard/audit → adjust categories/offers → run SEO checks.

## 6. Experience requirements

- Mobile-first layouts with a persistent category bar and bottom navigation.
- Page changes must feel immediate; scroll position is remembered per view.
- Errors are plain language (for example "Live stores are taking longer than usual. Retrying…"), never raw exception text.
- One bounded automatic retry for a failed shop list request; no infinite spinners or polling.
- Images render correctly; no broken thumbnails on the home page.

## 7. Success metrics

| Metric | Target | Current evidence |
|---|---|---|
| Home transferred bytes | < 1.5 MB | 1.16 MB after WebP conversion (local build) |
| Cold home DCL / load | < 1 s / < 1.5 s | 467 ms / 615 ms (local preview) |
| `/api/shops` response | < 100 ms | 7–48 ms (isolated local API) |
| Warm navigation | 100–200 ms | ~813 ms before scroll cleanup; re-measure pending |
| Broken images | 0 | 3 fixed; 5 other pre-existing refs still missing |
| Production parity | 100% before Express removal | Not verified |

## 8. Delivery status

- Shipped: four-frontend split, shared contracts, mojibake fix, React dedupe, WebP assets, SQLite indexes, local duplicate-fetch removal, timeout normalisation, broken-image fixes.
- In progress: backend consolidation, production performance measurement, CSS splitting.
- Blocked: destructive integration tests (no disposable DB), authenticated production metrics (access gate), gateway-log verification of external endpoints.

## 9. Dependencies and risks

- Supabase Postgres/Edge Functions and Vercel hosting are required for production.
- Removing Express before parity is proven risks diverging local and production behaviour.
- WebP requires a modern browser; originals remain available.
- CSS bundles are still ~198 KB gzip; splitting needs visual regression coverage.

## 10. Out of scope for this release

Full rewrite, redesign, feature expansion, deployment, production data writes, and any destructive database operation.
