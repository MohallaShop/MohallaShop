# MohallaMart — QA, Responsive UI, Accessibility & Performance Audit (Phases 9–13)

**Audit date:** 2026-09-16  
**Scope:** Audit only. No application code, CSS, assets, configuration, data, or tests were changed.  
**Method:** Static code/CSS/build-output inspection. Findings labelled **CODE INSPECTION** require manual browser/device confirmation for visual impact.

## Checklist

- [x] Home, shops, products, location, cart, profile/logout module paths and states
- [x] Client route parsing, deep-link behavior, unauthenticated routes, invalid fallback, deployment/rewrite files
- [x] Responsive review of major pages and BottomNavBar, CartBar, CheckoutPage, PaymentPage, DeliveryLocationMap
- [x] Semantics, labels, keyboard access, modal behavior and touch-target code inspection
- [x] Static performance review: bundle/asset loading, image loading, effects, API calls and cleanup

## 1. Phase 9 — application modules

### Module status summary

| Module | Static result |
|---|---|
| Home | Uses static in-module categories, shops and deals; no catalog API loading/error state exists because the rendered home catalog is not fetched. Category/shop interactions are present. See MOD-01 for incorrect empty-filter behavior. |
| Shops | All-shops has a search/category filter; shop detail requires in-memory `activeShop`, so it has no deep-linkable/loading/error state. See ROUTE-02. |
| Products | Product image has a lazy/error fallback; add/remove controls exist. Stock is defined in the shared type but is not used to disable or limit add-to-cart in `ProductCard`. |
| Location | Permission unsupported/denied paths update a status and interactive denial shows an alert. Current address persistence exists. See MOD-02 for automatic permission prompting and A11Y-02 for modal keyboard issues. |
| Cart | LocalStorage persistence and empty state are present. Address loading state is present; API failure only logs to console and does not render an error/retry state. See MOD-03. |
| Profile/logout | User/profile display and Supabase sign-out are implemented. The password-update behavior is reported in Phase 4–8; profile-only routing is not protected (ROUTE-03). |

### MOD-01 — MEDIUM — A no-match category filter displays all shops instead of an empty state

**Evidence:** [`src/components/HomeSections.tsx`](src/components/HomeSections.tsx:148):

```tsx
// Fallback to all shops if no match
const displayShops = filteredShops.length > 0 ? filteredShops : shops;
```

**Impact:** a selected category with zero matching shops silently shows unrelated shops. The home module has no “no shops in this category” empty state.

---

### MOD-02 — LOW — Geolocation permission is requested automatically on every app mount

**Evidence:** [`src/App.tsx`](src/App.tsx:4714):

```tsx
useEffect(() => {
  requestLocation(false);
}, [requestLocation]);
```

`requestLocation` calls `navigator.geolocation.getCurrentPosition` at [4687](src/App.tsx:4687), including in the non-interactive path.

**Impact:** browser permission may be requested before a user expressly chooses location. This can reduce trust and makes denial behavior an initial-load concern. Actual browser prompt behavior is **NEEDS MANUAL BROWSER TEST**.

---

### MOD-03 — MEDIUM — Cart/checkout address load failures have no user-visible error or retry state

**Evidence:** [`src/components/CartPage.tsx`](src/components/CartPage.tsx:127):

```tsx
try {
  const fetched = await apiFetchAddresses(user.id);
  setAddresses(fetched);
  ...
} catch (err) {
  console.error("Failed to load saved addresses:", err);
} finally {
  setLoadingAddresses(false);
}
```

Checkout has the same console-only catch at [`src/components/CheckoutPage.tsx`](src/components/CheckoutPage.tsx:100).

**Impact:** on an address API failure, loading stops but the UI represents the result as an empty/no-address flow rather than an error with retry, which can mislead customers and block checkout progression.

---

### MOD-04 — MEDIUM — Product stock is not enforced by the rendered product controls

**Evidence:** `ProductItem` exposes optional stock in [`src/types/index.ts`](src/types/index.ts:104), but [`src/components/ProductCard.tsx`](src/components/ProductCard.tsx:43) renders ADD/quantity controls based only on `cartQty`; it never reads `product.stock`:

```tsx
{cartQty === 0 ? (
  <button onClick={(e) => onAdd({...}, e)}>ADD</button>
) : ( ... )}
```

**Impact:** zero/out-of-stock products are indistinguishable from available products and can be added from this UI. Stock enforcement in the order backend is also absent from the inspected client path.

## 2. Phase 10 — routing

### Route map found

The custom `history.pushState` router recognizes `/`, `/cart`, `/checkout`, `/payment`, `/all-shops`, `/search`, `/account`, `/orders`, `/orders/:id`, `/track-order/:id`, and `/order-success/:id` in [`src/App.tsx`](src/App.tsx:4961). Unknown paths fall back to the home view at [4991–4992](src/App.tsx:4991).

### ROUTE-01 — HIGH — No deployment/SPA rewrite configuration exists for client routes

**Evidence:** all routing is browser-side `pushState`/`popstate` ([`src/App.tsx`](src/App.tsx:4880), [4961–5000](src/App.tsx:4961)). Workspace-wide configuration discovery found no `vercel.json`, Netlify config, `_redirects`, Docker/hosting rewrite, or CI deployment file.

**Impact:** **CODE INSPECTION:** a production static host without an implicit SPA fallback will return server 404 on refresh/direct navigation to nested routes such as `/orders/:id`, `/track-order/:id`, and `/order-success/:id`, before React is loaded. Actual host behavior is **NEEDS MANUAL DEPLOYMENT TEST**.

---

### ROUTE-02 — MEDIUM — Shop detail has no URL route; it depends on volatile in-memory state

**Evidence:** shop rendering requires both the `shop` view and `activeShop`:

```tsx
{view === "shop" && activeShop && (
  <ShopPage shop={activeShop} ... />
)}
```

([`src/App.tsx`](src/App.tsx:5469)). The route parser has no shop-detail path case ([4963–4992](src/App.tsx:4963)).

**Impact:** a shop detail cannot be shared/refreshed/deep-linked. If the view is set to `shop` without state, the main content renders no shop page.

---

### ROUTE-03 — HIGH — Account/orders routes are not client-protected when logged out

**Evidence:** `goAccountPage` always navigates and does not check `user`:

```tsx
const goAccountPage = useCallback((section: AccountSection) => {
  setAccountSection(section);
  navigateTo("account", { section });
}, [navigateTo]);
```

([`src/App.tsx`](src/App.tsx:5027)). `/account` and `/orders` likewise set the account view directly ([`src/App.tsx`](src/App.tsx:4976)).

**Impact:** logged-out users can reach account/order UI directly rather than being redirected to login. Backend authorization risks are separately documented in Phase 4–8.

---

### ROUTE-04 — MEDIUM — Direct `/payment` can use a hard-coded fallback delivery address

**Evidence:** [`src/App.tsx`](src/App.tsx:5543):

```tsx
selectedAddress={
  selectedDeliveryAddress || {
    house: "Flat 402",
    street: "Station Road",
    area: "Mahavirpura",
    city: "Morena",
  }
}
```

**Impact:** when a cart is present but no selected address survives navigation/refresh, the payment screen receives a fabricated delivery address rather than forcing address selection. The cart-empty guard does not validate address presence ([4615–4622](src/App.tsx:4615)).

## 3. Phase 11 — responsive engineering

All findings in this section are **CODE INSPECTION — NEEDS MANUAL BROWSER TEST**. No viewport/device was rendered during this audit.

### RESP-01 — MEDIUM — Fixed checkout action bar can cover page content and conflicts with other mobile fixed bars

**Evidence:** Checkout uses a fixed bottom action bar ([`src/components/CheckoutPage.tsx`](src/components/CheckoutPage.tsx:449)):

```tsx
<div className="fixed bottom-0 left-0 right-0 z-40 ... pb-[max(0.75rem,env(safe-area-inset-bottom))]">
```

The app’s `main` only applies a generic `pb-2 sm:pb-3` for checkout/payment ([`src/App.tsx`](src/App.tsx:5376)), while `BottomNavBar` and `CartBar` independently use `z-40` fixed positioning ([`src/components/BottomNavBar.tsx`](src/components/BottomNavBar.tsx:163), [`src/components/CartBar.tsx`](src/components/CartBar.tsx:108)).

**Impact:** content near the bottom can be obscured and same-z-index stacking order becomes DOM-dependent. Safe-area padding protects the bar itself, not the scrollable page content.

---

### RESP-02 — LOW — Small fixed controls fall below 44×44px touch-target guidance

**Evidence:** Cart-bar dismiss is `w-7 h-7` (28px) on small screens ([`src/components/CartBar.tsx`](src/components/CartBar.tsx:198)); address/location modal close controls are `w-8 h-8` (32px) ([`src/components/SelectAddressModal.tsx`](src/components/SelectAddressModal.tsx:61), [`src/components/LocationModal.tsx`](src/components/LocationModal.tsx:235)); payment back is also `w-8 h-8` ([`src/components/PaymentPage.tsx`](src/components/PaymentPage.tsx:291)).

**Impact:** touch controls are visually/physically smaller than common 44px minimum target guidance, especially on mobile.

---

### RESP-03 — LOW — Horizontal-scroll category/filter rails have no visible scroll affordance

**Evidence:** home categories use `overflow-x-auto` while hiding scrollbars ([`src/components/HomeSections.tsx`](src/components/HomeSections.tsx:37)); all-shops filters do the same ([`src/components/AllShopsPage.tsx`](src/components/AllShopsPage.tsx:142)).

**Impact:** items may be discoverable only by horizontal swipe/trackpad; this is an intentional layout but needs device validation for discoverability and overflow containment.

### Component-specific review

- **BottomNavBar:** uses `max-w-md/md:max-w-xl`, safe-area padding, and mobile fixed placement; no hard overflow confirmed. Its effective touch height needs manual validation (RESP-02).
- **CartBar:** has responsive widths/truncation and offsets above the nav, but retains `z-40`, same as the nav/checkout bar (RESP-01) and a 28px close target (RESP-02).
- **CheckoutPage:** mobile single-column layout exists; its fixed bottom bar is the primary overlap risk (RESP-01).
- **PaymentPage:** uses `grid-cols-1` until `lg`, so no fixed-width overflow was confirmed. The 32px back control is a touch-target issue (RESP-02).
- **DeliveryLocationMap:** uses `w-full`, map cleanup, and bounded overlay controls; no fixed-width overflow confirmed from code. Map/tile rendering/gesture behavior is **NEEDS MANUAL BROWSER TEST**.

## 4. Phase 12 — accessibility

### A11Y-01 — HIGH — Saved-address rows are mouse-only clickable `div`s

**Evidence:** [`src/components/SelectAddressModal.tsx`](src/components/SelectAddressModal.tsx:122):

```tsx
<div
  key={addr.id}
  onClick={() => onSelectAddress(addr)}
  className="... cursor-pointer ..."
>
```

**Impact:** address selection is not keyboard focusable/operable, has no semantic button/radio role, and its selected state is not exposed to assistive technology.

---

### A11Y-02 — HIGH — Multiple modal/dialog implementations lack dialog semantics and focus trapping

**Evidence:** `SelectAddressModal` renders only fixed `div`s at [`src/components/SelectAddressModal.tsx`](src/components/SelectAddressModal.tsx:43) and has no `role="dialog"`, `aria-modal`, focus management, Escape handler, or focus restoration. `LocationModal` has an Escape listener ([`src/components/LocationModal.tsx`](src/components/LocationModal.tsx:86)) and initial focus, but its dialog root at [210](src/components/LocationModal.tsx:210) likewise lacks dialog semantics and a focus trap.

**Impact:** keyboard focus can move behind open modals, screen readers are not informed of modal context, and SelectAddressModal cannot be dismissed with Escape.

---

### A11Y-03 — MEDIUM — Payment-method amount control and floating cart surface are mouse-only interactive `div`s

**Evidence:** Checkout amount selector:

```tsx
<div onClick={handleAmountClick} className="cursor-pointer ..." ...>
```

([`src/components/CheckoutPage.tsx`](src/components/CheckoutPage.tsx:452)). Floating CartBar uses the same pattern ([`src/components/CartBar.tsx`](src/components/CartBar.tsx:119)).

**Impact:** keyboard users cannot activate these primary interactions unless they discover a nested button; the cart surface itself has no semantic/actionable control.

---

### A11Y-04 — MEDIUM — Product image click target is a non-semantic `div`

**Evidence:** [`src/components/ProductCard.tsx`](src/components/ProductCard.tsx:21):

```tsx
<div onClick={onImageClick} className={onImageClick ? "cursor-pointer" : ""}>
  <ProductCardImage ... />
</div>
```

**Impact:** when `onImageClick` is provided, product-image navigation is not reachable by keyboard and has no accessible name/role.

---

### A11Y-05 — LOW — Several search inputs rely on placeholders rather than programmatic labels

**Evidence:** All-shops search input has a placeholder but no associated `<label>` or `aria-label` ([`src/components/AllShopsPage.tsx`](src/components/AllShopsPage.tsx:124)); LocationModal’s input does the same ([`src/components/LocationModal.tsx`](src/components/LocationModal.tsx:251)).

**Impact:** placeholder text is not a durable accessible label and disappears during entry.

## 5. Phase 13 — performance

### PERF-01 — MEDIUM — Initial bundle is oversized and eagerly includes code that could be route-split

**Evidence:** the Phase 1 build produced one `index-*.js` bundle of **1,042.20 kB** (266.25 kB gzip) and Vite emitted its >500 kB warning. `App.tsx` statically imports CartPage, CheckoutPage, PaymentPage, order pages and map/address components; `DeliveryLocationMap.tsx` statically imports Leaflet at line 2.

**Impact:** users downloading the home page pay for checkout/payment/order/map code up front. Actual network/LCP impact is **NEEDS MANUAL BROWSER/NETWORK TEST**.

---

### PERF-02 — MEDIUM — Large branded raster assets are shipped as initial application assets

**Evidence:** `src/imports/mohalla_rider.png` is 702.3 KB, `mohalla_phone.png` 686.4 KB, and `mohalla_bg.jpg` 511.8 KB. They are statically imported by [`src/App.tsx`](src/App.tsx:4–6); build output includes all three assets.

**Impact:** roughly 1.9 MB of branded raster payload is associated with the initial app bundle/assets before product images. No modern responsive-image variants or route-delayed import is present in the inspected code.

---

### PERF-03 — LOW — Many non-product images lack explicit lazy loading

**Evidence:** product-card images correctly use `loading="lazy"` ([`src/components/ProductCardImage.tsx`](src/components/ProductCardImage.tsx:21)), but examples in listings/order views omit it: shop images in [`src/components/AllShopsPage.tsx`](src/components/AllShopsPage.tsx:177), search results at [`src/components/SearchPage.tsx`](src/components/SearchPage.tsx:191), and order items at [`src/components/OrderDetailsPage.tsx`](src/components/OrderDetailsPage.tsx:263).

**Impact:** offscreen images may compete with above-the-fold content. Browser lazy-load heuristics and actual viewport effect are **NEEDS MANUAL BROWSER TEST**.

### Positive cleanup observations

No confirmed timer/listener leak was found in the inspected core hooks: `useScrollDirection` removes its listener ([`src/hooks/useScrollDirection.ts`](src/hooks/useScrollDirection.ts:50)), `useCountdown` clears its interval ([`src/hooks/useCountdown.ts`](src/hooks/useCountdown.ts:6)), LocationModal cancels its debounce/fetch ([`src/components/LocationModal.tsx`](src/components/LocationModal.tsx:202)), and DeliveryLocationMap clears timers/removes Leaflet ([`src/components/DeliveryLocationMap.tsx`](src/components/DeliveryLocationMap.tsx:131)).

## Needs manual browser/deployment test

1. All route refresh/deep-link behavior on the actual deployed host, especially nested order/tracking/success routes.
2. Small-width (320/360px), standard mobile, tablet and desktop viewport overflow/overlap; fixed bars, safe areas, virtual keyboard and map gestures.
3. Keyboard-only traversal, focus order/trap/restoration, screen-reader announcements and contrast.
4. Real location permission prompts/denial/retry behavior across browsers and OSes.
5. Network waterfall, LCP/CLS/INP, image decode/loading and Leaflet tile performance on a throttled mobile connection.
