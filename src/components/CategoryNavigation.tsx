import React from "react";

export type CategoryNavTab = {
  id: string;
  label: string;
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
    bgClass: "bg-[#6C2BD9] text-white shadow-xs",
    borderClass: "border-transparent",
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
    fallbackEmoji: "🍅",
    bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
    borderClass: "border-[#FEF08A]",
  },
  {
    id: "dairy",
    label: "Dairy & Milk",
    iconType: "image",
    image: "/categories/dairy-milk.jpg",
    fallbackEmoji: "🥛",
    bgClass: "bg-[#EBF5FE] text-[#2563EB]",
    borderClass: "border-[#BEDDFE]",
  },
  {
    id: "atta-dal",
    label: "Atta, Rice & Dal",
    iconType: "image",
    image: "/categories/atta-rice-dal.jpg",
    fallbackEmoji: "🌾",
    bgClass: "bg-[#FEF8E7] text-[#D97706]",
    borderClass: "border-[#FDE68A]",
  },
  {
    id: "bakery",
    label: "Bakery & Bread",
    iconType: "image",
    image: "/categories/bakery-bread.jpg",
    fallbackEmoji: "🍞",
    bgClass: "bg-[#FEF3E8] text-[#EA580C]",
    borderClass: "border-[#FED7AA]",
  },
  {
    id: "snacks",
    label: "Snacks & Drinks",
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
    label: "Pooja & Cleaning",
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
      className={`w-full overflow-hidden select-none ${className}`}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6">
        <div
          className="flex items-center justify-start sm:justify-center gap-3 sm:gap-4 md:gap-6 overflow-x-auto pt-2 pb-1.5 px-1 scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {TOP_NAV_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleClick(cat)}
                className="group flex flex-col items-center flex-shrink-0 cursor-pointer focus:outline-none transition-transform active:scale-95"
                title={`Filter by ${cat.label}`}
              >
                {/* Squircle Icon Container (1:1 with reference) */}
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl border flex items-center justify-center relative overflow-hidden transition-all duration-200 ${
                    cat.bgClass
                  } ${cat.borderClass} ${
                    isActive
                      ? "ring-2 ring-[#6C2BD9] ring-offset-1 shadow-xs scale-105"
                      : "group-hover:scale-105 opacity-90 group-hover:opacity-100"
                  }`}
                >
                  {cat.iconType === "grid" && (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <rect x="3" y="3" width="7" height="7" rx="2" />
                      <rect x="14" y="3" width="7" height="7" rx="2" />
                      <rect x="3" y="14" width="7" height="7" rx="2" />
                      <rect x="14" y="14" width="7" height="7" rx="2" />
                    </svg>
                  )}

                  {cat.iconType === "basket" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-5 h-5 text-[#16A34A]"
                    >
                      <path d="M4 10h16l-1.5 10h-13z" fill="#DCFCE7" />
                      <path d="M4 10h16l-1.5 10h-13z" />
                      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
                      <line x1="9" y1="14" x2="9" y2="17" />
                      <line x1="15" y1="14" x2="15" y2="17" />
                    </svg>
                  )}

                  {cat.iconType === "image" && cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover p-0.5 rounded-lg sm:rounded-xl"
                      onError={(e) => {
                        // Fallback to crisp emoji if image cannot be rendered
                        e.currentTarget.style.display = "none";
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          const span = document.createElement("span");
                          span.className = "text-lg";
                          span.innerText = cat.fallbackEmoji;
                          parent.appendChild(span);
                        }
                      }}
                    />
                  )}

                  {cat.iconType === "dots" && (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-[#6C2BD9]">
                      <circle cx="5" cy="12" r="2.2" />
                      <circle cx="12" cy="12" r="2.2" />
                      <circle cx="19" cy="12" r="2.2" />
                    </svg>
                  )}
                </div>

                {/* Category Label below Squircle */}
                <span
                  className={`text-[10px] sm:text-[11px] font-bold text-center mt-1 whitespace-nowrap leading-tight transition-colors ${
                    isActive
                      ? "text-[#6C2BD9] font-extrabold"
                      : "text-[#4B4458] group-hover:text-[#171329]"
                  }`}
                >
                  {cat.label}
                </span>

                {/* Active Indicator Bar */}
                <div
                  className={`h-[2.5px] rounded-full mt-0.5 transition-all duration-200 ${
                    isActive ? "w-5 sm:w-6 bg-[#6C2BD9]" : "w-0 bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
