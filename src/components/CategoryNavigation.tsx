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

  const handleClick = (cat: CategoryNavTab) => {
    if (cat.id === "more") {
      if (onOpenMore) onOpenMore();
      return;
    }
    onSelectCategory(cat.id);
  };

  return (
    <nav
      aria-label="Category Navigation"
      className={`w-full overflow-hidden select-none relative ${className}`}
    >
      <div className="relative w-full px-2 sm:px-4 md:px-6">
        <div
          ref={scrollRef}
          className="w-full overflow-x-auto py-1 sm:py-2 px-0.5 scroll-smooth flex justify-start md:justify-center select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div className="flex items-center justify-start md:justify-center gap-2 sm:gap-4 min-w-max mx-auto px-1.5 sm:px-2">
            {TOP_NAV_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleClick(cat)}
                  className="w-[54px] sm:w-[74px] flex flex-col items-center justify-start flex-shrink-0 cursor-pointer focus:outline-none transition-transform active:scale-95 group"
                  title={`Filter by ${cat.label}`}
                >
                  {/* Rounded-Square Image Thumbnail (Compact on mobile ~40px square to reduce height) */}
                  <div
                    className={`w-[40px] h-[40px] sm:w-[54px] sm:h-[54px] rounded-lg sm:rounded-xl flex items-center justify-center p-1 relative overflow-hidden transition-all duration-150 ${
                      isActive
                        ? "bg-[#F5F0FF] border-[1.5px] sm:border-[1.8px] border-[#6C2BD9] shadow-xs"
                        : "bg-white border border-[#EDE9F6] hover:border-[#6C2BD9]/40 hover:bg-[#FAF9FF] shadow-2xs"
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
                        className="w-full h-full object-contain rounded-md sm:rounded-lg group-hover:scale-105 transition-transform duration-200"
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

                  {/* Category Label directly below thumbnail */}
                  <span
                    className={`w-full text-[9px] sm:text-[11px] text-center leading-tight truncate px-0.5 mt-0.5 sm:mt-1 transition-colors tracking-tight ${
                      isActive
                        ? "font-bold text-[#6C2BD9]"
                        : "font-semibold text-[#171329] group-hover:text-[#6C2BD9]"
                    }`}
                  >
                    {cat.label}
                  </span>

                  {/* Active Indicator Underline */}
                  {isActive ? (
                    <div className="w-3.5 sm:w-5 h-[1.5px] sm:h-[2px] bg-[#6C2BD9] rounded-full mx-auto mt-0.5" />
                  ) : (
                    <div className="h-[1.5px] sm:h-[2px] mt-0.5" />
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
