import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const rootDir = import.meta.dirname ? path.resolve(import.meta.dirname, "..") : process.cwd();
const publicDir = path.resolve(rootDir, "public");

const BASE_URL = process.env.VITE_SITE_URL || "https://mohallashop.in";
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

const STATIC_ROUTES = [
  {
    path: "/",
    priority: "1.0",
    changefreq: "daily",
    title: "MohallaShop - Apne Mohalle Ki Dukan",
    description: "Fast 15-30 minute delivery from your trusted neighborhood kirana, dairy, pharmacy, and local shops in Morena.",
  },
  {
    path: "/all-shops",
    priority: "0.9",
    changefreq: "daily",
    title: "All Local Stores & Kirana Dukaan - MohallaShop",
    description: "Browse verified local kirana, dairy, pharmacy, and daily needs stores on MohallaShop.",
  },
  {
    path: "/categories",
    priority: "0.9",
    changefreq: "weekly",
    title: "Shop by Category - Fresh Groceries & Daily Needs | MohallaShop",
    description: "Fruits, vegetables, dairy, staples, snacks, personal care, and more delivered in 15-30 mins.",
  },
  {
    path: "/products",
    priority: "0.9",
    changefreq: "daily",
    title: "Products, Daily Deals & Discounts - MohallaShop",
    description: "Explore discounted grocery items and fresh essentials with instant delivery on MohallaShop.",
  },
  {
    path: "/combo-offers",
    priority: "0.8",
    changefreq: "daily",
    title: "Value Packs & Combo Offers - MohallaShop",
    description: "Save big on family grocery combos and daily kitchen value bundles on MohallaShop.",
  },
  {
    path: "/search",
    priority: "0.7",
    changefreq: "weekly",
    title: "Search Essentials & Groceries - MohallaShop",
    description: "Search across hundreds of grocery items and neighborhood stores on MohallaShop.",
  },
];

const SHOPS = [
  {
    id: 1,
    slug: "daily-needs-store",
    name: "Daily Needs Store",
    tag: "Grocery",
    img: "/images/1698466632366-09fa1d925de6.jpg",
    area: "Civil Lines",
  },
  {
    id: 2,
    slug: "medplus-pharmacy",
    name: "MedPlus Pharmacy",
    tag: "Pharmacy",
    img: "/images/1642055514517-7b52288890ec.jpg",
    area: "Civil Lines",
  },
  {
    id: 3,
    slug: "ramesh-kirana-store",
    name: "Ramesh Kirana Store",
    tag: "Grocery",
    img: "/images/1655522060985-6769176edff7.jpg",
    area: "Civil Lines",
  },
  {
    id: 4,
    slug: "gadget-hub",
    name: "Gadget Hub – Mobile & Electronics Store",
    tag: "Electronics",
    img: "/images/1606824722920-4c652a70f348.jpg",
    area: "Civil Lines",
  },
  {
    id: 5,
    slug: "apna-sabzi-bhandar",
    name: "Apna Sabzi Bhandar Fresh & Vegetables",
    tag: "Fruits & Veg",
    img: "/images/1542838132-92c53300491e.jpg",
    area: "Civil Lines",
  },
  {
    id: 6,
    slug: "krishna-dairy-milk",
    name: "Krishna Dairy & Sweets",
    tag: "Dairy & Milk",
    img: "/images/1634141510639-d691d86f47be.jpg",
    area: "Civil Lines",
  },
  {
    id: 7,
    slug: "bake-fresh-bakery",
    name: "Bake Fresh Bakery & Confectionery",
    tag: "Bakery",
    img: "/images/1509440159596-0249088772ff.jpg",
    area: "Civil Lines",
  },
  {
    id: 8,
    slug: "agarwal-sweets-snacks",
    name: "Agarwal Sweets & Namkeen Hub",
    tag: "Snacks",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
    area: "Civil Lines",
  },
  {
    id: 9,
    slug: "kisan-atta-chakkhi",
    name: "Kisan Atta Chakkhi & Foodgrains",
    tag: "Atta, Rice & Dal",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    area: "Civil Lines",
  },
  {
    id: 10,
    slug: "cool-sip-beverages",
    name: "Cool Sip Cold Drinks & Juices",
    tag: "Beverages",
    img: "/images/1550572017-edd951b55104.jpg",
    area: "Civil Lines",
  },
  {
    id: 11,
    slug: "bhanu-kirana-daily-needs",
    name: "Bhanu Kirana & Daily Needs",
    tag: "Grocery",
    img: "/images/1604719312566-8912e9227c6a.jpg",
    area: "Morena",
  },
  {
    id: 12,
    slug: "fresh-bazaar",
    name: "Fresh Bazaar Supermart",
    tag: "Grocery",
    img: "/images/1542838132-92c53300491e.jpg",
    area: "Morena",
  },
  {
    id: 13,
    slug: "chambal-pure-milk",
    name: "Chambal Pure Milk & Ghee Dairy",
    tag: "Dairy & Milk",
    img: "/images/1488477181946-6428a0291777.jpg",
    area: "Morena",
  },
  {
    id: 14,
    slug: "kisan-fresh-sabzi",
    name: "Kisan Fresh Sabzi Mandi",
    tag: "Fruits & Veg",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    area: "Morena",
  },
  {
    id: 15,
    slug: "sharma-ji-namkeen",
    name: "Sharma Ji Namkeen & Bakery",
    tag: "Bakery",
    img: "/images/1550159930-40066082a4fc.jpg",
    area: "Morena",
  },
  {
    id: 16,
    slug: "gupta-general-store",
    name: "Gupta General Store & Spices",
    tag: "Grocery",
    img: "/images/1654245201134-49f7e8115817.jpg",
    area: "Civil Lines",
  },
  {
    id: 17,
    slug: "patanjali-arogya",
    name: "Patanjali Arogya Kendra",
    tag: "Pharmacy",
    img: "/images/1642055514517-7b52288890ec.jpg",
    area: "Morena",
  },
  {
    id: 18,
    slug: "morena-agro-dal-rice",
    name: "Morena Agro Dal & Rice Depot",
    tag: "Atta, Rice & Dal",
    img: "/images/1586201375761-83865001e31c.jpg",
    area: "Station Road",
  },
  {
    id: 19,
    slug: "snack-point-chaat",
    name: "Snack Point & Chaat Corner",
    tag: "Snacks",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
    area: "Tranch Road",
  },
  {
    id: 20,
    slug: "amul-ice-cream-parlour",
    name: "Amul Ice Cream & Dairy Parlour",
    tag: "Dairy & Milk",
    img: "/images/1634141510639-d691d86f47be.jpg",
    area: "Station Road",
  },
  {
    id: 21,
    slug: "shree-ganesh-kirana",
    name: "Shree Ganesh Kirana Bhandar",
    tag: "Grocery",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
    area: "Tranch Road",
  },
  {
    id: 22,
    slug: "royal-bakers-studio",
    name: "Royal Bakers & Cake Studio",
    tag: "Bakery",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
    area: "Station Road",
  },
  {
    id: 23,
    slug: "juice-junction-shakes",
    name: "Juice Junction & Shakes",
    tag: "Beverages",
    img: "/images/1551754655-cd27e38d2076.jpg",
    area: "Tranch Road",
  },
  {
    id: 24,
    slug: "balaji-mobile-electronics",
    name: "Balaji Mobile & Electronics Care",
    tag: "Electronics",
    img: "/images/1606824722920-4c652a70f348.jpg",
    area: "Morena",
  },
];

function generateSitemapXml() {
  const urlEntries = [];

  // 1. Static Routes
  for (const page of STATIC_ROUTES) {
    const loc = `${BASE_URL}${page.path === "/" ? "/" : page.path}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`);
  }

  // 2. Shop Pages
  for (const shop of SHOPS) {
    const loc = `${BASE_URL}/shop/${shop.slug}`;
    const imgLoc = shop.img.startsWith("http") ? shop.img : `${BASE_URL}${shop.img}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.80</priority>
    <image:image>
      <image:loc>${xmlEscape(imgLoc)}</image:loc>
      <image:title>${xmlEscape(shop.name)} - ${xmlEscape(shop.area)}</image:title>
      <image:caption>Order online from ${xmlEscape(shop.name)} with 15-30 minute doorstep delivery</image:caption>
    </image:image>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;
}

function generateRobotsTxt() {
  return `# robots.txt for MohallaShop
# Google Search Console & Webmaster Indexing Rules
User-agent: *
Allow: /
Allow: /all-shops
Allow: /categories
Allow: /products
Allow: /combo-offers
Allow: /shop/
Allow: /search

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
Disallow: /account

# XML Sitemap Location
Sitemap: ${BASE_URL}/sitemap.xml
`;
}

function generatePartnerSitemapXml() {
  const PARTNER_BASE = "https://partner.mohallashop.in";
  const partnerRoutes = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/register", priority: "0.9", changefreq: "weekly" },
    { path: "/login", priority: "0.8", changefreq: "monthly" },
    { path: "/status", priority: "0.7", changefreq: "monthly" },
  ];

  const entries = partnerRoutes.map((r) => `  <url>
    <loc>${PARTNER_BASE}${r.path === "/" ? "/" : r.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

// Ensure public directory exists
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write files
const sitemapContent = generateSitemapXml();
const partnerSitemapContent = generatePartnerSitemapXml();
const robotsContent = generateRobotsTxt();

const sitemapPath = path.resolve(publicDir, "sitemap.xml");
const partnerSitemapPath = path.resolve(publicDir, "sitemap-partner.xml");
const robotsPath = path.resolve(publicDir, "robots.txt");

fs.writeFileSync(sitemapPath, sitemapContent, "utf-8");
fs.writeFileSync(partnerSitemapPath, partnerSitemapContent, "utf-8");
fs.writeFileSync(robotsPath, robotsContent, "utf-8");

console.log(`\x1b[32m✔ Successfully generated sitemap.xml at:\x1b[0m ${sitemapPath}`);
console.log(`  Total URLs indexed: ${STATIC_ROUTES.length + SHOPS.length}`);
console.log(`\x1b[32m✔ Successfully generated sitemap-partner.xml at:\x1b[0m ${partnerSitemapPath}`);
console.log(`\x1b[32m✔ Successfully generated robots.txt at:\x1b[0m ${robotsPath}`);
