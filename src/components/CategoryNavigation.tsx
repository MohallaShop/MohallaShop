import React from "react";

export type CategoryNavTab = {
  id: string;
  label: string;
  shortLabel?: string;
  image?: string;
  iconType: "grid" | "basket" | "image" | "dots";
  fallbackEmoji: string;
  bgClass: string;
  borderClass: string;
};

// Existing MohallaShop categories matching Approved Reference Image 3
export const TOP_NAV_CATEGORIES: CategoryNavTab[] = [
  {
    id: "all",
    label: "All",
    iconType: "basket",
    image: "/categories/basket-all.jpg",
    fallbackEmoji: "🧺",
    bgClass: "bg-[#F3EEFF] text-[#6C2BD9]",
    borderClass: "border-[#E9DFFF]",
  },
  {
    id: "grocery",
    label: "Grocery",
    iconType: "image",
    image: "/categories/home-tomato.jpg",
    fallbackEmoji: "🍅",
    bgClass: "bg-[#FEF2F2] text-[#DC2626]",
    borderClass: "border-[#FECACA]",
  },
  {
    id: "fruits-veg",
    label: "Fruits & Veg",
    iconType: "image",
    image: "/categories/home-fruits-basket.jpg",
    fallbackEmoji: "🍎",
    bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
    borderClass: "border-[#FEF08A]",
  },
  {
    id: "dairy",
    label: "Milk",
    iconType: "image",
    image: "/categories/home-milk.jpg",
    fallbackEmoji: "🥛",
    bgClass: "bg-[#EBF5FE] text-[#2563EB]",
    borderClass: "border-[#BEDDFE]",
  },
  {
    id: "atta-dal",
    label: "Atta & Dal",
    iconType: "image",
    image: "/categories/home-atta-dal.jpg",
    fallbackEmoji: "🌾",
    bgClass: "bg-[#FEF8E7] text-[#D97706]",
    borderClass: "border-[#FDE68A]",
  },
  {
    id: "bakery",
    label: "Bakery",
    iconType: "image",
    image: "/categories/home-bakery.jpg",
    fallbackEmoji: "🍞",
    bgClass: "bg-[#FEF3E8] text-[#EA580C]",
    borderClass: "border-[#FED7AA]",
  },
  {
    id: "snacks",
    label: "Snacks",
    iconType: "image",
    image: "/categories/home-snacks.jpg",
    fallbackEmoji: "🍿",
    bgClass: "bg-[#FDF0F0] text-[#E11D48]",
    borderClass: "border-[#FECDD3]",
  },
  {
    id: "oil-masala",
    label: "Oil & Masale",
    iconType: "image",
    image: "/categories/oil-masala.jpg",
    fallbackEmoji: "🌶️",
    bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
    borderClass: "border-[#FEF08A]",
  },
  {
    id: "personal-care",
    label: "Personal Care",
    iconType: "image",
    image: "/categories/personal-care.jpg",
    fallbackEmoji: "🧴",
    bgClass: "bg-[#EBF8F6] text-[#0D9488]",
    borderClass: "border-[#99F6E4]",
  },
  {
    id: "household",
    label: "Pooja & Clean",
    iconType: "image",
    image: "/categories/household.jpg",
    fallbackEmoji: "🪔",
    bgClass: "bg-[#F3F0FD] text-[#7C3AED]",
    borderClass: "border-[#DDD6FE]",
  },
  {
    id: "medicines",
    label: "Medicines",
    iconType: "image",
    image: "/categories/medicines.jpg",
    fallbackEmoji: "💊",
    bgClass: "bg-[#ECFDF5] text-[#059669]",
    borderClass: "border-[#A7F3D0]",
  },
  {
    id: "meat-fish",
    label: "Eggs & Meat",
    iconType: "image",
    image: "/categories/meat-fish.jpg",
    fallbackEmoji: "🥚",
    bgClass: "bg-[#FEF2F2] text-[#DC2626]",
    borderClass: "border-[#FECACA]",
  },
  {
    id: "pet-care",
    label: "Pet Care",
    iconType: "image",
    image: "/categories/pet-care.jpg",
    fallbackEmoji: "🐾",
    bgClass: "bg-[#F0F9FF] text-[#0284C7]",
    borderClass: "border-[#BAE6FD]",
  },
  {
    id: "more",
    label: "More",
    iconType: "dots",
    fallbackEmoji: "•••",
    bgClass: "bg-[#F3E8FF] text-[#6C2BD9]",
    borderClass: "border-[#E9D5FF]",
  },
];

type CategoryNavigationProps = {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  onOpenMore?: () => void;
  className?: string;
};

export default function CategoryNavigation({
  selectedCategory = "all",
  onSelectCategory,
  onOpenMore,
  className = "",
}: CategoryNavigationProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 6);
  }, []);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.6, 220);
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleClick = (cat: CategoryNavTab) => {
    if (cat.id === "more") {
      if (onOpenMore) onOpenMore();
      return;
    }
    onSelectCategory(cat.id);
  };

  // Scroll active item into view if selected
  React.useEffect(() => {
    if (!selectedCategory || !scrollRef.current) return;
    const activeBtn = scrollRef.current.querySelector<HTMLElement>(`[data-cat-id="${selectedCategory}"]`);
    if (activeBtn) {
      const container = scrollRef.current;
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;
      if (btnLeft < container.scrollLeft + 40 || btnRight > container.scrollLeft + container.clientWidth - 40) {
        activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [selectedCategory]);

  return (
    <nav
      aria-label="Category Navigation"
      className={`w-full overflow-hidden select-none relative group/nav ${className}`}
    >
      {/* Left Scroll Arrow (Visible on tablet/desktop when scrolled right) */}
      {canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center pl-1 sm:pl-2 bg-gradient-to-r from-[#EDE5FF] via-[#EDE5FF]/90 to-transparent pr-4 pointer-events-none">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-[#4A148C] shadow-md border border-purple-200/80 flex items-center justify-center text-xs sm:text-sm font-bold transition-all cursor-pointer pointer-events-auto hover:scale-110 active:scale-95"
            aria-label="Scroll categories left"
          >
            ‹
          </button>
        </div>
      )}

      {/* Right Scroll Arrow (Visible on tablet/desktop when more categories exist) */}
      {canScrollRight && (
        <div className="absolute right-0 top-0 bottom-0 z-20 flex items-center pr-1 sm:pr-2 bg-gradient-to-l from-[#EDE5FF] via-[#EDE5FF]/90 to-transparent pl-4 pointer-events-none">
          <button
            type="button"
            onClick={() => scroll("right")}
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-[#4A148C] shadow-md border border-purple-200/80 flex items-center justify-center text-xs sm:text-sm font-bold transition-all cursor-pointer pointer-events-auto hover:scale-110 active:scale-95"
            aria-label="Scroll categories right"
          >
            ›
          </button>
        </div>
      )}

      <div className="w-full">
        <div
          ref={scrollRef}
          className="w-full overflow-x-auto py-1 sm:py-1.5 scroll-smooth select-none flex justify-start"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div className="flex items-start justify-start gap-1.5 sm:gap-3 min-w-max px-2.5 sm:px-4 md:px-6">
            {TOP_NAV_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  data-cat-id={cat.id}
                  type="button"
                  onClick={() => handleClick(cat)}
                  className="w-[58px] sm:w-[74px] md:w-[78px] flex flex-col items-center justify-start flex-shrink-0 cursor-pointer focus:outline-none transition-transform active:scale-95 group"
                  title={`Filter by ${cat.label}`}
                >
                  {/* Rounded-Square Image Thumbnail */}
                  <div
                    className={`w-[42px] h-[42px] sm:w-[50px] sm:h-[50px] md:w-[54px] md:h-[54px] rounded-xl flex items-center justify-center p-1 relative overflow-hidden transition-all duration-150 ${
                      isActive
                        ? "bg-[#F5F0FF] border-[1.8px] border-[#6C2BD9] shadow-xs scale-105"
                        : "bg-white border border-[#EDE9F6] hover:border-[#6C2BD9]/50 hover:bg-[#FAF9FF] shadow-2xs group-hover:scale-102"
                    }`}
                  >
                    {cat.iconType === "dots" ? (
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-[#F3EEFF] text-[#6C2BD9] flex items-center justify-center font-black text-[10px] sm:text-xs">
                        •••
                      </div>
                    ) : cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const parent = e.currentTarget.parentElement;
                          if (parent) {
                            const span = document.createElement("span");
                            span.className = "text-sm sm:text-lg";
                            span.innerText = cat.fallbackEmoji;
                            parent.appendChild(span);
                          }
                        }}
                      />
                    ) : (
                      <span className="text-sm sm:text-lg">{cat.fallbackEmoji}</span>
                    )}
                  </div>

                  {/* Category Label directly below thumbnail - Wraps cleanly in 2 lines, no cut-off ellipsis */}
                  <div className="w-full min-h-[22px] sm:min-h-[26px] flex items-center justify-center px-0.5 mt-1">
                    <span
                      className={`text-[9.5px] sm:text-[11px] text-center leading-[1.15] line-clamp-2 transition-colors tracking-tight ${
                        isActive
                          ? "font-bold text-[#6C2BD9]"
                          : "font-semibold text-[#1E1B4B] group-hover:text-[#6C2BD9]"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </div>

                  {/* Active Indicator Underline */}
                  {isActive ? (
                    <div className="w-4 sm:w-6 h-[2px] bg-[#6C2BD9] rounded-full mx-auto mt-0.5 shadow-xs" />
                  ) : (
                    <div className="h-[2px] mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
