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
      className="bg-white rounded-2xl border border-[#EBE7F5] hover:border-[#6C2BD9]/50 hover:bg-[#FAF9FF]/40 p-2 min-[360px]:p-2 sm:p-2.5 transition-all cursor-pointer group shadow-2xs hover:shadow-xs flex items-center gap-2 min-[360px]:gap-2.5 sm:gap-3.5 relative overflow-hidden min-h-[70px] min-[360px]:min-h-[74px] sm:min-h-[78px]"
    >
      {/* 1. LEFT: Shop Image (~52-56px on mobile) with overlay tag */}
      <div className="w-[52px] h-[52px] min-[360px]:w-[56px] min-[360px]:h-[56px] sm:w-[64px] sm:h-[64px] rounded-xl overflow-hidden shrink-0 relative border border-black/5 bg-[#F6F4FB]">
        {/* Top banner overlay with shop name matching reference */}
        <div className="absolute top-0 inset-x-0 bg-black/65 backdrop-blur-2xs py-0.5 px-0.5 text-center z-10">
          <span className="text-[6.5px] min-[360px]:text-[7px] sm:text-[7.5px] font-bold text-white tracking-tight truncate block leading-tight">
            {shortOverlayName}
          </span>
        </div>
        <img
          src={shop.img || "/images/1655522060985-6769176edff7.jpg"}
          alt={shop.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/images/1542838132-92c53300491e.jpg";
          }}
        />
      </div>

      {/* 2. CENTER: Shop Information (flex: 1 min-w-0, ~198px wide on 360px screens) */}
      <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5 overflow-hidden">
        {/* Row 1: Shop Name - Full name visible on 1 line */}
        <div className="min-w-0">
          <h4 className="font-display font-bold text-[#171329] text-[12px] min-[360px]:text-[12.5px] min-[400px]:text-[13px] leading-tight group-hover:text-[#6C2BD9] transition-colors truncate">
            {shop.name}
          </h4>
        </div>

        {/* Row 2: Category Badge (7-8px) + Distance (8-9px) */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`text-[7px] min-[360px]:text-[7.5px] font-bold px-1.5 py-0.5 rounded-full shrink-0 whitespace-nowrap leading-none ${
              shop.tag?.toLowerCase().includes("grocer")
                ? "bg-[#DCFCE7] text-[#15803D]"
                : shop.tag?.toLowerCase().includes("produce") ||
                  shop.tag?.toLowerCase().includes("fresh")
                ? "bg-[#EDE9FE] text-[#6C2BD9]"
                : shop.tag?.toLowerCase().includes("pharm")
                ? "bg-[#EDE9FE] text-[#6C2BD9]"
                : "bg-[#EDE9FE] text-[#6C2BD9]"
            }`}
          >
            {shop.tag || "Local Shop"}
          </span>
          <span className="text-[8px] min-[360px]:text-[8.5px] text-[#6B6580] flex items-center gap-0.5 whitespace-nowrap leading-none">
            <span className="text-[#6C2BD9] text-[9px] shrink-0">📍</span>
            <span className="truncate">{cleanDist}</span>
          </span>
        </div>

        {/* Row 3: Rating (8-9px) + Free Delivery Threshold (8-9px) */}
        <div className="flex items-center gap-1.5 min-w-0 text-[8px] min-[360px]:text-[8.5px] leading-none whitespace-nowrap">
          <span className="flex items-center gap-0.5 shrink-0">
            <span>⭐</span>
            <span className="font-bold text-[#171329]">{shop.rating}</span>
            <span className="text-[#6B6580]">({reviewsCount})</span>
          </span>
          <span className="text-[#D1D5DB] shrink-0">·</span>
          <span className="font-semibold text-[#15803D] flex items-center gap-0.5 truncate">
            <span className="shrink-0">🚚</span>
            <span className="truncate">Free delivery above {freeDeliveryThreshold}</span>
          </span>
        </div>
      </div>

      {/* 3. RIGHT: Delivery Time (Top) + Visit Button + Chevron (Bottom) */}
      <div className="flex flex-col items-end justify-between self-stretch shrink-0 py-0.5">
        {/* Top: Delivery Time (9-10px) */}
        <div className="flex flex-col items-end text-right">
          <div className="flex items-center gap-0.5 text-[#6C2BD9]">
            <svg
              className="w-2.5 h-2.5 min-[360px]:w-3 min-[360px]:h-3 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="font-bold text-[#171329] text-[9px] min-[360px]:text-[9.5px] leading-none whitespace-nowrap">
              {shop.time || "15–25 min"}
            </span>
          </div>
          <span className="text-[7px] min-[360px]:text-[7.5px] text-[#6B6580] mt-0.5 leading-none whitespace-nowrap">
            Delivery
          </span>
        </div>

        {/* Bottom: Visit Button (10-11px) + Chevron (14-16px) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectShop(shop);
            }}
            className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-2 py-0.5 min-[360px]:px-2.5 min-[360px]:py-1 rounded-lg text-[10px] min-[360px]:text-[10.5px] font-bold shadow-2xs hover:shadow-xs active:scale-95 transition-all flex items-center gap-0.5 cursor-pointer shrink-0 leading-none"
          >
            <span>Visit</span>
            <span>→</span>
          </button>
          <div className="text-[#6C2BD9] font-bold shrink-0">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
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
    <div className="animate-in fade-in duration-200 pb-4 sm:pb-6 max-w-[1000px] mx-auto w-full px-3 sm:px-4 lg:px-6">
      {/* Accessible Page H1 for Crawlers & Screen Readers */}
      <h1 className="sr-only">
        {cleanQuery ? `Search Results for "${cleanQuery}" | MohallaShop` : "Search Local Stores & Products | MohallaShop"}
      </h1>

      {/* ─── 1. CATEGORY / FILTER CHIP AREA (Below Search Bar with proper breathing room) ─── */}
      <div className="pt-1.5 pb-2 px-0.5">
        {selectedCategory ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#7C6FA0] font-medium">Filtered by:</span>
              <button
                type="button"
                onClick={() => handleCategoryChange(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#EDE9FE] text-[#5B21F5] border border-[#DDD6FE] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all cursor-pointer shadow-2xs group"
                aria-label={`Remove ${selectedCategory} filter`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block shrink-0" />
                <span>{selectedCategory}</span>
                <span className="text-[11px] font-black text-[#6C2BD9] group-hover:text-rose-600">✕</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryChange(null)}
              className="text-[11px] font-semibold text-[#7C6FA0] hover:text-[#5B21F5] cursor-pointer"
            >
              Show all
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {QUICK_FILTER_CHIPS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (cat.id === "all") handleCategoryChange(null);
                  else handleCategoryChange(cat.id);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-all cursor-pointer flex items-center gap-1 leading-none ${
                  (cat.id === "all" && !selectedCategory) || selectedCategory === cat.id
                    ? "bg-[#6C2BD9] text-white shadow-2xs font-bold"
                    : "bg-[#FAF9FF] text-[#5B21F5] border border-[#DDD6FE] hover:bg-[#EDE9FE]"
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
        <div className="space-y-3 min-[360px]:space-y-3.5 sm:space-y-4">
          {/* 1. Popular Searches (Placed at TOP, compact, clear and well-adjusted) */}
          <div className="bg-white rounded-xl border border-[#EDE8F8] p-2 min-[360px]:p-2.5 sm:p-3 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] min-[360px]:text-[12px] text-amber-500 leading-none">⚡</span>
                <h3 className="text-[11px] min-[360px]:text-[11.5px] sm:text-xs font-bold text-[#171329] tracking-tight">
                  Popular Searches
                </h3>
              </div>
              <span className="text-[9px] min-[360px]:text-[9.5px] text-[#7C6FA0] font-medium">
                Trending
              </span>
            </div>

            <div className="flex flex-wrap gap-1 min-[360px]:gap-1.5">
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => onQueryChange(item.term)}
                  className="inline-flex items-center gap-1 px-2 min-[360px]:px-2.5 py-1 rounded-full text-[10px] min-[360px]:text-[10.5px] sm:text-[11px] font-medium bg-[#FAF9FF] hover:bg-[#EDE8FE] text-[#5B21F5] border border-[#E3DEF5] hover:border-[#C4B5FD] transition-all cursor-pointer active:scale-95 leading-none"
                >
                  <span className="text-[10.5px] min-[360px]:text-[11px] shrink-0">{item.emoji}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Search by Local Shops (Directly below Popular Searches) */}
          <div className="space-y-2">
            {/* Section Header */}
            <div className="flex items-center gap-2 px-0.5">
              <div className="w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-sm min-[360px]:text-base shadow-2xs shrink-0">
                🏪
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-black text-[#171329] text-[13.5px] min-[360px]:text-[14.5px] sm:text-base tracking-tight leading-tight">
                  Search by Local Shops
                </h3>
                <p className="text-[9.5px] min-[360px]:text-[10px] sm:text-[11px] text-[#6B6580] mt-0.5 leading-none">
                  Find trusted shops near you
                </p>
              </div>
            </div>

            {/* Shop Cards List */}
            {matchedShops.length > 0 ? (
              <div className="flex flex-col gap-2 sm:gap-2.5">
                {matchedShops.map((shop) => (
                  <ShopCardRow
                    key={shop.name}
                    shop={shop}
                    onSelectShop={onSelectShop}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#EBE7F5] p-6 text-center shadow-2xs">
                <p className="text-xs text-[#7C6FA0] mb-2">
                  No shops found in &ldquo;{selectedCategory}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => handleCategoryChange(null)}
                  className="px-3 py-1 bg-[#6C2BD9] text-white text-xs font-bold rounded-lg cursor-pointer"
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
        <div className="bg-white rounded-2xl border border-[#E4E0F5] p-6 sm:p-10 text-center shadow-xs">
          <div className="text-4xl sm:text-5xl mb-3">🔍</div>
          <h3 className="text-base sm:text-lg font-bold text-[#1A1A2E] mb-1">
            No results found for &ldquo;{query}&rdquo;
          </h3>
          <p className="text-xs sm:text-sm text-[#7C6FA0] max-w-md mx-auto mb-5">
            We couldn&apos;t find any products, shops, or categories matching your search. Try different keywords like &ldquo;milk&rdquo;, &ldquo;tomato&rdquo;, or &ldquo;kirana&rdquo;.
          </p>
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
            {["Amul Milk", "Tomato", "Potato", "Atta", "Pharmacy", "Fresh Bazaar"].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQueryChange(term)}
                className="px-3 py-1.5 bg-[#F0EEFF] text-[#5B21F5] text-xs font-bold rounded-xl hover:bg-[#E0DAFE] transition-colors"
              >
                Try &ldquo;{term}&rdquo;
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── 4. SEARCH RESULTS DISPLAY (When query is active) ─── */}
      {cleanQuery && totalResults > 0 && (
        <div className="space-y-4">
          {/* Quick Result Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === "all"
                  ? "bg-[#6C2BD9] text-white shadow-2xs"
                  : "bg-white text-[#6B6580] border border-[#E4E0F5]"
              }`}
            >
              All ({totalResults})
            </button>
            {matchedShops.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("shops")}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === "shops"
                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"
                }`}
              >
                Shops ({matchedShops.length})
              </button>
            )}
            {matchedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === "products"
                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"
                }`}
              >
                Products ({matchedProducts.length})
              </button>
            )}
            {matchedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("categories")}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === "categories"
                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"
                }`}
              >
                Categories ({matchedCategories.length})
              </button>
            )}
          </div>

          {/* SECTION: MATCHED SHOPS (Using the exact same compact ShopCardRow) */}
          {(activeTab === "all" || activeTab === "shops") && matchedShops.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏪</span> Local Shops ({matchedShops.length})
                </h3>
              </div>
              <div className="flex flex-col gap-2 sm:gap-2.5">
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
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3 sm:p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>📦</span> Products ({matchedProducts.length})
                </h3>
                <span className="text-[11px] text-[#7C6FA0]">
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
                      onImageClick={() => {
                        const targetShop = shops.find((s) => s.name === product.shop);
                        if (targetShop) onSelectShop(targetShop);
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION: MATCHED CATEGORIES */}
          {(activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3 sm:p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏷️</span> Categories ({matchedCategories.length})
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchedCategories.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const clean = cat.label.replace(/\n/g, " ");
                      onQueryChange(clean);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-[#FAF9FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl text-xs font-bold text-[#5B21F5] transition-all hover-lift"
                  >
                    <span className="text-base">{cat.emoji}</span>
                    <span>{cat.label.replace(/\n/g, " ")}</span>
                    <span className="text-xs text-[#7C3AED]">→</span>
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
