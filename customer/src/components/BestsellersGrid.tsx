import React from "react";

export type BestsellerCategoryItem = {
  id: string;
  label: string;
  categoryQuery: string;
  badge: string;
  img1: string;
  img2: string;
  fallbackEmoji1: string;
  fallbackEmoji2: string;
};

const BESTSELLER_CATEGORIES: BestsellerCategoryItem[] = [
  {
    id: "atta-flours",
    label: "Atta & Flours",
    categoryQuery: "Atta, Rice & Dal",
    badge: "+10 more",
    img1: "/categories/home-atta-dal.webp",
    img2: "/categories/atta-rice-dal.jpg",
    fallbackEmoji1: "🌾",
    fallbackEmoji2: "🥣",
  },
  {
    id: "bath-body",
    label: "Bath & Body",
    categoryQuery: "Personal Care",
    badge: "+6 more",
    img1: "/images/1584464491033-06628f3a6b7b.jpg",
    img2: "/categories/personal-care.jpg",
    fallbackEmoji1: "🧼",
    fallbackEmoji2: "🧴",
  },
  {
    id: "electronics",
    label: "Electronics",
    categoryQuery: "Electronics",
    badge: "+5 more",
    img1: "/categories/devices.jpg",
    img2: "/images/1515543237350-b3eea1ec8082.jpg",
    fallbackEmoji1: "🎧",
    fallbackEmoji2: "🔌",
  },
  {
    id: "kids",
    label: "Kids",
    categoryQuery: "Baby Care",
    badge: "+6 more",
    img1: "/categories/baby-care.jpg",
    img2: "/images/1518110925495-5fe2fda0442c.jpg",
    fallbackEmoji1: "👶",
    fallbackEmoji2: "🍼",
  },
  {
    id: "atta-rice-dal",
    label: "Atta, Rice & Dal",
    categoryQuery: "Atta, Rice & Dal",
    badge: "+6 more",
    img1: "/categories/atta-rice-dal.jpg",
    img2: "/categories/home-atta-dal.webp",
    fallbackEmoji1: "🍚",
    fallbackEmoji2: "🌾",
  },
  {
    id: "dairy-bread-eggs",
    label: "Dairy, Bread & Eggs",
    categoryQuery: "Dairy & Milk",
    badge: "+4 more",
    img1: "/categories/bakery-bread.jpg",
    img2: "/categories/dairy-milk.jpg",
    fallbackEmoji1: "🍞",
    fallbackEmoji2: "🥛",
  },
  {
    id: "snacks-munchies",
    label: "Snacks & Munchies",
    categoryQuery: "Snacks & Drinks",
    badge: "+8 more",
    img1: "/categories/snacks.webp",
    img2: "/categories/home-snacks.webp",
    fallbackEmoji1: "🍟",
    fallbackEmoji2: "🍪",
  },
  {
    id: "drinks-juices",
    label: "Cold Drinks & Juices",
    categoryQuery: "Snacks & Drinks",
    badge: "+5 more",
    img1: "/images/1550572017-edd951b55104.jpg",
    img2: "/images/1551754655-cd27e38d2076.jpg",
    fallbackEmoji1: "🥤",
    fallbackEmoji2: "🧃",
  },
  {
    id: "tea-coffee",
    label: "Tea, Coffee & More",
    categoryQuery: "Grocery & Staples",
    badge: "+7 more",
    img1: "/categories/beverages.webp",
    img2: "/categories/oil-masala.jpg",
    fallbackEmoji1: "☕",
    fallbackEmoji2: "🍵",
  },
  {
    id: "cleaning-household",
    label: "Cleaning Essentials",
    categoryQuery: "Personal Care",
    badge: "+6 more",
    img1: "/categories/home-care.webp",
    img2: "/images/1584464491033-06628f3a6b7b.jpg",
    fallbackEmoji1: "🧹",
    fallbackEmoji2: "🧼",
  },
  {
    id: "fresh-fruits-veg",
    label: "Fruits & Vegetables",
    categoryQuery: "Fruits & Vegetables",
    badge: "+12 more",
    img1: "/images/1582284540020-8acbe03f4924.jpg",
    img2: "/images/1560806887-1e4cd0b6cbd6.jpg",
    fallbackEmoji1: "🍎",
    fallbackEmoji2: "🥦",
  },
  {
    id: "wellness-pharma",
    label: "Pharmacy & Wellness",
    categoryQuery: "Pharmacy",
    badge: "+9 more",
    img1: "/images/1584308666744-24d5c474f2ae.jpg",
    img2: "/categories/wellness.jpg",
    fallbackEmoji1: "💊",
    fallbackEmoji2: "🩹",
  },
];

type BestsellersGridProps = {
  onSelectCategory: (categoryQuery: string, label: string) => void;
  onViewAllProducts: () => void;
  className?: string;
};

export default function BestsellersGrid({
  onSelectCategory,
  onViewAllProducts,
  className = "",
}: BestsellersGridProps) {
  return (
    <section
      aria-label="Bestsellers Category Showcase"
      className={`bestsellers-section bestsellersgrid__section-001 ${className}`}
    >
      {/* Section Title */}
      <div className="bestsellersgrid__container-001">
        <h2 className="bestsellersgrid__heading-001">
          Bestsellers
        </h2>
      </div>

      {/* Responsive Grid: 3 cols (2 rows of 3) on mobile, scaling to 4 on sm, 5 on md, 6 on lg */}
      <div className="bestsellersgrid__grid-001">
        {BESTSELLER_CATEGORIES.map((item, index) => {
          // Responsive visibility so each screen size gets 2 clean balanced rows
          let visibilityClass = "bestsellersgrid__action-button-002";
          if (index >= 6 && index < 8) {
            visibilityClass = "hidden sm:flex"; // visible on tablet (sm: 4 cols x 2 rows = 8)
          } else if (index >= 8 && index < 10) {
            visibilityClass = "hidden md:flex"; // visible on medium (md: 5 cols x 2 rows = 10)
          } else if (index >= 10) {
            visibilityClass = "hidden lg:flex"; // visible on large desktop (lg: 6 cols x 2 rows = 12)
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.categoryQuery, item.label)}
              className={`bestsellersgrid__action-button-001 ${visibilityClass} bestsellersgrid__action-button-003`}
              title={`Browse ${item.label}`}
            >
              {/* Top: 2 Square Images side-by-side with overlapping pill badge */}
              <div className="bestsellersgrid__layout-001">
                {/* Left Image Box */}
                <div className="bestsellersgrid__card-001">
                  <img
                    src={item.img1}
                    alt={item.label}
                    className="bestsellersgrid__image-001"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const parent = e.currentTarget.parentElement;
                      if (parent && !parent.querySelector(".fallback-emoji")) {
                        const span = document.createElement("span");
                        span.className = "fallback-emoji text-sm sm:text-base";
                        span.innerText = item.fallbackEmoji1;
                        parent.appendChild(span);
                      }
                    }}
                  />
                </div>

                {/* Right Image Box */}
                <div className="bestsellersgrid__card-001">
                  <img
                    src={item.img2}
                    alt={item.label}
                    className="bestsellersgrid__image-001"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const parent = e.currentTarget.parentElement;
                      if (parent && !parent.querySelector(".fallback-emoji")) {
                        const span = document.createElement("span");
                        span.className = "fallback-emoji text-sm sm:text-base";
                        span.innerText = item.fallbackEmoji2;
                        parent.appendChild(span);
                      }
                    }}
                  />
                </div>

                {/* Overlapping Pill Badge: e.g. "+10 more", "+6 more" */}
                <span className="bestsellersgrid__status-badge-001">
                  {item.badge}
                </span>
              </div>

              {/* Category Name Label */}
              <span className="bestsellersgrid__text-001">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Full-Width "See all products >" Pill Button matching reference */}
      <button
        type="button"
        onClick={onViewAllProducts}
        className="bestsellersgrid__action-button-004"
        title="See all products"
      >
        <span>See all products</span>
        <span className="bestsellersgrid__text-002">›</span>
      </button>
    </section>
  );
}
