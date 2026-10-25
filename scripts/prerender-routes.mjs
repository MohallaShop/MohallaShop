// scripts/prerender-routes.mjs
// Lightweight Static Pre-rendering for MohallaShop Public Routes
// Ensures Googlebot and Search Engines receive exact, pre-rendered <title>,
// <meta description>, <link rel="canonical">, OpenGraph and Twitter tags on initial HTTP GET.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { STATIC_ROUTES, PUBLIC_CATEGORY_ROUTES } from "./generate-sitemap.mjs";

const rootDir = import.meta.dirname ? path.resolve(import.meta.dirname, "..") : process.cwd();
const distDir = path.resolve(rootDir, "dist");
const BASE_URL = process.env.VITE_SITE_URL || "https://www.mohallashop.in";

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function injectMetadata(html, { title, description, canonical, robots = "index, follow" }) {
  let updated = html;

  // 1. Replace <title>
  if (title) {
    updated = updated.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  }

  // 2. Replace <meta name="description">
  if (description) {
    updated = updated.replace(
      /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(description)}" />`
    );
  }

  // 3. Replace <link rel="canonical">
  if (canonical) {
    updated = updated.replace(
      /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
      `<link rel="canonical" href="${canonical}" />`
    );
  }

  // 4. Replace <meta name="robots">
  if (robots) {
    updated = updated.replace(
      /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="robots" content="${robots}" />`
    );
  }

  // 5. Replace OpenGraph tags
  if (title) {
    updated = updated.replace(
      /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(title)}" />`
    );
  }
  if (description) {
    updated = updated.replace(
      /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    );
  }
  if (canonical) {
    updated = updated.replace(
      /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta property="og:url" content="${canonical}" />`
    );
  }

  // 6. Replace Twitter tags
  if (title) {
    updated = updated.replace(
      /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`
    );
  }
  if (description) {
    updated = updated.replace(
      /<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`
    );
  }

  return updated;
}

export function prerenderAllRoutes() {
  const indexHtmlPath = path.resolve(distDir, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    console.warn("⚠ dist/index.html not found. Run `vite build` first.");
    return { count: 0 };
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, "utf-8");
  let generatedCount = 0;

  // 1. Static Marketplace Core Routes
  for (const page of STATIC_ROUTES) {
    if (page.path === "/" || page.path === "") continue; // Already dist/index.html

    const cleanPath = page.path.replace(/^\/+/, "");
    const targetDir = path.resolve(distDir, cleanPath);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const canonical = `${BASE_URL}${page.path}`;
    const pageHtml = injectMetadata(baseHtml, {
      title: page.title,
      description: page.description,
      canonical,
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    });

    fs.writeFileSync(path.resolve(targetDir, "index.html"), pageHtml, "utf-8");
    generatedCount++;
  }

  // 2. Public Category Routes
  for (const cat of PUBLIC_CATEGORY_ROUTES) {
    const targetDir = path.resolve(distDir, "category", cat.slug);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const canonical = `${BASE_URL}/category/${cat.slug}`;
    const title = `${cat.name} Online - Fast Local Delivery | MohallaShop`;
    const description = `Order fresh ${cat.name.toLowerCase()} online at best local prices in Morena. Get 15-30 minute doorstep delivery from your neighborhood stores on MohallaShop.`;

    const pageHtml = injectMetadata(baseHtml, {
      title,
      description,
      canonical,
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    });

    fs.writeFileSync(path.resolve(targetDir, "index.html"), pageHtml, "utf-8");
    generatedCount++;
  }

  // 3. Partner & Rider Landing Page
  const partnerDir = path.resolve(distDir, "partner");
  if (!fs.existsSync(partnerDir)) {
    fs.mkdirSync(partnerDir, { recursive: true });
  }
  const partnerHtml = injectMetadata(baseHtml, {
    title: "MohallaShop Delivery Partner - Rider Fleet App",
    description: "Join MohallaShop as a delivery partner in Morena. Enjoy flexible shifts, instant delivery payouts, and earn daily delivering neighborhood essentials.",
    canonical: "https://partner.mohallashop.in/",
    robots: "index, follow",
  });
  fs.writeFileSync(path.resolve(partnerDir, "index.html"), partnerHtml, "utf-8");
  generatedCount++;

  // 4. Seller Landing Page
  const sellerDir = path.resolve(distDir, "seller");
  if (!fs.existsSync(sellerDir)) {
    fs.mkdirSync(sellerDir, { recursive: true });
  }
  const sellerHtml = injectMetadata(baseHtml, {
    title: "Sell on MohallaShop - Merchant & Seller Portal",
    description: "Grow your local shop online with MohallaShop. List your products, accept neighborhood orders, and get 15-30 minute instant customer deliveries in Morena.",
    canonical: "https://seller.mohallashop.in/",
    robots: "index, follow",
  });
  fs.writeFileSync(path.resolve(sellerDir, "index.html"), sellerHtml, "utf-8");
  generatedCount++;

  console.log(`\x1b[32m✔ Successfully pre-rendered ${generatedCount} static routes in dist/\x1b[0m`);
  return { count: generatedCount };
}

// Auto-run if executed directly
if (!process.argv[1] || process.argv[1].endsWith("prerender-routes.mjs")) {
  prerenderAllRoutes();
}
