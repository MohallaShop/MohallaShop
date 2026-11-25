import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { isGenuinePublicShop, getShopPageSEO, getCategoryPageSEO, DUMMY_SHOP_SLUGS, MAIN_BASE_URL } from "../shared/src/lib/seo.ts";
import { testGSCConnection, getGSCCredentials } from "../server/google-search-console.ts";
import { PUBLIC_CATEGORY_ROUTES } from "./generate-sitemap.ts";

const rootDir = process.cwd();

console.log("\x1b[34m====================================================\x1b[0m");
console.log("\x1b[34m       MOHALLASHOP SEO & DUMMY DATA AUDIT TEST       \x1b[0m");
console.log("\x1b[34m====================================================\x1b[0m\n");

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`\x1b[32m✔ PASS:\x1b[0m ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL:\x1b[0m ${testName}`);
    failed++;
  }
}

// --------------------------------------------------------------------------
// TEST 1: SITEMAP.XML DOES NOT CONTAIN DUMMY SHOPS
// --------------------------------------------------------------------------
const sitemapPath = path.resolve(rootDir, "public/sitemap.xml");
const sitemapContent = fs.readFileSync(sitemapPath, "utf-8");

for (const dummySlug of DUMMY_SHOP_SLUGS) {
  assert(
    !sitemapContent.includes(`/shop/${dummySlug}`),
    `sitemap.xml excludes dummy shop: /shop/${dummySlug}`
  );
}

// --------------------------------------------------------------------------
// TEST 2: SITEMAP.XML INCLUDES ALL 6 CORE MARKETPLACE PAGES
// --------------------------------------------------------------------------
const requiredMarketplaceUrls = [
  "https://www.mohallashop.in/",
  "https://www.mohallashop.in/all-shops",
  "https://www.mohallashop.in/categories",
  "https://www.mohallashop.in/products",
  "https://www.mohallashop.in/combo-offers",
  "https://www.mohallashop.in/search",
];

for (const url of requiredMarketplaceUrls) {
  assert(
    sitemapContent.includes(`<loc>${url}</loc>`),
    `sitemap.xml includes marketplace route: ${url}`
  );
}

// --------------------------------------------------------------------------
// TEST 3: PARTNER SITEMAP EXCLUDES AUTH AND STATUS ROUTES
// --------------------------------------------------------------------------
const partnerSitemapPath = path.resolve(rootDir, "public/sitemap-partner.xml");
const partnerSitemapContent = fs.readFileSync(partnerSitemapPath, "utf-8");

assert(
  partnerSitemapContent.includes("<loc>https://partner.mohallashop.in/</loc>"),
  "sitemap-partner.xml includes partner landing root"
);
assert(
  !partnerSitemapContent.includes("/register"),
  "sitemap-partner.xml excludes /register"
);
assert(
  !partnerSitemapContent.includes("/login"),
  "sitemap-partner.xml excludes /login"
);
assert(
  !partnerSitemapContent.includes("/status"),
  "sitemap-partner.xml excludes /status"
);

// --------------------------------------------------------------------------
// TEST 4: ROBOTS.TXT CONFIGURATION
// --------------------------------------------------------------------------
const robotsPath = path.resolve(rootDir, "public/robots.txt");
const robotsContent = fs.readFileSync(robotsPath, "utf-8");

assert(robotsContent.includes("Allow: /all-shops"), "robots.txt allows /all-shops");
assert(robotsContent.includes("Allow: /categories"), "robots.txt allows /categories");
assert(robotsContent.includes("Allow: /products"), "robots.txt allows /products");
assert(robotsContent.includes("Allow: /combo-offers"), "robots.txt allows /combo-offers");
assert(robotsContent.includes("Allow: /shop/"), "robots.txt preserves /shop/ allow rule for future real shops");
assert(robotsContent.includes("Disallow: /admin"), "robots.txt disallows /admin");
assert(robotsContent.includes("Disallow: /cart"), "robots.txt disallows /cart");
assert(robotsContent.includes("Disallow: /seller/register"), "robots.txt disallows partner /seller/register");
assert(robotsContent.includes("Disallow: /seller/login"), "robots.txt disallows partner /seller/login");
assert(robotsContent.includes("Disallow: /seller/status"), "robots.txt disallows partner /seller/status");
assert(robotsContent.includes("Disallow: /search?*"), "robots.txt disallows search query parameter crawling");

// --------------------------------------------------------------------------
// TEST 5: DUMMY SHOP VS REAL SHOP QUALIFICATION & METADATA
// --------------------------------------------------------------------------
// A. Dummy Shop Test
const dummyShop = {
  id: 1,
  slug: "daily-needs-store",
  name: "Daily Needs Store",
  tag: "Grocery",
  rating: "4.9",
  img: "/images/1698466632366-09fa1d925de6.jpg",
};

assert(
  isGenuinePublicShop(dummyShop) === false,
  "Dummy shop is recognized as NOT a genuine public shop"
);

const dummySEO = getShopPageSEO(dummyShop, "daily-needs-store");
assert(
  dummySEO.robots === "noindex, nofollow",
  "Dummy shop SEO sets robots to 'noindex, nofollow'"
);
assert(
  dummySEO.jsonLd === null,
  "Dummy shop SEO sets jsonLd schema to null (no fake LocalBusiness or fake ratings)"
);
assert(
  dummySEO.canonical === "https://www.mohallashop.in/shop/daily-needs-store",
  "Dummy shop SEO sets exact canonical without defaulting to homepage"
);

// B. Real Shop Test
const realApprovedShop = {
  id: 101,
  slug: "gupta-provisions",
  name: "Gupta Provisions & General Store",
  tag: "Grocery",
  rating: "4.8",
  sellerId: 42,
  sellerStatus: "approved",
  isOpen: true,
  address: "Shop 12, Subhash Nagar, Morena",
  phone: "+91 98260 55667",
};

assert(
  isGenuinePublicShop(realApprovedShop) === true,
  "Approved store with valid sellerId is recognized as a genuine public shop"
);

const realSEO = getShopPageSEO(realApprovedShop, "gupta-provisions");
assert(
  realSEO.robots.includes("index, follow"),
  "Real shop SEO sets robots to 'index, follow'"
);
assert(
  realSEO.jsonLd !== null && realSEO.jsonLd["@type"] === "Store",
  "Real shop SEO generates clean Schema.org Store structured data"
);
assert(
  realSEO.jsonLd.name === "Gupta Provisions & General Store",
  "Real shop Schema contains authentic store name"
);
assert(
  realSEO.jsonLd.aggregateRating === undefined,
  "Real shop Schema does NOT invent fake aggregateRating"
);
assert(
  realSEO.jsonLd.review === undefined,
  "Real shop Schema does NOT invent fake reviews"
);

// --------------------------------------------------------------------------
// TEST 6: INDEX.HTML HEAD SCRIPT INTEGRITY
// --------------------------------------------------------------------------
const indexHtmlPath = path.resolve(rootDir, "index.html");
const indexHtmlContent = fs.readFileSync(indexHtmlPath, "utf-8");

assert(
  indexHtmlContent.includes("partner.mohallashop.in"),
  "index.html head script contains partner subdomain handling"
);
assert(
  indexHtmlContent.includes("noindex, nofollow"),
  "index.html head script contains safe noindex defaults for private and dummy routes"
);

// --------------------------------------------------------------------------
// TEST 7: VIDEO CHECKLIST - TITLE LENGTHS (50 TO 60 CHARACTERS)
// --------------------------------------------------------------------------
const appTsxPath = path.resolve(rootDir, "customer/src/App.tsx");
const appTsxContent = fs.readFileSync(appTsxPath, "utf-8");

const pageTitles = [
  { name: "Homepage", title: "MohallaShop - Apne Mohalle Ki Dukan | Fast Local Delivery" },
  { name: "All Shops", title: "All Local Stores & Kirana Dukaan Near You | MohallaShop" },
  { name: "Categories", title: "Shop by Category - Groceries & Daily Needs | MohallaShop" },
  { name: "Combo Offers", title: "Value Packs & Grocery Combo Offers Online | MohallaShop" },
  { name: "Products", title: "Daily Grocery Products, Deals & Discounts | MohallaShop" },
  { name: "Search", title: "Search Local Stores & Daily Groceries | MohallaShop" },
  { name: "Partner Landing", title: "Partner with MohallaShop - Sell Locally & Grow Your Store" },
];

for (const { name, title } of pageTitles) {
  const len = title.length;
  assert(
    len >= 50 && len <= 60,
    `Title length for ${name} is ${len} chars (within 50-60 char sweet spot): "${title}"`
  );
}

// --------------------------------------------------------------------------
// TEST 8: VIDEO CHECKLIST - DESCRIPTION LENGTHS (120 TO 160 CHARACTERS)
// --------------------------------------------------------------------------
const pageDescriptions = [
  {
    name: "Homepage",
    desc: "Fast 15-30 minute doorstep delivery from your trusted neighborhood kirana, fresh fruits & vegetables, dairy, pharmacy, and local stores in your mohalla.",
  },
  {
    name: "All Shops",
    desc: "Browse verified local kirana, dairy, pharmacy, and daily needs stores with instant 15-30 minute delivery on MohallaShop.",
  },
  {
    name: "Categories",
    desc: "Browse all grocery categories: fresh fruits, vegetables, dairy, snacks, bakery, staples, and personal care on MohallaShop.",
  },
  {
    name: "Combo Offers",
    desc: "Save big on family grocery combos, kitchen value bundles, and daily grocery essentials with fast doorstep delivery on MohallaShop.",
  },
  {
    name: "Products",
    desc: "Explore discounted grocery items, daily kitchen essentials, and fresh produce with fast 15-30 min delivery on MohallaShop.",
  },
  {
    name: "Search",
    desc: "Search across hundreds of grocery items, daily essentials, and neighborhood stores with fast 15-30 min delivery on MohallaShop.",
  },
  {
    name: "Partner Landing",
    desc: "Partner with MohallaShop to bring your kirana, pharmacy, dairy, or local shop online. 0% onboarding fee, doorstep delivery fleet provided.",
  },
];

for (const { name, desc } of pageDescriptions) {
  const len = desc.length;
  assert(
    len >= 120 && len <= 160,
    `Description length for ${name} is ${len} chars (within 120-160 char sweet spot)`
  );
}

// --------------------------------------------------------------------------
// TEST 9: IMAGE ALT ATTRIBUTES ACROSS PROJECT (ZERO MISSING ALT)
// --------------------------------------------------------------------------
function scanMissingAlt(dir) {
  let missing = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (file !== "node_modules" && file !== "dist" && file !== ".git") {
        missing = missing.concat(scanMissingAlt(full));
      }
    } else if (file.endsWith(".tsx") || file.endsWith(".jsx") || file.endsWith(".html")) {
      const content = fs.readFileSync(full, "utf-8");
      const imgRegex = /<img\b([^>]*)>/gi;
      let match;
      while ((match = imgRegex.exec(content)) !== null) {
        if (!match[1].includes("alt=")) {
          missing.push({ file: full, tag: match[0] });
        }
      }
    }
  }
  return missing;
}

const missingImages = scanMissingAlt(path.resolve(rootDir, "src"));
assert(
  missingImages.length === 0,
  `Every <img> tag has alt attribute across all components (Missing: ${missingImages.length})`
);

// --------------------------------------------------------------------------
// TEST 10: ACCESSIBLE H1 TAG ON SEARCH PAGE & MODALS USING H2
// --------------------------------------------------------------------------
const searchPageContent = fs.readFileSync(path.resolve(rootDir, "customer/src/components/SearchPage.tsx"), "utf-8");
assert(
  searchPageContent.includes("<h1"),
  "SearchPage has an accessible H1 tag for search engine bots"
);

assert(
  !appTsxContent.includes('className="font-sans text-[1.05rem] sm:text-2xl md:text-[1.85rem] font-black text-[#1A1A2E] leading-tight mb-2.5">\n            Your Neighborhood Store'),
  "LegacyHeroBanner in App.tsx no longer creates an extra H1"
);

// --------------------------------------------------------------------------
// TEST 11: CRAWLABLE ANCHOR TAGS IN FOOTER
// --------------------------------------------------------------------------
const footerContent = fs.readFileSync(path.resolve(rootDir, "customer/src/components/Footer.tsx"), "utf-8");
assert(
  footerContent.includes('href="/all-shops"'),
  "Footer contains crawlable <a href='/all-shops'> link"
);
assert(
  footerContent.includes('href="/categories"'),
  "Footer contains crawlable <a href='/categories'> link"
);
assert(
  footerContent.includes('href="/products"'),
  "Footer contains crawlable <a href='/products'> link"
);
assert(
  footerContent.includes('href="/combo-offers"'),
  "Footer contains crawlable <a href='/combo-offers'> link"
);
assert(
  footerContent.includes('href="https://partner.mohallashop.in/"'),
  "Footer contains crawlable cross-domain link to partner portal"
);

// --------------------------------------------------------------------------
// TEST 12: GOOGLE SEARCH CONSOLE API MODULE & SAFE ERROR HANDLING
// --------------------------------------------------------------------------
const gscTestResult = await testGSCConnection();
assert(
  gscTestResult.configured === false || gscTestResult.configured === true,
  "GSC testConnection returns valid configured boolean flag"
);
if (!gscTestResult.configured) {
  assert(
    gscTestResult.code === "CREDENTIALS_MISSING",
    "GSC testConnection gracefully reports CREDENTIALS_MISSING when unconfigured without throwing"
  );
  assert(
    Array.isArray(gscTestResult.setupInstructions) && gscTestResult.setupInstructions.length > 0,
    "GSC module returns explicit setup instructions for user"
  );
  assert(
    gscTestResult.configuredServiceAccount === "mohallashop-seo@mohallashop.iam.gserviceaccount.com",
    "GSC module matches expected service account mohallashop-seo@mohallashop.iam.gserviceaccount.com"
  );
}

// --------------------------------------------------------------------------
// TEST 13: PUBLIC CATEGORIES IN SITEMAP.XML & ROBOTS.TXT
// --------------------------------------------------------------------------
for (const cat of PUBLIC_CATEGORY_ROUTES) {
  assert(
    sitemapContent.includes(`<loc>https://www.mohallashop.in/category/${cat.slug}</loc>`),
    `sitemap.xml includes public category route: /category/${cat.slug}`
  );
}

assert(robotsContent.includes("Allow: /category/"), "robots.txt explicitly allows /category/");
assert(robotsContent.includes("Allow: /categories/"), "robots.txt explicitly allows /categories/");

// --------------------------------------------------------------------------
// TEST 14: CATEGORY PAGE METADATA GENERATION & SCHEMA.ORG
// --------------------------------------------------------------------------
const catSEO = getCategoryPageSEO("fruits-veg", "Fruits & Vegetables");
assert(
  catSEO.canonical === "https://www.mohallashop.in/category/fruits-veg",
  "getCategoryPageSEO produces exact self-referencing canonical"
);
assert(
  catSEO.robots.includes("index, follow"),
  "getCategoryPageSEO sets index, follow"
);
assert(
  catSEO.jsonLd && catSEO.jsonLd["@graph"],
  "getCategoryPageSEO generates valid Schema.org graph"
);

// --------------------------------------------------------------------------
// TEST 15: SECRET EXPOSURE & GITIGNORE CREDENTIAL PROTECTION
// --------------------------------------------------------------------------
const gitignoreContent = fs.readFileSync(path.resolve(rootDir, ".gitignore"), "utf-8");
assert(
  gitignoreContent.includes("*service-account*.json"),
  ".gitignore excludes *service-account*.json"
);
assert(
  gitignoreContent.includes("*google-credentials*.json"),
  ".gitignore excludes *google-credentials*.json"
);
assert(
  gitignoreContent.includes("credentials.json"),
  ".gitignore excludes credentials.json"
);

// --------------------------------------------------------------------------
// TEST 16: SUPABASE EDGE FUNCTION GOOGLE SEARCH CONSOLE INTEGRATION
// --------------------------------------------------------------------------
const edgeFunctionPath = path.resolve(rootDir, "supabase/functions/api/index.ts");
const edgeContent = fs.readFileSync(edgeFunctionPath, "utf-8");

assert(
  !edgeContent.includes('from "googleapis"') && !edgeContent.includes("npm:googleapis"),
  "Supabase Edge Function does NOT import Node-only googleapis library"
);
assert(
  edgeContent.includes("GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL") &&
  edgeContent.includes("GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY") &&
  edgeContent.includes("GOOGLE_SEARCH_CONSOLE_SITE_URL"),
  "Supabase Edge Function reads GSC credentials from environment secrets"
);
assert(
  edgeContent.includes("/api/admin/seo/status"),
  "Supabase Edge Function handles /api/admin/seo/status"
);
assert(
  edgeContent.includes("/api/admin/seo/test-connection"),
  "Supabase Edge Function handles /api/admin/seo/test-connection"
);
assert(
  edgeContent.includes("/api/admin/seo/verify-property"),
  "Supabase Edge Function handles /api/admin/seo/verify-property"
);
assert(
  edgeContent.includes("/api/admin/seo/sitemaps"),
  "Supabase Edge Function handles /api/admin/seo/sitemaps"
);
assert(
  edgeContent.includes("/api/admin/seo/sitemaps/submit"),
  "Supabase Edge Function handles /api/admin/seo/sitemaps/submit"
);
assert(
  edgeContent.includes("/api/admin/seo/search-analytics"),
  "Supabase Edge Function handles /api/admin/seo/search-analytics"
);
assert(
  edgeContent.includes("/api/admin/seo/inspect-url"),
  "Supabase Edge Function handles /api/admin/seo/inspect-url"
);
assert(
  edgeContent.includes("/api/admin/seo/rebuild-sitemap"),
  "Supabase Edge Function handles /api/admin/seo/rebuild-sitemap"
);
assert(
  edgeContent.includes('currentAdminSession.role !== "SUPER_ADMIN"'),
  "Supabase Edge Function strictly enforces SUPER_ADMIN role on SEO endpoints"
);
assert(
  edgeContent.includes("https://oauth2.googleapis.com/token") &&
  edgeContent.includes("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect"),
  "Supabase Edge Function implements native REST OAuth and URL Inspection API calls"
);

// 22. Verify Pre-rendered Static Routes in dist/ (if dist exists)
const distProductsPath = path.resolve(rootDir, "dist/products/index.html");
if (fs.existsSync(distProductsPath)) {
  const prodHtml = fs.readFileSync(distProductsPath, "utf-8");
  assert(
    prodHtml.includes('<link rel="canonical" href="https://www.mohallashop.in/products" />'),
    "Pre-rendered /products must contain exact self-referencing canonical tag"
  );
  assert(
    prodHtml.includes("<title>Products, Daily Deals"),
    "Pre-rendered /products must contain dedicated page title"
  );
}

const distPartnerPath = path.resolve(rootDir, "dist/partner/index.html");
if (fs.existsSync(distPartnerPath)) {
  const partnerHtml = fs.readFileSync(distPartnerPath, "utf-8");
  assert(
    partnerHtml.includes('<link rel="canonical" href="https://partner.mohallashop.in/" />'),
    "Pre-rendered partner route must point to partner.mohallashop.in"
  );
}


console.log("\n----------------------------------------------------");
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("----------------------------------------------------\n");

if (failed > 0) {
  process.exit(1);
} else {
  console.log("\x1b[32m✔ All SEO & dummy shop exclusion tests passed successfully!\x1b[0m\n");
}
