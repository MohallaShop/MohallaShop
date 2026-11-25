import React, { useRef, useState } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";

export type ShowcaseProductItem = {
  name: string;
  price: number;
  old?: string;
  oldPrice?: number | string;
  off?: string;
  shop?: string;
  dist?: string;
  img: string;
  emoji?: string;
  weight?: string;
  unit?: string;
};

export type MasterProductCardProps = {
  item: ShowcaseProductItem;
  qty: number;
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  hideShopPill?: boolean;
  isGrid?: boolean;
  isExtraDesktopOnly?: boolean;
  isFav?: boolean;
  onToggleFav?: (name: string, e: React.MouseEvent) => void;
  onSelectProduct?: (product: ProductItem) => void;
  className?: string;
};

/**
 * MasterProductCard — EXACT 1:1 implementation matching the All/Home feed (2nd reference image)
 */
export const MasterProductCard: React.FC<MasterProductCardProps> = ({
  item,
  qty,
  onAdd,
  onRemove,
  hideShopPill = false,
  isGrid = false,
  isExtraDesktopOnly = false,
  isFav = false,
  onToggleFav,
  onSelectProduct,
  className = "",
}) => {
  const [internalFav, setInternalFav] = useState(false);
  const activeFav = onToggleFav ? isFav : internalFav;

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFav) {
      onToggleFav(item.name, e);
    } else {
      setInternalFav((prev) => !prev);
    }
  };

  const theme = getProductTheme(item.name);
  const displayOldPrice =
    item.old ||
    (item.oldPrice
      ? typeof item.oldPrice === "number"
        ? `₹${item.oldPrice}`
        : item.oldPrice
      : undefined);

  const handleProductOpen = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (!onSelectProduct) return;
    onSelectProduct({
      name: item.name,
      price: item.price,
      mrp: typeof item.oldPrice === "number" ? item.oldPrice : item.price,
      old: item.old,
      off: item.off,
      emoji: item.emoji || "🛍️",
      shop: item.shop || "Daily Needs Store",
      img: item.img,
      qty: item.weight || item.unit || "1 pack",
    });
  };

  return (
    <div
      onClick={handleProductOpen}
      className={
        isGrid
          ? `${isExtraDesktopOnly ? "showcasemastercomponents__container-001" : "showcasemastercomponents__layout-001"} showcasemastercomponents__card-001 hover-lift ${className} ${onSelectProduct ? "showcasemastercomponents__container-002" : ""}`
          : `showcasemastercomponents__card-002 hover-lift ${className} ${onSelectProduct ? "showcasemastercomponents__container-002" : ""}`
      }
    >
      <div>
        {/* Image Container with Badges & Shop Pill Overlay */}
        <div
          className="showcasemastercomponents__container-003"
        >
          {/* Discount Badge */}
          {item.off && (
            <span className="showcasemastercomponents__text-001">
              {item.off}
            </span>
          )}

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={handleFav}
            className="showcasemastercomponents__danger-button-001"
            title="Add to wishlist"
          >
            {activeFav ? "❤️" : "♡"}
          </button>

          {/* Product Photo */}
          <img
            src={item.img}
            alt={item.name}
            className="showcasemastercomponents__image-001"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const p = e.currentTarget.parentElement;
              if (p && !p.querySelector(".fallback-emoji")) {
                const s = document.createElement("span");
                s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                s.innerText = item.emoji || "🛍️";
                p.appendChild(s);
              }
            }}
          />

          {/* Shop Info Overlay Pill with Shop DP, Name and Distance */}
          {!hideShopPill && item.shop && (
            <ShopInfoPill shopName={item.shop} dist={item.dist} />
          )}
        </div>

        {/* Product Name */}
        <div className="showcasemastercomponents__container-004">
          {item.name}
        </div>

        {/* Weight / Unit (if available) */}
        {(item.weight || item.unit) && (
          <div className="showcasemastercomponents__container-005">
            {item.weight || item.unit}
          </div>
        )}

        {/* Price Row */}
        <div className="showcasemastercomponents__layout-002">
          <span className="showcasemastercomponents__text-002">
            ₹{item.price}
          </span>
          {displayOldPrice && (
            <span className="showcasemastercomponents__text-003">
              {displayOldPrice}
            </span>
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="showcasemastercomponents__container-006">
        <AddToCartButton
          cartQty={qty}
          size="sm"
          className="showcasemastercomponents__addtocartbutton-001"
          onAdd={(e) =>
            onAdd(
              {
                name: item.name,
                price: item.price,
                shop: item.shop || "MohallShop",
                emoji: item.emoji || "🛍️",
                img: item.img,
                unit: item.weight || item.unit,
              },
              e
            )
          }
          onRemove={() => onRemove(item.name)}
        />
      </div>
    </div>
  );
};

export type MasterShopItem = {
  id?: number | string;
  name: string;
  img?: string;
  image_url?: string;
  time?: string;
  rating?: string | number;
  reviews?: number | string;
  dist?: string;
  isOpen?: boolean;
  freeDeliveryText?: string;
  min?: string;
  tag?: string;
};

export type MasterShopCardProps = {
  shop: MasterShopItem;
  onSelectShop?: (shop: any) => void;
  isFav?: boolean;
  onToggleFav?: (name: string, e: React.MouseEvent) => void;
  className?: string;
};

/**
 * MasterShopCard — EXACT 1:1 implementation matching the All/Home feed (2nd reference image)
 */
export const MasterShopCard: React.FC<MasterShopCardProps> = ({
  shop,
  onSelectShop,
  isFav = false,
  onToggleFav,
  className = "",
}) => {
  const [internalFav, setInternalFav] = useState(false);
  const activeFav = onToggleFav ? isFav : internalFav;

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFav) {
      onToggleFav(shop.name, e);
    } else {
      setInternalFav((prev) => !prev);
    }
  };

  const shopImg = shop.img || shop.image_url || "/images/1542838132-92c53300491e.jpg";
  const displayDist = shop.dist ? shop.dist.split("·")[0].trim() : "0.4 km";
  const displayRating = shop.rating || "4.8";
  const displayReviews = shop.reviews || 180;
  const deliveryText =
    shop.freeDeliveryText ||
    `Free delivery above ${shop.min || (shop.name.includes("Fresh") ? "₹79" : "₹99")}`;

  return (
    <div
      onClick={() => onSelectShop && onSelectShop(shop)}
      className={`showcasemastercomponents__card-003 hover-lift ${className}`}
    >
      <div>
        {/* Shop Image with Delivery Time & Wishlist Badge */}
        <div className="showcasemastercomponents__container-007">
          {shop.time && (
            <div className="showcasemastercomponents__pill-001 py-0.2">
              {shop.time}
            </div>
          )}

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={handleFav}
            className="showcasemastercomponents__action-button-001"
            title="Wishlist shop"
          >
            {activeFav ? "❤️" : "🤍"}
          </button>

          {/* Tag */}
          {shop.tag && (
            <div className="showcasemastercomponents__pill-002 py-0.2">
              {shop.tag}
            </div>
          )}

          <img
            src={shopImg}
            alt={shop.name}
            className="showcasemastercomponents__image-002"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/images/1655522060985-6769176edff7.jpg";
            }}
          />
        </div>

        {/* Shop Name */}
        <div className="showcasemastercomponents__container-008">
          {shop.name}
        </div>

        {/* Rating, Reviews, Dist & Open Status */}
        <div className="showcasemastercomponents__layout-003">
          <span className="showcasemastercomponents__text-004">★</span>
          <span>
            {displayRating} ({displayReviews})
          </span>
          <span className="showcasemastercomponents__text-005">·</span>
          <span className="showcasemastercomponents__text-006">{displayDist}</span>
          <span className="showcasemastercomponents__status-badge-001 py-0.1">
            Open
          </span>
        </div>

        {/* Free Delivery text */}
        <div className="showcasemastercomponents__container-009">
          🛵 {deliveryText.startsWith("Free") ? deliveryText : `Free delivery above ${deliveryText}`}
        </div>
      </div>

      {/* View Shop CTA Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onSelectShop) onSelectShop(shop);
        }}
        className="showcasemastercomponents__action-button-002"
      >
        <span>View Shop</span>
        <span>→</span>
      </button>
    </div>
  );
};

export type MasterSectionHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onSeeAll?: () => void;
  seeAllText?: string;
  onScrollLeft?: () => void;
  onScrollRight?: () => void;
  showScrollButtons?: boolean;
};

/**
 * MasterSectionHeader — EXACT 1:1 section header from reference
 */
export const MasterSectionHeader: React.FC<MasterSectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  onSeeAll,
  seeAllText = "See all",
  onScrollLeft,
  onScrollRight,
  showScrollButtons = true,
}) => {
  return (
    <div className="showcasemastercomponents__layout-004">
      <div className="showcasemastercomponents__layout-005">
        {icon && (
          <div className="showcasemastercomponents__layout-006">
            {icon}
          </div>
        )}
        <div>
          <h3 className="showcasemastercomponents__heading-001">
            {title}
          </h3>
          {subtitle && (
            <p className="showcasemastercomponents__copy-001">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="showcasemastercomponents__layout-005">
        {/* Desktop Left/Right Navigation Arrows */}
        {showScrollButtons && onScrollLeft && onScrollRight && (
          <div className="showcasemastercomponents__container-010">
            <button
              type="button"
              onClick={onScrollLeft}
              aria-label="Scroll left"
              className="showcasemastercomponents__action-button-003"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="showcasemastercomponents__icon-001">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onScrollRight}
              aria-label="Scroll right"
              className="showcasemastercomponents__action-button-003"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="showcasemastercomponents__icon-001">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}

        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="showcasemastercomponents__action-button-004"
          >
            <span>{seeAllText}</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

export type MasterProductCarouselProps = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  items: ShowcaseProductItem[];
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onSeeAll?: () => void;
  hideShopPill?: boolean;
  favorites?: string[];
  onToggleFav?: (name: string, e: React.MouseEvent) => void;
  wrapperBox?: boolean;
};

/**
 * MasterProductCarousel — Horizontal carousel of master product cards matching the All feed
 */
export const MasterProductCarousel: React.FC<MasterProductCarouselProps> = ({
  title,
  subtitle,
  icon,
  items,
  cartItems,
  onAdd,
  onRemove,
  onSeeAll,
  hideShopPill = false,
  favorites = [],
  onToggleFav,
  wrapperBox = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "right" ? 320 : -320,
        behavior: "smooth",
      });
    }
  };

  const getQty = (name: string) => cartItems.find((i) => i.name === name)?.qty || 0;

  const content = (
    <>
      <MasterSectionHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        onSeeAll={onSeeAll}
        onScrollLeft={() => scroll("left")}
        onScrollRight={() => scroll("right")}
      />

      <div
        ref={scrollRef}
        className="showcasemastercomponents__layout-007"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, idx) => (
          <MasterProductCard
            key={`${item.name}-${idx}`}
            item={item}
            qty={getQty(item.name)}
            onAdd={onAdd}
            onRemove={onRemove}
            hideShopPill={hideShopPill}
            isFav={favorites.includes(item.name)}
            onToggleFav={onToggleFav}
          />
        ))}
      </div>
    </>
  );

  if (wrapperBox) {
    return (
      <div className="showcasemastercomponents__card-004">
        {content}
      </div>
    );
  }

  return <div>{content}</div>;
};

export type MasterShopCarouselProps = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  shops: MasterShopItem[];
  onSelectShop: (shop: any) => void;
  onSeeAll?: () => void;
  favorites?: string[];
  onToggleFav?: (name: string, e: React.MouseEvent) => void;
};

/**
 * MasterShopCarousel — Horizontal carousel of master shop cards matching the All feed
 */
export const MasterShopCarousel: React.FC<MasterShopCarouselProps> = ({
  title,
  subtitle,
  icon,
  shops,
  onSelectShop,
  onSeeAll,
  favorites = [],
  onToggleFav,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "right" ? 320 : -320,
        behavior: "smooth",
      });
    }
  };

  return (
    <div>
      <MasterSectionHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        onSeeAll={onSeeAll}
        onScrollLeft={() => scroll("left")}
        onScrollRight={() => scroll("right")}
      />

      <div
        ref={scrollRef}
        className="showcasemastercomponents__layout-007"
        style={{ scrollbarWidth: "none" }}
      >
        {shops.map((shop, idx) => (
          <MasterShopCard
            key={`${shop.name}-${idx}`}
            shop={shop}
            onSelectShop={onSelectShop}
            isFav={favorites.includes(shop.name)}
            onToggleFav={onToggleFav}
          />
        ))}
      </div>
    </div>
  );
};
