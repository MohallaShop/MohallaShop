# Graph Report - MohallaShop-Website  (2026-10-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1329 nodes · 3287 edges · 69 communities (57 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e09bdb7f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/App.tsx
- riderApi.ts
- HomeShowcases.tsx
- types/index.ts
- sellerApi.ts
- test_seo_audit.mjs
- SellerIcons.tsx
- StatusBadge
- admin.ts
- SellerPortalApp.tsx
- admin/src/App.tsx
- ref_react
- location.ts
- test_discovery_engine.mjs
- api.mjs
- AddToCartButton
- SellerProducts.tsx
- PaymentPage.tsx
- api/index.ts
- database.mjs
- ref_node_assert
- adminApi.ts
- SearchPage.tsx
- design_system.py
- AccountPages.tsx
- CartPage.tsx
- OrderDetailsPage.tsx
- SellerOrders.tsx
- api.ts
- ref_node_path
- DesignSystemGenerator
- admin-routes.mjs
- CartItem
- src/main.tsx
- seller.ts
- generate-sitemap.mjs
- OrderTrackingPage.tsx
- SellerInventory.tsx
- Seller
- productDiscoveryEngine.ts
- AdminPortalApp.tsx
- core.py
- export_sqlite_to_sql.mjs
- ShopPage.tsx
- test_seller_admin_fixes.mjs
- Shop
- IPaymentService
- _search_csv
- dev.mjs
- test_scroll_and_image_fixes.mjs
- HomeSections.tsx
- search.py
- test_shop_click_flow.mjs
- audit-test-suite.mjs
- test_address_flow.mjs
- rider-routes.mjs
- DashboardPage.tsx
- email-service.mjs
- AdminModuleErrorBoundary
- HomeCategoriesSection.tsx
- src/components/Sidebar.tsx
- download_images.mjs
- ModuleErrorBoundary
- run

## God Nodes (most connected - your core abstractions)
1. `App()` - 67 edges
2. `SellerPortalApp()` - 44 edges
3. `useToast()` - 43 edges
4. `App()` - 30 edges
5. `StatusBadge()` - 29 edges
6. `adminApi` - 25 edges
7. `CartItem` - 23 edges
8. `server` - 22 edges
9. `Seller` - 21 edges
10. `getHeaders()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `AdminPortalContainer()` --calls--> `AdminAuthProvider()`  [EXTRACTED]
  src/components/admin/AdminPortalApp.tsx → admin/src/context/AdminAuthContext.tsx
- `handleAdminRoutes()` --calls--> `generateAllSitemapsAndRobots()`  [EXTRACTED]
  server/admin-routes.mjs → scripts/generate-sitemap.mjs
- `SellerInventoryProps` --references--> `SellerProduct`  [EXTRACTED]
  src/components/seller/SellerInventory.tsx → src/types/seller.ts
- `SellerCustomersProps` --references--> `SellerOrder`  [EXTRACTED]
  src/components/seller/SellerCustomers.tsx → src/types/seller.ts
- `AdminPortalApp()` --calls--> `ThemeProvider()`  [EXTRACTED]
  src/components/admin/AdminPortalApp.tsx → admin/src/context/ThemeContext.tsx

## Import Cycles
- None detected.

## Communities (69 total, 12 thin omitted)

### Community 0 - "src/App.tsx"
Cohesion: 0.05
Nodes (50): App(), CATEGORY_CHIP_META, CookieConsentBanner(), createAuthToken(), getInitialSupabaseUser(), getStoredProfile(), hasPotentialAuthSession(), HeroBanner() (+42 more)

### Community 1 - "riderApi.ts"
Cohesion: 0.11
Nodes (52): RiderActiveDelivery(), RiderActiveDeliveryProps, RiderAuth(), RiderAuthProps, RiderDashboard(), RiderDashboardProps, RiderEarnings(), RiderEarningsProps (+44 more)

### Community 2 - "HomeShowcases.tsx"
Cohesion: 0.06
Nodes (40): CATEGORY_PANEL_DATA, CategoryMetadata, CategoryProductGroup, CategoryRisingPanel(), CategoryRisingPanelProps, BESTSELLER_ITEMS, DAILY_NEEDS_DEALS, DAIRY_BREAKFAST (+32 more)

### Community 3 - "types/index.ts"
Cohesion: 0.09
Nodes (28): BackButton(), BackButtonProps, BottomNavBarProps, HIDDEN_VIEWS, CategoryNavigation(), CategoryNavigationProps, CategoryNavTab, TOP_NAV_CATEGORIES (+20 more)

### Community 4 - "sellerApi.ts"
Cohesion: 0.12
Nodes (31): DocumentUploadCardProps, SellerAuthModal(), DocRequirement, REQUIRED_DOCS, SellerDocuments(), SellerDocumentsProps, IconAlertCircle(), IconArrowRight() (+23 more)

### Community 5 - "test_seo_audit.mjs"
Cohesion: 0.06
Nodes (35): appTsxContent, appTsxPath, catSEO, dummySEO, dummyShop, edgeContent, edgeFunctionPath, footerContent (+27 more)

### Community 6 - "SellerIcons.tsx"
Cohesion: 0.07
Nodes (22): SellerApplicationStatus(), IconArrowLeft(), IconBarChart3, IconBoxes, IconBuilding(), IconCategories(), IconCheck(), IconClock() (+14 more)

### Community 7 - "StatusBadge"
Cohesion: 0.18
Nodes (26): ConfirmDialog(), ConfirmDialogProps, Column, DataTable(), DataTableProps, Drawer(), DrawerProps, FilterBar() (+18 more)

### Community 8 - "admin.ts"
Cohesion: 0.07
Nodes (28): ToastContext, ToastContextType, ToastItem, AuditLogsPageProps, CategoriesPageProps, OffersPageProps, PayoutsPageProps, ReviewsPageProps (+20 more)

### Community 9 - "SellerPortalApp.tsx"
Cohesion: 0.11
Nodes (34): SellerPortalSkeleton(), SellerAnalytics(), SellerCategories(), SellerCustomers(), SellerDashboard(), SellerDashboardProps, FAQS, SellerHelp() (+26 more)

### Community 10 - "admin/src/App.tsx"
Cohesion: 0.14
Nodes (28): AdminModuleErrorBoundaryProps, AdminModuleErrorBoundaryState, App(), PermissionDeniedScreen(), PermissionGate(), PermissionGateProps, useAdminAuth(), useToast() (+20 more)

### Community 11 - "ref_react"
Cohesion: 0.10
Nodes (20): AdminLayout(), AdminLayoutProps, GlobalSearchModal(), GlobalSearchModalProps, Header(), HeaderProps, MobileSidebar(), MobileSidebarProps (+12 more)

### Community 12 - "location.ts"
Cohesion: 0.11
Nodes (26): AddAddressModal(), AddAddressModalProps, DeliveryLocationMap(), DeliveryLocationMapProps, AddressItem, DEFAULT_POPULAR_AREAS, LocationModal(), LocationModalProps (+18 more)

### Community 13 - "test_discovery_engine.mjs"
Cohesion: 0.06
Nodes (29): allDealsUnder99, brandNewDate, crossTenantEdit, deal99Boundary, deal99OutOfStock, deal99TooHigh, deal99Valid, discoveryResult (+21 more)

### Community 14 - "api.mjs"
Cohesion: 0.15
Nodes (24): generateOrderNumber(), getNextTableId(), getRequestSessionId(), getRequestUserId(), isDirectRun, isUuid(), port, readBody() (+16 more)

### Community 15 - "AddToCartButton"
Cohesion: 0.14
Nodes (19): AddToCartButton(), AddToCartButtonProps, CategoryDetailModal(), CategoryDetailModalProps, ModalProduct, CATEGORY_TITLES, CategoryProductsCarousel(), CategoryProductsCarouselProps (+11 more)

### Community 16 - "SellerProducts.tsx"
Cohesion: 0.11
Nodes (23): AddProductModal(), AddProductModalProps, BatchItem, CATEGORIES, DEFAULT_PRESET_IMAGES, getImageSuggestions(), PRODUCT_IMAGE_LIBRARY, UNITS (+15 more)

### Community 17 - "PaymentPage.tsx"
Cohesion: 0.16
Nodes (20): InteractivePaymentCard(), InteractivePaymentCardProps, PaymentPage(), Props, Section, PaymentProcessingModal(), PaymentProcessingModalProps, PaymentStatus (+12 more)

### Community 18 - "api/index.ts"
Cohesion: 0.11
Nodes (16): adminSessions, body(), corsHeaders, fromBase64Url(), getGscAccessToken(), getGscEnvCredentials(), isUuid(), json() (+8 more)

### Community 19 - "database.mjs"
Cohesion: 0.09
Nodes (17): adminUser, expectedTables, latestLog, partners, testPayment, testSeller, testUser, updatedCustomer (+9 more)

### Community 20 - "ref_node_assert"
Cohesion: 0.12
Nodes (8): runTests(), backupPath, db, dbPath, runMigration(), isServiceRoleConfigured, supabase, supabaseAdmin

### Community 21 - "adminApi.ts"
Cohesion: 0.19
Nodes (16): AdminAuthContext, AdminAuthContextType, AdminAuthProvider(), clearAdminToken(), getAdminToken(), request(), setAdminToken(), hasPermission() (+8 more)

### Community 22 - "SearchPage.tsx"
Cohesion: 0.15
Nodes (19): CATEGORY_FILTERS, ProductListingPage(), ProductListingPageProps, isShopMatchingCategory(), POPULAR_SEARCHES, QUICK_FILTER_CHIPS, SearchPage(), SearchPageProps (+11 more)

### Community 23 - "design_system.py"
Cohesion: 0.14
Nodes (8): _detect_page_type(), format_ascii_box(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides(), persist_design_system()

### Community 24 - "AccountPages.tsx"
Cohesion: 0.21
Nodes (17): AccountPages(), MENU_ITEMS, MenuItem, pageInfo, Props, OrderDetailModal(), OrderDetailModalProps, apiDeleteAddress() (+9 more)

### Community 25 - "CartPage.tsx"
Cohesion: 0.17
Nodes (17): CartPage(), loadAddresses(), CartPageProps, getProductDisplay(), AVAILABLE_COUPONS, calculateCouponDiscount(), Coupon, CouponSection() (+9 more)

### Community 26 - "OrderDetailsPage.tsx"
Cohesion: 0.19
Nodes (16): OrderConfirmationPage(), load(), OrderConfirmationPageProps, DEFAULT_REFERENCE_ORDER, getCustomerFriendlyStatus(), OrderDetailsPage(), OrderDetailsPageProps, cleanAddressLines() (+8 more)

### Community 27 - "SellerOrders.tsx"
Cohesion: 0.16
Nodes (13): chimeSynth, ChimeSynthesizer, OrderAlertManager(), OrderAlertManagerProps, SellerEarningsProps, AnimatedNumber(), EnrichedOrder, MOCK_REFERENCE_ORDERS (+5 more)

### Community 28 - "api.ts"
Cohesion: 0.26
Nodes (16): apiAddToCart(), apiCancelOrder(), apiClearCart(), apiFetchCart(), apiFetchDiscoverySections(), apiFetchProducts(), apiRemoveFromCart(), apiSaveAddress() (+8 more)

### Community 29 - "ref_node_path"
Cohesion: 0.16
Nodes (5): rootDir, appTsx, b64, rootDir, srcImg

### Community 31 - "admin-routes.mjs"
Cohesion: 0.33
Nodes (15): activeSessions, getAdminFromRequest(), handleAdminRoutes(), logAuditAction(), parsePagination(), getGSCCredentials(), GSC_SCOPES, initGSCClient() (+7 more)

### Community 32 - "CartItem"
Cohesion: 0.17
Nodes (13): Header(), ProfileDropdown(), CartBar(), Props, CartIcon(), CartIconProps, CategoriesPage(), CategoriesPageProps (+5 more)

### Community 33 - "src/main.tsx"
Cohesion: 0.14
Nodes (6): ErrorBoundaryPage, Props, State, SitePasswordGate(), SitePasswordGateProps, apiVerifySitePassword()

### Community 34 - "seller.ts"
Cohesion: 0.17
Nodes (12): SellerCustomersProps, INITIAL_NOTIFICATIONS, SellerNotificationsProps, INITIAL_OFFERS, OfferStatus, OfferType, SalesDataPoint, SellerCustomer (+4 more)

### Community 35 - "generate-sitemap.mjs"
Cohesion: 0.23
Nodes (13): DUMMY_SHOP_SLUGS, generateAllSitemapsAndRobots(), generatePartnerSitemapXml(), generateRobotsTxt(), generateSellerSitemapXml(), generateSitemapXml(), getEligibleRealShops(), getFileLastmod() (+5 more)

### Community 36 - "OrderTrackingPage.tsx"
Cohesion: 0.22
Nodes (12): ACTIVE_STATUSES, ActiveOrderData, ActiveOrderFloatingBar(), checkActiveOrder(), ActiveOrderFloatingBarProps, getBlinkitStatusConfig(), getDistanceStr(), OrderTrackingPage() (+4 more)

### Community 37 - "SellerInventory.tsx"
Cohesion: 0.20
Nodes (11): AnimatedCounter(), AnimatedCounterProps, DateRange, EarningTab, SellerEarnings(), TransactionRow, ADJUST_REASONS, SellerInventory() (+3 more)

### Community 38 - "Seller"
Cohesion: 0.23
Nodes (12): SellerApplicationStatusProps, SellerAuthModalProps, SellerIntroPageProps, SellerRegistrationProps, SellerSettings(), SellerSettingsProps, StaffMember, CATEGORIES (+4 more)

### Community 39 - "productDiscoveryEngine.ts"
Cohesion: 0.24
Nodes (13): calculateGenuineDiscount(), calculateProductRankingScores(), ClassifiedProduct, classifyProduct(), evaluateSectionEligibility(), HomepageSectionType, isProductInStock(), mapCategoryToHomepageGroup() (+5 more)

### Community 40 - "AdminPortalApp.tsx"
Cohesion: 0.27
Nodes (9): fallbackThemeContext, Theme, ThemeContext, ThemeContextType, ThemeProvider(), useTheme(), ToastProvider(), AdminPortalApp() (+1 more)

### Community 41 - "core.py"
Cohesion: 0.18
Nodes (3): detect_domain(), _load_csv(), search()

### Community 42 - "export_sqlite_to_sql.mjs"
Cohesion: 0.15
Nodes (11): addresses, cartItems, db, deliveries, orderItems, orders, outputPath, payments (+3 more)

### Community 43 - "ShopPage.tsx"
Cohesion: 0.17
Nodes (12): BAKERY_PRODUCTS, BEVERAGES_PRODUCTS, DAIRY_PRODUCTS, ELECTRONICS_PRODUCTS, getStoreCatalog(), GROCERY_PRODUCTS, INITIAL_REVIEWS, PHARMACY_PRODUCTS (+4 more)

### Community 44 - "test_seller_admin_fixes.mjs"
Cohesion: 0.17
Nodes (9): emptyFormData, partialFormData, resA, resB, resC, revertedData, step1Data, step2Data (+1 more)

### Community 45 - "Shop"
Cohesion: 0.20
Nodes (9): AllShopsPage(), getCategoryPillStyle(), Props, SHOP_CATEGORIES, DeliveryStatusBanner(), DeliveryStatusBannerProps, HomeHeroCarousel(), HomeHeroCarouselProps (+1 more)

### Community 48 - "dev.mjs"
Cohesion: 0.18
Nodes (5): backend, vite, viteBin, graphPath, skipped

### Community 49 - "test_scroll_and_image_fixes.mjs"
Cohesion: 0.18
Nodes (10): appCode, attaProds, bhanuShop, biscuitProds, breadProds, db, maggiProds, milkProds (+2 more)

### Community 50 - "HomeSections.tsx"
Cohesion: 0.20
Nodes (10): ALL_CATEGORY_CARDS, Category, CategoryCardData, getLocationRelevantCategories(), NearbyShops(), NearbyShopsProps, ROW_1_CATEGORIES, ROW_2_CATEGORIES (+2 more)

### Community 52 - "test_shop_click_flow.mjs"
Cohesion: 0.22
Nodes (7): appContent, findShopByIdOrSlug(), homeSectionsContent, mockDataContent, shopPageContent, SHOPS, slugifyShop()

### Community 53 - "audit-test-suite.mjs"
Cohesion: 0.27
Nodes (7): main(), request(), results, runTest(), db, main(), request()

### Community 54 - "test_address_flow.mjs"
Cohesion: 0.22
Nodes (9): calculateHaversineDistance(), distanceFar, distanceNear, farMatch, findNearbySavedAddress(), mockAddresses, nearHomeMatch, retrieved (+1 more)

### Community 55 - "rider-routes.mjs"
Cohesion: 0.33
Nodes (7): broadcastRealtimeEvent(), calculateDistanceKm(), getAuthenticatedRider(), handleRiderRoutes(), logRiderAudit(), otpStore, sessionStore

### Community 56 - "DashboardPage.tsx"
Cohesion: 0.29
Nodes (6): KpiCard(), KpiCardProps, DashboardPageProps, OperationalAttention, PerformancePoint, PlatformKPIs

### Community 57 - "email-service.mjs"
Cohesion: 0.52
Nodes (6): getTransporter(), sendOtpEmail(), sendSellerApplicationSubmittedEmail(), sendSellerApprovedEmail(), sendSellerChangesRequestedEmail(), sendSellerRejectedEmail()

### Community 60 - "HomeCategoriesSection.tsx"
Cohesion: 0.33
Nodes (5): CategoryGroup, CategoryTileItem, HOME_CATEGORY_GROUPS, HomeCategoriesSection(), HomeCategoriesSectionProps

### Community 61 - "src/components/Sidebar.tsx"
Cohesion: 0.40
Nodes (5): Icon(), NAV_ITEMS, NavItem, SidebarComponent(), SidebarProps

### Community 62 - "download_images.mjs"
Cohesion: 0.60
Nodes (3): downloadImage(), main(), processFile()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getShopPageSEO()` connect `test_seo_audit.mjs` to `src/App.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `SellerPortalApp()` (e.g. with `IconAnalytics()` and `IconDashboard()`) actually correct?**
  _`SellerPortalApp()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `src/App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.052313883299798795 - nodes in this community are weakly interconnected._
- **Why does `getCategoryPageSEO()` connect `test_seo_audit.mjs` to `src/App.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `riderApi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10599078341013825 - nodes in this community are weakly interconnected._
- **Why does `MAIN_BASE_URL` connect `test_seo_audit.mjs` to `src/App.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `HomeShowcases.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06464646464646465 - nodes in this community are weakly interconnected._