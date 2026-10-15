import React, { useState, useMemo, useEffect } from "react";
import type { CartItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS, DEALS_DATA, SHOPS } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import CartIcon from "./CartIcon";
import { matchesProductSearch } from "@/lib/searchUtils";
import { classifyProduct, getRankedProductsForSection } from "@/lib/productDiscoveryEngine";

type ProductListingPageProps = {
  title?: string;
  subtitle?: string;
  initialCategory?: string;
  initialCollection?: string;
  initialShopName?: string;
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack: () => void;
  onCartClick: () => void;
  onSelectShop?: (shop: Shop) => void;
};

const CATEGORY_FILTERS = [
  "All",
  "Fruits & Vegetables",
  "Dairy & Milk",
  "Grocery & Staples",
  "Snacks & Drinks",
  "Bakery & Breads",
  "Personal Care",
  "Medicines & Pharmacy",
  "Household Essentials",
];

export default function ProductListingPage({
  title = "Products & Deals",
  subtitle = "Fresh essentials delivered in 15–25 minutes from local shops",
  initialCategory = "All",
  initialCollection,
  initialShopName,
  cartItems,
  onAdd,
  onRemove,
  onBack,
  onCartClick,
  onSelectShop,
}: ProductListingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || "All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "discount">("featured");
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("mohallamart_product_wishlist") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
  }, [cartItems]);

  const toggleWishlist = (productName: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productName)
        ? prev.filter((id) => id !== productName)
        : [...prev, productName];
      try {
        localStorage.setItem("mohallamart_product_wishlist", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const getQty = (productName: string) => {
    const item = cartItems.find((i) => i.name === productName);
    return item ? item.qty : 0;
  };

  // Combine and deduplicate base products
  const allAvailableProducts = useMemo(() => {
    const map = new Map<string, typeof ALL_SEARCH_PRODUCTS[0] & { isDeal?: boolean; discountPercent?: number }>();

    // First add Deals
    DEALS_DATA.forEach((d) => {
      const mrp = d.mrp || Math.round(d.price * 1.2);
      const discountPercent = mrp > d.price ? Math.round(((mrp - d.price) / mrp) * 100) : 15;
      map.set(d.name, {
        ...d,
        mrp,
        isDeal: true,
        discountPercent,
      });
    });

    // Then add all search products
    ALL_SEARCH_PRODUCTS.forEach((p) => {
      if (!map.has(p.name)) {
        const mrp = p.mrp || Math.round(p.price * 1.15);
        const discountPercent = mrp > p.price ? Math.round(((mrp - p.price) / mrp) * 100) : 10;
        map.set(p.name, {
          ...p,
          mrp,
          isDeal: p.price <= 99,
          discountPercent,
        });
      }
    });

    return Array.from(map.values());
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...allAvailableProducts];

    // Filter by collection if specified using deterministic discovery rules
    if (initialCollection === "deals" || title.toLowerCase().includes("deal")) {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "deals99", 100);
      list = ranked.length > 0 ? (ranked as any) : list.filter((p) => p.isDeal || p.price <= 99);
    } else if (initialCollection === "bestsellers") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "bestsellers", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    } else if (initialCollection === "quick-needs") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "everyday_essentials", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    } else if (initialCollection === "seasonal") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "fresh_produce", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    }

    // Filter by category
    if (selectedCategory && selectedCategory !== "All") {
      const catLower = selectedCategory.toLowerCase();
      list = list.filter((p) => {
        const nameLower = p.name.toLowerCase();
        const shopLower = (p.shop || "").toLowerCase();

        if (catLower.includes("fruit") || catLower.includes("veg")) {
          return (
            shopLower.includes("bazaar") ||
            nameLower.includes("apple") ||
            nameLower.includes("banana") ||
            nameLower.includes("tomato") ||
            nameLower.includes("potato") ||
            nameLower.includes("onion") ||
            nameLower.includes("cucumber") ||
            nameLower.includes("chilli")
          );
        }
        if (catLower.includes("dairy") || catLower.includes("milk")) {
          return (
            nameLower.includes("milk") ||
            nameLower.includes("curd") ||
            nameLower.includes("dahi") ||
            nameLower.includes("paneer") ||
            nameLower.includes("butter") ||
            nameLower.includes("cheese") ||
            nameLower.includes("amul")
          );
        }
        if (catLower.includes("atta") || catLower.includes("grain") || catLower.includes("staple") || catLower.includes("grocery")) {
          return (
            nameLower.includes("atta") ||
            nameLower.includes("rice") ||
            nameLower.includes("dal") ||
            nameLower.includes("sugar") ||
            nameLower.includes("salt") ||
            nameLower.includes("aashirvaad") ||
            nameLower.includes("fortune") ||
            shopLower.includes("kirana")
          );
        }
        if (catLower.includes("cold drink") || catLower.includes("juice") || catLower.includes("beverage")) {
          return (
            nameLower.includes("drink") ||
            nameLower.includes("coke") ||
            nameLower.includes("pepsi") ||
            nameLower.includes("juice") ||
            nameLower.includes("frooti") ||
            nameLower.includes("sprite") ||
            nameLower.includes("soda")
          );
        }
        if (catLower.includes("snack") || catLower.includes("munchies")) {
          return (
            nameLower.includes("chips") ||
            nameLower.includes("namkeen") ||
            nameLower.includes("lays") ||
            nameLower.includes("kurkure") ||
            nameLower.includes("biscuit") ||
            nameLower.includes("snack")
          );
        }
        if (catLower.includes("sweet") || catLower.includes("chocolate") || catLower.includes("dessert")) {
          return (
            nameLower.includes("chocolate") ||
            nameLower.includes("silk") ||
            nameLower.includes("cadbury") ||
            nameLower.includes("kitkat") ||
            nameLower.includes("ice cream") ||
            nameLower.includes("sweet") ||
            nameLower.includes("oreo")
          );
        }
        if (catLower.includes("tea") || catLower.includes("coffee") || catLower.includes("health drink")) {
          return (
            nameLower.includes("tea") ||
            nameLower.includes("coffee") ||
            nameLower.includes("bournvita") ||
            nameLower.includes("horlicks") ||
            nameLower.includes("tata") ||
            nameLower.includes("bru")
          );
        }
        if (catLower.includes("sauce") || catLower.includes("instant") || catLower.includes("maggi") || catLower.includes("noodle")) {
          return (
            nameLower.includes("maggi") ||
            nameLower.includes("ketchup") ||
            nameLower.includes("sauce") ||
            nameLower.includes("noodle") ||
            nameLower.includes("pasta") ||
            nameLower.includes("soup")
          );
        }
        if (catLower.includes("gourmet") || catLower.includes("world food")) {
          return (
            nameLower.includes("olive") ||
            nameLower.includes("pasta") ||
            nameLower.includes("cheese") ||
            nameLower.includes("dark chocolate") ||
            nameLower.includes("sauce")
          );
        }
        if (catLower.includes("chicken") || catLower.includes("meat") || catLower.includes("fish") || catLower.includes("egg")) {
          return (
            nameLower.includes("chicken") ||
            nameLower.includes("meat") ||
            nameLower.includes("fish") ||
            nameLower.includes("egg") ||
            shopLower.includes("meat")
          );
        }
        if (catLower.includes("oil") || catLower.includes("ghee") || catLower.includes("masala") || catLower.includes("spice")) {
          return (
            nameLower.includes("oil") ||
            nameLower.includes("ghee") ||
            nameLower.includes("masala") ||
            nameLower.includes("haldi") ||
            nameLower.includes("mirch") ||
            nameLower.includes("jeera") ||
            nameLower.includes("fortune") ||
            nameLower.includes("mustard")
          );
        }
        if (catLower.includes("bakery") || catLower.includes("bread")) {
          return nameLower.includes("bread") || nameLower.includes("pav") || nameLower.includes("bun") || nameLower.includes("cake") || nameLower.includes("biscuit") || nameLower.includes("toast");
        }
        if (catLower.includes("personal") || catLower.includes("care")) {
          return (
            nameLower.includes("soap") ||
            nameLower.includes("shampoo") ||
            nameLower.includes("paste") ||
            nameLower.includes("dettol") ||
            nameLower.includes("dove") ||
            nameLower.includes("colgate")
          );
        }
        if (catLower.includes("pharmacy") || catLower.includes("medicine")) {
          return (
            shopLower.includes("pharmacy") ||
            nameLower.includes("tablet") ||
            nameLower.includes("paracetamol") ||
            nameLower.includes("pain") ||
            nameLower.includes("balm")
          );
        }
        if (catLower.includes("cleaning") || catLower.includes("household")) {
          return (
            nameLower.includes("surf") ||
            nameLower.includes("vim") ||
            nameLower.includes("cleaner") ||
            nameLower.includes("harpic") ||
            nameLower.includes("detergent") ||
            nameLower.includes("dishwash")
          );
        }
        if (catLower.includes("baby")) {
          return (
            nameLower.includes("pampers") ||
            nameLower.includes("baby") ||
            nameLower.includes("huggies") ||
            nameLower.includes("diaper") ||
            nameLower.includes("johnson")
          );
        }
        if (catLower.includes("pet")) {
          return (
            nameLower.includes("pedigree") ||
            nameLower.includes("whiskas") ||
            nameLower.includes("pet") ||
            nameLower.includes("dog") ||
            nameLower.includes("cat")
          );
        }
        if (catLower.includes("stationery") || catLower.includes("game") || catLower.includes("book")) {
          return (
            nameLower.includes("pen") ||
            nameLower.includes("book") ||
            nameLower.includes("note") ||
            nameLower.includes("pencil")
          );
        }
        return true;
      });
    }

    // Filter by search query (intelligent synonym search)
    if (searchQuery.trim()) {
      list = list.filter((p) => matchesProductSearch(searchQuery, p));
    }

    // Filter by shop if specified
    if (initialShopName) {
      const sLower = initialShopName.toLowerCase();
      const shopMatches = list.filter(
        (p) =>
          (p.shop || "").toLowerCase().includes(sLower) ||
          sLower.includes((p.shop || "").toLowerCase())
      );
      if (shopMatches.length > 0) {
        list = shopMatches;
      }
    }

    // Sort
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    }

    return list;
  }, [allAvailableProducts, initialCollection, initialShopName, title, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="w-full animate-fade-in pb-4 sm:pb-6">
      {/* ─── 1. HEADER ROW ─── */}
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4 bg-white/80 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-[#E8DFFF] shadow-xs">
        <div className="flex items-center gap-2.5">
          <div>
            <h1 className="font-display font-black text-[12px] sm:text-[13.5px] md:text-base text-[#171329] leading-tight flex items-center gap-1.5">
              <span>{title}</span>
              <span className="text-[9px] sm:text-[10px] bg-[#6C2BD9] text-white font-black px-2 py-0.5 rounded-full shadow-2xs">
                {filteredProducts.length} items
              </span>
            </h1>
            <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580]">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right Cart Pill */}
        <button
          type="button"
          onClick={onCartClick}
          className="relative flex items-center gap-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer flex-shrink-0"
          title="View cart"
        >
          <CartIcon className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Cart</span>
          {totalCartCount > 0 && (
            <span className="bg-white text-[#6C2BD9] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {totalCartCount}
            </span>
          )}
        </button>
      </div>

      {/* ─── 2. SEARCH & SORT BAR ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 mb-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within these products..."
            className="w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-[#171329] placeholder:text-[#8E88A8] outline-none shadow-2xs transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E88A8] text-xs">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold w-5 h-5 flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
          <span className="text-[10px] sm:text-xs text-[#8E88A8] font-bold whitespace-nowrap pl-1">
            Sort:
          </span>
          <button
            type="button"
            onClick={() => setSortBy("featured")}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              sortBy === "featured"
                ? "bg-[#6C2BD9] text-white shadow-2xs"
                : "bg-white text-[#6B6580] hover:bg-[#F3EDFF] border border-[#E8DFFF]"
            }`}
          >
            🔥 Featured
          </button>
          <button
            type="button"
            onClick={() => setSortBy("price-asc")}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              sortBy === "price-asc"
                ? "bg-[#6C2BD9] text-white shadow-2xs"
                : "bg-white text-[#6B6580] hover:bg-[#F3EDFF] border border-[#E8DFFF]"
            }`}
          >
            ₹ Low to High
          </button>
          <button
            type="button"
            onClick={() => setSortBy("discount")}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              sortBy === "discount"
                ? "bg-[#6C2BD9] text-white shadow-2xs"
                : "bg-white text-[#6B6580] hover:bg-[#F3EDFF] border border-[#E8DFFF]"
            }`}
          >
            🏷️ Max Discount
          </button>
        </div>
      </div>

      {/* ─── 3. CATEGORY PILL FILTER BAR ─── */}
      <div
        className="flex gap-1.5 overflow-x-auto pt-1.5 -mt-1 pb-2 -mx-1 px-1 mb-3 scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {CATEGORY_FILTERS.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 shadow-2xs ${
                isActive
                  ? "bg-[#6C2BD9] text-white shadow-sm shadow-[#6C2BD9]/25"
                  : "bg-white hover:bg-[#F3EDFF] text-[#6B6580] hover:text-[#6C2BD9] border border-[#E8DFFF]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ─── 4. PRODUCT GRID ─── */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center max-w-md mx-auto my-6 shadow-xs">
          <div className="text-4xl mb-2">🛍️</div>
          <h3 className="font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1">
            No Products Found
          </h3>
          <p className="text-xs text-[#6B6580] mb-4">
            No items match your filter criteria. Try adjusting your search query or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              setSortBy("featured");
            }}
            className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 md:gap-3.5 pt-1.5 -mt-1 pb-2">
          {filteredProducts.map((p, idx) => {
            const qty = getQty(p.name);
            const isFav = wishlist.includes(p.name);
            const theme = getProductTheme(p.name, p.category);

            return (
              <div
                key={`${p.name}-${idx}`}
                className={`${theme.cardBg} rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover-lift transition-all group`}
              >
                <div>
                  {/* Image Container with Badges */}
                  <div className={`relative rounded-xl overflow-hidden aspect-square ${theme.bg} mb-1.5 border border-black/5`}>
                    <img
                      src={p.img || "/images/combo-basket.jpg"}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />

                    {/* Discount Badge Left */}
                    {p.discountPercent && p.discountPercent > 5 && (
                      <span className="absolute top-1.5 left-1.5 bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8.5px] font-black px-1.5 py-0.5 rounded shadow-xs leading-none">
                        {p.discountPercent}% OFF
                      </span>
                    )}

                    {/* Wishlist Heart Right */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.name)}
                      className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs transition-transform active:scale-90 cursor-pointer z-10 ${
                        isFav
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : "bg-white/90 hover:bg-white text-gray-400 hover:text-rose-500"
                      }`}
                      title={isFav ? "Remove from wishlist" : "Add to wishlist"}
                      aria-label="Toggle wishlist"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill={isFav ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={2}
                        className="w-3.5 h-3.5"
                      >
                        <path
                          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Shop Name */}
                  <div className="text-[9px] sm:text-[9.5px] text-[#8E88A8] font-medium truncate mb-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectShop) {
                          const matchedShop = SHOPS.find((s) => s.name === p.shop) || {
                            name: p.shop,
                            tag: "Grocery",
                            dist: "0.3 km",
                            time: "15–20 min",
                            min: "₹99",
                            rating: "4.8",
                            img: "/images/1655522060985-6769176edff7.jpg",
                          };
                          onSelectShop(matchedShop);
                        }
                      }}
                      className="hover:text-[#6C2BD9] hover:underline cursor-pointer truncate text-left"
                    >
                      🏪 {p.shop}
                    </button>
                  </div>

                  {/* Product Title */}
                  <h3 className="font-display font-extrabold text-[11px] sm:text-xs text-[#171329] leading-snug line-clamp-2 mb-1">
                    {p.name}
                  </h3>
                </div>

                {/* Bottom Row: Price & Quantity Controls */}
                <div className="pt-1.5 border-t border-[#F5F2FE] flex items-center justify-between gap-1 mt-auto">
                  <div>
                    <div className="font-display font-black text-xs sm:text-sm text-[#171329] leading-none">
                      ₹{p.price}
                    </div>
                    {p.mrp && p.mrp > p.price && (
                      <div className="text-[8.5px] sm:text-[9px] text-gray-400 line-through leading-none mt-0.5">
                        ₹{p.mrp}
                      </div>
                    )}
                  </div>

                  {/* Add Button or +/- controls */}
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        onAdd(
                          {
                            name: p.name,
                            price: p.price,
                            mrp: p.mrp,
                            shop: p.shop,
                            emoji: p.emoji || "🛍️",
                            img: p.img || "",
                            unit: p.qty,
                          },
                          e
                        )
                      }
                      className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-extrabold text-[10px] sm:text-xs px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-2xs transition-all active:scale-95 cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Add</span>
                      <span className="text-xs leading-none">+</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-[#F3EDFF] border border-[#E8DFFF] rounded-lg sm:rounded-xl px-1 py-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => onRemove(p.name)}
                        className="w-5 h-5 rounded bg-white text-[#6C2BD9] hover:bg-rose-50 hover:text-rose-600 font-black text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                        title="Decrease"
                      >
                        –
                      </button>
                      <span className="font-black text-[10.5px] sm:text-xs text-[#171329] min-w-[12px] text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) =>
                          onAdd(
                            {
                              name: p.name,
                              price: p.price,
                              mrp: p.mrp,
                              shop: p.shop,
                              emoji: p.emoji || "🛍️",
                              img: p.img || "",
                              unit: p.qty,
                            },
                            e
                          )
                        }
                        className="w-5 h-5 rounded bg-[#6C2BD9] text-white hover:bg-[#5B21B6] font-black text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                        title="Increase"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
