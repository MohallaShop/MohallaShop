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
    window.scrollTo({ top: 0, behavior: "smooth" });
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

          {/* Browse Categories */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
            <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>🏷️</span> Search by Categories
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const clean = cat.label.replace(/\n/g, " ");
                    onQueryChange(clean);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 sm:p-3 bg-[#FAF9FF] hover:bg-[#F0EEFF] border border-[#E4E0F5] hover:border-[#5B21F5]/40 rounded-xl transition-all group hover-lift text-center"
                >
                  <span className="text-2xl sm:text-3xl mb-1 group-hover:scale-110 transition-transform">
                    {cat.emoji}
                  </span>
                  <span className="text-[11px] font-bold text-[#1A1A2E] leading-tight line-clamp-2">
                    {cat.label.replace(/\n/g, " ")}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* All Local Shops */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs">
            <h3 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>🏪</span> Search by Local Shops
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {shops.map((shop) => (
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
