# MohallaShop 🛍️

> **Apne Mohalle Ki Dukan, Ab Apne Mobile Per.**  
> Hyper-local quick-commerce ecosystem connecting neighborhood kirana stores, fresh fruit & vegetable vendors, pharmacies, and daily essentials shops directly with local residents.

---

## 1. Overview & Core Mission

MohallaShop is a full-stack, multi-portal quick-commerce platform designed for local Indian commerce. Customers can browse nearby verified shops, add products to cart, choose instant 15–30 minute delivery or scheduled slots, pay via UPI/COD/Cards, and track orders in real time. Local shop owners manage inventory, prices, and orders through a dedicated Seller Portal, while registered riders fulfill deliveries via the Partner/Rider Portal.

---

## 2. Platform Architecture & Applications

The repository houses a unified multi-tenant architecture serving 4 primary applications:

| Application | Primary Domain / Route | Target Audience | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Customer Marketplace** | `mohallashop.in` | Local Shoppers | Store discovery, product catalog, cart, checkout, live Leaflet tracking, customer OTP auth |
| **Seller Portal** | `seller.mohallashop.in` (`/seller`) | Kirana Owners | Shop profile, catalog management, real-time incoming orders, revenue, inventory alerts |
| **Rider / Partner Fleet** | `partner.mohallashop.in` (`/is`, `/partner`) | Delivery Riders | Delivery task dispatch, OTP pickup/drop confirmation, live GPS route, daily earnings |
| **Super Admin Panel** | `/admin` (or `admin/` standalone Vite app) | Platform Ops | Seller onboarding approval, system metrics, audit logs, dispute handling, SEO diagnostics |

---

## 3. Technology Stack

- **Frontend Core**: [React 19](https://react.dev/), [TypeScript 5.7](https://www.typescriptlang.org/), [Vite 8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + Custom Design Tokens (`src/styles/`)
- **Icons & Animation**: `lucide-react`, `motion`
- **Mapping & Geo**: [Leaflet](https://leafletjs.com/) (`react-leaflet`), `h3-js` (geohash spatial indexing)
- **Backend API**: Node.js Native HTTP / Micro-service API (`server/api.ts`) running on port `8787`
- **Database**:
  - Local / Fast Runtime: [SQLite](https://www.sqlite.org/) via `better-sqlite3` (`data/MohallShop.sqlite`)
  - Cloud / Auth / Production: [Supabase](https://supabase.com/) PostgreSQL + Edge Functions
- **SEO & Search Indexing**: Automated XML sitemaps generator (`scripts/generate-sitemap.ts`), Google Search Console REST integration (`server/google-search-console.ts`)
- **Transactional Communications**: NodeMailer SMTP (`server/email-service.ts`) for OTPs & notifications

---

## 4. Monorepo Directory Structure

```text
MohallaShop-Website/
├── apps/
│   ├── customer/               # Customer Marketplace app (Browsing, Search, Cart, Checkout)
│   ├── seller/                 # Seller Portal app (Catalog, Inventory, Orders, Settings)
│   ├── rider/                  # Rider Fleet app (Delivery dispatch, OTP completion, GPS)
│   └── admin/                  # Super Admin Control Center app
├── backend/
│   ├── src/
│   │   ├── config/             # Env and database configurations
│   │   ├── controllers/        # REST controllers (Shop, Product, Order, Auth)
│   │   ├── middleware/         # Auth, rate limiting, and error handling
│   │   ├── repositories/       # Database access layer
│   │   ├── routes/             # REST routes under /api/v1
│   │   ├── services/           # Business logic
│   │   ├── utils/              # Crypto and response utilities
│   │   ├── app.ts              # Express application config
│   │   └── server.ts           # Backend server entrypoint
│   └── package.json
├── packages/
│   ├── api-client/             # Unified type-safe API client & cart calculations
│   ├── shared-types/           # Shared TypeScript domain models & schemas
│   └── ui/                     # Shared UI component library
├── database/
│   ├── supabase/migrations/    # Supabase PostgreSQL migrations
│   ├── sqlite/                 # SQLite offline development database
│   └── seeds/                  # Seed fixtures
├── docs/
│   ├── architecture/           # Monorepo architecture specifications
│   ├── api/                    # REST API (v1) documentation
│   └── setup/                  # Local setup & migration guide
├── scripts/                    # Build, verification, and pre-rendering generators
├── pnpm-workspace.yaml         # pnpm monorepo workspace definition
├── vercel.json                 # Vercel deployment & multi-domain routing
└── package.json                # Monorepo root workspace configuration
```
├── server/                     # Backend API & Server Services
│   ├── api.mjs                 # Main HTTP API router and middleware orchestrator
│   ├── admin-routes.mjs        # Super Admin API endpoints
│   ├── rider-routes.mjs        # Delivery Rider dispatch & payout endpoints
│   ├── discovery-engine.mjs    # Algorithmic ranking, ₹99 deals & bestseller indexing
│   ├── database.mjs            # SQLite schema initialization and query layer
│   ├── email-service.mjs       # OTP email generation and SMTP transporter
│   ├── rate-limiter.mjs        # 60s OTP cooldown & 3-attempt brute-force protection
│   └── supabase.mjs            # Supabase service role client
├── admin/                      # Standalone Super Admin Vite application
├── data/                       # Local SQLite database files (MohallShop.sqlite)
├── scripts/                    # Automated diagnostics, tests & build tools
│   ├── audit-test-suite.mjs    # Security, IDOR & OTP cooldown regression suite
│   ├── test_seo_audit.mjs      # 116-test comprehensive SEO & metadata verification
│   ├── test_discovery_engine.mjs # Algorithmic discovery & ranking validation
│   ├── test_subdomain_routing.mjs # Multi-domain host resolution verification
│   └── generate-sitemap.mjs    # Sitemap and robots.txt generation
├── package.json                # Project dependencies and build scripts
├── tsconfig.json               # TypeScript compiler configuration
├── vercel.json                 # Production routing, domain rewrites & security headers
└── vite.config.ts              # Vite bundling, aliases, basic-ssl & proxy configuration
```

---

## 5. Local Installation & Startup

### Prerequisites
- **Node.js**: `v20.x` or higher
- **Package Manager**: `npm` or `pnpm`

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

### Step 3: Run the Development Server

#### Option A: Unified Full-Stack Server
```bash
# Starts Backend API (port 8787) and Customer Storefront (port 8444) concurrently:
npm run dev
```

#### Option B: Run Monorepo Apps Individually
```bash
# 1. Customer Storefront (Port 8444)
npm run dev:customer

# 2. Seller Portal (Port 8446)
npm run dev:seller

# 3. Delivery Rider Fleet (Port 8447)
npm run dev:rider

# 4. Super Admin Panel (Port 8448)
npm run dev:admin

# 5. Central REST Backend (Port 8787)
npm run dev:backend
```

---

## 6. Environment Variables

Create `.env.local` using the placeholders below:

```ini
# Client-Side (Vite)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_API_BASE_URL=

# Server-Side (Private — never use VITE_ here)
SITE_PASSWORD=your-access-password
SITE_ACCESS_ENABLED=true
API_PORT=8787
NODE_ENV=development

# One-time admin bootstrap (run explicitly, never in CI)
ADMIN_INITIAL_PASSWORD=choose-a-strong-password
SUPABASE_PROJECT_REF=your-project-ref
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# SMTP / Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="MohallaShop" <your-email@gmail.com>

# Supabase Server Admin
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Google Search Console (Optional Server-Side SEO)
GOOGLE_SEARCH_CONSOLE_SITE_URL=https://mohallashop.in/
GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL=mohallashop-seo@mohallashop.iam.gserviceaccount.com
GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

---

## 7. Database & Data Safety

- **Local Development**: Uses `data/MohallShop.sqlite`. Run `npm run db:init` to ensure tables and schemas are created without wiping records.
- **Production Rules**:
  - Never execute destructive cleanup scripts or `DROP TABLE` commands.
  - Production orders, users, seller catalogs, and delivery records are persistent.
  - Seller products are protected by strict cross-tenant IDOR validation in `discovery-engine.mjs` and `api.mjs`.

---

## 8. Verification, Testing & Build Commands

Always run these commands before committing or deploying:

```bash
# 1. TypeScript Strict Type-Check (zero emit):
npx tsc --noEmit

# 2. Automated Core Audit & IDOR Security Test Suite:
node scripts/audit-test-suite.ts

# 3. Comprehensive SEO & Metadata Audit Suite (116 assertions):
node scripts/test_seo_audit.ts

# 4. Product Discovery & Ranking Validation Suite (32 assertions):
node scripts/test_discovery_engine.ts

# 5. Multi-Domain Host & Subdomain Routing Suite:
node scripts/test_subdomain_routing.ts

# 6. Production Bundle Build (includes automated sitemap generation):
npm run build
```

---

## 9. Deployment & Host Routing

The platform deploys on **Vercel** with routing rules configured in `vercel.json`:

- `mohallashop.in/*` &rarr; Marketplace Customer App
- `seller.mohallashop.in/*` &rarr; Dedicated Seller Portal
- `partner.mohallashop.in/*` or `/is` &rarr; Delivery Fleet Partner App
- `/admin` &rarr; Platform Operations Admin Portal

---

## 10. Developer Guide: Where to Modify Major Features

| Feature / Domain | Primary Files to Inspect / Modify |
| :--- | :--- |
| **Customer App Router & Flow** | `src/App.tsx`, `src/components/Header.tsx`, `src/components/CartBar.tsx` |
| **Catalog & Shop Listing** | `src/data/mockData.ts`, `src/components/ShopPage.tsx`, `src/components/AllShopsPage.tsx` |
| **Categories & Banners** | `src/components/HomeCategoriesSection.tsx`, `src/components/HomeHeroCarousel.tsx`, `src/data/promoBanners.ts` |
| **Checkout & Order Tracking** | `src/components/CartPage.tsx`, `src/components/PaymentPage.tsx`, `src/components/OrderTrackingPage.tsx` |
| **Seller Portal** | `src/components/seller/SellerPortalApp.tsx`, `server/api.ts` |
| **Delivery Rider Partner App** | `src/components/rider/RiderPortalApp.tsx`, `server/rider-routes.ts` |
| **Discovery & Search Algorithms**| `server/discovery-engine.ts`, `src/components/SearchPage.tsx` |
| **SEO, Sitemaps & Structured Data**| `src/lib/seo.ts`, `scripts/generate-sitemap.ts`, `server/google-search-console.ts` |
| **Styling & Design Tokens** | `src/styles/tokens.css`, `src/styles/components.css`, `src/styles/index.css` |
