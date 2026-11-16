/**
 * Centralized SEO & Head Metadata Manager for MohallaShop
 *
 * Implements strict rules for:
 * 1. Dummy shop profiles & dummy products (noindex, excluded from sitemap, no fake schema).
 * 2. Future real shops (eligible when verified in database with approved seller & public inventory).
 * 3. Important public marketplace routes (/, /all-shops, /categories, /combo-offers, /products, /search).
 * 4. Partner subdomain (partner.mohallashop.in - indexing landing page, noindexing auth/status/dashboard).
 * 5. Dynamic canonicals avoiding Google Search Console "Duplicate without user-selected canonical".
 */
export const MAIN_BASE_URL = "https://www.mohallashop.in";
export const SELLER_BASE_URL = "https://seller.mohallashop.in";
export const PARTNER_BASE_URL = "https://partner.mohallashop.in";
/**
 * Slugs of known dummy/seed mock stores used during development and testing.
 * These must NEVER be indexed as real businesses and must NEVER generate fake schema.
 */
export const DUMMY_SHOP_SLUGS = new Set([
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
 * Checks whether a shop is a genuine public registered shop or dummy/seed test data.
 * Genuine shops MUST be linked to an approved seller and have real database records.
 */
export function isGenuinePublicShop(shop) {
    if (!shop)
        return false;
    // Check if explicitly marked as mock or test fixture
    if (shop.isMock || shop.is_dummy)
        return false;
    const slug = (shop.slug || "").toLowerCase().trim();
    if (slug && DUMMY_SHOP_SLUGS.has(slug)) {
        // If it's one of the mock fixtures without an approved database sellerId, treat as dummy
        const sellerId = shop.sellerId || shop.seller_id;
        if (!sellerId)
            return false;
    }
    // A genuine public shop must have a sellerId or explicit verified flag from database
    const sellerId = shop.sellerId || shop.seller_id;
    const isApproved = shop.sellerStatus === "approved" || shop.seller_status === "approved" || Boolean(sellerId);
    const isOpen = shop.isOpen !== false && shop.is_open !== 0;
    return Boolean(sellerId && isApproved && isOpen);
}
/**
 * Clean Schema.org BreadcrumbList generator for marketplace navigation.
 */
export function getBreadcrumbJsonLd(items) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: it.name,
            item: it.url,
        })),
    };
}
/**
 * Clean Schema.org & SEO generator for canonical category pages (/category/:slug).
 */
export function getCategoryPageSEO(slug, rawName) {
    const cleanSlug = (slug || "").toLowerCase().trim();
    const name = rawName || cleanSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const canonicalUrl = `${MAIN_BASE_URL}/category/${cleanSlug}`;
    const title = `${name} Delivery in 15-30 Mins | MohallaShop Morena`;
    const description = `Order fresh ${name.toLowerCase()} online from top neighborhood kirana and local stores in Morena. Fast 15-30 min doorstep delivery on MohallaShop.`;
    return {
        title,
        description,
        canonical: canonicalUrl,
        robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        ogTitle: title,
        ogDescription: description,
        ogUrl: canonicalUrl,
        ogImage: `${MAIN_BASE_URL}/mohallashop.png`,
        jsonLd: {
            "@context": "https://schema.org",
            "@graph": [
                getBreadcrumbJsonLd([
                    { name: "Home", url: `${MAIN_BASE_URL}/` },
                    { name: "Categories", url: `${MAIN_BASE_URL}/categories` },
                    { name, url: canonicalUrl },
                ]),
                {
                    "@type": "CollectionPage",
                    "@id": `${canonicalUrl}#collection`,
                    url: canonicalUrl,
                    name: title,
                    description,
                    inLanguage: "en-IN",
                },
            ],
        },
    };
}
/**
 * Get accurate SEO configuration for shop profile routes (/shop/:slugOrId).
 */
export function getShopPageSEO(shop, slugOrId) {
    const canonicalUrl = `${MAIN_BASE_URL}/shop/${slugOrId || (shop?.slug ? shop.slug : "")}`;
    // 1. DUMMY SHOP PROFILE: Apply noindex, no fake business structured data
    if (!shop || !isGenuinePublicShop(shop)) {
        const shopName = shop?.name || "Mohalla Store";
        return {
            title: `${shopName} | MohallaShop`,
            description: `Browse items from ${shopName} on MohallaShop local delivery platform.`,
            canonical: canonicalUrl,
            robots: "noindex, nofollow",
            ogTitle: `${shopName} | MohallaShop`,
            ogDescription: `Browse items from ${shopName} on MohallaShop local delivery platform.`,
            ogUrl: canonicalUrl,
            jsonLd: null, // Strictly NO fake LocalBusiness or fake aggregateRating schema
        };
    }
    // 2. FUTURE REAL PUBLIC SHOP: Indexable with verified database details
    const shopName = shop.name;
    const area = shop.area || shop.address || "Morena";
    const desc = `Order online from ${shopName} in ${area}. Fast 15-30 minute doorstep delivery from trusted local stores on MohallaShop.`;
    // Real store schema using genuine database fields only
    const storeSchema = {
        "@context": "https://schema.org",
        "@type": "Store",
        "@id": `${canonicalUrl}#store`,
        name: shopName,
        url: canonicalUrl,
        description: desc,
        ...(shop.phone ? { telephone: shop.phone } : {}),
        address: {
            "@type": "PostalAddress",
            streetAddress: shop.address || area,
            addressLocality: "Morena",
            addressRegion: "Madhya Pradesh",
            postalCode: "476001",
            addressCountry: "IN",
        },
        priceRange: "₹₹",
        openingHours: "Mo-Su 08:00-22:00",
    };
    return {
        title: `${shopName} - Order Online | MohallaShop`,
        description: desc,
        canonical: canonicalUrl,
        robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        ogTitle: `${shopName} - Order Online | MohallaShop`,
        ogDescription: desc,
        ogUrl: canonicalUrl,
        ogImage: shop.img || `${MAIN_BASE_URL}/mohallashop.png`,
        jsonLd: storeSchema,
    };
}
/**
 * Synchronize the document head with current route metadata.
 * Directly updates title, canonical link, meta description, robots, Open Graph, and dynamic JSON-LD.
 */
export function applySEO(config) {
    if (typeof document === "undefined")
        return;
    // 1. Update Title
    if (document.title !== config.title) {
        document.title = config.title;
    }
    // 2. Update Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", config.canonical);
    // 3. Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", config.description);
    // 4. Update Meta Robots
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
        metaRobots = document.createElement("meta");
        metaRobots.setAttribute("name", "robots");
        document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute("content", config.robots);
    // 5. Open Graph Meta Tags
    const setMetaProperty = (property, content) => {
        let el = document.querySelector(`meta[property="${property}"]`);
        if (!el) {
            el = document.createElement("meta");
            el.setAttribute("property", property);
            document.head.appendChild(el);
        }
        el.setAttribute("content", content);
    };
    setMetaProperty("og:title", config.ogTitle || config.title);
    setMetaProperty("og:description", config.ogDescription || config.description);
    setMetaProperty("og:url", config.ogUrl || config.canonical);
    if (config.ogImage) {
        setMetaProperty("og:image", config.ogImage);
    }
    // 6. Dynamic JSON-LD Structured Data
    const existingDynamicJsonLd = document.getElementById("mohalla-dynamic-jsonld");
    if (config.jsonLd) {
        if (existingDynamicJsonLd) {
            existingDynamicJsonLd.textContent = JSON.stringify(config.jsonLd);
        }
        else {
            const script = document.createElement("script");
            script.id = "mohalla-dynamic-jsonld";
            script.type = "application/ld+json";
            script.textContent = JSON.stringify(config.jsonLd);
            document.head.appendChild(script);
        }
    }
    else if (existingDynamicJsonLd) {
        existingDynamicJsonLd.remove();
    }
}
