import React, { useState, useEffect, useRef } from "react";
import type { CartItem } from "@/types";
import DesktopCartDrawer from "./DesktopCartDrawer";

type Props = {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  onViewCart: () => void;
  onProceedToCheckout?: () => void;
  onAdd?: (item: Omit<CartItem, "qty">) => void;
  onRemove?: (name: string) => void;
  onUpdateQty?: (name: string, qty: number) => void;
  isMobile?: boolean;
  isNavVisible?: boolean;
  hasActiveOrder?: boolean;
  isProductDetail?: boolean;
};

export default function CartBar({
  cartItems,
  totalItems,
  totalPrice,
  onViewCart,
  onProceedToCheckout,
  onAdd,
  onRemove,
  onUpdateQty: _onUpdateQty,
  isMobile: _isMobileProp,
  isNavVisible = true,
  hasActiveOrder = false,
  isProductDetail = false,
}: Props) {
  const [isBumping, setIsBumping] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const prevTotalItemsRef = useRef(totalItems);

  // Desktop and Tablet screens >= 640px do NOT have BottomNavBar (which is sm:hidden)
  const [hasNoBottomNav, setHasNoBottomNav] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 640px)").matches;
  });

  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 1024px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqlSm = window.matchMedia("(min-width: 640px)");
    const mqlLg = window.matchMedia("(min-width: 1024px)");
    setHasNoBottomNav(mqlSm.matches);
    setIsDesktop(mqlLg.matches);

    const handleSm = (e: MediaQueryListEvent) => setHasNoBottomNav(e.matches);
    const handleLg = (e: MediaQueryListEvent) => setIsDesktop(e.matches);

    mqlSm.addEventListener("change", handleSm);
    mqlLg.addEventListener("change", handleLg);
    return () => {
      mqlSm.removeEventListener("change", handleSm);
      mqlLg.removeEventListener("change", handleLg);
    };
  }, []);

  // Smooth slide-in (0 -> 1) and slide-out (-> 0) state
  const [shouldRender, setShouldRender] = useState(totalItems > 0);
  const [isVisible, setIsVisible] = useState(totalItems > 0);

  // Manage smooth appearance when cart goes from 0 -> 1, and smooth exit when empty
  useEffect(() => {
    if (totalItems > 0) {
      setShouldRender(true);
      const frame = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => cancelAnimationFrame(frame);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [totalItems]);

  // Desktop only: trigger bump animation when totalItems increases
  useEffect(() => {
    if (totalItems > prevTotalItemsRef.current) {
      if (isDesktop) {
        setIsBumping(true);
        const t = setTimeout(() => setIsBumping(false), 380);
        prevTotalItemsRef.current = totalItems;
        return () => clearTimeout(t);
      }
    }
    prevTotalItemsRef.current = totalItems;
  }, [totalItems, isDesktop]);

  const isEffectiveDrawerOpen = isDrawerOpen && totalItems > 0;

  if (!shouldRender || !cartItems.length) return null;

  // Most recent product added to the cart
  const latestItem = cartItems[cartItems.length - 1] || cartItems[0];

  const handleBarClick = () => {
    if (!isDesktop) {
      // MOBILE & TABLET RULE: Direct 1-tap navigation to Cart Page
      onViewCart();
    } else {
      // DESKTOP: Toggle floating Cart View / Drawer preview
      setIsDrawerOpen((prev) => !prev);
    }
  };

  // Only offset when active order bar is actually rendered and visible on screen
  const hasKnownActiveOrder = Boolean(hasActiveOrder);

  return (
    <>
      {/* ─── DESKTOP CART PREVIEW PANEL (Anchored directly above bottom-right floating bar) ─── */}
      {isDesktop && (
        <DesktopCartDrawer
          isOpen={isEffectiveDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          cartItems={cartItems}
          totalItems={totalItems}
          totalPrice={totalPrice}
          onAdd={onAdd || (() => {})}
          onRemove={onRemove || (() => {})}
          onProceedToCheckout={onProceedToCheckout || onViewCart}
          onViewFullCart={onViewCart}
        />
      )}

      {/* ─── FLOATING CART BUTTON (Compact floating pill matching Image 2 & Blinkit) ─── */}
      <div
        id="floating-cart-anchor"
        className={`floating-cart-bar cartbar__container-001 ${
          isVisible && !isEffectiveDrawerOpen
            ? "cartbar__container-002"
            : "cartbar__container-003"
        }`}
        style={{
          bottom: isProductDetail
            ? hasNoBottomNav
              ? "4.5rem"
              : isNavVisible === false
              ? "calc(64px + env(safe-area-inset-bottom, 0px))"
              : "calc(120px + env(safe-area-inset-bottom, 0px))"
            : hasNoBottomNav
            ? hasKnownActiveOrder
              ? "5.25rem"
              : "1.5rem"
            : isNavVisible === false
            ? hasKnownActiveOrder
              ? "calc(env(safe-area-inset-bottom, 0px) + 68px)"
              : "calc(env(safe-area-inset-bottom, 0px) + 14px)"
            : hasKnownActiveOrder
            ? "calc(64px + env(safe-area-inset-bottom, 0px) + 68px)"
            : "calc(64px + env(safe-area-inset-bottom, 0px) + 14px)",
          transition: "bottom 0.3s cubic-bezier(0.33, 1, 0.68, 1), transform 0.3s cubic-bezier(0.33, 1, 0.68, 1), opacity 0.25s ease",
        }}
      >
        {/* Compact Floating Pill (Matching Image 2 Reference & Blinkit Style) */}
        <div
          onClick={handleBarClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleBarClick();
            }
          }}
          aria-label={`Shopping cart with ${totalItems} ${
            totalItems === 1 ? "item" : "items"
          }. Tap to ${isDesktop ? "toggle cart preview" : "view cart"}`}
          className={`cartbar__pill-001 ${
            isBumping && isDesktop ? "cart-bar-bump" : ""
          }`}
        >
          {/* 1. LEFT: Small, rounded product thumbnail */}
          <div className="cartbar__card-001">
            {latestItem?.img ? (
              <img
                src={latestItem.img}
                alt={latestItem.name}
                className="cartbar__image-001"
                loading="lazy"
              />
            ) : (
              <div className="cartbar__layout-001">
                {latestItem?.emoji || "🛍️"}
              </div>
            )}
          </div>

          {/* 2. CENTER: "View cart" (1st line) + "X items" (2nd line) */}
          <div className="cartbar__layout-002">
            <span className="cartbar__text-001">
              View cart
            </span>
            <span className="cartbar__text-002">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
          </div>

          {/* 3. RIGHT: Circular button containing right-facing arrow */}
          <div
            className="cartbar__pill-002"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              className="cartbar__icon-001"
            >
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
