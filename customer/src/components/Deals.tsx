import React, { useRef } from "react";
import type { CartItem, ProductItem } from "@/types";
import { DEALS_DATA, matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import { isProductInStock, calculateGenuineDiscount } from "@shared/lib/productDiscoveryEngine";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";

export type DealsProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  countdown?: string;
  shopName?: string;
  categoryLabel?: string;
  onResetCategory?: () => void;
  onViewAllDeals?: () => void;
  onSelectProduct?: (product: ProductItem) => void;
};

export default function Deals({
  cartItems,
  onAdd,
  onRemove,
  shopName,
  categoryLabel,
  onResetCategory,
  onViewAllDeals,
  onSelectProduct,
}: DealsProps) {
  const dealsScrollRef = useRef<HTMLDivElement>(null);

  const scrollDeals = (dir: "left" | "right") => {
    if (dealsScrollRef.current) {
      dealsScrollRef.current.scrollBy({
        left: dir === "right" ? 320 : -320,
        behavior: "smooth",
      });
    }
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.toLowerCase().includes("all"));

  let deals = shopName
    ? DEALS_DATA.filter((deal) => deal.shop === shopName && isProductInStock(deal))
    : isFiltered
      ? DEALS_DATA.filter((deal) => isProductInStock(deal))
      : DEALS_DATA.filter((deal) => deal.price <= 99 && isProductInStock(deal));

  if (isFiltered) {
    deals = deals.filter((deal) => matchesCategory(cleanCat, deal));
  }

  if (deals.length === 0) {
    return null;
  }

  return (
    <div id="deals" className="deals__container-001 animate-slide-up stagger-3">
      {/* SECTION HEADER */}
      <div className="deals__layout-001">
        <div className="deals__layout-002">
          <div className="deals__layout-003">
            <h2 className="deals__heading-001">
              {isFiltered
                ? `${cleanCat} Deals & Items`
                : shopName
                  ? `${shopName}'s Best Sellers`
                  : "₹99 Deals"}
            </h2>
            {isFiltered && (
              <button
                type="button"
                onClick={onResetCategory}
                className="deals__action-button-001 py-0.2"
                title="Reset category filter"
              >
                <span>{cleanCat} ({deals.length})</span>
                <span>✕</span>
              </button>
            )}
          </div>
          <p className="deals__copy-001">
            {isFiltered
              ? "Best prices from nearby shops"
              : shopName
                ? "Top picks from this store"
                : "Best budget deals under ₹99 from nearby shops"}
          </p>
        </div>

        <div className="deals__layout-003">
          {/* Desktop Left/Right Navigation Arrows */}
          <div className="deals__container-002">
            <button
              type="button"
              onClick={() => scrollDeals("left")}
              aria-label="Scroll deals left"
              className="deals__action-button-002"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="deals__icon-001">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollDeals("right")}
              aria-label="Scroll deals right"
              className="deals__action-button-002"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="deals__icon-001">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onViewAllDeals) {
                onViewAllDeals();
              } else {
                document
                  .getElementById("deals")
                  ?.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="deals__action-button-003"
          >
            <span>See all</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* RESPONSIVE HORIZONTAL SCROLL CAROUSEL */}
      <div
        ref={dealsScrollRef}
        className="deals__layout-004"
        style={{ scrollbarWidth: "none" }}
      >
        {deals.map((deal, idx) => {
          const qty = getQty(deal.name);
          const theme = getProductTheme(deal.name, deal.category);
          return (
            <div
              key={`deal-${deal.name}-${idx}`}
              className="deals__card-001 hover-lift"
            >
              <div>
                {/* Product Photo with Badges & Shop Pill */}
                <div
                  onClick={() => onSelectProduct && onSelectProduct(deal)}
                  className="deals__layout-005"
                >
                  {/* Discount Badge with Orange/Yellow Accent */}
                  {deal.off && (
                    <span className="deals__text-001">
                      {deal.off}
                    </span>
                  )}
                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="deals__danger-button-001"
                    title="Add to wishlist"
                  >
                    ♡
                  </button>

                  {/* Image */}
                  {deal.img ? (
                    <img
                      src={deal.img}
                      alt={deal.name}
                      className="deals__image-001"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const p = e.currentTarget.parentElement;
                        if (p && !p.querySelector(".fallback-emoji")) {
                          const s = document.createElement("span");
                          s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                          s.innerText = deal.emoji || "🛍️";
                          p.appendChild(s);
                        }
                      }}
                    />
                  ) : (
                    <div className="deals__layout-006">
                      <span className="deals__text-002">{deal.emoji || "🛍️"}</span>
                      <span className="deals__text-003">{deal.name}</span>
                    </div>
                  )}

                  {/* Shop Info Overlay Pill */}
                  {deal.shop && (
                    <ShopInfoPill shopName={deal.shop} />
                  )}
                </div>

                {/* Product Name */}
                <div
                  onClick={() => onSelectProduct && onSelectProduct(deal)}
                  className="deals__container-003"
                >
                  {deal.name}
                </div>

                {/* Price Row */}
                <div className="deals__layout-007">
                  <span className="deals__text-004">
                    ₹{deal.price}
                  </span>
                  {deal.old && (
                    <span className="deals__text-005">
                      {deal.old}
                    </span>
                  )}
                </div>
              </div>

              {/* Add Button */}
              <div className="deals__container-004">
                <AddToCartButton
                  cartQty={qty}
                  size="sm"
                  className="deals__addtocartbutton-001"
                  onAdd={(e) =>
                    onAdd(
                      {
                        name: deal.name,
                        price: deal.price,
                        shop: deal.shop,
                        emoji: deal.emoji,
                        img: deal.img,
                      },
                      e
                    )
                  }
                  onRemove={() => onRemove(deal.name)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
