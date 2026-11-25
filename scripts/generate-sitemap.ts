import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const rootDir = import.meta.dirname ? path.resolve(import.meta.dirname, "..") : process.cwd();
const publicDir = path.resolve(rootDir, "public");

const BASE_URL = process.env.VITE_SITE_URL || "https://www.mohallashop.in";
const TODAY = new Date().toISOString().split("T")[0];

function xmlEscape(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function slugify(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-")
    .trim();
}

function getFileLastmod(relPath, fallback = TODAY) {
  try {
    const fullPath = path.resolve(rootDir, relPath);
    if (fs.existsSync(fullPath)) {
      const stats = fs.statSync(fullPath);
      return stats.mtime.toISOString().split("T")[0];
    }
  } catch { }
  return fallback;
}

/**
 * 1. CORE PUBLIC MARKETPLACE ROUTES
 * Audited evergreen routes that provide useful public content and should be indexed.
 */
export const STATIC_ROUTES = [
  {
    path: "/",
    file: "customer/src/App.tsx",
    priority: "1.0",
    changefreq: "daily",
    title: "MohallaShop - Apne Mohalle Ki Dukan",
    description: "Fast 15-30 minute delivery from your trusted neighborhood kirana, dairy, pharmacy, and local shops in Morena.",
  },
  {
    path: "/all-shops",
    file: "customer/src/components/AllShopsPage.tsx",
    priority: "0.9",
    changefreq: "daily",
    title: "All Local Stores & Kirana Dukaan - MohallaShop",
    description: "Browse verified local kirana, dairy, pharmacy, and daily needs stores on MohallaShop.",
  },
  {
    path: "/categories",
    file: "customer/src/components/CategoriesPage.tsx",
    priority: "0.9",
    changefreq: "weekly",
    title: "Shop by Category - Fresh Groceries & Daily Needs | MohallaShop",
    description: "Fruits, vegetables, dairy, staples, snacks, personal care, and more delivered in 15-30 mins.",
  },
  {
    path: "/products",
    file: "customer/src/components/ProductListingPage.tsx",
    priority: "0.9",
    changefreq: "daily",
    title: "Products, Daily Deals & Discounts - MohallaShop",
    description: "Explore discounted grocery items and fresh essentials with instant delivery on MohallaShop.",
  },
  {
    path: "/combo-offers",
    file: "customer/src/components/ComboOffersPage.tsx",
    priority: "0.8",
    changefreq: "daily",
    title: "Value Packs & Combo Offers - MohallaShop",
    description: "Save big on family grocery combos and daily kitchen value bundles on MohallaShop.",
  },
  {
    path: "/search",
    file: "customer/src/components/SearchPage.tsx",
    priority: "0.7",
    changefreq: "weekly",
    title: "Search Essentials & Groceries - MohallaShop",
    description: "Search across hundreds of grocery items and neighborhood stores on MohallaShop.",
  },
];

/**
 * 1B. PUBLIC HIGH-VALUE CATEGORY LANDING ROUTES
 * Canonical category routes providing targeted quick-commerce landing pages in Morena.
 */
export const PUBLIC_CATEGORY_ROUTES = [
  { slug: "fruits-veg", name: "Fruits & Vegetables", priority: "0.85", changefreq: "daily" },
  { slug: "dairy-breakfast", name: "Dairy & Breakfast", priority: "0.85", changefreq: "daily" },
  { slug: "cold-drinks-juices", name: "Cold Drinks & Juices", priority: "0.80", changefreq: "weekly" },
  { slug: "snacks-munchies", name: "Snacks & Munchies", priority: "0.80", changefreq: "weekly" },
  { slug: "grocery-staples", name: "Grocery & Staples", priority: "0.85", changefreq: "daily" },
  { slug: "tea-coffee", name: "Tea, Coffee & Health Drinks", priority: "0.75", changefreq: "weekly" },
  { slug: "bakery-biscuits", name: "Bakery & Biscuits", priority: "0.80", changefreq: "daily" },
  { slug: "sweet-tooth", name: "Sweet Tooth & Chocolates", priority: "0.75", changefreq: "weekly" },
  { slug: "sauces-instant", name: "Instant Food & Noodles", priority: "0.75", changefreq: "weekly" },
  { slug: "personal-care", name: "Personal Care & Hygiene", priority: "0.75", changefreq: "weekly" },
  { slug: "pharma-wellness", name: "Pharmacy & Daily Wellness", priority: "0.85", changefreq: "daily" },
  { slug: "cleaning-essentials", name: "Household & Cleaning", priority: "0.75", changefreq: "weekly" },
];

/**
 * Dummy/testing shop slugs that must NEVER be added to the production sitemap.
 */
const DUMMY_SHOP_SLUGS = new Set([
  "daily-needs-store",
  "medplus-pharmacy",
  "ramesh-kirana-store",
  "ramesh-kirana",
  "gadget-hub",
  "apna-sabzi-bhandar",
  "krishna-dairy-milk",
  "bake-fresh-bakery",
  "agarwal-sweets-snacks",
  "kisan-atta-chakkhi",
  "cool-sip-beverages",
  "bhanu-kirana-daily-needs",
  "fresh-bazaar",
  "chambal-pure-milk",
  "kisan-fresh-sabzi",
  "sharma-ji-namkeen",
  "gupta-general-store",
  "patanjali-arogya",
  "morena-agro-dal-rice",
  "snack-point-chaat",
  "amul-ice-cream-parlour",
  "shree-ganesh-kirana",
  "royal-bakers-studio",
  "juice-junction-shakes",
  "balaji-mobile-electronics",
]);

/**
 * Query eligible REAL public shops from the local SQLite database.
 * Eligibility Criteria:
 * - Must be an active, open shop (is_open = 1)
 * - Must be linked to an approved seller (status = 'approved', seller_id is not null)
 * - Must NOT be a known dummy fixture
 */
async function getEligibleRealShops() {
  const realShops = [];
  try {
    const dbFile = path.resolve(rootDir, "data/MohallShop.sqlite");
    if (fs.existsSync(dbFile)) {
      const { DatabaseSync } = await import("node:sqlite");
      const db = new DatabaseSync(dbFile);

      // Verify tables exist before querying
      const tableCheck = db.prepare(
        "SELECT count(*) as cnt FROM sqlite_master WHERE type='table' AND name IN ('shops', 'sellers')"
      ).get();

      if (tableCheck && tableCheck.cnt >= 2) {
        const rows = db.prepare(`
          SELECT s.id, s.name, s.category, s.tag, s.image_url, s.address, s.is_open, s.seller_id,
                 sel.status AS seller_status, sel.store_name
          FROM shops s
          INNER JOIN sellers sel ON (s.seller_id = sel.id OR sel.shop_id = s.id)
          WHERE s.is_open = 1
            AND sel.status = 'approved'
            AND s.seller_id IS NOT NULL
        `).all();

        for (const row of rows) {
          const shopSlug = slugify(row.name);
          // Strictly exclude dummy fixtures and test data
          if (!DUMMY_SHOP_SLUGS.has(shopSlug) && row.name && !row.name.toLowerCase().includes("test")) {
            realShops.push({
              id: row.id,
              slug: shopSlug,
              name: row.name,
              img: row.image_url,
              address: row.address || "Morena",
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn("Real shop sitemap check notice (graceful fallback):", err.message);
  }
  return realShops;
}

export async function generateSitemapXml() {
  const urlEntries = [];

  // 1. Static Marketplace Core Routes
  for (const page of STATIC_ROUTES) {
    const loc = `${BASE_URL}${page.path === "/" ? "/" : page.path}`;
    const lastmod = page.file ? getFileLastmod(page.file) : TODAY;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`);
  }

  // 2. High-Value Public Category Landing Routes
  const categoriesFileLastmod = getFileLastmod("customer/src/components/CategoriesPage.tsx");
  for (const cat of PUBLIC_CATEGORY_ROUTES) {
    const loc = `${BASE_URL}/category/${cat.slug}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${categoriesFileLastmod}</lastmod>
    <changefreq>${cat.changefreq}</changefreq>
    <priority>${cat.priority}</priority>
  </url>`);
  }

  // 3. Future Real Shop Pages (Zero dummy shops included)
  const realShops = await getEligibleRealShops();
  for (const shop of realShops) {
    const loc = `${BASE_URL}/shop/${shop.slug}`;
    const imgLoc = shop.img?.startsWith("http") ? shop.img : `${BASE_URL}${shop.img || "/mohallashop.png"}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${shop.lastmod || TODAY}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.80</priority>
    <image:image>
      <image:loc>${xmlEscape(imgLoc)}</image:loc>
      <image:title>${xmlEscape(shop.name)}</image:title>
      <image:caption>Order online from ${xmlEscape(shop.name)} with 15-30 minute doorstep delivery</image:caption>
    </image:image>
  </url>`);
  }

  return {
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`,
    count: STATIC_ROUTES.length + PUBLIC_CATEGORY_ROUTES.length + realShops.length,
    coreRoutesCount: STATIC_ROUTES.length,
    categoriesCount: PUBLIC_CATEGORY_ROUTES.length,
    realShopsCount: realShops.length,
  };
}

export function generateRobotsTxt() {
  return `# robots.txt for MohallaShop
# Google Search Console & Webmaster Indexing Rules
User-agent: *
Allow: /
Allow: /all-shops
Allow: /categories
Allow: /category/
Allow: /categories/
Allow: /products
Allow: /combo-offers
Allow: /search$
Allow: /search
Allow: /shop/

# Disallow private transactional routes and administrative portals
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /supabase/
Disallow: /functions/
Disallow: /cart
Disallow: /checkout
Disallow: /payment
Disallow: /order-success/
Disallow: /track-order/
Disallow: /orders/
Disallow: /orders
Disallow: /account
Disallow: /login
Disallow: /register

# Disallow partner portal authentication and status tracking
Disallow: /seller/register
Disallow: /seller/login
Disallow: /seller/status
Disallow: /seller/dashboard

# Disallow dynamic search query parameter crawling to protect crawl budget
Disallow: /search?*
Disallow: /*?*q=*

# XML Sitemap Locations
Sitemap: ${BASE_URL}/sitemap.xml
Sitemap: https://seller.mohallashop.in/sitemap-seller.xml
Sitemap: https://partner.mohallashop.in/sitemap-partner.xml
`;
}

function generateSellerSitemapXml() {
  const SELLER_BASE = "https://seller.mohallashop.in";
  // Only the public seller onboarding intro page is submitted for indexing.
  // /register, /login, /status, and /dashboard are excluded from search indexing.
  const sellerLastmod = getFileLastmod("seller/customer/src/components/seller/SellerIntroPage.tsx");
  const sellerRoutes = [
    { path: "/", priority: "1.0", changefreq: "weekly", lastmod: sellerLastmod },
  ];

  const entries = sellerRoutes.map(
    (r) => `  <url>
    <loc>${SELLER_BASE}${r.path === "/" ? "/" : r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

function generatePartnerSitemapXml() {
  const PARTNER_BASE = "https://partner.mohallashop.in";
  // Only the public rider onboarding intro page is submitted for indexing.
  // /register, /login, and /status are excluded from search results.
  const partnerLastmod = getFileLastmod("seller/customer/src/components/seller/SellerIntroPage.tsx");
  const partnerRoutes = [
    { path: "/", priority: "1.0", changefreq: "weekly", lastmod: partnerLastmod },
  ];

  const entries = partnerRoutes.map(
    (r) => `  <url>
    <loc>${PARTNER_BASE}${r.path === "/" ? "/" : r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

export async function generateAllSitemapsAndRobots() {
  // Ensure public directory exists
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  // Generate files
  const sitemapData = await generateSitemapXml();
  const sellerSitemapContent = generateSellerSitemapXml();
  const partnerSitemapContent = generatePartnerSitemapXml();
  const robotsContent = generateRobotsTxt();

  const sitemapPath = path.resolve(publicDir, "sitemap.xml");
  const sellerSitemapPath = path.resolve(publicDir, "sitemap-seller.xml");
  const partnerSitemapPath = path.resolve(publicDir, "sitemap-partner.xml");
  const robotsPath = path.resolve(publicDir, "robots.txt");

  fs.writeFileSync(sitemapPath, sitemapData.xml, "utf-8");
  fs.writeFileSync(sellerSitemapPath, sellerSitemapContent, "utf-8");
  fs.writeFileSync(partnerSitemapPath, partnerSitemapContent, "utf-8");
  fs.writeFileSync(robotsPath, robotsContent, "utf-8");

  return {
    sitemapPath,
    sellerSitemapPath,
    partnerSitemapPath,
    robotsPath,
    sitemapData,
  };
}

// Auto-run if executed as CLI entry script
const isMainScript = !process.argv[1] || process.argv[1].endsWith("generate-sitemap.ts");
if (isMainScript) {
  const result = await generateAllSitemapsAndRobots();
  console.log(`\x1b[32m✔ Successfully generated sitemap.xml at:\x1b[0m ${result.sitemapPath}`);
  console.log(`  Total URLs in sitemap: ${result.sitemapData.count} (${result.sitemapData.coreRoutesCount} core static + ${result.sitemapData.categoriesCount} categories + ${result.sitemapData.realShopsCount} verified real shops; 0 dummy shops)`);
  console.log(`\x1b[32m✔ Successfully generated sitemap-seller.xml at:\x1b[0m ${result.sellerSitemapPath} (Auth/dashboard pages excluded)`);
  console.log(`\x1b[32m✔ Successfully generated sitemap-partner.xml at:\x1b[0m ${result.partnerSitemapPath} (Auth/status pages excluded)`);
  console.log(`\x1b[32m✔ Successfully generated robots.txt at:\x1b[0m ${result.robotsPath}`);
}

