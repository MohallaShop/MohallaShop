# Local Development & Setup Guide

## Prerequisites
- Node.js >= 20.x
- npm >= 10.x (or pnpm >= 9.x)

## Monorepo Startup Commands

### Run Everything Together (Unified Dev Server)
```bash
npm run dev
```
Starts the backend on port `8787` and Vite customer storefront on port `8444`.

### Run Individual Apps Independently

```bash
# 1. Customer Storefront (Port 8444)
npm run dev:customer

# 2. Seller Portal (Port 8446)
npm run dev:seller

# 3. Rider App (Port 8447)
npm run dev:rider

# 4. Admin App (Port 8448)
npm run dev:admin

# 5. Backend REST API (Port 8787)
npm run dev:backend
```

## Running Verification and Quality Gates
```bash
# Run all automated tests (TypeScript, Security, Rate Limits, SEO)
npm run verify

# Build production bundle with sitemaps & route pre-rendering
npm run build
```
