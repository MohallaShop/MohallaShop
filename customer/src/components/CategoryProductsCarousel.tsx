import React, { useRef, useMemo } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS, matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";

export type CategoryProductsCarouselProps = {
  categoryKey: string;
  categoryLabel?: string;
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onSelectShop?: (shop: Shop) => void;
  shops?: Shop[];
};

const CATEGORY_TITLES: Record<string, { title: string; subtitle: string; emoji: string }> = {
  grocery: {
    title: "Grocery & Staples Products",
    subtitle: "Flours, rice, dal, spices & everyday kitchen essentials",
    emoji: "🛍️",
  },
  "fruits-veg": {
    title: "Fresh Fruits & Vegetables",
    subtitle: "Farm fresh vegetables & fruits delivered in 15–25 mins",
    emoji: "🥬",
  },
  dairy: {
    title: "Dairy Products",
    subtitle: "Fresh milk, paneer, curd, butter & morning breakfast",
    emoji: "🥛",
  },
  snacks: {
    title: "Snacks & Munchies",
    subtitle: "Biscuits, chips, namkeen, cold drinks & instant foods",
    emoji: "🍿",
  },
  medicines: {
    title: "Medicines & Healthcare",
    subtitle: "OTC medicines, wellness, first aid & personal hygiene",
    emoji: "💊",
  },
  "personal-care": {
    title: "Personal Care Products",
    subtitle: "Soaps, shampoos, skincare & daily grooming essentials",
    emoji: "🧴",
  },
  electronics: {
    title: "Electronics & Accessories",
    subtitle: "Cables, chargers, earphones & mobile accessories",
    emoji: "🎧",
  },
};

export default function CategoryProductsCarousel({
  categoryKey,
  categoryLabel = "",
  cartItems,
  onAdd,
  onRemove,
  onOpenProducts,
  onSelectShop,
  shops = [],
}: CategoryProductsCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const meta = CATEGORY_TITLES[categoryKey] || {
    title: `${categoryLabel || categoryKey} Products`,
    subtitle: "Top-rated items from trusted neighborhood shops",
    emoji: "🛍️",
  };

  // Filter products for this category using the master dataset and category matcher
  const products = useMemo(() => {
    const label = categoryLabel || categoryKey;
    const matched = ALL_SEARCH_PRODUCTS.filter((p) => matchesCategory(label, p));
    // Deduplicate by name
    const seen = new Set<string>();
    const unique: ProductItem[] = [];
    for (const item of matched) {
      if (!seen.has(item.name)) {
        seen.add(item.name);
        unique.push(item);
      }
    }
    return unique;
  }, [categoryKey, categoryLabel]);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "right" ? 300 : -300,
        behavior: "smooth",
      });
    }
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="categoryproductscarousel__card-001">
      {/* SECTION HEADER */}
      <div className="categoryproductscarousel__layout-001">
        <div className="categoryproductscarousel__layout-002">
          <div className="categoryproductscarousel__layout-003">
            {meta.emoji}
          </div>
          <div className="categoryproductscarousel__container-001">
            <div className="categoryproductscarousel__layout-004">
              <h3 className="categoryproductscarousel__heading-001">
                {meta.title}
              </h3>
              <span className="categoryproductscarousel__status-badge-001">
                {products.length} items
              </span>
            </div>
            <p className="categoryproductscarousel__copy-001">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="categoryproductscarousel__layout-005">
          {/* Desktop Left/Right Navigation Arrows */}
          <div className="categoryproductscarousel__container-002">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll products left"
              className="categoryproductscarousel__action-button-001"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="categoryproductscarousel__icon-001">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll products right"
              className="categoryproductscarousel__action-button-001"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="categoryproductscarousel__icon-001">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenProducts?.({
                title: meta.title,
                subtitle: meta.subtitle,
                category: categoryLabel || categoryKey,
              })
            }
            className="categoryproductscarousel__action-button-002"
          >
            <span>See all</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL PRODUCT CAROUSEL - EXACT SAME DESIGN AS HOMEPAGE CAROUSELS */}
      <div
        ref={scrollRef}
        className="categoryproductscarousel__layout-006"
        style={{ scrollbarWidth: "none" }}
      >
        {products.map((product, idx) => {
          const qty = getQty(product.name);
          const theme = getProductTheme(product.name, (product as any).category || categoryKey);
          const targetShop = shops.find((s) => s.name === product.shop);

          return (
            <div
              key={`cat-prod-${product.name}-${idx}`}
              className={`categoryproductscarousel__layout-007 ${theme.cardBg} categoryproductscarousel__container-003 ${theme.border} categoryproductscarousel__container-004 hover-lift`}
            >
              <div>
                {/* Product Photo with Badges & Shop Pill */}
                <div
                  onClick={() => {
                    if (targetShop && onSelectShop) onSelectShop(targetShop);
                  }}
                  className={`categoryproductscarousel__container-005 ${theme.bg} categoryproductscarousel__container-006`}
                >
                  {/* Discount Badge */}
                  {product.off && (
                    <span className="categoryproductscarousel__text-001">
                      {product.off}
                    </span>
                  )}
                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="categoryproductscarousel__danger-button-001"
                    title="Add to wishlist"
                  >
                    ♡
                  </button>

                  {/* Image */}
                  {product.img ? (
                    <img
                      src={product.img}
                      alt={product.name}
                      className="categoryproductscarousel__image-001"
                      loading="lazy"
                    />
                  ) : (
                    <div className="categoryproductscarousel__layout-008">
                      <span className="categoryproductscarousel__text-002">{product.emoji || "🛍️"}</span>
                      <span className="categoryproductscarousel__text-003">{product.name}</span>
                    </div>
                  )}

                  {/* Shop Info Overlay Pill */}
                  {product.shop && (
                    <ShopInfoPill shopName={product.shop} />
                  )}
                </div>

                {/* Product Name */}
                <div className="categoryproductscarousel__container-007">
                  {product.name}
                </div>

                {/* Price Row */}
                <div className="categoryproductscarousel__layout-009">
                  <span className="categoryproductscarousel__text-004">
                    ₹{product.price}
                  </span>
                  {product.mrp && product.mrp > product.price ? (
                    <span className="categoryproductscarousel__text-005">
                      ₹{product.mrp}
                    </span>
                  ) : product.old ? (
                    <span className="categoryproductscarousel__text-005">
                      {product.old}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Add To Cart Button */}
              <div className="categoryproductscarousel__container-008">
                <AddToCartButton
                  cartQty={qty}
                  onAdd={(e) =>
                    onAdd(
                      {
                        name: product.name,
                        price: product.price,
                        shop: product.shop,
                        emoji: product.emoji,
                        img: product.img,
                        mrp: product.mrp,
                        unit: product.unit || product.qty,
                      },
                      e
                    )
                  }
                  onRemove={() => onRemove(product.name)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
