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

export const TOP_NAV_CATEGORIES: CategoryNavTab[] = [
  {
    id: "all",
    label: "All",
    iconType: "grid",
    fallbackEmoji: "⊞",
    bgClass: "bg-[#F3EEFF] text-[#6C2BD9]",
    borderClass: "border-[#E9DFFF]",
  },
  {
    id: "grocery",
    label: "Grocery",
    iconType: "basket",
    image: "/categories/atta-rice-dal.jpg",
    fallbackEmoji: "🧺",
    bgClass: "bg-[#E8F8EE] text-[#16A34A]",
    borderClass: "border-[#B7F4CE]",
  },
  {
    id: "fruits-veg",
    label: "Fruits & Veg",
    iconType: "image",
    image: "/categories/fruits-veg.jpg",
    fallbackEmoji: "🍎",
    bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
    borderClass: "border-[#FEF08A]",
  },
  {
    id: "dairy",
    label: "Milk",
    iconType: "image",
    image: "/categories/dairy-milk.jpg",
    fallbackEmoji: "🥛",
    bgClass: "bg-[#EBF5FE] text-[#2563EB]",
    borderClass: "border-[#BEDDFE]",
  },
  {
    id: "atta-dal",
    label: "Atta & Dal",
    iconType: "image",
    image: "/categories/atta-rice-dal.jpg",
    fallbackEmoji: "🌾",
    bgClass: "bg-[#FEF8E7] text-[#D97706]",
    borderClass: "border-[#FDE68A]",
  },
  {
    id: "bakery",
    label: "Bakery",
    iconType: "image",
    image: "/categories/bakery-bread.jpg",
    fallbackEmoji: "🍞",
    bgClass: "bg-[#FEF3E8] text-[#EA580C]",
    borderClass: "border-[#FED7AA]",
  },
  {
    id: "snacks",
    label: "Snacks",
    iconType: "image",
    image: "/categories/snacks-drinks.jpg",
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
          className="w-full overflow-x-auto py-1.5 px-1 scroll-smooth flex justify-start md:justify-center"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div className="flex items-center justify-start md:justify-center gap-1.5 sm:gap-2.5 md:gap-3.5 min-w-max mx-auto">
            {TOP_NAV_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleClick(cat)}
                  className="group flex flex-col items-center justify-start flex-shrink-0 cursor-pointer focus:outline-none transition-all active:scale-95"
                  title={`Filter by ${cat.label}`}
                >
                  {/* Compact Icon Container (Same compact height for both active and inactive) */}
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center relative overflow-hidden transition-all duration-150 ${
                      isActive
                        ? "bg-[#6C2BD9] text-white shadow-sm ring-2 ring-[#6C2BD9]/35"
                        : `${cat.bgClass} ${cat.borderClass} border shadow-2xs group-hover:scale-105`
                    }`}
                  >
                    {cat.id === "all" ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className={`w-4 h-4 sm:w-5 sm:h-5 ${
                          isActive ? "text-white" : "text-[#6C2BD9]"
                        }`}
                      >
                        <rect x="3" y="3" width="7" height="7" rx="2" />
                        <rect x="14" y="3" width="7" height="7" rx="2" />
                        <rect x="3" y="14" width="7" height="7" rx="2" />
                        <rect x="14" y="14" width="7" height="7" rx="2" />
                      </svg>
                    ) : cat.id === "grocery" ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`w-4 h-4 sm:w-5 sm:h-5 ${
                          isActive ? "text-white" : "text-[#16A34A]"
                        }`}
                      >
                        <path d="M4 10h16l-1.5 10h-13z" fill={isActive ? "rgba(255,255,255,0.2)" : "#DCFCE7"} />
                        <path d="M4 10h16l-1.5 10h-13z" />
                        <path d="M9 10V6a3 3 0 0 1 6 0v4" />
                        <line x1="9" y1="14" x2="9" y2="17" />
                        <line x1="15" y1="14" x2="15" y2="17" />
                      </svg>
                    ) : cat.iconType === "dots" ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className={`w-4 h-4 sm:w-5 sm:h-5 ${
                          isActive ? "text-white" : "text-[#6C2BD9]"
                        }`}
                      >
                        <circle cx="5" cy="12" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="19" cy="12" r="2" />
                      </svg>
                    ) : cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-cover p-0.5 rounded-lg sm:rounded-xl"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const parent = e.currentTarget.parentElement;
                          if (parent) {
                            const span = document.createElement("span");
                            span.className = "text-base sm:text-lg";
                            span.innerText = cat.fallbackEmoji;
                            parent.appendChild(span);
                          }
                        }}
                      />
                    ) : (
                      <span className="text-base sm:text-lg">{cat.fallbackEmoji}</span>
                    )}
                  </div>

                  {/* Compact Category Label */}
                  <span
                    className={`text-[10px] sm:text-[11px] md:text-[11.5px] text-center leading-tight line-clamp-1 max-w-[52px] sm:max-w-[62px] md:max-w-[70px] mt-1 transition-colors ${
                      isActive
                        ? "font-extrabold text-[#6C2BD9]"
                        : "font-semibold text-[#4B5563] group-hover:text-[#171329]"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
