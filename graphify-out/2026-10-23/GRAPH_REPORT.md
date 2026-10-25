# Graph Report - MohallaShop-Website  (2026-10-22)

## Corpus Check
- 237 files · ~1,164,332 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 25 file(s) not represented in the graph (top: (none) 11, .css 7, .xml 3)

## Summary
- 1568 nodes · 3588 edges · 91 communities (77 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b7da3e96`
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
- Seller
- api.ts
- ref_node_path
- DesignSystemGenerator
- admin-routes.mjs
- CartBar.tsx
- src/main.tsx
- seller.ts
- generate-sitemap.mjs
- ActiveOrderFloatingBar.tsx
- ui-ux-pro-max
- 1. Module-by-Module Feature Audit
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
- App
- email-service.mjs
- 3. SIDEBAR INFORMATION ARCHITECTURE (9 DOMAINS)
- HomeCategoriesSection.tsx
- src/components/Sidebar.tsx
- MOHALLASHOP — PRE-TESTING AUDIT, SECURITY HARDENING & RELEASE READINESS REPORT
- ModuleErrorBoundary
- run
- HomeShowcases.tsx
- Detailed Phase Breakdown
- Footer.tsx
- MohallaShop 🛍️
- Admin REST API Endpoint Registry
- 2. Medium-Priority Functional Gaps
- SellerDocuments.tsx
- 2. Comprehensive Test Cases by Module
- seo.ts
- MohallaShop Super Admin — Implementation Status Report
- Detailed Test Logs
- test_super_admin_features.mjs
- ComboOffersPage.tsx
- SupportPage.tsx
- LocationModal.tsx
- ChimeSynthesizer
- cartUtils.ts
- Ponytail, lazy senior dev mode
- BestsellersGrid.tsx
- MohallaShop Super Admin — Route and Component Map
- MohallaShop Super Admin — Application Security Checklist & Verification
- MohallaShop Super Admin — Feature Matrix

## God Nodes (most connected - your core abstractions)
1. `App()` - 67 edges
2. `SellerPortalApp()` - 44 edges
3. `useToast()` - 43 edges
4. `App()` - 30 edges
5. `StatusBadge()` - 30 edges
6. `adminApi` - 25 edges
7. `CartItem` - 23 edges
8. `server` - 22 edges
9. `getHeaders()` - 21 edges
10. `Seller` - 21 edges

## Surprising Connections (you probably didn't know these)
- `3. Bugs Discovered & Fixes Implemented` --references--> `getQueryCondition()`  [INFERRED]
  AUDIT_RELEASE_READINESS_REPORT.md → server/rate-limiter.mjs
- `6. BUILD & TEST RESULTS` --references--> `AdminModuleErrorBoundary`  [INFERRED]
  docs/super-admin/LAYOUT_AND_NAVIGATION_QA.md → admin/src/App.tsx
- `Phase 2: Professional Super Admin Design System` --references--> `GlobalSearchModal()`  [INFERRED]
  docs/super-admin/IMPLEMENTATION_PLAN.md → admin/src/components/GlobalSearchModal.tsx
- `Phase 2: Professional Super Admin Design System` --references--> `KpiCard()`  [INFERRED]
  docs/super-admin/IMPLEMENTATION_PLAN.md → admin/src/components/KpiCard.tsx
- `Route & Page Component Registry` --references--> `CustomersPage()`  [INFERRED]
  docs/super-admin/ROUTE_AND_COMPONENT_MAP.md → admin/src/pages/CustomersPage.tsx

## Import Cycles
- None detected.

## Communities (91 total, 14 thin omitted)

### Community 0 - "src/App.tsx"
Cohesion: 0.07
Nodes (17): CATEGORY_CHIP_META, Icon(), LOGO_STYLE, NAV_ITEMS, PROFILE_MENU, Sidebar(), StoredAuthSession, PartnerPortalModal() (+9 more)

### Community 1 - "riderApi.ts"
Cohesion: 0.11
Nodes (52): RiderActiveDelivery(), RiderActiveDeliveryProps, RiderAuth(), RiderAuthProps, RiderDashboard(), RiderDashboardProps, RiderEarnings(), RiderEarningsProps (+44 more)

### Community 2 - "HomeShowcases.tsx"
Cohesion: 0.12
Nodes (22): CATEGORY_PANEL_DATA, CategoryMetadata, CategoryProductGroup, CategoryRisingPanel(), CategoryRisingPanelProps, HomeShowcases(), POPULAR_ITEMS, PopularProduct (+14 more)

### Community 3 - "types/index.ts"
Cohesion: 0.09
Nodes (26): Header(), ProfileDropdown(), BackButton(), BackButtonProps, CartIcon(), CartIconProps, CategoriesPage(), CategoriesPageProps (+18 more)

### Community 4 - "sellerApi.ts"
Cohesion: 0.19
Nodes (21): SellerAuthModal(), IconClose(), IconStore(), CATEGORY_DETAILS, SellerIntroPage(), SellerRegistration(), API_BASE, checkSellerStatus() (+13 more)

### Community 5 - "test_seo_audit.mjs"
Cohesion: 0.07
Nodes (26): appTsxContent, appTsxPath, catSEO, dummySEO, dummyShop, edgeContent, edgeFunctionPath, footerContent (+18 more)

### Community 6 - "SellerIcons.tsx"
Cohesion: 0.07
Nodes (26): SellerApplicationStatus(), IconAlertCircle(), IconArrowLeft(), IconArrowRight(), IconBarChart3, IconBoxes, IconBuilding(), IconCategories() (+18 more)

### Community 7 - "StatusBadge"
Cohesion: 0.20
Nodes (24): ConfirmDialog(), ConfirmDialogProps, Column, DataTable(), DataTableProps, Drawer(), DrawerProps, FilterBar() (+16 more)

### Community 8 - "admin.ts"
Cohesion: 0.06
Nodes (30): KpiCard(), KpiCardProps, AuditLogsPageProps, CategoriesPageProps, DashboardPageProps, OffersPageProps, PayoutsPageProps, ReviewsPageProps (+22 more)

### Community 9 - "SellerPortalApp.tsx"
Cohesion: 0.12
Nodes (28): SellerPortalSkeleton(), SellerDashboardProps, FAQS, SellerHelp(), IconAnalytics(), IconBell(), IconDashboard(), IconEarnings() (+20 more)

### Community 10 - "admin/src/App.tsx"
Cohesion: 0.15
Nodes (29): AdminModuleErrorBoundaryProps, AdminModuleErrorBoundaryState, App(), PermissionDeniedScreen(), PermissionGate(), PermissionGateProps, useAdminAuth(), useToast() (+21 more)

### Community 11 - "ref_react"
Cohesion: 0.15
Nodes (17): AdminLayout(), AdminLayoutProps, GlobalSearchModal(), GlobalSearchModalProps, Header(), HeaderProps, MobileSidebar(), MobileSidebarProps (+9 more)

### Community 12 - "location.ts"
Cohesion: 0.15
Nodes (19): AddAddressModal(), AddAddressModalProps, DeliveryLocationMap(), DeliveryLocationMapProps, SelectAddressModal(), SelectAddressModalProps, cleanDuplicateAddressText(), combineHouseAndRoute() (+11 more)

### Community 13 - "test_discovery_engine.mjs"
Cohesion: 0.06
Nodes (29): allDealsUnder99, brandNewDate, crossTenantEdit, deal99Boundary, deal99OutOfStock, deal99TooHigh, deal99Valid, discoveryResult (+21 more)

### Community 14 - "api.mjs"
Cohesion: 0.17
Nodes (21): generateOrderNumber(), getNextTableId(), getRequestSessionId(), getRequestUserId(), isDirectRun, isUuid(), port, server (+13 more)

### Community 15 - "AddToCartButton"
Cohesion: 0.15
Nodes (16): AddToCartButton(), AddToCartButtonProps, CATEGORY_TITLES, CategoryProductsCarousel(), CategoryProductsCarouselProps, Deals(), DealsProps, CATEGORY_FILTERS (+8 more)

### Community 16 - "SellerProducts.tsx"
Cohesion: 0.08
Nodes (34): AddProductModal(), AddProductModalProps, BatchItem, CATEGORIES, DEFAULT_PRESET_IMAGES, getImageSuggestions(), PRODUCT_IMAGE_LIBRARY, UNITS (+26 more)

### Community 17 - "PaymentPage.tsx"
Cohesion: 0.13
Nodes (24): InteractivePaymentCard(), InteractivePaymentCardProps, getBlinkitStatusConfig(), getDistanceStr(), OrderTrackingPage(), OrderTrackingPageProps, PaymentPage(), Props (+16 more)

### Community 18 - "api/index.ts"
Cohesion: 0.10
Nodes (18): adminSessions, body(), corsHeaders, fromBase64Url(), getAuthenticatedRiderId(), getGscAccessToken(), getGscEnvCredentials(), isUuid() (+10 more)

### Community 19 - "database.mjs"
Cohesion: 0.15
Nodes (8): adminHash, bhanuAdmin, database, databasePath, defaultDemoShops, poojaSupport, rohanSupport, summary

### Community 20 - "ref_node_assert"
Cohesion: 0.12
Nodes (8): runTests(), backupPath, db, dbPath, runMigration(), isServiceRoleConfigured, supabase, supabaseAdmin

### Community 21 - "adminApi.ts"
Cohesion: 0.17
Nodes (17): AdminAuthContext, AdminAuthContextType, AdminAuthProvider(), clearAdminToken(), getAdminToken(), request(), setAdminToken(), hasPermission() (+9 more)

### Community 22 - "SearchPage.tsx"
Cohesion: 0.14
Nodes (20): ProductCard(), ProductCardProps, ProductCardImage(), ProductCardImageProps, isShopMatchingCategory(), POPULAR_SEARCHES, QUICK_FILTER_CHIPS, SearchPage() (+12 more)

### Community 23 - "design_system.py"
Cohesion: 0.14
Nodes (8): _detect_page_type(), format_ascii_box(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides(), persist_design_system()

### Community 24 - "AccountPages.tsx"
Cohesion: 0.29
Nodes (13): AccountPages(), MENU_ITEMS, MenuItem, pageInfo, Props, addWalletFunds(), deductWalletFunds(), getWalletData() (+5 more)

### Community 25 - "CartPage.tsx"
Cohesion: 0.16
Nodes (18): CartPage(), loadAddresses(), CartPageProps, getProductDisplay(), AVAILABLE_COUPONS, calculateCouponDiscount(), Coupon, CouponSection() (+10 more)

### Community 26 - "OrderDetailsPage.tsx"
Cohesion: 0.14
Nodes (22): OrderConfirmationPage(), load(), OrderConfirmationPageProps, OrderDetailModal(), OrderDetailModalProps, DEFAULT_REFERENCE_ORDER, getCustomerFriendlyStatus(), OrderDetailsPage() (+14 more)

### Community 27 - "Seller"
Cohesion: 0.18
Nodes (13): SellerApplicationStatusProps, SellerAuthModalProps, SellerIntroPageProps, AnimatedNumber(), EnrichedOrder, MOCK_REFERENCE_ORDERS, normalizeStatus(), SellerOrders() (+5 more)

### Community 28 - "api.ts"
Cohesion: 0.29
Nodes (16): apiAddToCart(), apiClearCart(), apiCreateOrder(), apiDeleteAddress(), apiFetchCart(), apiFetchDiscoverySections(), apiFetchOrders(), apiRemoveFromCart() (+8 more)

### Community 29 - "ref_node_path"
Cohesion: 0.13
Nodes (8): downloadImage(), main(), processFile(), rootDir, appTsx, b64, rootDir, srcImg

### Community 31 - "admin-routes.mjs"
Cohesion: 0.30
Nodes (15): activeSessions, getAdminFromRequest(), handleAdminRoutes(), logAuditAction(), parsePagination(), getGSCCredentials(), GSC_SCOPES, initGSCClient() (+7 more)

### Community 32 - "CartBar.tsx"
Cohesion: 0.47
Nodes (4): CartBar(), Props, DesktopCartDrawer(), DesktopCartDrawerProps

### Community 33 - "src/main.tsx"
Cohesion: 0.11
Nodes (7): ErrorBoundaryPage, Props, State, LocationPickerStepProps, SitePasswordGate(), SitePasswordGateProps, apiVerifySitePassword()

### Community 34 - "seller.ts"
Cohesion: 0.10
Nodes (23): chimeSynth, OrderAlertManagerProps, SellerAnalytics(), SellerAnalyticsProps, SellerCustomers(), SellerCustomersProps, SellerEarningsProps, INITIAL_NOTIFICATIONS (+15 more)

### Community 35 - "generate-sitemap.mjs"
Cohesion: 0.21
Nodes (13): DUMMY_SHOP_SLUGS, generateAllSitemapsAndRobots(), generatePartnerSitemapXml(), generateRobotsTxt(), generateSellerSitemapXml(), generateSitemapXml(), getEligibleRealShops(), getFileLastmod() (+5 more)

### Community 36 - "ActiveOrderFloatingBar.tsx"
Cohesion: 0.38
Nodes (6): ACTIVE_STATUSES, ActiveOrderData, ActiveOrderFloatingBar(), checkActiveOrder(), ActiveOrderFloatingBarProps, apiFetchTracking()

### Community 37 - "ui-ux-pro-max"
Cohesion: 0.07
Nodes (29): Accessibility, Available Domains, Available Stacks, Common Rules for Professional UI, Example Workflow, How to Use This Skill, Icons & Visual Elements, Interaction (+21 more)

### Community 38 - "1. Module-by-Module Feature Audit"
Cohesion: 0.08
Nodes (24): 10. Merchant Payouts, 11. Offers & Coupons, 12. Broadcast & Alerts, 13. Reviews Moderation, 14. Support Tickets, 15. Analytics, 16. Reports Export, 17. Admin Accounts (+16 more)

### Community 39 - "productDiscoveryEngine.ts"
Cohesion: 0.24
Nodes (13): calculateGenuineDiscount(), calculateProductRankingScores(), ClassifiedProduct, classifyProduct(), evaluateSectionEligibility(), HomepageSectionType, isProductInStock(), mapCategoryToHomepageGroup() (+5 more)

### Community 40 - "AdminPortalApp.tsx"
Cohesion: 0.20
Nodes (12): fallbackThemeContext, Theme, ThemeContext, ThemeContextType, ThemeProvider(), useTheme(), ToastContext, ToastContextType (+4 more)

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
Cohesion: 0.15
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
Cohesion: 0.23
Nodes (9): broadcastRealtimeEvent(), readBody(), send(), calculateDistanceKm(), getAuthenticatedRider(), handleRiderRoutes(), logRiderAudit(), otpStore (+1 more)

### Community 56 - "App"
Cohesion: 0.13
Nodes (20): App(), CookieConsentBanner(), createAuthToken(), getInitialSupabaseUser(), getStoredProfile(), hasPotentialAuthSession(), HeroBanner(), LoginPage() (+12 more)

### Community 57 - "email-service.mjs"
Cohesion: 0.32
Nodes (11): delay(), runSecurityRemediationTests(), waitForServer(), escapeHtml(), generateOtp(), getTransporter(), sendOtpEmail(), sendSellerApplicationSubmittedEmail() (+3 more)

### Community 58 - "3. SIDEBAR INFORMATION ARCHITECTURE (9 DOMAINS)"
Cohesion: 0.07
Nodes (21): AdminModuleErrorBoundary, 1. OVERVIEW, 1. ROOT CAUSES FOUND & RESOLVED, 2. MARKETPLACE, 3. COMMERCE, 3. SIDEBAR INFORMATION ARCHITECTURE (9 DOMAINS), 4. CUSTOMER 360 FULL-WIDTH SPECIFICATION, 4. FINANCE (+13 more)

### Community 60 - "HomeCategoriesSection.tsx"
Cohesion: 0.22
Nodes (9): CategoryDetailModal(), CategoryDetailModalProps, ModalProduct, CategoryGroup, CategoryTileItem, HOME_CATEGORY_GROUPS, HomeCategoriesSection(), HomeCategoriesSectionProps (+1 more)

### Community 61 - "src/components/Sidebar.tsx"
Cohesion: 0.40
Nodes (5): Icon(), NAV_ITEMS, NavItem, SidebarComponent(), SidebarProps

### Community 62 - "MOHALLASHOP — PRE-TESTING AUDIT, SECURITY HARDENING & RELEASE READINESS REPORT"
Cohesion: 0.10
Nodes (20): 10. Remaining Blocked Tests & Production Prerequisites, 11. Final Recommendation, 1. Project Architecture and Module Inventory, 2. Routes Audited & Duplicate-Route Findings, 3. Bugs Discovered & Fixes Implemented, 4. Security Hardening & Remediations, 5. Rate Limiting Rules & Configuration, 6. Database Migrations & Schema Changes (+12 more)

### Community 69 - "HomeShowcases.tsx"
Cohesion: 0.11
Nodes (17): BESTSELLER_ITEMS, DAILY_NEEDS_DEALS, DAIRY_BREAKFAST, FRESH_BAZAAR_DEALS, FRESH_VEGETABLES, HomeShowcasesProps, MEDPLUS_DEALS, QUICK_NEEDS (+9 more)

### Community 70 - "Detailed Phase Breakdown"
Cohesion: 0.12
Nodes (16): Detailed Phase Breakdown, Executive Summary, MohallaShop Super Admin Control Center — Master Implementation Plan, Phase 0: Discovery and Baseline Audit, Phase 10: Coupons, Content, and Notifications, Phase 11: Support, Moderation, and Disputes, Phase 12: Analytics, Reporting & Automated QA, Phase 1: Implementation Rules & Engineering Standards (+8 more)

### Community 71 - "Footer.tsx"
Cohesion: 0.15
Nodes (12): BottomNavBar(), BottomNavBarProps, HIDDEN_VIEWS, Footer(), FooterProps, NotFoundPage(), NotFoundPageProps, PolicyModal() (+4 more)

### Community 72 - "MohallaShop 🛍️"
Cohesion: 0.12
Nodes (15): 10. Developer Guide: Where to Modify Major Features, 1. Overview & Core Mission, 2. Platform Architecture & Applications, 3. Technology Stack, 4. Directory Structure, 5. Local Installation & Startup, 6. Environment Variables, 7. Database & Data Safety (+7 more)

### Community 73 - "Admin REST API Endpoint Registry"
Cohesion: 0.14
Nodes (13): 1. Authentication & Session, 2. Operations Dashboard, 3. Merchant & Seller Management, 4. Product Catalog & Inventory, 5. Categories Taxonomy, 6. Orders & Fulfillment, 7. Customers, 8. Finance, Payments & Payouts (+5 more)

### Community 74 - "2. Medium-Priority Functional Gaps"
Cohesion: 0.14
Nodes (13): 1. High-Priority Defects & Operational Bugs, 2. Medium-Priority Functional Gaps, Issue 10: Reports Center Missing Financial Reconciliation & Tax Exports, Issue 1: Unintended Deletion of Provisioned Admin Users on Server Restart, Issue 2: Customer Account Status Hardcoded to "Active", Issue 3: Missing Customer 360 Profile Tabs, Issue 4: Absence of Delivery, Service Areas & Geolocation Module (Phase 9), Issue 5: Seller Suspension Lacks Operational Safeguards (+5 more)

### Community 75 - "SellerDocuments.tsx"
Cohesion: 0.23
Nodes (10): DocumentUploadCardProps, DocRequirement, REQUIRED_DOCS, SellerDocuments(), SellerDocumentsProps, getStoredDocs(), saveStoredDoc(), uploadSellerDocument() (+2 more)

### Community 76 - "2. Comprehensive Test Cases by Module"
Cohesion: 0.18
Nodes (10): 1. Overall QA Summary, 2. Comprehensive Test Cases by Module, 3. QA Sign-Off, MohallaShop Super Admin — Final UI & Functional QA Report, Test Case 1: Layout & Full-Width Container Check, Test Case 2: Customer Directory & Customer 360 Full-Page Dossier, Test Case 3: Seller KYC Verification & Onboarding Flow, Test Case 4: Hierarchical Sidebar Navigation & Submenus (+2 more)

### Community 77 - "seo.ts"
Cohesion: 0.22
Nodes (10): applySEO(), DUMMY_SHOP_SLUGS, getBreadcrumbJsonLd(), getCategoryPageSEO(), getShopPageSEO(), isGenuinePublicShop(), MAIN_BASE_URL, PageSEOConfig (+2 more)

### Community 78 - "MohallaShop Super Admin — Implementation Status Report"
Cohesion: 0.20
Nodes (9): 1. Executive Implementation Summary, 2. Implementation Matrix by Module, 3. Detailed Component & Routing Verification, 4. Build, Lint & Automated Verification, 5. Remaining External Blockers, Customer Directory & Customer 360, Key Upgrades Implemented:, MohallaShop Super Admin — Implementation Status Report (+1 more)

### Community 79 - "Detailed Test Logs"
Cohesion: 0.20
Nodes (9): Conclusion, Detailed Test Logs, Executive Test Summary, MohallaShop Super Admin — Comprehensive Test Report, Test Suite 1: Production Client Build (`npm run build`), Test Suite 2: Super Admin Client Build (`npm run build:admin`), Test Suite 3: Super Admin Backend Integration (`node scripts/test_super_admin_features.mjs`), Test Suite 4: Runtime Database & Cross-Talk Audit (`node scripts/test_runtime_audit.mjs`) (+1 more)

### Community 80 - "test_super_admin_features.mjs"
Cohesion: 0.20
Nodes (9): adminUser, expectedTables, latestLog, partners, testPayment, testSeller, testUser, updatedCustomer (+1 more)

### Community 82 - "SupportPage.tsx"
Cohesion: 0.29
Nodes (6): OrdersPageProps, PaymentsPageProps, ProductsPageProps, SupportPageProps, SupportTicket, 2. FILES CHANGED & REFACTORED

### Community 83 - "LocationModal.tsx"
Cohesion: 0.33
Nodes (6): AddressItem, DEFAULT_POPULAR_AREAS, LocationModal(), LocationModalProps, cleanEnglishAddress(), searchAddressSuggestions()

### Community 85 - "cartUtils.ts"
Cohesion: 0.60
Nodes (5): addItemToCart(), isSameCartItem(), normalizeProductName(), removeItemFromCart(), updateItemQtyInCart()

### Community 86 - "Ponytail, lazy senior dev mode"
Cohesion: 0.40
Nodes (4): Before you write, Ponytail, lazy senior dev mode, Supabase Data API Permissions & Migration Security (Effective Oct 30, 2026), The smallest complete change

### Community 87 - "BestsellersGrid.tsx"
Cohesion: 0.40
Nodes (4): BESTSELLER_CATEGORIES, BestsellerCategoryItem, BestsellersGrid(), BestsellersGridProps

### Community 88 - "MohallaShop Super Admin — Route and Component Map"
Cohesion: 0.50
Nodes (3): Layout and Shared Primitives, MohallaShop Super Admin — Route and Component Map, Routing Architecture

### Community 89 - "MohallaShop Super Admin — Application Security Checklist & Verification"
Cohesion: 0.50
Nodes (3): High-Risk Action Guardrails, MohallaShop Super Admin — Application Security Checklist & Verification, Security Controls & Verification Matrix

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Phase 2: Professional Super Admin Design System` connect `StatusBadge` to `admin.ts`, `ref_react`, `Detailed Phase Breakdown`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `SellerPortalApp()` (e.g. with `IconAnalytics()` and `IconDashboard()`) actually correct?**
  _`SellerPortalApp()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `src/App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07058823529411765 - nodes in this community are weakly interconnected._
- **Why does `getCategoryPageSEO()` connect `seo.ts` to `src/App.tsx`, `App`, `test_seo_audit.mjs`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `riderApi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10599078341013825 - nodes in this community are weakly interconnected._
- **Why does `Detailed Phase Breakdown` connect `Detailed Phase Breakdown` to `StatusBadge`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `HomeShowcases.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12333333333333334 - nodes in this community are weakly interconnected._