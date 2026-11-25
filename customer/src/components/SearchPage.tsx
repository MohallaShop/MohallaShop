import React, { useState, useEffect, useMemo } from "react";
import type { CartItem, CategoryItem, ProductItem, Shop } from "@/types";
import ProductCard from "./ProductCard";
import { matchesProductSearch, matchesShopSearch } from "@/lib/searchUtils";

type SearchPageProps = {
  query: string;
  onQueryChange: (q: string) => void;
  products: ProductItem[];
  shops: Shop[];
  categories: CategoryItem[];
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, "qty">) => void;
  onRemoveFromCart: (name: string) => void;
  onSelectShop: (shop: Shop) => void;
  onBack: () => void;
  initialCategory?: string | null;
  onSelectCategory?: (category: string) => void;
  onSelectProduct?: (product: ProductItem) => void;
};

const POPULAR_SEARCHES = [
  { term: "Amul Milk", label: "Amul Milk", emoji: "🥛" },
  { term: "Tomato", label: "Tomato", emoji: "🍅" },
  { term: "Potato", label: "Potato", emoji: "🥔" },
  { term: "Atta", label: "Atta", emoji: "🌾" },
  { term: "Paneer", label: "Paneer", emoji: "🧀" },
  { term: "Paracetamol", label: "Paracetamol", emoji: "💊" },
  { term: "Red Apple", label: "Red Apple", emoji: "🍎" },
  { term: "Chips", label: "Chips", emoji: "🍿" },
];

const QUICK_FILTER_CHIPS = [
  { id: "all", label: "All Shops", emoji: "✨" },
  { id: "Grocery", label: "Grocery", emoji: "🛍️" },
  { id: "Fresh Produce", label: "Fresh Produce", emoji: "🥬" },
  { id: "Pharmacy", label: "Pharmacy", emoji: "💊" },
  { id: "Electronics", label: "Electronics", emoji: "🎧" },
];

/**
 * Robust category matching for shops
 */
function isShopMatchingCategory(shop: Shop, cat: string) {
  if (!cat || cat.toLowerCase() === "all") return true;
  const catLower = cat.toLowerCase().replace(/&/g, "and").trim();
  const tagLower = (shop.tag || "").toLowerCase().replace(/&/g, "and").trim();
  const nameLower = (shop.name || "").toLowerCase().replace(/&/g, "and").trim();

  if (tagLower === catLower || tagLower.includes(catLower) || catLower.includes(tagLower)) return true;
  if ((catLower.includes("fruit") || catLower.includes("veg")) && (tagLower.includes("produce") || tagLower.includes("fresh"))) return true;
  if (catLower.includes("grocer") && tagLower.includes("grocer")) return true;
  if (catLower.includes("pharm") && (tagLower.includes("pharm") || nameLower.includes("pharm"))) return true;
  if (catLower.includes("electr") && (tagLower.includes("electr") || nameLower.includes("gadget"))) return true;
  return false;
}

/**
 * Standard Shop Card Row
 * Master mobile target: 360 × 800 px
 * Uniform height: 72–76px
 * Full shop name visible on 1 line
 */
function ShopCardRow({
  shop,
  onSelectShop,
}: {
  shop: Shop;
  onSelectShop: (shop: Shop) => void;
}) {
  const cleanDist = shop.dist
    ? shop.dist.includes("·")
      ? shop.dist.split("·")[0].trim()
      : shop.dist
    : "0.4 km";

  const reviewsCount =
    shop.reviews_count ||
    shop.review_count ||
    (shop.id === 1 ? 320 : shop.id === 2 ? 410 : shop.id === 3 ? 286 : shop.id === 4 ? 355 : shop.id === 5 ? 298 : 250);

  const freeDeliveryThreshold =
    shop.id === 4 ? "₹399" : shop.id === 5 ? "₹499" : "₹299";

  const shortOverlayName =
    shop.name.replace(/ Store$/i, "") + (shop.name.toLowerCase().includes("medplus") ? " ➕" : "");

  return (
    <div
      onClick={() => onSelectShop(shop)}
      className="searchpage__card-001"
    >
      {/* 1. LEFT: Shop Image (~52-56px on mobile) with overlay tag */}
      <div className="searchpage__container-001">
        {/* Top banner overlay with shop name matching reference */}
        <div className="searchpage__container-002 backdrop-blur-2xs">
          <span className="searchpage__text-001">
            {shortOverlayName}
          </span>
        </div>
        <img
          src={shop.img || "/images/1655522060985-6769176edff7.jpg"}
          alt={shop.name}
          className="searchpage__image-001"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/images/1542838132-92c53300491e.jpg";
          }}
        />
      </div>

      {/* 2. CENTER: Shop Information (flex: 1 min-w-0, ~198px wide on 360px screens) */}
      <div className="searchpage__layout-001">
        {/* Row 1: Shop Name - Full name visible on 1 line */}
        <div className="searchpage__container-003">
          <h4 className="searchpage__heading-001">
            {shop.name}
          </h4>
        </div>

        {/* Row 2: Category Badge (7-8px) */}
        <div className="searchpage__layout-002">
          <span
            className={`searchpage__status-badge-001 ${
              shop.tag?.toLowerCase().includes("grocer")
                ? "searchpage__text-002"
                : shop.tag?.toLowerCase().includes("produce") ||
                  shop.tag?.toLowerCase().includes("fresh")
                ? "searchpage__text-003"
                : shop.tag?.toLowerCase().includes("pharm")
                ? "searchpage__text-003"
                : "searchpage__text-003"
            }`}
          >
            {shop.tag || "Local Shop"}
          </span>
        </div>

        {/* Row 3: Rating (8-9px) + Free Delivery Threshold (8-9px) */}
        <div className="searchpage__layout-003">
          <span className="searchpage__text-004">
            <span>⭐</span>
            <span className="searchpage__text-005">{shop.rating}</span>
            <span className="searchpage__text-006">({reviewsCount})</span>
          </span>
          <span className="searchpage__text-007">·</span>
          <span className="searchpage__text-008">
            <span className="searchpage__text-009">🚚</span>
            <span className="searchpage__text-010">Free delivery above {freeDeliveryThreshold}</span>
          </span>
        </div>
      </div>

      {/* 3. RIGHT: Delivery Time (Top) & Distance (Bottom) */}
      <div className="searchpage__layout-004">
        <span className="searchpage__text-011">
          <span>🕒</span>
          <span>{shop.time || "15–25 min"}</span>
        </span>
        <span className="searchpage__text-012">
          <span>📍</span>
          <span>{cleanDist}</span>
        </span>
      </div>
    </div>
  );
}

export default function SearchPage({
  query,
  onQueryChange,
  products,
  shops,
  categories,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onSelectShop,
  onBack: _onBack,
  initialCategory = null,
  onSelectCategory,
  onSelectProduct,
}: SearchPageProps) {
  const [activeTab, setActiveTab] = useState<"all" | "shops" | "products" | "categories">("all");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory);

  // Sync initialCategory prop if it changes externally
  useEffect(() => {
    if (initialCategory !== undefined) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCategoryChange = (cat: string | null) => {
    setSelectedCategory(cat);
    if (onSelectCategory) {
      onSelectCategory(cat || "all");
    }
  };

  const cleanQuery = query.trim().toLowerCase();

  // Filter Categories (Direct + Intelligent Synonym Matching)
  const matchedCategories = useMemo(() => {
    return categories.filter((c) => {
      const cleanLabel = c.label.toLowerCase().replace(/\n/g, " ");
      if (!cleanQuery) return true;
      if (cleanLabel.includes(cleanQuery) || cleanQuery.includes(cleanLabel)) return true;
      return matchesProductSearch(cleanQuery, { name: cleanLabel, category: cleanLabel });
    });
  }, [categories, cleanQuery]);

  // Filter Shops
  const matchedShops = useMemo(() => {
    return shops.filter((s) => {
      if (selectedCategory && !isShopMatchingCategory(s, selectedCategory)) {
        return false;
      }
      if (!cleanQuery) return true;
      return matchesShopSearch(cleanQuery, s);
    });
  }, [shops, cleanQuery, selectedCategory]);

  // Filter Products (Supports English, Hindi, Hinglish e.g. aalu -> potato, tamatar -> tomato)
  const matchedProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory) {
        const catLower = selectedCategory.toLowerCase();
        const shopObj = shops.find((s) => s.name === p.shop);
        if (shopObj && !isShopMatchingCategory(shopObj, selectedCategory)) {
          if (!matchesProductSearch(catLower, p)) return false;
        }
      }
      if (!cleanQuery) return true;
      return matchesProductSearch(cleanQuery, p);
    });
  }, [products, shops, cleanQuery, selectedCategory]);

  const totalResults = matchedProducts.length + matchedShops.length + matchedCategories.length;

  const getCartQty = (productName: string) => {
    const item = cartItems.find((i) => i.name === productName);
    return item ? item.qty : 0;
  };

  return (
    <div className="animate-in fade-in searchpage__container-004">
      {/* Accessible Page H1 for Crawlers & Screen Readers */}
      <h1 className="searchpage__heading-002">
        {cleanQuery ? `Search Results for "${cleanQuery}" | MohallaShop` : "Search Local Stores & Products | MohallaShop"}
      </h1>

      {/* ─── 1. CATEGORY / FILTER CHIP AREA (Below Search Bar with proper breathing room) ─── */}
      <div className="searchpage__container-005">
        {selectedCategory ? (
          <div className="searchpage__layout-005">
            <div className="searchpage__layout-006">
              <span className="searchpage__text-013">Filtered by:</span>
              <button
                type="button"
                onClick={() => handleCategoryChange(null)}
                className="searchpage__danger-button-001"
                aria-label={`Remove ${selectedCategory} filter`}
              >
                <span className="searchpage__status-badge-002" />
                <span>{selectedCategory}</span>
                <span className="searchpage__text-014">✕</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryChange(null)}
              className="searchpage__action-button-001"
            >
              Show all
            </button>
          </div>
        ) : (
          <div className="searchpage__layout-007 no-scrollbar">
            {QUICK_FILTER_CHIPS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (cat.id === "all") handleCategoryChange(null);
                  else handleCategoryChange(cat.id);
                }}
                className={`searchpage__action-button-002 ${
                  (cat.id === "all" && !selectedCategory) || selectedCategory === cat.id
                    ? "searchpage__action-button-003"
                    : "searchpage__action-button-004"
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─── 2. DEFAULT VIEW (When no query is typed): Popular Searches (Top) → Search by Local Shops ─── */}
      {!cleanQuery && (
        <div className="searchpage__container-006">
          {/* 1. Popular Searches (Placed at TOP, compact, clear and well-adjusted) */}
          <div className="searchpage__card-002">
            <div className="searchpage__layout-008">
              <div className="searchpage__layout-009">
                <span className="searchpage__text-015">⚡</span>
                <h3 className="searchpage__heading-003">
                  Popular Searches
                </h3>
              </div>
              <span className="searchpage__text-016">
                Trending
              </span>
            </div>

            <div className="searchpage__layout-010">
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => onQueryChange(item.term)}
                  className="searchpage__action-button-005"
                >
                  <span className="searchpage__text-017">{item.emoji}</span>
                  <span className="searchpage__text-010">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Search by Local Shops (Directly below Popular Searches) */}
          <div className="searchpage__container-007">
            {/* Section Header */}
            <div className="searchpage__layout-011">
              <div className="searchpage__layout-012">
                🏪
              </div>
              <div className="searchpage__container-003">
                <h3 className="searchpage__heading-004">
                  Search by Local Shops
                </h3>
                <p className="searchpage__copy-001">
                  Find trusted shops near you
                </p>
              </div>
            </div>

            {/* Shop Cards List */}
            {matchedShops.length > 0 ? (
              <div className="searchpage__layout-013">
                {matchedShops.map((shop) => (
                  <ShopCardRow
                    key={shop.name}
                    shop={shop}
                    onSelectShop={onSelectShop}
                  />
                ))}
              </div>
            ) : (
              <div className="searchpage__card-003">
                <p className="searchpage__copy-002">
                  No shops found in &ldquo;{selectedCategory}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => handleCategoryChange(null)}
                  className="searchpage__action-button-006"
                >
                  View All Shops
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── 3. WHEN SEARCH HAS NO RESULTS ─── */}
      {cleanQuery && totalResults === 0 && (
        <div className="searchpage__card-004">
          <div className="searchpage__container-008">🔍</div>
          <h3 className="searchpage__heading-005">
            No results found for &ldquo;{query}&rdquo;
          </h3>
          <p className="searchpage__copy-003">
            We couldn&apos;t find any products, shops, or categories matching your search. Try different keywords like &ldquo;milk&rdquo;, &ldquo;tomato&rdquo;, or &ldquo;kirana&rdquo;.
          </p>
          <div className="searchpage__layout-014">
            {["Amul Milk", "Tomato", "Potato", "Atta", "Pharmacy", "Fresh Bazaar"].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQueryChange(term)}
                className="searchpage__action-button-007"
              >
                Try &ldquo;{term}&rdquo;
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── 4. SEARCH RESULTS DISPLAY (When query is active) ─── */}
      {cleanQuery && totalResults > 0 && (
        <div className="searchpage__container-009">
          {/* Quick Result Tabs */}
          <div className="searchpage__layout-007 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`searchpage__action-button-008 ${
                activeTab === "all"
                  ? "searchpage__action-button-009"
                  : "searchpage__action-button-010"
              }`}
            >
              All ({totalResults})
            </button>
            {matchedShops.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("shops")}
                className={`searchpage__action-button-008 ${
                  activeTab === "shops"
                    ? "searchpage__action-button-009"
                    : "searchpage__action-button-010"
                }`}
              >
                Shops ({matchedShops.length})
              </button>
            )}
            {matchedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`searchpage__action-button-008 ${
                  activeTab === "products"
                    ? "searchpage__action-button-009"
                    : "searchpage__action-button-010"
                }`}
              >
                Products ({matchedProducts.length})
              </button>
            )}
            {matchedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("categories")}
                className={`searchpage__action-button-008 ${
                  activeTab === "categories"
                    ? "searchpage__action-button-009"
                    : "searchpage__action-button-010"
                }`}
              >
                Categories ({matchedCategories.length})
              </button>
            )}
          </div>

          {/* SECTION: MATCHED SHOPS (Using the exact same compact ShopCardRow) */}
          {(activeTab === "all" || activeTab === "shops") && matchedShops.length > 0 && (
            <div className="searchpage__container-007">
              <div className="searchpage__layout-015">
                <h3 className="searchpage__heading-006">
                  <span>🏪</span> Local Shops ({matchedShops.length})
                </h3>
              </div>
              <div className="searchpage__layout-013">
                {matchedShops.map((shop) => (
                  <ShopCardRow
                    key={shop.name}
                    shop={shop}
                    onSelectShop={onSelectShop}
                  />
                ))}
              </div>
            </div>
          )}

          {/* SECTION: MATCHED PRODUCTS */}
          {(activeTab === "all" || activeTab === "products") && matchedProducts.length > 0 && (
            <div className="searchpage__card-005">
              <div className="searchpage__layout-016">
                <h3 className="searchpage__heading-006">
                  <span>📦</span> Products ({matchedProducts.length})
                </h3>
                <span className="searchpage__text-018">
                  Tap to add or view shop
                </span>
              </div>
              <div className="product-grid">
                {matchedProducts.map((product, idx) => {
                  const qty = getCartQty(product.name);
                  return (
                    <ProductCard
                      key={`${product.name}-${product.shop}-${idx}`}
                      product={product}
                      cartQty={qty}
                      onAdd={onAddToCart}
                      onRemove={onRemoveFromCart}
                      onProductClick={onSelectProduct}
                      onImageClick={() => {
                        if (onSelectProduct) {
                          onSelectProduct(product);
                        } else {
                          const targetShop = shops.find((s) => s.name === product.shop);
                          if (targetShop) onSelectShop(targetShop);
                        }
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION: MATCHED CATEGORIES */}
          {(activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (
            <div className="searchpage__card-005">
              <div className="searchpage__layout-016">
                <h3 className="searchpage__heading-006">
                  <span>🏷️</span> Categories ({matchedCategories.length})
                </h3>
              </div>
              <div className="searchpage__layout-017">
                {matchedCategories.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const clean = cat.label.replace(/\n/g, " ");
                      onQueryChange(clean);
                    }}
                    className="searchpage__action-button-011 hover-lift"
                  >
                    <span className="searchpage__text-019">{cat.emoji}</span>
                    <span>{cat.label.replace(/\n/g, " ")}</span>
                    <span className="searchpage__text-020">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
