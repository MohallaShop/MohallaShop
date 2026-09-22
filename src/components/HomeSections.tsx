import { useState, useRef } from "react";
import type { Shop } from "@/types";

export type Category = { emoji?: string; label: string; image?: string };
export type { Shop };


// ============================================================================
// SECTION 1: NEARBY SHOPS FOR YOU
// ============================================================================

export type NearbyShopsProps = {
  shops: Shop[];
  onShopSelect: (shop: Shop) => void;
  onShopDetail: (shop: Shop) => void;
  selectedShopName?: string;
  activeCategoryLabel?: string;
  onResetCategory?: () => void;
  onViewAllShops?: () => void;
};

export function NearbyShops({
  shops,
  onShopSelect,
  onShopDetail,
  selectedShopName,
  activeCategoryLabel,
  onResetCategory,
  onViewAllShops,
}: NearbyShopsProps) {
  const shopScrollRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFavorite = (shopName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(shopName)
        ? prev.filter((n) => n !== shopName)
        : [...prev, shopName]
    );
  };

  const scrollShops = (dir: "left" | "right") => {
    if (shopScrollRef.current) {
      shopScrollRef.current.scrollBy({
        left: dir === "right" ? 280 : -280,
        behavior: "smooth",
      });
    }
  };

  const cleanCat =
    activeCategoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filteredShops = isFiltered
    ? shops.filter((shop) => {
        const tagLower = shop.tag.toLowerCase();
        const nameLower = shop.name.toLowerCase();
        if (cleanCat.includes("fruit") || cleanCat.includes("vegetable")) {
          return (
            tagLower.includes("produce") ||
            tagLower.includes("fruit") ||
            nameLower.includes("fresh bazaar")
          );
        }
        if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily") ||
            nameLower.includes("fresh bazaar")
          );
        }
        if (
          cleanCat.includes("grocery") ||
          cleanCat.includes("staples") ||
          cleanCat.includes("atta") ||
          cleanCat.includes("rice") ||
          cleanCat.includes("dal")
        ) {
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        if (cleanCat.includes("snack") || cleanCat.includes("drink")) {
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        if (cleanCat.includes("personal") || cleanCat.includes("care")) {
          return (
            tagLower.includes("grocery") ||
            tagLower.includes("pharmacy") ||
            nameLower.includes("daily")
          );
        }
        if (cleanCat.includes("pharmacy") || cleanCat.includes("medicine")) {
          return (
            tagLower.includes("pharmacy") ||
            nameLower.includes("pharmacy") ||
            nameLower.includes("medplus")
          );
        }
        if (cleanCat.includes("bakery") || cleanCat.includes("bread")) {
          return (
            nameLower.includes("bakery") ||
            tagLower.includes("grocery") ||
            nameLower.includes("kirana")
          );
        }
        if (cleanCat.includes("meat") || cleanCat.includes("chicken") || cleanCat.includes("fish")) {
          return (
            nameLower.includes("bazaar") ||
            tagLower.includes("produce") ||
            tagLower.includes("grocery")
          );
        }
        if (cleanCat.includes("oil") || cleanCat.includes("ghee") || cleanCat.includes("masala")) {
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        return true;
      })
    : shops;

  const displayShops = filteredShops.length > 0 ? filteredShops : shops;

  const getReviewCount = (name: string) => {
    if (name.includes("Ramesh")) return 320;
    if (name.includes("Fresh Bazaar")) return 210;
    if (name.includes("Daily Needs") || name.includes("Gupta")) return 150;
    if (name.includes("MedPlus") || name.includes("Singh")) return 98;
    if (name.includes("Gadget")) return 142;
    return 185;
  };

  const formatDistance = (rawDist?: string) => {
    if (!rawDist) return "0.4 km";
    return rawDist.split("·")[0].trim();
  };

  return (
    <section id="nearby-shops" className="animate-slide-up stagger-1">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between mb-1.5 sm:mb-2 flex-wrap gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#E9DFFF] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
            🏪
          </div>
          <div>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <h2 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                Nearby Shops for You
              </h2>
              {isFiltered && (
                <button
                  type="button"
                  onClick={onResetCategory}
                  className="text-[8.5px] sm:text-[9.5px] bg-[#E9DFFF] hover:bg-[#E8DFFF] text-[#6C2BD9] font-black px-1.5 py-0.2 rounded-full flex items-center gap-0.5 transition-colors"
                  title="Reset category filter"
                >
                  <span>{activeCategoryLabel?.replace(/\n/g, " ")}</span>
                  <span>✕</span>
                </button>
              )}
            </div>
            <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
              Fresh products from trusted local shops
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Desktop Left/Right Scroll Arrows */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollShops("left")}
              aria-label="Scroll shops left"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollShops("right")}
              aria-label="Scroll shops right"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={onViewAllShops}
            className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>View all shops</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL SCROLL SHOP CARDS */}
      <div
        ref={shopScrollRef}
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1"
        style={{ scrollbarWidth: "none" }}
      >
        {displayShops.map((shop) => {
          const isSelected = selectedShopName === shop.name;
          const isFav = favorites.includes(shop.name);

          return (
            <div
              key={shop.name}
              onClick={() => onShopSelect(shop)}
              className={`flex w-[140px] min-w-[135px] max-w-[155px] sm:w-[170px] lg:w-[190px] flex-shrink-0 snap-start flex-col bg-white rounded-xl sm:rounded-2xl border overflow-hidden transition-all cursor-pointer group hover-lift shadow-2xs ${
                isSelected
                  ? "border-[#6C2BD9] ring-2 ring-[#6C2BD9]/25 shadow-md shadow-[#6C2BD9]/15"
                  : "border-[#E8DFFF] hover:border-[#6C2BD9]/40"
              }`}
            >
              {/* 1. Real Shop Image with Delivery Time & Wishlist Overlay */}
              <div className="relative h-18 sm:h-22 bg-[#F8F5FF] overflow-hidden">
                <img
                  src={shop.img || shop.image_url || "/images/1655522060985-6769176edff7.jpg"}
                  alt={shop.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.retried) {
                      img.dataset.retried = "true";
                      img.src = `${shop.img}?retry=${Date.now()}`;
                    }
                  }}
                />

                {/* Delivery Time Badge (Top Left Pill) */}
                <div className="absolute top-1.5 left-1.5 bg-white/95 backdrop-blur-xs text-[8px] sm:text-[9px] font-extrabold text-[#171329] px-1.5 py-0.2 rounded-full shadow-2xs border border-[#E8DFFF] leading-tight">
                  {shop.time || "10–15 min"}
                </div>

                {/* Wishlist Heart Toggle (Top Right) */}
                <button
                  type="button"
                  onClick={(e) => toggleFavorite(shop.name, e)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs flex items-center justify-center text-[10px] text-white transition-transform active:scale-90 cursor-pointer"
                  title="Save shop to wishlist"
                >
                  {isFav ? "❤️" : "🤍"}
                </button>

                {/* Shop Category Badge (Bottom Left) */}
                <div className="absolute bottom-1.5 left-1.5 bg-black/50 backdrop-blur-xs text-[7.5px] sm:text-[8px] font-bold text-white px-1.5 py-0.2 rounded-full leading-none">
                  {shop.tag}
                </div>
              </div>

              {/* 2. Shop Details */}
              <div className="p-2 text-left flex flex-col gap-0.5">
                <h3 className="font-display font-black text-[#171329] text-[11.5px] sm:text-xs group-hover:text-[#6C2BD9] transition-colors leading-tight truncate">
                  {shop.name}
                </h3>

                {/* Rating + Open Status */}
                <div className="flex items-center justify-between text-[8px] sm:text-[8.5px]">
                  <div className="flex items-center gap-0.5 font-bold text-[#6C2BD9]">
                    <span className="text-amber-500 text-[9px]">★</span>
                    <span>{shop.rating}</span>
                    <span className="text-gray-400 font-normal text-[7.5px]">({getReviewCount(shop.name)})</span>
                  </div>
                  <span className="bg-[#DCFCE7] text-[#16A34A] font-extrabold text-[7.5px] px-1.5 py-0.2 rounded-full border border-emerald-200 leading-none">
                    Open
                  </span>
                </div>

                {/* Distance & Delivery Info */}
                <div className="flex items-center gap-1 text-[8px] sm:text-[8.5px] text-[#6B6580] leading-none">
                  <span>📍 {formatDistance(shop.dist)}</span>
                </div>
                <div className="text-[8px] sm:text-[8.5px] text-[#16A34A] font-bold truncate leading-none">
                  🛵 Free delivery above {shop.name.includes("Fresh") ? "₹79" : "₹99"}
                </div>
              </div>

              {/* 3. View Detail Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onShopDetail(shop);
                }}
                className="w-full border-t border-[#E8DFFF] bg-[#FAF8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white py-1.5 text-[9px] sm:text-[9.5px] font-extrabold transition-colors flex items-center justify-center gap-0.5 cursor-pointer"
              >
                <span>View Detail</span>
                <span>→</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// SECTION 2: SHOP BY CATEGORY (2-ROW RICH GRID - 5-5 COMPACT LAYOUT)
// ============================================================================

export type CategoryCardData = {
  name: string;
  cleanQuery: string;
  image?: string;
  badge?: "Fresh" | "Popular";
  bgColor: string;
  borderColor: string;
  hoverBg: string;
  isMore?: boolean;
};

export const ROW_1_CATEGORIES: CategoryCardData[] = [
  {
    name: "Fruits &\nVegetables",
    cleanQuery: "fruits & vegetables",
    image: "/categories/fruits-veg.jpg",
    badge: "Fresh",
    bgColor: "bg-[#E8F8EE]",
    borderColor: "border-[#B7F4CE]/80",
    hoverBg: "hover:bg-[#DCFCE7]",
  },
  {
    name: "Dairy &\nMilk",
    cleanQuery: "dairy & milk",
    image: "/categories/dairy-milk.jpg",
    bgColor: "bg-[#EBF5FE]",
    borderColor: "border-[#BEDDFE]/80",
    hoverBg: "hover:bg-[#DBEAFE]",
  },
  {
    name: "Atta, Rice\n& Dal",
    cleanQuery: "atta, rice & dal",
    image: "/categories/atta-rice-dal.jpg",
    bgColor: "bg-[#FEF8E7]",
    borderColor: "border-[#FEE69A]/80",
    hoverBg: "hover:bg-[#FEF3C7]",
  },
  {
    name: "Snacks &\nDrinks",
    cleanQuery: "snacks & drinks",
    image: "/categories/snacks-drinks.jpg",
    badge: "Popular",
    bgColor: "bg-[#FDF0F0]",
    borderColor: "border-[#FECDD3]/80",
    hoverBg: "hover:bg-[#FFE4E6]",
  },
  {
    name: "Bakery &\nBreads",
    cleanQuery: "bakery & breads",
    image: "/categories/bakery-bread.jpg",
    bgColor: "bg-[#FEF3E8]",
    borderColor: "border-[#FED7AA]/80",
    hoverBg: "hover:bg-[#FFEDD5]",
  },
  {
    name: "Personal\nCare",
    cleanQuery: "personal care",
    image: "/categories/personal-care.jpg",
    bgColor: "bg-[#EBF8F6]",
    borderColor: "border-[#A7F3E5]/80",
    hoverBg: "hover:bg-[#CCFBF1]",
  },
];

export const ROW_2_CATEGORIES: CategoryCardData[] = [
  {
    name: "Medicines &\nWellness",
    cleanQuery: "pharmacy",
    image: "/categories/medicines.jpg",
    bgColor: "bg-[#FDF0F3]",
    borderColor: "border-[#FECDD3]/80",
    hoverBg: "hover:bg-[#FFE4E6]",
  },
  {
    name: "Household\nEssentials",
    cleanQuery: "household essentials",
    image: "/categories/household.jpg",
    bgColor: "bg-[#F3F0FD]",
    borderColor: "border-[#DDD6FE]/80",
    hoverBg: "hover:bg-[#EDE9FE]",
  },
  {
    name: "Meat, Chicken\n& Fish",
    cleanQuery: "meat, chicken & fish",
    image: "/categories/meat-fish.jpg",
    bgColor: "bg-[#FDF0F0]",
    borderColor: "border-[#FED7D7]/80",
    hoverBg: "hover:bg-[#FEE2E2]",
  },
  {
    name: "Oil, Ghee\n& Masala",
    cleanQuery: "oil, ghee & masala",
    image: "/categories/oil-masala.jpg",
    bgColor: "bg-[#FEFAE7]",
    borderColor: "border-[#FEF08A]/80",
    hoverBg: "hover:bg-[#FEF9C3]",
  },
  {
    name: "Pet\nCare",
    cleanQuery: "pet care",
    image: "/categories/pet-care.jpg",
    bgColor: "bg-[#EBF5FE]",
    borderColor: "border-[#BAE6FD]/80",
    hoverBg: "hover:bg-[#E0F2FE]",
  },
  {
    name: "More\nCategories",
    cleanQuery: "more",
    isMore: true,
    bgColor: "bg-[#F3E8FF]",
    borderColor: "border-[#E9D5FF]/80",
    hoverBg: "hover:bg-[#EDE9FE]",
  },
];

export type ShopByCategoryProps = {
  selectedCategory?: string;
  activeCategoryIndex?: number;
  items?: Category[];
  onSelectCategory: (category: string | number) => void;
  onViewAll?: () => void;
};

export function ShopByCategory({
  selectedCategory = "",
  activeCategoryIndex,
  items,
  onSelectCategory,
  onViewAll,
}: ShopByCategoryProps) {
  const activeLabel =
    selectedCategory ||
    (activeCategoryIndex !== undefined && items && items[activeCategoryIndex]
      ? items[activeCategoryIndex].label
      : "");
  const cleanSelected = activeLabel.replace(/\n/g, " ").trim().toLowerCase();

  const handleCardClick = (cat: CategoryCardData) => {
    if (cat.isMore) {
      if (onViewAll) onViewAll();
      else onSelectCategory("All Categories");
      return;
    }
    if (items) {
      const matchingIndex = items.findIndex((item) => {
        const label = item.label.replace(/\n/g, " ").trim().toLowerCase();
        return label.includes(cat.cleanQuery) || cat.cleanQuery.includes(label);
      });
      if (matchingIndex !== -1) {
        onSelectCategory(matchingIndex);
        return;
      }
    }
    onSelectCategory(cat.cleanQuery);
  };

  const renderCard = (cat: CategoryCardData) => {
    const isSelected =
      Boolean(cleanSelected) &&
      (cleanSelected === cat.cleanQuery || cleanSelected === cat.name.replace(/\n/g, " ").toLowerCase());

    return (
      <button
        key={cat.name}
        type="button"
        onClick={() => {
          if (cat.isMore && onViewAll) {
            onViewAll();
          } else {
            handleCardClick(cat);
          }
        }}
        className={`relative flex flex-col items-center justify-between p-1.5 sm:p-2 md:py-3 md:px-2 rounded-xl sm:rounded-2xl border transition-all cursor-pointer group hover-lift text-center w-[70px] min-w-[68px] sm:w-[80px] md:w-auto h-[98px] sm:h-[106px] md:h-auto md:min-h-[132px] lg:min-h-[144px] flex-shrink-0 shadow-2xs ${
          cat.bgColor
        } ${cat.borderColor} ${cat.hoverBg} ${
          isSelected
            ? "ring-2 ring-[#6C2BD9] shadow-sm shadow-[#6C2BD9]/25 !border-[#6C2BD9] scale-[1.03]"
            : "hover:border-[#6C2BD9]/40 hover:shadow-xs"
        }`}
      >
        {/* Badge in corner (Fresh or Popular) */}
        {cat.badge && (
          <span
            className={`absolute ${
              cat.badge === "Fresh"
                ? "top-1 right-1 sm:top-1.5 sm:right-1.5 bg-[#10B981]"
                : "top-1 left-1 sm:top-1.5 sm:left-1.5 bg-[#EF4444]"
            } text-white text-[6.5px] sm:text-[7.5px] md:text-[8.5px] font-extrabold px-1.5 py-0.2 md:px-2 md:py-0.5 rounded-full shadow-2xs z-10 leading-tight tracking-wide`}
          >
            {cat.badge}
          </span>
        )}

        {/* Product / Category Image - Compact, proportional, and crisp */}
        <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-16 md:h-16 lg:w-18 lg:h-18 flex items-center justify-center my-0.5 sm:my-1 flex-shrink-0">
          {cat.isMore ? (
            <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-lg md:rounded-xl bg-[#E9DFFF]/80 flex items-center justify-center shadow-2xs">
              <div className="grid grid-cols-2 gap-1 md:gap-1.5">
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#6C2BD9]" />
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#6C2BD9]" />
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#6C2BD9]" />
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#6C2BD9]" />
              </div>
            </div>
          ) : (
            <img
              src={cat.image}
              alt={cat.name.replace(/\n/g, " ")}
              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-200"
              style={{ mixBlendMode: "multiply" }}
              loading="lazy"
            />
          )}
        </div>

        {/* 2-line Category Name - perfectly fitted typography */}
        <div
          className={`text-[8.5px] sm:text-[9.5px] md:text-[11px] lg:text-[12px] leading-[1.15] sm:leading-[1.2] font-bold md:font-extrabold text-center whitespace-pre-line min-h-[22px] sm:min-h-[24px] md:min-h-[28px] flex items-center justify-center w-full px-0.5 tracking-tight ${
            isSelected ? "text-[#6C2BD9] font-black" : "text-[#171329]"
          }`}
        >
          {cat.name}
        </div>
      </button>
    );
  };

  return (
    <section id="categories" className="animate-slide-up stagger-2">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between mb-2.5 sm:mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#6C2BD9] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h16a1 1 0 0 1 1 1v2a3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3V5a1 1 0 0 1 1-1zm0 8v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a4.98 4.98 0 0 0-2 .42V18H6v-5.58A4.98 4.98 0 0 0 4 12zm5 1a1 1 0 0 1 1 1v3a1 1 0 0 1-2 0v-3a1 1 0 0 1 1-1z"/>
          </svg>
          <div>
            <h2 className="font-display font-black text-[#171329] text-sm sm:text-base md:text-lg leading-tight tracking-tight">
              Shop by Category
            </h2>
            <p className="text-[9.5px] sm:text-[10.5px] text-[#6B6580] leading-none mt-0.5">
              Har zaroorat ka samaan, ek hi jagah
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs sm:text-sm text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-1"
        >
          <span>View all</span>
          <span>→</span>
        </button>
      </div>

      {/* 2-ROW HORIZONTAL SCROLL / RESPONSIVE GRID (6-6 LAYOUT ON DESKTOP) */}
      <div className="overflow-x-auto md:overflow-visible pt-0.5 pb-1.5 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
        <div className="flex flex-col gap-1.5 sm:gap-2 w-max md:w-full md:grid md:grid-cols-6 md:gap-2.5 lg:gap-3.5">
          {/* Row 1 */}
          <div className="flex gap-1.5 sm:gap-2 md:contents">
            {ROW_1_CATEGORIES.map(renderCard)}
          </div>
          {/* Row 2 */}
          <div className="flex gap-1.5 sm:gap-2 md:contents">
            {ROW_2_CATEGORIES.map(renderCard)}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Backwards Compatibility Aliases ──────────────────────────────────────────
export { NearbyShops as ShopCards };
export { ShopByCategory as Categories };
