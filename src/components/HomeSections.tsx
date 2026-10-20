import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import type { Shop, ProductItem } from "@/types";

export type Category = { emoji?: string; label: string; image?: string };
export type { Shop, ProductItem };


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
        const tagLower = (shop.tag || "").toLowerCase();
        const nameLower = (shop.name || "").toLowerCase();

        if (cleanCat.includes("fruit") || cleanCat.includes("veg")) {
          return (
            tagLower.includes("produce") ||
            tagLower.includes("fruit") ||
            tagLower.includes("veg") ||
            nameLower.includes("sabzi") ||
            nameLower.includes("fresh bazaar")
          );
        }
        if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
          return (
            tagLower.includes("dairy") ||
            nameLower.includes("dairy") ||
            nameLower.includes("milk")
          );
        }
        if (
          cleanCat.includes("grocery") ||
          cleanCat.includes("staples") ||
          cleanCat.includes("atta") ||
          cleanCat.includes("rice") ||
          cleanCat.includes("dal")
        ) {
          if (tagLower.includes("pharmacy") || tagLower.includes("electronics")) return false;
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily") ||
            nameLower.includes("super store")
          );
        }
        if (cleanCat.includes("snack") || cleanCat.includes("drink")) {
          return (
            tagLower.includes("snack") ||
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        if (cleanCat.includes("personal") || cleanCat.includes("beauty") || cleanCat.includes("care")) {
          return (
            tagLower.includes("pharmacy") ||
            tagLower.includes("personal") ||
            tagLower.includes("beauty") ||
            nameLower.includes("medplus")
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
            tagLower.includes("bakery") ||
            nameLower.includes("bakery") ||
            nameLower.includes("bake")
          );
        }
        if (cleanCat.includes("meat") || cleanCat.includes("chicken") || cleanCat.includes("fish")) {
          return (
            tagLower.includes("meat") ||
            nameLower.includes("meat") ||
            nameLower.includes("bazaar")
          );
        }
        if (cleanCat.includes("oil") || cleanCat.includes("ghee") || cleanCat.includes("masala")) {
          return (
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        if (cleanCat.includes("pooja") || cleanCat.includes("clean") || cleanCat.includes("household")) {
          return (
            tagLower.includes("household") ||
            tagLower.includes("grocery") ||
            nameLower.includes("kirana") ||
            nameLower.includes("daily")
          );
        }
        return tagLower.includes(cleanCat) || nameLower.includes(cleanCat);
      })
    : shops;

  const displayShops = isFiltered ? filteredShops : shops;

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
    <section id="nearby-shops" className={`animate-slide-up stagger-1 ${isFiltered ? "pt-1.5 sm:pt-2" : ""}`}>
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
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2 pb-2.5 px-0.5"
        style={{ scrollbarWidth: "none" }}
      >
        {displayShops.length === 0 ? (
          <div className="py-4 px-3 w-full text-center">
            <p className="text-xs text-slate-500 font-medium">No shops found matching &quot;{activeCategoryLabel?.replace(/\n/g, " ")}&quot; in this area.</p>
          </div>
        ) : (
          displayShops.map((shop) => {
            const isSelected = selectedShopName === shop.name;
            const isFav = favorites.includes(shop.name);

          return (
            <div
              key={shop.name}
              onClick={() => {
                if (onShopDetail) onShopDetail(shop);
                else onShopSelect(shop);
              }}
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
                    (e.currentTarget as HTMLImageElement).src = "/images/1655522060985-6769176edff7.jpg";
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
        }))}
      </div>
    </section>
  );
}

// ============================================================================
// SECTION 2: SHOP BY CATEGORY (EXACT REFERENCE 1 IMPLEMENTATION - 6 VISIBLE CARDS)
// ============================================================================

export type CategoryCardData = {
  name: string;
  cleanQuery: string;
  image?: string;
  emoji?: string;
  badge?: "Fresh" | "Popular";
  bgColor: string;
  borderColor: string;
  hoverBg: string;
  isMore?: boolean;
};

export const ALL_CATEGORY_CARDS: CategoryCardData[] = [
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

// Backwards-compatibility aliases
export const ROW_1_CATEGORIES: CategoryCardData[] = ALL_CATEGORY_CARDS.slice(0, 6);
export const ROW_2_CATEGORIES: CategoryCardData[] = ALL_CATEGORY_CARDS.slice(6, 12);

/**
 * Intelligent Location-Aware Category Ranking
 * Prioritizes categories based on real local shops, availability and distance.
 * Gracefully preserves reference default order if location data is not available.
 */
export function getLocationRelevantCategories(
  baseCategories: CategoryCardData[],
  shops?: Shop[],
  products?: ProductItem[],
  deliveryAddress?: string
): CategoryCardData[] {
  if (!shops || shops.length === 0) return baseCategories;

  const scored = baseCategories.map((cat, originalIndex) => {
    // "More Categories" always stays at the end
    if (cat.isMore) {
      return { cat, score: -9999, originalIndex };
    }

    const q = cat.cleanQuery.toLowerCase();
    let score = 0;

    // 1. Nearby shops matching category
    const matchingShops = shops.filter((s) => {
      const tag = (s.tag || "").toLowerCase();
      const name = (s.name || "").toLowerCase();
      if (q.includes("fruit") || q.includes("vegetable")) {
        return tag.includes("fresh") || tag.includes("produce") || name.includes("bazaar");
      }
      if (q.includes("dairy") || q.includes("milk")) {
        return tag.includes("dairy") || tag.includes("grocery") || name.includes("daily");
      }
      if (q.includes("atta") || q.includes("rice") || q.includes("dal") || q.includes("staples")) {
        return tag.includes("grocery") || name.includes("kirana");
      }
      if (q.includes("snack") || q.includes("drink")) {
        return tag.includes("grocery") || tag.includes("snack");
      }
      if (q.includes("bakery") || q.includes("bread")) {
        return tag.includes("bakery") || tag.includes("grocery");
      }
      if (q.includes("personal") || q.includes("care")) {
        return tag.includes("grocery") || tag.includes("care") || tag.includes("pharmacy");
      }
      if (q.includes("pharmacy") || q.includes("wellness") || q.includes("medicine")) {
        return tag.includes("pharmacy") || tag.includes("med");
      }
      if (q.includes("meat") || q.includes("fish")) {
        return tag.includes("meat") || tag.includes("non-veg");
      }
      return tag.includes(q) || q.includes(tag);
    });

    score += matchingShops.length * 15;

    // Proximity factor
    matchingShops.forEach((s) => {
      const distMatch = s.dist ? parseFloat(s.dist) : NaN;
      if (!isNaN(distMatch)) {
        if (distMatch <= 0.4) score += 8;
        else if (distMatch <= 0.7) score += 4;
      }
    });

    // 2. Available products count
    if (products && products.length > 0) {
      const matchingProductCount = products.filter((p) => {
        const pName = (p.name || "").toLowerCase();
        const pCat = ((p as any).category || "").toLowerCase();
        return pCat.includes(q) || pName.includes(q);
      }).length;
      score += Math.min(matchingProductCount * 2, 25);
    }

    // 3. User location context
    if (deliveryAddress) {
      const addrLower = deliveryAddress.toLowerCase();
      if (
        (addrLower.includes("colony") || addrLower.includes("pura") || addrLower.includes("lines")) &&
        (q.includes("fruit") || q.includes("dairy") || q.includes("atta"))
      ) {
        score += 5;
      }
    }

    return { cat, score, originalIndex };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.originalIndex - b.originalIndex;
  });

  return scored.map((item) => item.cat);
}

export type ShopByCategoryProps = {
  selectedCategory?: string;
  activeCategoryIndex?: number;
  items?: Category[];
  shops?: Shop[];
  products?: ProductItem[];
  deliveryAddress?: string;
  onSelectCategory: (category: string | number) => void;
  onViewAll?: () => void;
};

export function ShopByCategory({
  selectedCategory = "",
  activeCategoryIndex,
  items,
  shops,
  products,
  deliveryAddress,
  onSelectCategory,
  onViewAll,
}: ShopByCategoryProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const indicatorThumbRef = useRef<HTMLDivElement>(null);

  // Compute location-relevant category order
  const orderedCategories = useMemo(() => {
    return getLocationRelevantCategories(
      ALL_CATEGORY_CARDS,
      shops,
      products,
      deliveryAddress
    );
  }, [shops, products, deliveryAddress]);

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
    const catNameClean = cat.name.replace(/\n/g, " ").trim().toLowerCase();
    const isAlreadySelected =
      Boolean(cleanSelected) &&
      (cleanSelected === cat.cleanQuery || cleanSelected === catNameClean || cleanSelected.includes(cat.cleanQuery) || cat.cleanQuery.includes(cleanSelected));

    // If user clicks the already active category card, toggle back to All
    if (isAlreadySelected) {
      onSelectCategory(0);
      return;
    }

    if (items) {
      const matchingIndex = items.findIndex((item) => {
        const label = item.label.replace(/\n/g, " ").trim().toLowerCase();
        return label.includes(cat.cleanQuery) || cat.cleanQuery.includes(label) || label.includes(catNameClean) || catNameClean.includes(label);
      });
      if (matchingIndex !== -1) {
        onSelectCategory(matchingIndex);
        return;
      }
    }
    onSelectCategory(cat.cleanQuery);
  };

  // Lightweight 60fps scroll position tracker for progress indicator without React state re-renders
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || !indicatorThumbRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      const ratio = Math.max(0, Math.min(1, scrollLeft / maxScroll));
      // Track width: 56px, thumb width: 22px => max travel: 34px
      const maxTravel = 34;
      indicatorThumbRef.current.style.transform = `translateX(${ratio * maxTravel}px)`;
    }
  }, []);

  const renderCard = (cat: CategoryCardData, isMobile = false) => {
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
        className={`relative flex flex-col items-center justify-between rounded-2xl border transition-all cursor-pointer group hover-lift text-center w-full flex-shrink-0 shadow-2xs ${
          isMobile
            ? "p-1.5 pt-2 pb-2 min-[390px]:p-2 h-[98px] min-[360px]:h-[102px] min-[390px]:h-[108px]"
            : "p-1.5 sm:p-2 md:p-2.5 h-[105px] sm:h-[118px] md:h-[128px] lg:h-[138px]"
        } ${cat.bgColor} ${cat.borderColor} ${cat.hoverBg} ${
          isSelected
            ? "ring-2 ring-[#6C2BD9] shadow-sm shadow-[#6C2BD9]/25 !border-[#6C2BD9] scale-[1.02]"
            : "hover:border-[#6C2BD9]/40 hover:shadow-xs"
        }`}
      >
        {/* Badge in corner (Fresh or Popular) */}
        {cat.badge && (
          <span
            className={`absolute ${
              cat.badge === "Fresh"
                ? "top-1 left-1 sm:top-1.5 sm:left-1.5 bg-[#10B981]"
                : "top-1 left-1 sm:top-1.5 sm:left-1.5 bg-[#EF4444]"
            } text-white text-[7px] sm:text-[7.5px] md:text-[8px] font-extrabold px-1.5 py-0.2 md:px-2 md:py-0.5 rounded-full shadow-2xs z-10 leading-tight tracking-wide`}
          >
            {cat.badge}
          </span>
        )}

        {/* Product / Category Image - Proportional, and crisp */}
        <div className={`w-full flex-1 flex items-center justify-center my-0.5 overflow-hidden ${
          isMobile ? "min-h-[44px] max-h-[54px] min-[390px]:max-h-[60px]" : "min-h-[44px] sm:min-h-[54px] md:min-h-[64px] lg:min-h-[72px]"
        }`}>
          {cat.isMore ? (
            <div className={`${isMobile ? "w-8 h-8 min-[390px]:w-9 min-[390px]:h-9" : "w-7 h-7 sm:w-9 sm:h-9 md:w-12 md:h-12"} rounded-xl bg-[#E9DFFF]/80 flex items-center justify-center shadow-2xs`}>
              <div className="grid grid-cols-2 gap-1 md:gap-1.5">
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#6C2BD9]" />
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#6C2BD9]" />
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#6C2BD9]" />
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#6C2BD9]" />
              </div>
            </div>
          ) : (
            <img
              src={cat.image}
              alt={cat.name.replace(/\n/g, " ")}
              className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-200"
              style={{ mixBlendMode: "multiply" }}
              loading="eager"
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const p = e.currentTarget.parentElement;
                if (p && !p.querySelector(".fallback-emoji")) {
                  const s = document.createElement("span");
                  s.className = "fallback-emoji text-xl sm:text-2xl flex items-center justify-center w-full h-full select-none";
                  s.innerText = cat.emoji || "🛍️";
                  p.appendChild(s);
                }
              }}
            />
          )}
        </div>

        {/* Category Name - Clean, readable typography with controlled 2-line wrapping */}
        <div
          className={`font-bold text-center flex items-center justify-center w-full px-0.5 tracking-tight ${
            isMobile
              ? "text-[10px] min-[390px]:text-[10.5px] leading-[1.18] line-clamp-2"
              : "text-[8.5px] sm:text-[9.5px] md:text-[10.5px] lg:text-[11.5px] leading-[1.18] md:font-extrabold whitespace-pre-line"
          } ${
            isSelected ? "text-[#6C2BD9] font-black" : "text-[#171329]"
          }`}
        >
          {cat.name.replace(/\n/g, " ")}
        </div>
      </button>
    );
  };

  return (
    <section id="categories" className="hidden md:block animate-slide-up stagger-2 w-full">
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
              Everything you need, in one place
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

      {/* ─── DESKTOP & TABLET (>= 640px): 2-ROW GRID (6 CARDS IN ROW 1, 6 CARDS IN ROW 2) ─── */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-6 gap-2 sm:gap-2.5 md:gap-3 lg:gap-3.5">
          {ROW_1_CATEGORIES.map((cat) => (
            <div key={`desktop-r1-${cat.name}`} className="w-full">
              {renderCard(cat, false)}
            </div>
          ))}
          {ROW_2_CATEGORIES.map((cat) => (
            <div key={`desktop-r2-${cat.name}`} className="w-full">
              {renderCard(cat, false)}
            </div>
          ))}
        </div>
      </div>

      {/* ─── MOBILE (PHONE ONLY, < 640px): BLINKIT-STYLE CLEAN HORIZONTAL CAROUSEL ─── */}
      <div className="block sm:hidden">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="category-scroll-container w-full overflow-x-auto overflow-y-hidden pt-1 pb-1 scroll-smooth select-none -mx-1 px-1"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <div className="flex items-stretch flex-nowrap gap-2 sm:gap-2.5 w-max">
            {orderedCategories.map((cat, idx) => (
              <div
                key={`mobile-${cat.name}-${idx}`}
                className="w-[86px] min-[360px]:w-[88px] min-[390px]:w-[94px] flex-shrink-0 flex flex-col"
              >
                {renderCard(cat, true)}
              </div>
            ))}
          </div>
        </div>

        {/* ─── MOBILE SMOOTH PROGRESS INDICATOR (NO DOTS, CLEAN PURPLE TRACK) ─── */}
        <div className="flex items-center justify-center pt-2 pb-0.5">
          <div className="w-14 h-1 bg-[#E8DFFF] rounded-full overflow-hidden relative">
            <div
              ref={indicatorThumbRef}
              className="h-full w-[22px] bg-[#6C2BD9] rounded-full will-change-transform"
              style={{ transform: "translateX(0px)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Backwards Compatibility Aliases ──────────────────────────────────────────
export { NearbyShops as ShopCards };
export { ShopByCategory as Categories };
