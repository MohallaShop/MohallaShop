# Graph Report - MohallaShop-Website  (2026-10-31)

## Corpus Check
- 447 files · ~2,020,708 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: (none) 11, .css 8, .xml 3)

## Summary
- 2501 nodes · 6250 edges · 127 communities (105 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ecaff15d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- riderApi.ts
- riderApi.ts
- src/components/ProductListingPage.tsx
- apiSuccess
- src/App.tsx
- test_seo_audit.mjs
- SellerIcons.tsx
- StatusBadge
- admin.ts
- SellerPortalApp.tsx
- seller.ts
- ref_react
- location.ts
- test_discovery_engine.mjs
- api.mjs
- AddToCartButton
- sellerApi.ts
- PaymentPage.tsx
- api/index.ts
- api.ts
- ref_node_assert
- AddToCartButton
- admin/src/pages/RolesPage.tsx
- src/components/CartPage.tsx
- AccountPages.tsx
- CartPage.tsx
- OrderDetailsPage.tsx
- apps/admin/src/components/AdminLayout.tsx
- src/components/Header.tsx
- ref_node_path
- DesignSystemGenerator
- customer/src/components/AccountPages.tsx
- ref_node_fs
- src/main.tsx
- seller.ts
- generate-sitemap.mjs
- src/components/ShopPage.tsx
- ui-ux-pro-max
- 1. Module-by-Module Feature Audit
- productDiscoveryEngine.ts
- AdminPortalApp.tsx
- customer/src/components/CartPage.tsx
- src/components/SearchPage.tsx
- customer/src/components/ProductDetailPage.tsx
- AccountSection
- Shop
- IPaymentService
- customer/src/components/HomeSections.tsx
- src/components/ComboOffersPage.tsx
- test_scroll_and_image_fixes.mjs
- HomeSections.tsx
- lib/cartUtils.ts
- test_shop_click_flow.mjs
- src/components/Deals.tsx
- src/components/CategoriesPage.tsx
- src/components/ProductVariantModal.tsx
- App
- components/SellerPortalApp.tsx
- README.md
- customer/src/components/BestsellersGrid.tsx
- rider-routes.mjs
- src/components/Sidebar.tsx
- MOHALLASHOP — PRE-TESTING AUDIT, SECURITY HARDENING & RELEASE READINESS REPORT
- email-service.mjs
- run
- generate-logo-bitmap.ps1
- ref_node_path
- crop-logo.ps1
- vite-env.d.ts
- HomeShowcases.tsx
- Detailed Phase Breakdown
- Footer.tsx
- customer/src/components/CategoryNavigation.tsx
- Admin REST API Endpoint Registry
- CartIcon
- SellerDocuments.tsx
- src/components/AllShopsPage.tsx
- seo.ts
- MohallaShop Super Admin — Implementation Status Report
- Detailed Test Logs
- test_super_admin_features.mjs
- dev.mjs
- SupportPage.tsx
- admin/src/types/admin.ts
- MohallaShop REST API (v1) Documentation
- cartUtils.ts
- Ponytail, lazy senior dev mode
- BestsellersGrid.tsx
- MohallaShop Super Admin — Route and Component Map
- customer/src/components/PageSkeletons.tsx
- Local Development & Setup Guide
- audit-test-suite.mjs
- Ponytail, lazy senior dev mode
- AdminModuleErrorBoundary
- src/components/Sidebar.tsx
- src/components/HomeCategoriesSection.tsx
- MohallaShop Monorepo Architecture
- types/index.ts
- ref_react
- customer/src/components/ShopPage.tsx
- src/components/HomeHeroCarousel.tsx
- MohallaShop Super Admin — Route and Component Map
- MohallaShop Super Admin — Application Security Checklist & Verification
- cleanEnglishAddress
- customer/src/components/HeaderLocation.tsx
- MohallaShop Super Admin — Feature Matrix
- run
- customer/src/App.tsx
- src/components/HomeSections.tsx
- Migration & Rollback Guide
- test_super_admin_features.mjs
- seo.ts
- SellerOrder
- test_rider_landing_flow.mjs
- src/BackButton.tsx
- customer/src/components/AllShopsPage.tsx
- test_security_remediation.mjs
- customer/src/components/PartnerPortalModal.tsx
- test_order_tracking_support.mjs
- src/components/PartnerPortalModal.tsx
- tmp-admin-audit.mjs

## God Nodes (most connected - your core abstractions)
1. `App()` - 71 edges
2. `CartItem` - 45 edges
3. `SellerPortalApp()` - 44 edges
4. `SellerPortalApp()` - 44 edges
5. `useToast()` - 43 edges
6. `useToast()` - 43 edges
7. `Seller` - 40 edges
8. `Shop` - 33 edges
9. `Rider` - 32 edges
10. `App()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `3. Bugs Discovered & Fixes Implemented` --references--> `getQueryCondition()`  [INFERRED]
  AUDIT_RELEASE_READINESS_REPORT.md → server/rate-limiter.mjs
- `3. Bugs Discovered & Fixes Implemented` --references--> `validateAdminSession()`  [INFERRED]
  AUDIT_RELEASE_READINESS_REPORT.md → backend/src/middleware/auth.ts
- `SellerApplicationStatusProps` --references--> `Seller`  [EXTRACTED]
  apps/seller/src/components/SellerApplicationStatus.tsx → src/types/seller.ts
- `SellerAuthModalProps` --references--> `Seller`  [EXTRACTED]
  apps/seller/src/components/SellerAuthModal.tsx → src/types/seller.ts
- `AdminPortalContainer()` --calls--> `AdminAuthProvider()`  [EXTRACTED]
  src/components/admin/AdminPortalApp.tsx → admin/src/context/AdminAuthContext.tsx

## Import Cycles
- None detected.

## Communities (127 total, 22 thin omitted)

### Community 0 - "riderApi.ts"
Cohesion: 0.08
Nodes (76): App(), RiderActiveDelivery(), RiderActiveDeliveryProps, RiderAuth(), RiderAuthProps, RiderDashboard(), RiderDashboardProps, RiderEarnings() (+68 more)

### Community 1 - "riderApi.ts"
Cohesion: 0.05
Nodes (54): SellerPortalSkeleton(), AnimatedCounter(), AnimatedCounterProps, SellerAnalytics(), SellerCategories(), SellerCustomers(), RECENT_ORDERS, SellerDashboard() (+46 more)

### Community 2 - "src/components/ProductListingPage.tsx"
Cohesion: 0.15
Nodes (19): CATEGORY_FILTERS, ProductListingPage(), ProductListingPageProps, CATEGORY_FILTERS, ProductListingPage(), ProductListingPageProps, calculateGenuineDiscount(), calculateProductRankingScores() (+11 more)

### Community 3 - "apiSuccess"
Cohesion: 0.06
Nodes (52): 10. Remaining Blocked Tests & Production Prerequisites, 11. Final Recommendation, 1. Project Architecture and Module Inventory, 2. Routes Audited & Duplicate-Route Findings, 3. Bugs Discovered & Fixes Implemented, 4. Security Hardening & Remediations, 5. Rate Limiting Rules & Configuration, 6. Database Migrations & Schema Changes (+44 more)

### Community 4 - "src/App.tsx"
Cohesion: 0.05
Nodes (46): App(), CATEGORY_CHIP_META, CookieConsentBanner(), createAuthToken(), getInitialSupabaseUser(), getStoredProfile(), hasPotentialAuthSession(), Header() (+38 more)

### Community 5 - "test_seo_audit.mjs"
Cohesion: 0.11
Nodes (44): App(), ConfirmDialog(), ConfirmDialogProps, Column, DataTable(), DataTableProps, Drawer(), DrawerProps (+36 more)

### Community 6 - "SellerIcons.tsx"
Cohesion: 0.06
Nodes (48): AddProductModal(), AddProductModalProps, BatchItem, CATEGORIES, DEFAULT_PRESET_IMAGES, getImageSuggestions(), PRODUCT_IMAGE_LIBRARY, UNITS (+40 more)

### Community 7 - "StatusBadge"
Cohesion: 0.09
Nodes (38): OrderConfirmationPage(), load(), OrderConfirmationPageProps, OrderDetailModalProps, DEFAULT_REFERENCE_ORDER, getCustomerFriendlyStatus(), getInitialOrder(), OrderDetailsPage() (+30 more)

### Community 8 - "admin.ts"
Cohesion: 0.18
Nodes (25): ConfirmDialog(), ConfirmDialogProps, Column, DataTable(), DataTableProps, Drawer(), DrawerProps, FilterBar() (+17 more)

### Community 9 - "SellerPortalApp.tsx"
Cohesion: 0.07
Nodes (32): GlobalSearchModalProps, KpiCard(), KpiCardProps, StatusBadgeProps, ToastContext, ToastContextType, ToastItem, adminApi (+24 more)

### Community 10 - "seller.ts"
Cohesion: 0.08
Nodes (30): DocumentUploadCardProps, DocRequirement, REQUIRED_DOCS, SellerDocuments(), SellerDocumentsProps, INITIAL_NOTIFICATIONS, SellerNotifications(), SellerNotificationsProps (+22 more)

### Community 11 - "ref_react"
Cohesion: 0.07
Nodes (41): CATEGORY_PANEL_DATA, CategoryMetadata, CategoryProductGroup, CategoryRisingPanel(), CategoryRisingPanelProps, BESTSELLER_ITEMS, DAILY_NEEDS_DEALS, DAIRY_BREAKFAST (+33 more)

### Community 12 - "location.ts"
Cohesion: 0.07
Nodes (40): CATEGORY_PANEL_DATA, CategoryMetadata, CategoryProductGroup, CategoryRisingPanel(), CategoryRisingPanelProps, BESTSELLER_ITEMS, DAILY_NEEDS_DEALS, DAIRY_BREAKFAST (+32 more)

### Community 13 - "test_discovery_engine.mjs"
Cohesion: 0.14
Nodes (28): AdminModuleErrorBoundaryProps, AdminModuleErrorBoundaryState, App(), PermissionDeniedScreen(), PermissionGate(), PermissionGateProps, useAdminAuth(), useToast() (+20 more)

### Community 14 - "api.mjs"
Cohesion: 0.12
Nodes (30): InteractivePaymentCard(), InteractivePaymentCardProps, PaymentPage(), Props, Section, PaymentProcessingModal(), PaymentProcessingModalProps, PaymentStatus (+22 more)

### Community 15 - "AddToCartButton"
Cohesion: 0.14
Nodes (20): AddAddressModal(), AddAddressModalProps, DeliveryLocationMap(), DeliveryLocationMapProps, AddAddressModal(), AddAddressModalProps, DeliveryLocationMap(), DeliveryLocationMapProps (+12 more)

### Community 16 - "sellerApi.ts"
Cohesion: 0.10
Nodes (48): IconArrowRight(), CATEGORY_DETAILS, SellerIntroPage(), BUSINESS_ENTITY_TYPES, CATEGORIES, FOOD_CATEGORIES, SellerRegistration(), SHOP_TYPES (+40 more)

### Community 17 - "PaymentPage.tsx"
Cohesion: 0.08
Nodes (32): addItemToCart(), getCartItemKey(), isSameCartItem(), mergeCartItems(), normalizeProductName(), removeItemFromCart(), updateItemQtyInCart(), apiAddToCart() (+24 more)

### Community 18 - "api/index.ts"
Cohesion: 0.07
Nodes (28): appTsxContent, appTsxPath, catSEO, distPartnerPath, distProductsPath, dummySEO, dummyShop, edgeContent (+20 more)

### Community 19 - "api.ts"
Cohesion: 0.12
Nodes (33): ACTIVE_STATUSES, ActiveOrderData, ActiveOrderFloatingBar(), checkActiveOrder(), ActiveOrderFloatingBarProps, getBlinkitStatusConfig(), getDistanceStr(), getInitialTrackingData() (+25 more)

### Community 20 - "ref_node_assert"
Cohesion: 0.15
Nodes (25): createSellerRegistrationSession(), generateOrderNumber(), getNextTableId(), getRequestSessionId(), getRequestUserId(), getSellerRegistrationSession(), isDirectRun, isUuid() (+17 more)

### Community 21 - "AddToCartButton"
Cohesion: 0.15
Nodes (16): CategoryDetailModal(), CategoryDetailModalProps, ModalProduct, AddToCartButton(), AddToCartButtonProps, CategoryDetailModal(), CategoryDetailModalProps, ModalProduct (+8 more)

### Community 22 - "admin/src/pages/RolesPage.tsx"
Cohesion: 0.18
Nodes (17): AdminAuthContext, AdminAuthContextType, AdminAuthProvider(), clearAdminToken(), getAdminToken(), request(), setAdminToken(), hasPermission() (+9 more)

### Community 23 - "src/components/CartPage.tsx"
Cohesion: 0.17
Nodes (17): loadAddresses(), CartPage(), loadAddresses(), CartPageProps, getProductDisplay(), AVAILABLE_COUPONS, calculateCouponDiscount(), Coupon (+9 more)

### Community 24 - "AccountPages.tsx"
Cohesion: 0.06
Nodes (29): allDealsUnder99, brandNewDate, crossTenantEdit, deal99Boundary, deal99OutOfStock, deal99TooHigh, deal99Valid, discoveryResult (+21 more)

### Community 25 - "CartPage.tsx"
Cohesion: 0.07
Nodes (29): Accessibility, Available Domains, Available Stacks, Common Rules for Professional UI, Example Workflow, How to Use This Skill, Icons & Visual Elements, Interaction (+21 more)

### Community 26 - "OrderDetailsPage.tsx"
Cohesion: 0.10
Nodes (8): runTests(), backupPath, db, dbPath, runMigration(), isServiceRoleConfigured, supabase, supabaseAdmin

### Community 27 - "apps/admin/src/components/AdminLayout.tsx"
Cohesion: 0.11
Nodes (21): AdminLayout(), AdminLayoutProps, GlobalSearchModal(), Header(), HeaderProps, MobileSidebar(), MobileSidebarProps, ADMIN_NAV_GROUPS (+13 more)

### Community 28 - "src/components/Header.tsx"
Cohesion: 0.14
Nodes (21): Header(), HeaderProps, LOGO_STYLE, BackButton(), BackButtonProps, CategoryNavigation(), CategoryNavigationProps, CategoryNavTab (+13 more)

### Community 29 - "ref_node_path"
Cohesion: 0.10
Nodes (18): adminSessions, body(), corsHeaders, fromBase64Url(), getAuthenticatedRiderId(), getGscAccessToken(), getGscEnvCredentials(), isUuid() (+10 more)

### Community 30 - "DesignSystemGenerator"
Cohesion: 0.09
Nodes (21): 1. OVERVIEW, 1. ROOT CAUSES FOUND & RESOLVED, 2. FILES CHANGED & REFACTORED, 2. MARKETPLACE, 3. COMMERCE, 3. SIDEBAR INFORMATION ARCHITECTURE (9 DOMAINS), 4. CUSTOMER 360 FULL-WIDTH SPECIFICATION, 4. FINANCE (+13 more)

### Community 31 - "customer/src/components/AccountPages.tsx"
Cohesion: 0.15
Nodes (27): AccountPages(), MENU_ITEMS, MenuItem, pageInfo, Props, OrderDetailModal(), AccountSkeleton(), AccountPages() (+19 more)

### Community 32 - "ref_node_fs"
Cohesion: 0.14
Nodes (8): downloadImage(), main(), processFile(), rootDir, appTsx, b64, rootDir, srcImg

### Community 33 - "src/main.tsx"
Cohesion: 0.16
Nodes (17): DUMMY_SHOP_SLUGS, generateAllSitemapsAndRobots(), generatePartnerSitemapXml(), generateRobotsTxt(), generateSellerSitemapXml(), generateSitemapXml(), getEligibleRealShops(), getFileLastmod() (+9 more)

### Community 34 - "seller.ts"
Cohesion: 0.08
Nodes (24): 10. Merchant Payouts, 11. Offers & Coupons, 12. Broadcast & Alerts, 13. Reviews Moderation, 14. Support Tickets, 15. Analytics, 16. Reports Export, 17. Admin Accounts (+16 more)

### Community 35 - "generate-sitemap.mjs"
Cohesion: 0.15
Nodes (8): adminHash, bhanuAdmin, database, databasePath, defaultDemoShops, poojaSupport, rohanSupport, summary

### Community 36 - "src/components/ShopPage.tsx"
Cohesion: 0.17
Nodes (12): BAKERY_PRODUCTS, BEVERAGES_PRODUCTS, DAIRY_PRODUCTS, ELECTRONICS_PRODUCTS, getStoreCatalog(), GROCERY_PRODUCTS, INITIAL_REVIEWS, PHARMACY_PRODUCTS (+4 more)

### Community 37 - "ui-ux-pro-max"
Cohesion: 0.09
Nodes (33): SellerIntroPageProps, AnimatedNumber(), EnrichedOrder, MOCK_REFERENCE_ORDERS, normalizeStatus(), SellerOrders(), SellerOrdersProps, SellerRegistrationProps (+25 more)

### Community 38 - "1. Module-by-Module Feature Audit"
Cohesion: 0.23
Nodes (11): HeaderProps, fallbackThemeContext, Theme, ThemeContext, ThemeContextType, ThemeProvider(), useTheme(), ToastProvider() (+3 more)

### Community 39 - "productDiscoveryEngine.ts"
Cohesion: 0.17
Nodes (17): AdminAuthContext, AdminAuthContextType, AdminAuthProvider(), clearAdminToken(), getAdminToken(), request(), setAdminToken(), hasPermission() (+9 more)

### Community 40 - "AdminPortalApp.tsx"
Cohesion: 0.13
Nodes (8): SitePasswordGate(), SitePasswordGateProps, ErrorBoundaryPage, Props, State, SitePasswordGate(), SitePasswordGateProps, apiVerifySitePassword()

### Community 41 - "customer/src/components/CartPage.tsx"
Cohesion: 0.17
Nodes (17): CartPage(), CartPageProps, getProductDisplay(), AVAILABLE_COUPONS, calculateCouponDiscount(), Coupon, CouponSection(), CouponSectionProps (+9 more)

### Community 42 - "src/components/SearchPage.tsx"
Cohesion: 0.12
Nodes (25): isShopMatchingCategory(), POPULAR_SEARCHES, QUICK_FILTER_CHIPS, SearchPage(), SearchPageProps, ShopCardRow(), ProductCard(), ProductCardProps (+17 more)

### Community 43 - "customer/src/components/ProductDetailPage.tsx"
Cohesion: 0.13
Nodes (21): AddToCartButton(), AddToCartButtonProps, CATEGORY_TITLES, CategoryProductsCarousel(), CategoryProductsCarouselProps, Deals(), DealsProps, ProductCard() (+13 more)

### Community 44 - "AccountSection"
Cohesion: 0.12
Nodes (13): BottomNavBarProps, HIDDEN_VIEWS, FooterProps, NotFoundPageProps, PolicyModalProps, PolicyTab, BottomNavBar(), BottomNavBarProps (+5 more)

### Community 45 - "Shop"
Cohesion: 0.14
Nodes (8): _detect_page_type(), format_ascii_box(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides(), persist_design_system()

### Community 46 - "IPaymentService"
Cohesion: 0.16
Nodes (14): AdminModuleErrorBoundaryProps, AdminModuleErrorBoundaryState, PermissionDeniedScreen(), PermissionGate(), PermissionGateProps, useAdminAuth(), AnalyticsPage(), AnalyticsPageProps (+6 more)

### Community 47 - "customer/src/components/HomeSections.tsx"
Cohesion: 0.20
Nodes (9): ALL_CATEGORY_CARDS, Category, CategoryCardData, getLocationRelevantCategories(), NearbyShopsProps, ROW_1_CATEGORIES, ROW_2_CATEGORIES, ShopByCategory() (+1 more)

### Community 48 - "src/components/ComboOffersPage.tsx"
Cohesion: 0.25
Nodes (3): ComboOffersPageProps, ComboOffersPage(), ComboOffersPageProps

### Community 49 - "test_scroll_and_image_fixes.mjs"
Cohesion: 0.19
Nodes (13): AdminLayout(), AdminLayoutProps, GlobalSearchModal(), GlobalSearchModalProps, Header(), MobileSidebar(), MobileSidebarProps, ADMIN_NAV_GROUPS (+5 more)

### Community 50 - "HomeSections.tsx"
Cohesion: 0.30
Nodes (15): activeSessions, getAdminFromRequest(), handleAdminRoutes(), logAuditAction(), parsePagination(), getGSCCredentials(), GSC_SCOPES, initGSCClient() (+7 more)

### Community 51 - "lib/cartUtils.ts"
Cohesion: 0.50
Nodes (7): addItemToCart(), getCartItemKey(), hasMultipleVariants(), isSameCartItem(), normalizeProductName(), removeItemFromCart(), updateItemQtyInCart()

### Community 53 - "src/components/Deals.tsx"
Cohesion: 0.23
Nodes (10): CATEGORY_TITLES, CategoryProductsCarousel(), CategoryProductsCarouselProps, Deals(), DealsProps, getShopPillInfo(), SHOP_DATA_MAP, ShopInfoPill() (+2 more)

### Community 54 - "src/components/CategoriesPage.tsx"
Cohesion: 0.17
Nodes (13): CartBar(), Props, CartIcon(), CartIconProps, ALL_DETAILED_CATEGORIES, CategoriesPage(), CategoriesPageProps, CATEGORY_SECTIONS (+5 more)

### Community 55 - "src/components/ProductVariantModal.tsx"
Cohesion: 0.33
Nodes (5): COLOR_MAP, ProductVariantModal(), ProductVariantModalProps, resolveColorCode(), ProductVariantOption

### Community 56 - "App"
Cohesion: 0.11
Nodes (17): Detailed Phase Breakdown, Executive Summary, MohallaShop Super Admin Control Center — Master Implementation Plan, Phase 0: Discovery and Baseline Audit, Phase 10: Coupons, Content, and Notifications, Phase 11: Support, Moderation, and Disputes, Phase 12: Analytics, Reporting & Automated QA, Phase 1: Implementation Rules & Engineering Standards (+9 more)

### Community 57 - "components/SellerPortalApp.tsx"
Cohesion: 0.05
Nodes (54): App(), SellerApplicationStatus(), SellerApplicationStatusProps, SellerAuthModal(), SellerAuthModalProps, SellerDashboard(), SellerDashboardProps, FAQS (+46 more)

### Community 58 - "README.md"
Cohesion: 0.09
Nodes (22): 1. Customer Storefront (Port 8444), 1. Overview & Core Mission, 1. TypeScript Strict Type-Check (zero emit):, 2. Automated Core Audit & IDOR Security Test Suite:, 2. Platform Architecture & Applications, 2. Seller Portal (Port 8446), 3. Comprehensive SEO & Metadata Audit Suite (116 assertions):, 3. Delivery Rider Fleet (Port 8447) (+14 more)

### Community 59 - "customer/src/components/BestsellersGrid.tsx"
Cohesion: 0.40
Nodes (3): BESTSELLER_CATEGORIES, BestsellerCategoryItem, BestsellersGridProps

### Community 60 - "rider-routes.mjs"
Cohesion: 0.20
Nodes (9): hashOtp(), verifyOtpHash(), broadcastRealtimeEvent(), calculateDistanceKm(), getAuthenticatedRider(), handleRiderRoutes(), logRiderAudit(), otpStore (+1 more)

### Community 61 - "src/components/Sidebar.tsx"
Cohesion: 0.14
Nodes (13): 1. Authentication & Session, 2. Operations Dashboard, 3. Merchant & Seller Management, 4. Product Catalog & Inventory, 5. Categories Taxonomy, 6. Orders & Fulfillment, 7. Customers, 8. Finance, Payments & Payouts (+5 more)

### Community 62 - "MOHALLASHOP — PRE-TESTING AUDIT, SECURITY HARDENING & RELEASE READINESS REPORT"
Cohesion: 0.14
Nodes (13): 1. High-Priority Defects & Operational Bugs, 2. Medium-Priority Functional Gaps, Issue 10: Reports Center Missing Financial Reconciliation & Tax Exports, Issue 1: Unintended Deletion of Provisioned Admin Users on Server Restart, Issue 2: Customer Account Status Hardcoded to "Active", Issue 3: Missing Customer 360 Profile Tabs, Issue 4: Absence of Delivery, Service Areas & Geolocation Module (Phase 9), Issue 5: Seller Suspension Lacks Operational Safeguards (+5 more)

### Community 63 - "email-service.mjs"
Cohesion: 0.42
Nodes (20): runCompleteEmailSuite(), buildEmailShell(), escapeHtml(), getEmailLogs(), getTransporter(), logEmail(), sendAdminAlertEmail(), sendCustomerOrderPlacedEmail() (+12 more)

### Community 64 - "run"
Cohesion: 0.18
Nodes (3): detect_domain(), _load_csv(), search()

### Community 65 - "generate-logo-bitmap.ps1"
Cohesion: 0.15
Nodes (11): addresses, cartItems, db, deliveries, orderItems, orders, outputPath, payments (+3 more)

### Community 66 - "ref_node_path"
Cohesion: 0.32
Nodes (3): apiProxy, apiProxy, apiProxy

### Community 67 - "crop-logo.ps1"
Cohesion: 0.17
Nodes (9): emptyFormData, partialFormData, resA, resB, resC, revertedData, step1Data, step2Data (+1 more)

### Community 70 - "Detailed Phase Breakdown"
Cohesion: 0.18
Nodes (10): 1. Overall QA Summary, 2. Comprehensive Test Cases by Module, 3. QA Sign-Off, MohallaShop Super Admin — Final UI & Functional QA Report, Test Case 1: Layout & Full-Width Container Check, Test Case 2: Customer Directory & Customer 360 Full-Page Dossier, Test Case 3: Seller KYC Verification & Onboarding Flow, Test Case 4: Hierarchical Sidebar Navigation & Submenus (+2 more)

### Community 71 - "Footer.tsx"
Cohesion: 0.18
Nodes (10): appCode, attaProds, bhanuShop, biscuitProds, breadProds, db, maggiProds, milkProds (+2 more)

### Community 72 - "customer/src/components/CategoryNavigation.tsx"
Cohesion: 0.40
Nodes (3): CategoryNavigationProps, CategoryNavTab, TOP_NAV_CATEGORIES

### Community 74 - "CartIcon"
Cohesion: 0.15
Nodes (15): CartBar(), Props, CartIcon(), CartIconProps, ALL_DETAILED_CATEGORIES, CategoriesPage(), CategoriesPageProps, CATEGORY_SECTIONS (+7 more)

### Community 75 - "SellerDocuments.tsx"
Cohesion: 0.20
Nodes (3): ErrorBoundaryPage, Props, State

### Community 76 - "src/components/AllShopsPage.tsx"
Cohesion: 0.50
Nodes (4): AllShopsPage(), getCategoryPillStyle(), Props, SHOP_CATEGORIES

### Community 77 - "seo.ts"
Cohesion: 0.42
Nodes (6): otpGuardHandler(), getShopsHandler(), checkRateLimit(), rateLimitStore, apiError(), apiSuccess()

### Community 78 - "MohallaShop Super Admin — Implementation Status Report"
Cohesion: 0.20
Nodes (9): 1. Executive Implementation Summary, 2. Implementation Matrix by Module, 3. Detailed Component & Routing Verification, 4. Build, Lint & Automated Verification, 5. Remaining External Blockers, Customer Directory & Customer 360, Key Upgrades Implemented:, MohallaShop Super Admin — Implementation Status Report (+1 more)

### Community 79 - "Detailed Test Logs"
Cohesion: 0.20
Nodes (9): Conclusion, Detailed Test Logs, Executive Test Summary, MohallaShop Super Admin — Comprehensive Test Report, Test Suite 1: Production Client Build (`npm run build`), Test Suite 2: Super Admin Client Build (`npm run build:admin`), Test Suite 3: Super Admin Backend Integration (`node scripts/test_super_admin_features.mjs`), Test Suite 4: Runtime Database & Cross-Talk Audit (`node scripts/test_runtime_audit.mjs`) (+1 more)

### Community 80 - "test_super_admin_features.mjs"
Cohesion: 0.22
Nodes (7): appContent, findShopByIdOrSlug(), homeSectionsContent, mockDataContent, shopPageContent, SHOPS, slugifyShop()

### Community 81 - "dev.mjs"
Cohesion: 0.13
Nodes (7): SQLITE_PATH, supabase, backend, vite, viteBin, graphPath, skipped

### Community 82 - "SupportPage.tsx"
Cohesion: 0.22
Nodes (9): calculateHaversineDistance(), distanceFar, distanceNear, farMatch, findNearbySavedAddress(), mockAddresses, nearHomeMatch, retrieved (+1 more)

### Community 83 - "admin/src/types/admin.ts"
Cohesion: 0.08
Nodes (25): KpiCard(), KpiCardProps, AuditLogsPageProps, DashboardPageProps, SettingsPageProps, AdminCategory, AdminCustomer, AdminOffer (+17 more)

### Community 84 - "MohallaShop REST API (v1) Documentation"
Cohesion: 0.22
Nodes (8): Administrative Control Center, Authentication & OTP, Customer Orders, Delivery Partner (Rider) Fleet, Marketplace Shops & Catalog, Merchant (Seller) Portal, MohallaShop REST API (v1) Documentation, Shopping Cart

### Community 86 - "Ponytail, lazy senior dev mode"
Cohesion: 0.33
Nodes (4): CategoryGroup, CategoryTileItem, HOME_CATEGORY_GROUPS, HomeCategoriesSectionProps

### Community 87 - "BestsellersGrid.tsx"
Cohesion: 0.40
Nodes (5): Icon(), NAV_ITEMS, NavItem, SidebarComponent(), SidebarProps

### Community 91 - "Local Development & Setup Guide"
Cohesion: 0.29
Nodes (6): Local Development & Setup Guide, Monorepo Startup Commands, Prerequisites, Run Everything Together (Unified Dev Server), Run Individual Apps Independently, Running Verification and Quality Gates

### Community 92 - "audit-test-suite.mjs"
Cohesion: 0.60
Nodes (4): main(), request(), results, runTest()

### Community 93 - "Ponytail, lazy senior dev mode"
Cohesion: 0.40
Nodes (4): Before you write: MANDATORY CHECKPOINT RULE, Ponytail, lazy senior dev mode, Supabase Data API Permissions & Migration Security (Effective Oct 30, 2026), The smallest complete change

### Community 95 - "src/components/Sidebar.tsx"
Cohesion: 0.40
Nodes (5): Icon(), NAV_ITEMS, NavItem, SidebarComponent(), SidebarProps

### Community 96 - "src/components/HomeCategoriesSection.tsx"
Cohesion: 0.40
Nodes (4): CategoryGroup, HOME_CATEGORY_GROUPS, HomeCategoriesSection(), HomeCategoriesSectionProps

### Community 97 - "MohallaShop Monorepo Architecture"
Cohesion: 0.40
Nodes (4): Directory Structure, MohallaShop Monorepo Architecture, Overview, Workspaces Mapping

### Community 98 - "types/index.ts"
Cohesion: 0.25
Nodes (5): DeliveryStatusBannerProps, HERO_SLIDES, HeroSlide, HomeHeroCarouselProps, Shop

### Community 99 - "ref_react"
Cohesion: 0.07
Nodes (18): StatusBadgeProps, ToastContext, ToastContextType, ToastItem, adminApi, CategoriesPageProps, NotificationsPageProps, OffersPageProps (+10 more)

### Community 100 - "customer/src/components/ShopPage.tsx"
Cohesion: 0.14
Nodes (15): BAKERY_PRODUCTS, BEVERAGES_PRODUCTS, DAIRY_PRODUCTS, ELECTRONICS_PRODUCTS, getStoreCatalog(), GROCERY_PRODUCTS, INITIAL_REVIEWS, PHARMACY_PRODUCTS (+7 more)

### Community 101 - "src/components/HomeHeroCarousel.tsx"
Cohesion: 0.40
Nodes (4): HERO_SLIDES, HeroSlide, HomeHeroCarousel(), HomeHeroCarouselProps

### Community 102 - "MohallaShop Super Admin — Route and Component Map"
Cohesion: 0.40
Nodes (4): Layout and Shared Primitives, MohallaShop Super Admin — Route and Component Map, Route & Page Component Registry, Routing Architecture

### Community 103 - "MohallaShop Super Admin — Application Security Checklist & Verification"
Cohesion: 0.50
Nodes (3): High-Risk Action Guardrails, MohallaShop Super Admin — Application Security Checklist & Verification, Security Controls & Verification Matrix

### Community 104 - "cleanEnglishAddress"
Cohesion: 0.22
Nodes (9): AddressItem, DEFAULT_POPULAR_AREAS, LocationModal(), LocationModalProps, AddressItem, DEFAULT_POPULAR_AREAS, LocationModal(), LocationModalProps (+1 more)

### Community 113 - "src/components/HomeSections.tsx"
Cohesion: 0.20
Nodes (10): ALL_CATEGORY_CARDS, Category, CategoryCardData, getLocationRelevantCategories(), NearbyShops(), NearbyShopsProps, ROW_1_CATEGORIES, ROW_2_CATEGORIES (+2 more)

### Community 116 - "test_super_admin_features.mjs"
Cohesion: 0.20
Nodes (9): adminUser, expectedTables, latestLog, partners, testPayment, testSeller, testUser, updatedCustomer (+1 more)

### Community 117 - "seo.ts"
Cohesion: 0.28
Nodes (8): DUMMY_SHOP_SLUGS, getBreadcrumbJsonLd(), getCategoryPageSEO(), getShopPageSEO(), isGenuinePublicShop(), MAIN_BASE_URL, PageSEOConfig, PARTNER_BASE_URL

### Community 118 - "SellerOrder"
Cohesion: 0.09
Nodes (21): AnimatedCounter(), AnimatedCounterProps, chimeSynth, ChimeSynthesizer, OrderAlertManager(), OrderAlertManagerProps, SellerAnalytics(), SellerCustomers() (+13 more)

### Community 119 - "test_rider_landing_flow.mjs"
Cohesion: 0.29
Nodes (6): db, DB_PATH, __dirname, __filename, getRiderPortalRoute(), runTests()

### Community 121 - "customer/src/components/AllShopsPage.tsx"
Cohesion: 0.50
Nodes (4): AllShopsPage(), getCategoryPillStyle(), Props, SHOP_CATEGORIES

### Community 122 - "test_security_remediation.mjs"
Cohesion: 0.70
Nodes (4): delay(), runSecurityRemediationTests(), waitForServer(), generateOtp()

### Community 124 - "test_order_tracking_support.mjs"
Cohesion: 0.67
Nodes (3): db, main(), request()

### Community 125 - "src/components/PartnerPortalModal.tsx"
Cohesion: 0.50
Nodes (3): PartnerPortalModal(), PartnerPortalModalProps, PartnerPortalType

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getShopPageSEO()` connect `seo.ts` to `api/index.ts`, `src/App.tsx`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `SellerPortalApp()` (e.g. with `IconAnalytics()` and `IconDashboard()`) actually correct?**
  _`SellerPortalApp()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `riderApi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._
- **Why does `getCategoryPageSEO()` connect `seo.ts` to `api/index.ts`, `src/App.tsx`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `SellerPortalApp()` (e.g. with `IconAnalytics()` and `IconDashboard()`) actually correct?**
  _`SellerPortalApp()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `riderApi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04706264199935086 - nodes in this community are weakly interconnected._
- **Why does `MAIN_BASE_URL` connect `seo.ts` to `api/index.ts`, `src/App.tsx`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._