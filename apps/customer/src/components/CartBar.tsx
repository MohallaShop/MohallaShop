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
        className={`floating-cart-bar fixed z-50 transition-all duration-300 ease-out right-3.5 sm:right-6 left-auto w-auto max-w-fit ${
          isVisible && !isEffectiveDrawerOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-8 scale-90 pointer-events-none invisible"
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
          className={`bg-[#5B21F5] text-white rounded-full p-1.5 pl-2 pr-2 sm:p-2 sm:pl-2.5 sm:pr-2.5 shadow-xl shadow-[#5B21F5]/35 border border-white/20 inline-flex items-center justify-between gap-2 sm:gap-3 transition-all cursor-pointer select-none active:scale-[0.97] hover:shadow-2xl hover:shadow-[#5B21F5]/50 ${
            isBumping && isDesktop ? "cart-bar-bump" : ""
          }`}
        >
          {/* 1. LEFT: Small, rounded product thumbnail */}
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white flex items-center justify-center p-0.5 overflow-hidden flex-shrink-0 shadow-xs border border-white/30">
            {latestItem?.img ? (
              <img
                src={latestItem.img}
                alt={latestItem.name}
                className="w-full h-full object-cover rounded-full"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs">
                {latestItem?.emoji || "🛍️"}
              </div>
            )}
          </div>

          {/* 2. CENTER: "View cart" (1st line) + "X items" (2nd line) */}
          <div className="flex flex-col text-left min-w-0 pr-0.5">
            <span className="text-white font-extrabold font-display text-[11.5px] sm:text-xs tracking-tight leading-tight whitespace-nowrap">
              View cart
            </span>
            <span className="text-white/85 text-[9.5px] sm:text-[10.5px] font-semibold leading-tight whitespace-nowrap mt-0.5">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
          </div>

          {/* 3. RIGHT: Circular button containing right-facing arrow */}
          <div
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#3B11B8]/60 hover:bg-[#3B11B8]/80 text-white flex items-center justify-center flex-shrink-0 shadow-inner transition-transform active:scale-95 border border-white/10"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white"
            >
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
