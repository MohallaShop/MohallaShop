import React, { useState, useRef } from "react";
import type { CartItem, ProductItem } from "@/types";
import { matchesCategory } from "@/data/mockData";
import { MasterProductCard } from "./ShowcaseMasterComponents";

export type PopularProductsSectionProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onSelectProduct?: (product: ProductItem) => void;
  onViewAllDeals?: () => void;
  categoryLabel?: string;
};

type PopularProduct = {
  name: string;
  price: number;
  old?: string;
  off: string;
  shop: string;
  img: string;
  emoji?: string;
};

const POPULAR_ITEMS: PopularProduct[] = [
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹76",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
  {
    name: "Bread 400g",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    shop: "Daily Needs",
    img: "/images/1509440159596-0249088772ff.jpg",
    emoji: "🍞",
  },
  {
    name: "Eggs (6 pcs)",
    price: 36,
    old: "₹44",
    off: "10% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
    emoji: "🥚",
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🌾",
  },
  {
    name: "Tomato 1kg",
    price: 32,
    old: "₹42",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    emoji: "🍅",
  },
  {
    name: "Maggi 280g Pack",
    price: 52,
    old: "₹62",
    off: "15% OFF",
    shop: "Ramesh Kirana",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    img: "/images/1654245201134-49f7e8115817.jpg",
    emoji: "🫙",
  },
  {
    name: "Fresh Malai Paneer 200g",
    price: 85,
    old: "₹98",
    off: "12% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1631452180519-c014fe946bc7.jpg",
    emoji: "🧀",
  },
  {
    name: "Tata Salt 1kg",
    price: 24,
    old: "₹28",
    off: "14% OFF",
    shop: "Ramesh Kirana",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🧂",
  },
  {
    name: "Potato 1kg",
    price: 25,
    old: "₹30",
    off: "16% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1590165482129-1b8b27698780.jpg",
    emoji: "🥔",
  },
  {
    name: "Paracetamol 500mg",
    price: 22,
    old: "₹28",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "💊",
  },
  {
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
    emoji: "🍊",
  },
  {
    name: "Hand Sanitizer 300ml",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1584744982491-665216d95f8b.jpg",
    emoji: "🧴",
  },
  {
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "😷",
  },
];

export const PopularProductsSection: React.FC<PopularProductsSectionProps> = ({
  cartItems,
  onAdd,
  onRemove,
  onOpenProducts,
  onSelectProduct,
  onViewAllDeals,
  categoryLabel,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filteredItems = isFiltered
    ? POPULAR_ITEMS.filter((item) => matchesCategory(cleanCat, item))
    : POPULAR_ITEMS;

  if (filteredItems.length === 0) {
    return null;
  }

  const toggleFavorite = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) => cartItems.find((i) => i.name === name)?.qty || 0;

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "right" ? 340 : -340,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="popularproductssection__container-001 animate-slide-up">
      {/* ─── 1. MONSOON ESSENTIALS BANNER (From Screenshot 2) ─── */}
      <div
        onClick={() =>
          onOpenProducts
            ? onOpenProducts({
                title: "Monsoon Essentials",
                subtitle: "Stay prepared this season with rainy day essentials",
                collection: "seasonal",
              })
            : onViewAllDeals?.()
        }
        className="popularproductssection__layout-001"
      >
        <div className="popularproductssection__container-002">
          <div className="popularproductssection__layout-002">
            <span className="popularproductssection__status-badge-001">
              ☔
            </span>
            <span className="popularproductssection__text-001">
              Monsoon Essentials
            </span>
          </div>
          <h3 className="popularproductssection__heading-001">
            Stay Prepared This Season
          </h3>
          <p className="popularproductssection__copy-001">
            Umbrellas, hot beverages, snacks & rainy day essentials
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenProducts) {
                onOpenProducts({
                  title: "Monsoon Essentials",
                  subtitle: "Rainy day essentials from neighborhood shops",
                  collection: "seasonal",
                });
              } else {
                onViewAllDeals?.();
              }
            }}
            className="popularproductssection__action-button-001"
          >
            <span>Shop Now</span>
            <span>→</span>
          </button>
        </div>

        {/* Right Side Visual Text / Badge */}
        <div className="popularproductssection__layout-003">
          <div className="popularproductssection__container-003">
            Rain<br />Ready<br /><span className="popularproductssection__text-002">Always</span>
          </div>
          <span className="popularproductssection__text-003">
            ☂️
          </span>
        </div>
      </div>

      {/* ─── 2. POPULAR PRODUCTS CAROUSEL (Seamless Section Without Box) ─── */}
      <div className="popularproductssection__container-004">
        {/* Header */}
        <div className="popularproductssection__layout-004">
          <div className="popularproductssection__layout-005">
            <div className="popularproductssection__layout-006">
              ⭐
            </div>
            <div>
              <h3 className="popularproductssection__heading-002">
                Popular Products
              </h3>
              <p className="popularproductssection__copy-002">
                Fresh essentials at great prices
              </p>
            </div>
          </div>

          <div className="popularproductssection__layout-005">
            {/* Desktop Left/Right Navigation Arrows */}
            <div className="popularproductssection__container-005">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Scroll left"
                className="popularproductssection__action-button-002"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="popularproductssection__icon-001">
                  <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Scroll right"
                className="popularproductssection__action-button-002"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="popularproductssection__icon-001">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenProducts
                  ? onOpenProducts({
                      title: "Popular Products",
                      subtitle: "Fresh essentials at great prices",
                      collection: "popular",
                    })
                  : onViewAllDeals?.()
              }
              className="popularproductssection__action-button-003"
            >
              <span>See all</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Horizontally Scrollable Row */}
        <div
          ref={scrollRef}
          className="popularproductssection__layout-007"
          style={{ scrollbarWidth: "none" }}
        >
          {filteredItems.map((item, idx) => {
            const qty = getQty(item.name);
            const isFav = favorites.includes(item.name);

            return (
              <MasterProductCard
                key={`popular-${item.name}-${idx}`}
                item={item}
                qty={qty}
                isFav={isFav}
                onToggleFav={toggleFavorite}
                onSelectProduct={onSelectProduct}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PopularProductsSection;
