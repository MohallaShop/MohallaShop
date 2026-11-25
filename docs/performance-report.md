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
