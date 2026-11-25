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
    image: "/categories/basket-all.webp",
    fallbackEmoji: "🧺",
    bgClass: "bg-[#F3EEFF] text-[#6C2BD9]",
    borderClass: "border-[#E9DFFF]",
  },
  {
    id: "grocery",
    label: "Grocery",
    iconType: "image",
    image: "/categories/home-tomato.webp",
    fallbackEmoji: "🍅",
    bgClass: "bg-[#FEF2F2] text-[#DC2626]",
    borderClass: "border-[#FECACA]",
  },
  {
    id: "fruits-veg",
    label: "Fruits & Veg",
    iconType: "image",
    image: "/categories/home-fruits-basket.webp",
    fallbackEmoji: "🍎",
    bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
    borderClass: "border-[#FEF08A]",
  },
  {
    id: "dairy",
    label: "Milk",
    iconType: "image",
    image: "/categories/home-milk.webp",
    fallbackEmoji: "🥛",
    bgClass: "bg-[#EBF5FE] text-[#2563EB]",
    borderClass: "border-[#BEDDFE]",
  },
  {
    id: "atta-dal",
    label: "Atta & Dal",
    iconType: "image",
    image: "/categories/home-atta-dal.webp",
    fallbackEmoji: "🌾",
    bgClass: "bg-[#FEF8E7] text-[#D97706]",
    borderClass: "border-[#FDE68A]",
  },
  {
    id: "bakery",
    label: "Bakery",
    iconType: "image",
    image: "/categories/home-bakery.webp",
    fallbackEmoji: "🍞",
    bgClass: "bg-[#FEF3E8] text-[#EA580C]",
    borderClass: "border-[#FED7AA]",
  },
  {
    id: "snacks",
    label: "Snacks",
    iconType: "image",
    image: "/categories/home-snacks.webp",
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
    image: "/categories/household.webp",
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
  const previousCategory = React.useRef(selectedCategory);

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
    if (selectedCategory === "all") {
      if (previousCategory.current !== "all") scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
      previousCategory.current = selectedCategory;
      return;
    }
    previousCategory.current = selectedCategory;
    const activeBtn = scrollRef.current.querySelector<HTMLElement>(`[data-cat-id="${selectedCategory}"]`);
    if (activeBtn) {
      const container = scrollRef.current;
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;
      if (btnLeft < container.scrollLeft + 40 || btnRight > container.scrollLeft + container.clientWidth - 40) {
        container.scrollTo({ left: Math.max(0, btnLeft - (container.clientWidth - activeBtn.offsetWidth) / 2), behavior: "smooth" });
      }
    }
  }, [selectedCategory]);

  return (
    <nav
      aria-label="Category Navigation"
      className={`categorynavigation__navigation-001 group/nav ${className}`}
    >
      <div className="categorynavigation__container-001">
        <div
          ref={scrollRef}
          className="categorynavigation__layout-001"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div className="categorynavigation__layout-002">
            {TOP_NAV_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  data-cat-id={cat.id}
                  type="button"
                  onClick={() => handleClick(cat)}
                  className="categorynavigation__action-button-001"
                  title={`Filter by ${cat.label}`}
                >
                  {/* Rounded-Square Image Thumbnail */}
                  <div
                    className={`categorynavigation__layout-003 ${
                      isActive
                        ? "categorynavigation__container-002"
                        : "categorynavigation__container-003"
                    }`}
                  >
                    {cat.iconType === "dots" ? (
                      <div className="categorynavigation__layout-004">
                        •••
                      </div>
                    ) : cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="categorynavigation__image-001"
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
                      <span className="categorynavigation__text-001">{cat.fallbackEmoji}</span>
                    )}
                  </div>

                  {/* Category Label directly below thumbnail - Wraps cleanly in 2 lines, no cut-off ellipsis */}
                  <div className="categorynavigation__layout-005">
                    <span
                      className={`categorynavigation__text-002 ${
                        isActive
                          ? "categorynavigation__text-003"
                          : "categorynavigation__text-004"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </div>

                  {/* Active Indicator Underline */}
                  {isActive ? (
                    <div className="categorynavigation__pill-001" />
                  ) : (
                    <div className="categorynavigation__container-004" />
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
