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
          ? `${isExtraDesktopOnly ? "hidden sm:flex" : "flex"} w-full flex-col justify-between bg-white rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/40 p-1.5 sm:p-2 md:p-2.5 hover-lift shadow-2xs group transition-all ${className} ${onSelectProduct ? "cursor-pointer" : ""}`
          : `w-[128px] sm:w-[145px] md:w-[155px] lg:w-[165px] xl:w-[175px] flex-shrink-0 snap-start flex flex-col justify-between bg-white rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/40 p-1.5 sm:p-2 hover-lift shadow-2xs group transition-all ${className} ${onSelectProduct ? "cursor-pointer" : ""}`
      }
    >
      <div>
        {/* Image Container with Badges & Shop Pill Overlay */}
        <div
          className="relative rounded-xl overflow-hidden aspect-square bg-[#FAF8FF] mb-1 sm:mb-1.5 border border-black/5"
        >
          {/* Discount Badge */}
          {item.off && (
            <span className="absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded leading-none shadow-xs">
              {item.off}
            </span>
          )}

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={handleFav}
            className="absolute top-1 right-1 z-10 w-5 h-5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer"
            title="Add to wishlist"
          >
            {activeFav ? "❤️" : "♡"}
          </button>

          {/* Product Photo */}
          <img
            src={item.img}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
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
        <div className="font-bold text-[#171329] text-[10px] sm:text-[11.5px] lg:text-[12px] leading-tight truncate px-0.5">
          {item.name}
        </div>

        {/* Weight / Unit (if available) */}
        {(item.weight || item.unit) && (
          <div className="text-[8px] sm:text-[9px] text-[#6B6580] leading-none mt-0.5 px-0.5 truncate">
            {item.weight || item.unit}
          </div>
        )}

        {/* Price Row */}
        <div className="flex items-baseline gap-1 mt-0.5 mb-1.5 px-0.5">
          <span className="text-[11px] sm:text-[12px] lg:text-[13px] font-black text-[#171329]">
            ₹{item.price}
          </span>
          {displayOldPrice && (
            <span className="text-[8px] sm:text-[9px] text-gray-400 line-through font-medium">
              {displayOldPrice}
            </span>
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="w-full">
        <AddToCartButton
          cartQty={qty}
          size="sm"
          className="h-6.5 sm:h-7.5 text-[9.5px] sm:text-[10.5px] px-1 font-bold rounded-lg sm:rounded-xl"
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
      className={`w-[150px] sm:w-[175px] md:w-[195px] lg:w-[210px] flex-shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs cursor-pointer group hover-lift transition-all ${className}`}
    >
      <div>
        {/* Shop Image with Delivery Time & Wishlist Badge */}
        <div className="relative h-18 sm:h-22 md:h-24 rounded-lg sm:rounded-xl overflow-hidden mb-1.5 sm:mb-2 bg-[#F8F5FF]">
          {shop.time && (
            <div className="absolute top-1.5 left-1.5 z-10 bg-white/95 backdrop-blur-xs text-[8px] sm:text-[9px] font-extrabold text-[#171329] px-1.5 py-0.2 rounded-full shadow-2xs border border-[#E8DFFF] leading-tight">
              {shop.time}
            </div>
          )}

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={handleFav}
            className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs flex items-center justify-center text-[10px] text-white cursor-pointer transition-transform active:scale-90"
            title="Wishlist shop"
          >
            {activeFav ? "❤️" : "🤍"}
          </button>

          {/* Tag */}
          {shop.tag && (
            <div className="absolute bottom-1.5 left-1.5 z-10 bg-black/50 backdrop-blur-xs text-[7.5px] sm:text-[8px] font-bold text-white px-1.5 py-0.2 rounded-full leading-none">
              {shop.tag}
            </div>
          )}

          <img
            src={shopImg}
            alt={shop.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/images/1655522060985-6769176edff7.jpg";
            }}
          />
        </div>

        {/* Shop Name */}
        <div className="font-display font-extrabold text-[#171329] text-[11px] sm:text-xs md:text-sm leading-tight truncate">
          {shop.name}
        </div>

        {/* Rating, Reviews, Dist & Open Status */}
        <div className="flex items-center gap-1 text-[8px] sm:text-[9px] text-[#6C2BD9] font-bold mt-0.5 sm:mt-1">
          <span className="text-amber-500 text-[9px] sm:text-[10px]">★</span>
          <span>
            {displayRating} ({displayReviews})
          </span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-500">{displayDist}</span>
          <span className="bg-[#DCFCE7] text-[#16A34A] text-[7px] sm:text-[8px] font-bold px-1.5 py-0.1 rounded-full ml-auto leading-none border border-emerald-200">
            Open
          </span>
        </div>

        {/* Free Delivery text */}
        <div className="text-[7.5px] sm:text-[8.5px] text-[#16A34A] font-semibold mt-1 truncate">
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
        className="w-full mt-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white py-1.5 rounded-lg text-[8.5px] sm:text-[9.5px] font-extrabold transition-colors flex items-center justify-center gap-1 cursor-pointer"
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
    <div className="flex items-center justify-between mb-2 sm:mb-2.5">
      <div className="flex items-center gap-1.5 sm:gap-2">
        {icon && (
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
            {icon}
          </div>
        )}
        <div>
          <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Desktop Left/Right Navigation Arrows */}
        {showScrollButtons && onScrollLeft && onScrollRight && (
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={onScrollLeft}
              aria-label="Scroll left"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onScrollRight}
              aria-label="Scroll right"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}

        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5 shrink-0"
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
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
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
      <div className="bg-white border border-[#E8DFFF] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-2xs">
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
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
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
