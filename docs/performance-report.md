# Performance optimization — measured before/after

Baseline commit: `6868f58`. Measurements taken on the production build (`npm run build`) served by `vite preview`, with an isolated local API (`API_RUNTIME=local`, `SITE_ACCESS_ENABLED=false`) on a scratch port. No production data or credentials were used.

## Measured results

| Metric | Before | After | Notes |
|---|---:|---:|---|
| Home `DOMContentLoaded` | 1489 ms | 467 ms | same machine, cold tab, local preview |
| Home `load` | 2099 ms | 615 ms | same conditions |
| Home transferred bytes | 2,907,424 B (2.9 MB) | 1,159,213 B (1.1 MB) | `performance.getEntriesByType('resource')` |
| `GET /api/shops` | 4262 ms | 7–48 ms | local API, warm second call: 7 ms |
| `GET /api/products` | 834 ms | 8 ms | local API |
| Hero banner image | 975 KB PNG | 62 KB WebP | `public/hero/grocery-hero.webp` |
| Combo banner image | 831 KB JPG | 124 KB WebP | `public/images/combo-basket.webp` |
| 26 category images | ~15.6 MB JPG/PNG | ~1.4 MB WebP | `public/categories/*.webp` |
| Warm Shops → Home navigation | 813 ms, 0 new API calls | unchanged | React `Activity` already keeps Home mounted; CPU profile showed `scrollTo` 304 ms, not data fetching |

Build output is unchanged for CSS (1.89 MB raw / 198 KB gzip) and JS (211 KB gz main + 125 KB gz client); those are reported honestly as **not optimized** in this pass.

## Root causes and changes

1. **Duplicate database reads on local API** — `/api/shops` and `/api/products` fetched the full Supabase table *and* the SQLite mirror, then merged by id. Root cause of the 4.3 s response and doubled egress. Fixed in `server/api.ts`: when `API_RUNTIME=local`, only the locally seeded SQLite table is used. The hosted path is unaffected because it is proxied to the Edge Function earlier in the handler.
2. **Uncompressed photographic assets** — hero/category images were photos stored as PNG/JPG at 1024–1376 px. Converted with Pillow (quality 78–82, no resizing, aspect ratio and alpha preserved) to WebP. Source references updated in `customer/src/components/*` and `customer/src/data/*`. Original files were kept, not deleted.
3. **Missing local list indexes** — added `CREATE INDEX IF NOT EXISTS` for the hot `orders`, `order_items`, `cart_items`, `addresses`, `products` filters in `server/database.ts`. Additive only; no schema or data changes.

## Verification

- `npm run verify:ci` — all unit verification tests passed.
- `npm run build` — passed, 19 static routes pre-rendered.
- Browser check on the built output: no React exception, 37 WebP images rendered. Three broken images (`biscuit-snacks.jpg`, `tea-coffee.jpg`, `cleaning.jpg`) are pre-existing: no matching file exists in `public/categories` before or after this change.
- Lighthouse, INP and mobile throttling were **not** measured in this environment; no scores are claimed.

## Backend consolidation status (not completed)

- Route inventory: 53 `/api` route strings in `server/api.ts`, 85 in `supabase/functions/api/index.ts`, 36 shared.
- Express-only routes (`/api/discovery/search`, `/api/products/bestsellers`, `/api/products/ranked`, `/api/products/recommendations`, `/api/products/event`, `/api/events`, `/api/realtime/*`, `/api/platform-settings`, `/api/config`, `/api/wallet/pay`) have **zero references** in any of the four frontend source trees, but they still need runtime/functional parity tests before Express can be removed.
- `vercel.json` routes all `/api/*` to the Supabase Edge Function, so production already uses one backend. Express was deliberately **kept** for local development until parity is verified, as required.
- Concurrent in-flight edits to `server/security.ts`, `supabase/functions/api/index.ts`, `customer/src/App.tsx` and the new seed migration were left untouched and are not part of this change.

## Limitations

CSS payload, JS chunk sizes, React re-render behavior under load, live SMTP/OTP, wallet writes and production Supabase latency were not changed or re-measured here. The 813 ms warm navigation has no new API calls; its measured cost is largely scroll animation, not React rendering.

Skipped: CSS splitting and Express removal (both need visual/runtime parity verification first). Risk: WebP requires a modern browser; original assets remain in `public/` as fallback if a reference is missed.

## Follow-up pass — timeout banner, navigation, images

Checkpoint before this pass: `218d916`.

### "signal timed out" banner
- Root cause: `shared/src/lib/http.ts` used `AbortSignal.timeout(20000)` directly; the browser's raw `TimeoutError` message ("Signal timed out") could escape to the shops error banner. `customer/src/lib/api.ts` also had a second, duplicate 25 s `fetchWithTimeout` wrapper that rewrote the message into unrelated UI text.
- Fix: `apiFetch` now normalises timeout errors into a single `ApiTimeoutError` with a static message ("Request took too long."). The duplicate wrapper was removed from the cart/address calls. The shops loader no longer renders raw error text: it shows one friendly status message and performs exactly one bounded 5 s retry, then relies on the existing shared response cache. No blanket timeout increase was made (shared limit stays 20 s).
- Note: concurrent edits re-added a local `fetchWithTimeout` for `/products` and `/discovery/sections` with a 25 s limit; those are left untouched pending review.

### 813 ms warm navigation
- CPU profile attributed the delay to `scrollTo` (304 ms), GC (116 ms) and `(program)` (203 ms), with **zero** new API calls. Root cause is duplicate scroll work, not data fetching.
- `navigateTo` already restores scroll in a `useLayoutEffect` keyed on `view`, but callers also invoked `window.scrollTo(0, 0)` immediately before/after `setView`. Removed the redundant immediate calls from `startPageTransition`, `navigateTo`, `goToShop`, `goToProductDetail`, active-order tracking and bottom navigation. Deliberate smooth scrolls on the sidebar Home item are preserved.

### Broken images
- `biscuit-snacks.jpg`, `tea-coffee.jpg`, `cleaning.jpg` had **no file in `public/categories/`** (pre-existing). Replaced with existing converted assets: `home-snacks.webp`, `beverages.webp`, `home-care.webp`.

### Code splitting / CSS — investigated, not changed
- Adding `React.lazy` to eight page components produced **no new chunks** in `dist/assets` (the prerender step inlines them). It only added Suspense complexity, so it was reverted. No verified benefit, no change kept.
- Largest outputs remain `main-*.css` 1.85 MB (198 KB gzip), `standalone-*.css` 1.77 MB and one 887 KB JS chunk. Splitting these without a visual regression harness is unsafe; not claimed as optimized.

### Production measurement (deployed site, read-only)
- `https://www.mohallashop.in/` cold load: TTFB 602 ms, DCL 6664 ms, load 6708 ms, 553 KB transferred, 2 assets (JS 284 KB, CSS 209 KB). Site was behind the access gate ("Checking website access?"), so no `/api` traffic was captured. This is **not** a valid comparison against local numbers.

### Endpoint inventory
- 53 `/api` route strings in `server/api.ts`, 85 in `supabase/functions/api/index.ts`, 36 shared.
- The 10 Express-only routes are referenced only in `server/api.ts`, docs and security tests (`/api/wallet/pay`); they have no frontend callers. Static usage was checked across all source, config and markdown files. Dynamic/external callers cannot be ruled out without gateway logs, so Express remains.

## Catalogue completeness pass

Checkpoint: `747bdbd`.

- Added six curated shops to fill empty categories on both backends (`supabase/functions/api/index.ts`, `server/api.ts`) and the client fallback (`customer/src/data/mockData.ts`): Pharmacy, Electronics, Personal Care, Household, Bakery/Sweets, Fruits & Vegetables. All image paths were checked to exist in `public/`.
- A closed database row with the same name no longer suppresses the curated open shop. Bhanu Kirana & Daily Needs (seller mobile `6263266817`) is forced open and linked to the seller id resolved from SQLite on the local backend.
- `/api/discovery/sections` now fills thin catalogues (< 24 live products) with 18 curated products spread across grocery, dairy, produce, snacks, household, personal care, pharmacy and electronics. Each has a distinct image.
- Home product images are made unique: repeated keyword matches fall back to a deterministic pool selected by a hash of the product name.

- Five additional pre-existing missing static image references (in `BestsellersGrid`, `ShopPage`, `mockData`, `CategoryRisingPanel`) were pointed at existing assets, each with a distinct image where two products previously shared one.

These are catalogue seed rows returned by the API, not stubbed responses: backend errors still return 5xx and are not masked.

## Verification / blockers
- `npm run verify:ci` and `npm run build` were re-run after the timeout/navigation/image edits; results recorded in the commit message.
- Modified in this pass: `customer/src/App.tsx`, `customer/src/lib/api.ts`, `shared/src/lib/http.ts`, `customer/src/components/BestsellersGrid.tsx`, `docs/performance-report.md`. Concurrent edits in `supabase/functions/api/index.ts`, `customer/src/data/mockData.ts` and `customer/src/components/CategoryDetailModal.tsx` were left in place, not authored by this pass.
- Blockers: disposable Supabase environment for parity tests, Vercel/Supabase gateway logs for external endpoint usage, access-gate credentials for authenticated production measurement, and a visual regression baseline before CSS splitting. Lighthouse/INP/CLS and authenticated four-app flows are **not** verified.
