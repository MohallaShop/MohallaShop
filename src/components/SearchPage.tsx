import { useState, useEffect, useMemo } from "react";
import type { CartItem, CategoryItem, ProductItem, Shop } from "@/types";
import ProductCard from "./ProductCard";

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
};

const POPULAR_SEARCHES = [
  "🥛 Amul Milk",
  "🍅 Tomato",
  "🥔 Potato",
  "🌾 Aashirvaad Atta",
  "Ramesh Kirana",
  "Fresh Bazaar",
  "💊 Paracetamol",
  "🎧 Wireless Earbuds",
  "🍎 Red Apple",
  "🧀 Paneer",
  "Pharmacy",
  "Grocery",
];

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
  onBack,
}: SearchPageProps) {
  const [activeTab, setActiveTab] = useState<"all" | "categories" | "shops" | "products">("all");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cleanQuery = query.trim().toLowerCase();

  // Filter Categories
  const matchedCategories = useMemo(() => {
    return categories.filter((c) => {
      const cleanLabel = c.label.toLowerCase().replace(/\n/g, " ");
      if (!cleanQuery) return true;
      return cleanLabel.includes(cleanQuery) || cleanQuery.includes(cleanLabel);
    });
  }, [categories, cleanQuery]);

  // Filter Shops
  const matchedShops = useMemo(() => {
    return shops.filter((s) => {
      if (selectedCategory) {
        const catLower = selectedCategory.toLowerCase();
        if (s.tag.toLowerCase() !== catLower && !s.tag.toLowerCase().includes(catLower)) {
          return false;
        }
      }
      if (!cleanQuery) return true;
      return (
        s.name.toLowerCase().includes(cleanQuery) ||
        s.tag.toLowerCase().includes(cleanQuery) ||
        (s.dist || s.distance || "").toLowerCase().includes(cleanQuery)
      );
    });
  }, [shops, cleanQuery, selectedCategory]);

  // Filter Products
  const matchedProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory) {
        const catLower = selectedCategory.toLowerCase();
        // check shop or name association
        const shopObj = shops.find((s) => s.name === p.shop);
        if (shopObj && shopObj.tag.toLowerCase() !== catLower && !shopObj.tag.toLowerCase().includes(catLower)) {
          // If not matching shop tag, check if product name fits
          if (!p.name.toLowerCase().includes(catLower)) return false;
        }
      }
      if (!cleanQuery) return true;
      return (
        p.name.toLowerCase().includes(cleanQuery) ||
        p.shop.toLowerCase().includes(cleanQuery) ||
        (p.qty && p.qty.toLowerCase().includes(cleanQuery))
      );
    });
  }, [products, shops, cleanQuery, selectedCategory]);

  const totalResults = matchedProducts.length + matchedShops.length + matchedCategories.length;

  const getCartQty = (productName: string) => {
    const item = cartItems.find((i) => i.name === productName);
    return item ? item.qty : 0;
  };

  return (
    <div className="min-h-[85vh] animate-in fade-in duration-200 pb-20">
      {/* Selected Category Pill (if active) */}
      {selectedCategory && (
        <div className="mb-3.5 flex items-center gap-2">
          <span className="text-xs text-[#7C6FA0] font-medium">Filtered by:</span>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="px-3 py-1 rounded-xl font-bold text-xs bg-[#EDE9FE] text-[#5B21F5] hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>{selectedCategory}</span>
            <span className="font-black">✕</span>
          </button>
        </div>
      )}

      {/* WHEN QUERY IS EMPTY: Show Popular Searches + Categories + Featured Shops */}
      {!cleanQuery && !selectedCategory && (
        <div className="space-y-5">
          {/* Popular Searches */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
            <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>⚡</span> Popular Searches
            </h3>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    const clean = item.replace(/^[^\w\s]+/, "").trim();
                    onQueryChange(clean);
                  }}
                  className="px-3 py-1.5 bg-[#FAF9FF] hover:bg-[#EDE9FE] text-[#5B21F5] border border-[#DDD6FE] rounded-xl text-xs font-semibold transition-all hover-lift"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>


          {/* Search by Local Shops */}
          <div className="space-y-3 pt-1">
            {/* Section Header */}
            <div className="flex items-center gap-2.5 px-0.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-base sm:text-lg shadow-2xs shrink-0">
                🏪
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[15px] sm:text-base md:text-lg tracking-tight leading-tight">
                  Search by Local Shops
                </h3>
                <p className="text-[11px] sm:text-xs text-[#6B6580] mt-0.5 leading-none">
                  Find trusted shops near you
                </p>
              </div>
            </div>

            {/* Shop List */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {shops.map((shop) => {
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
                    key={shop.name}
                    onClick={() => onSelectShop(shop)}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-[#EBE7F5] hover:border-[#6C2BD9]/50 hover:bg-[#FAF9FF]/40 p-2.5 sm:p-3.5 md:p-4 transition-all cursor-pointer group shadow-2xs hover:shadow-xs flex items-center justify-between gap-2.5 sm:gap-4 relative"
                  >
                    {/* Left: Square Shop Image with clean crop & rounded corners */}
                    <div className="w-[72px] h-[72px] min-[380px]:w-[80px] min-[380px]:h-[80px] sm:w-[86px] sm:h-[86px] rounded-xl sm:rounded-2xl overflow-hidden shrink-0 relative border border-black/5 bg-[#F6F4FB]">
                      {/* Top banner overlay with shop name matching reference */}
                      <div className="absolute top-0 inset-x-0 bg-black/65 backdrop-blur-2xs py-0.5 px-1 text-center z-10">
                        <span className="text-[7.5px] sm:text-[8px] font-bold text-white tracking-tight truncate block">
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

                    {/* Middle: Shop Information */}
                    <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5 sm:gap-1">
                      {/* Shop Name & Category Badge */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display font-black text-[#171329] text-[13px] sm:text-[15px] md:text-base leading-tight group-hover:text-[#6C2BD9] transition-colors truncate">
                          {shop.name}
                        </span>
                        <span
                          className={`text-[8.5px] sm:text-[9.5px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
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
                      </div>

                      {/* Distance */}
                      <div className="flex items-center gap-1 text-[10.5px] sm:text-xs text-[#6B6580]">
                        <span className="text-[#6C2BD9] text-[11px] sm:text-xs">📍</span>
                        <span>
                          {cleanDist}
                          {shop.id === 1 ? " away" : ""}
                        </span>
                      </div>

                      {/* Rating & Review Count */}
                      <div className="flex items-center gap-1 text-[10.5px] sm:text-xs">
                        <span>⭐</span>
                        <span className="font-bold text-[#171329]">{shop.rating}</span>
                        <span className="text-[#6B6580]">({reviewsCount})</span>
                      </div>

                      {/* Free Delivery Info */}
                      <div className="flex items-center gap-1 text-[9.5px] sm:text-[10.5px] font-bold text-[#15803D]">
                        <span>🚚</span>
                        <span>Free delivery above {freeDeliveryThreshold}</span>
                      </div>
                    </div>

                    {/* Right: Delivery Time + Purple Visit Button + Chevron */}
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      {/* Delivery Time */}
                      <div className="flex flex-col items-center text-center">
                        <div className="flex items-center gap-1 text-[#6C2BD9]">
                          <svg
                            className="w-3.5 h-3.5 shrink-0"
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
                          <span className="font-bold text-[#171329] text-[10.5px] sm:text-xs leading-none whitespace-nowrap">
                            {shop.time || "15–25 min"}
                          </span>
                        </div>
                        <span className="text-[9px] sm:text-[9.5px] text-[#6B6580] mt-0.5 leading-none">
                          Delivery
                        </span>
                      </div>

                      {/* Visit Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectShop(shop);
                        }}
                        className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs hover:shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>Visit</span>
                        <span>→</span>
                      </button>

                      {/* Chevron Arrow */}
                      <div className="text-[#6C2BD9] font-bold text-sm shrink-0">
                        <svg
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4"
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
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* WHEN NO RESULTS FOUND */}
      {(cleanQuery || selectedCategory) && totalResults === 0 && (
        <div className="bg-white rounded-2xl border border-[#E4E0F5] p-8 sm:p-12 text-center shadow-xs">
          <div className="text-5xl mb-3">🔍</div>
          <h3 className="text-base sm:text-lg font-bold text-[#1A1A2E] mb-1">
            No results found for &ldquo;{query}&rdquo;
          </h3>
          <p className="text-xs sm:text-sm text-[#7C6FA0] max-w-md mx-auto mb-6">
            We couldn&apos;t find any products, shops, or categories matching your search. Try different keywords like &ldquo;milk&rdquo;, &ldquo;tomato&rdquo;, or &ldquo;kirana&rdquo;.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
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

      {/* RESULTS DISPLAY */}
      {(cleanQuery || selectedCategory) && totalResults > 0 && (
        <div className="space-y-5">
          {/* SECTION 1: CATEGORIES */}
          {(activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏷️</span> Categories ({matchedCategories.length})
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {matchedCategories.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const clean = cat.label.replace(/\n/g, " ");
                      onQueryChange(clean);
                    }}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#FAF9FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl text-xs sm:text-sm font-bold text-[#5B21F5] transition-all hover-lift"
                  >
                    <span className="text-lg">{cat.emoji}</span>
                    <span>{cat.label.replace(/\n/g, " ")}</span>
                    <span className="text-xs text-[#7C3AED]">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: SHOPS */}
          {(activeTab === "all" || activeTab === "shops") && matchedShops.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏪</span> Local Shops ({matchedShops.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {matchedShops.map((shop) => (
                  <div
                    key={shop.name}
                    onClick={() => onSelectShop(shop)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5] hover:bg-[#FAF9FF] transition-all cursor-pointer group shadow-xs"
                  >
                    <img
                      src={shop.img}
                      alt={shop.name}
                      className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] group-hover:text-[#5B21F5] truncate">
                          {shop.name}
                        </span>
                        <span className="bg-[#EDE9FE] text-[#5B21F5] text-[9px] font-bold px-1.5 py-0.2 rounded flex-shrink-0">
                          {shop.tag}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] sm:text-xs text-[#7C6FA0] mt-1">
                        <span>⭐ {shop.rating}</span>
                        <span>·</span>
                        <span>{shop.dist}</span>
                        <span>·</span>
                        <span className="text-[#16A34A] font-semibold">{shop.time}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="text-xs font-bold text-[#5B21F5] px-2.5 py-1.5 rounded-lg bg-[#F0EEFF] group-hover:bg-[#5B21F5] group-hover:text-white transition-colors flex-shrink-0"
                    >
                      Visit →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: PRODUCTS */}
          {(activeTab === "all" || activeTab === "products") && matchedProducts.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>📦</span> Products ({matchedProducts.length})
                </h3>
                <span className="text-xs text-[#7C6FA0]">
                  Direct add to cart or click to view shop
                </span>
              </div>

              {/* RESPONSIVE PRODUCT GRID (3 mobile -> 4 compact -> 5 tablet -> 6 desktop) */}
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
        </div>
      )}
    </div>
  );
}
