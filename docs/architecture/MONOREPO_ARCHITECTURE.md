# MohallaShop Monorepo Architecture

## Overview
MohallaShop has been structured into a clean, modern, multi-app monorepo separating frontends, backend, shared packages, database, and documentation.

## Directory Structure

```text
MohallaShop-Website/
  apps/
    customer/          # Customer storefront (browsing, search, cart, checkout, payments, profile)
    seller/            # Merchant & seller portal (onboarding, catalog, inventory, order processing)
    rider/             # Delivery fleet portal (shift toggle, order pickup, delivery OTP)
    admin/             # Super Admin control center (approvals, catalog moderation, commissions, SEO)
  backend/
    src/
      config/          # Env, Supabase client, and SQLite database configuration
      middleware/      # Auth guards, rate limiting, and error handling
      validators/      # Input schemas and validation
      utils/           # Crypto (SHA-256 OTP hashing, HMAC tokens), standard responses
      controllers/     # Shop, product, order, auth, admin, rider controllers
      routes/          # REST API endpoints organized under /api/v1 (with /api backward compatibility)
      app.ts           # Central Express/HTTP application configuration
      server.ts        # Server entrypoint listening on port 8787
    tests/             # Automated integration and health tests
    package.json       # Backend workspace configuration
  packages/
    api-client/        # Shared type-safe REST API client and cart calculation utilities
    shared-types/      # Centralized TypeScript types (User, Shop, Product, OrderRecord, etc.)
    ui/                # Reusable UI component library (AddToCartButton, BackButton, etc.)
  database/
    supabase/
      migrations/      # Canonical PostgreSQL migrations for Supabase
    sqlite/            # Offline development and local edge caching SQLite database
    seeds/             # Seed data for marketplace initialization
  docs/
    architecture/      # Architecture overview and system flow diagrams
    api/               # REST API v1 endpoint documentation
    setup/             # Local setup, environment reference, and deployment guide
  scripts/             # Quality gates, verification suites, and pre-rendering generators
  package.json         # Root monorepo workspace configuration
  pnpm-workspace.yaml  # Monorepo workspace configuration for pnpm
  .env.example         # Environment variable templates
  .gitignore           # Git ignore rules protecting credentials and build artifacts
  README.md            # Quickstart and monorepo developer documentation
```

## Workspaces Mapping

| Package / App | Workspace Identifier | Port (Dev) | Domain / Route |
| :--- | :--- | :--- | :--- |
| **Customer App** | `@mohallashop/customer` | `8444` | `https://mohallashop.in` |
| **Seller App** | `@mohallashop/seller` | `8446` | `https://seller.mohallashop.in` |
| **Rider App** | `@mohallashop/rider` | `8447` | `https://partner.mohallashop.in` |
| **Admin App** | `mohallashop-admin` | `8448` | `https://mohallashop.in/admin` |
| **Backend API** | `@mohallashop/backend` | `8787` | `/api/v1/*` |
| **Shared Types** | `@mohallashop/shared-types` | N/A | Shared package |
| **API Client** | `@mohallashop/api-client` | N/A | Shared package |
| **UI Library** | `@mohallashop/ui` | N/A | Shared package |
