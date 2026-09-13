import { useState, useRef } from "react";

type Category = { emoji: string; label: string };
export type Shop = {
  name: string;
  tag: string;
  dist: string;
  time: string;
  min: string;
  rating: string;
  img: string;
};

type CategoriesProps = {
  items: Category[];
  activeCategoryIndex?: number;
  onSelectCategory?: (index: number, category: Category) => void;
};

export function Categories({
  items,
  activeCategoryIndex = 0,
  onSelectCategory,
}: CategoriesProps) {
  const [internalActive, setInternalActive] = useState(0);
  const active =
    activeCategoryIndex !== undefined ? activeCategoryIndex : internalActive;

  const handleClick = (index: number, category: Category) => {
    setInternalActive(index);
    if (onSelectCategory) {
      onSelectCategory(index, category);
    }
  };

  return (
    <div
      className="flex gap-2 overflow-x-auto py-2.5 -my-2.5 px-2 animate-slide-up stagger-2"
      style={{ scrollbarWidth: "none" }}
    >
      {items.map((category, index) => {
        const isSelected = active === index;
        return (
          <button
            key={index}
            type="button"
            onClick={() => handleClick(index, category)}
            className={`flex h-[72px] sm:h-20 flex-col items-center gap-1 sm:gap-2 p-1.5 sm:p-3 rounded-xl flex-shrink-0 w-[72px] sm:w-20 transition-all hover-lift cursor-pointer ${
              isSelected
                ? "bg-[#EDE9FE] border-2 border-[#5B21F5] shadow-sm shadow-[#5B21F5]/25 font-bold scale-[1.03]"
                : "bg-white border-2 border-[#E4E0F5] hover:border-[#5B21F5]/40"
            }`}
          >
            <div className="text-base sm:text-2xl">{category.emoji}</div>
            <div
              className={`max-h-6 overflow-hidden text-[10px] font-medium text-center leading-tight whitespace-pre-line ${
                isSelected ? "text-[#5B21F5] font-bold" : "text-[#1A1A2E]"
              }`}
            >
              {category.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}

type ShopCardsProps = {
  shops: Shop[];
  onShopSelect: (shop: Shop) => void;
  onShopDetail: (shop: Shop) => void;
  selectedShopName?: string;
  activeCategoryLabel?: string;
  onResetCategory?: () => void;
  onViewAllShops?: () => void;
};

export function ShopCards({
  shops,
  onShopSelect,
  onShopDetail,
  selectedShopName,
  activeCategoryLabel,
  onResetCategory,
  onViewAllShops,
}: ShopCardsProps) {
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
        if (cleanCat.includes("grocery") || cleanCat.includes("staples")) {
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
        if (cleanCat.includes("pharmacy")) {
          return (
            tagLower.includes("pharmacy") ||
            nameLower.includes("pharmacy") ||
            nameLower.includes("medplus")
          );
        }
        if (cleanCat.includes("electronics")) {
          return (
            tagLower.includes("electronics") || nameLower.includes("gadget")
          );
        }
        return true;
      })
    : shops;

  // Fallback to all shops if no match
  const displayShops = filteredShops.length > 0 ? filteredShops : shops;

  const shopScrollRef = useRef<HTMLDivElement>(null);

  const scrollShops = (dir: "left" | "right") => {
    if (shopScrollRef.current) {
      shopScrollRef.current.scrollBy({
        left: dir === "right" ? 300 : -300,
        behavior: "smooth",
      });
    }
  };

  return (
    <div id="shops">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display font-bold text-[#1A1A2E] text-lg">
            Popular Local Shops
          </h2>
          {isFiltered && (
            <button
              type="button"
              onClick={onResetCategory}
              className="text-xs bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21F5] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors"
              title="Reset category filter"
            >
              <span>{activeCategoryLabel?.replace(/\n/g, " ")}</span>
              <span>✕</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Desktop scroll arrows — hidden on touch/mobile */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollShops("left")}
              aria-label="Scroll shops left"
              className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F0EEFF] hover:bg-[#5B21F5] text-[#5B21F5] hover:text-white border border-[#DDD6FE] transition-all shadow-xs active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-4 h-4"
              >
                <path
                  d="M15 19l-7-7 7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollShops("right")}
              aria-label="Scroll shops right"
              className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F0EEFF] hover:bg-[#5B21F5] text-[#5B21F5] hover:text-white border border-[#DDD6FE] transition-all shadow-xs active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-4 h-4"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <button
            type="button"
            onClick={onViewAllShops}
            className="text-xs sm:text-sm text-[#5B21F5] font-bold hover:underline cursor-pointer flex items-center gap-0.5"
          >
            View all shops →
          </button>
        </div>
      </div>
      <div
        ref={shopScrollRef}
        className="shop-scroll-row flex gap-2 sm:gap-3 overflow-x-auto snap-x snap-mandatory pb-1"
        style={{ scrollbarWidth: "none" }}
      >
        {displayShops.map((shop) => {
          const selected = selectedShopName === shop.name;
          return (
            <div
              key={shop.name}
              onClick={() => onShopSelect(shop)}
              className={`flex w-[48vw] min-w-[155px] max-w-[185px] sm:w-[260px] sm:max-w-none lg:w-[280px] flex-shrink-0 snap-start flex-col bg-white rounded-xl sm:rounded-2xl border overflow-hidden transition-all cursor-pointer group hover-lift animate-slide-up ${
                selected
                  ? "border-[#5B21F5] shadow-md shadow-[#5B21F5]/10"
                  : "border-[#E4E0F5] hover:border-[#5B21F5]/40"
              }`}
            >
              <div className="relative h-20 sm:h-32 bg-[#F0EEFF]">
                <img
                  src={shop.img}
                  alt={shop.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const img = e.currentTarget;

                    if (!img.dataset.retried) {
                      img.dataset.retried = "true";
                      img.src = `${shop.img}?retry=${Date.now()}`;
                    }
                  }}
                />
                <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-white/90 backdrop-blur text-[9px] sm:text-[10px] font-bold text-[#5B21F5] px-1.5 py-0.5 sm:px-2 rounded-full border border-[#5B21F5]/20">
                  {shop.tag}
                </div>
                {selected && (
                  <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-[#5B21F5] text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 rounded-full">
                    Selected
                  </div>
                )}
              </div>
              <div className="flex-1 px-2.5 py-2 sm:px-4 sm:py-3 text-left">
                <h3 className="font-display font-bold text-[#1A1A2E] text-xs sm:text-sm group-hover:text-[#5B21F5] transition-colors leading-tight mb-1 sm:mb-2 truncate sm:whitespace-normal text-left">
                  {shop.name}
                </h3>
                <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-[#5B21F5] font-semibold mb-1 text-left">
                  <span>★ {shop.rating}</span>
                  <span className="text-[#E4E0F5]">·</span>
                  <span className="text-[#7C6FA0] font-medium text-left">
                    📍 {shop.dist}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] text-[#7C6FA0]">
                  <span>{shop.time}</span>
                  <span>Min {shop.min}</span>
                  <span className="shrink-0 rounded-full bg-[#DCFCE7] px-1.5 py-0.5 sm:px-2 sm:py-1 font-bold text-[#16A34A]">
                    Open
                  </span>
                </div>
              </div>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onShopDetail(shop);
                }}
                className="w-full border-t border-[#E4E0F5] bg-[#EDE9FE] px-2 py-1.5 sm:px-2.5 sm:py-2 text-[9px] sm:text-[10px] font-semibold text-[#5B21F5] transition-all hover:bg-[#5B21F5] hover:text-white"
              >
                View Detail →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
