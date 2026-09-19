import { useState, useEffect, useRef } from "react";
import type { CartItem } from "@/types";
import CartIcon from "./CartIcon";
import useScrollDirection from "@/hooks/useScrollDirection";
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
  isMobile: isMobileProp,
}: Props) {
  const isNavVisible = useScrollDirection(18);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isBumping, setIsBumping] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const prevTotalItemsRef = useRef(totalItems);

  // Smooth slide-in (0 -> 1) and slide-out (-> 0) state
  const [shouldRender, setShouldRender] = useState(totalItems > 0 && !isDismissed);
  const [isVisible, setIsVisible] = useState(totalItems > 0 && !isDismissed);

  // Detect mobile width fallback (< 768px is mobile)
  const isMobile = isMobileProp ?? (typeof window !== "undefined" ? window.innerWidth < 768 : false);

  // Manage smooth slide-in when cart goes from 0 -> 1, and smooth slide-out when becoming empty
  useEffect(() => {
    if (totalItems > 0 && !isDismissed) {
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
  }, [totalItems, isDismissed]);

  // If totalItems increases (user added another item), auto-reappear & trigger live bump without re-sliding in
  useEffect(() => {
    if (totalItems > prevTotalItemsRef.current) {
      setIsDismissed(false);
      setIsBumping(true);
      const t = setTimeout(() => setIsBumping(false), 380);
      prevTotalItemsRef.current = totalItems;
      return () => clearTimeout(t);
    }
    prevTotalItemsRef.current = totalItems;
  }, [totalItems]);

  const isEffectiveDrawerOpen = isDrawerOpen && totalItems > 0;

  if (!shouldRender || !cartItems.length) return null;

  // Show up to 2 overlapping thumbnails on mobile, 3 on desktop, plus +N badge
  const preview = cartItems.slice(0, isMobile ? 2 : 3);
  const remainingCount = cartItems.length - preview.length;

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDrawerOpen(false);
    setIsDismissed(true);
  };

  const handleBarClick = () => {
    if (isMobile) {
      // MOBILE-SPECIFIC RULE: Direct 1-tap navigation to Cart Page
      onViewCart();
    } else {
      // DESKTOP: Expandable preview panel near floating bar
      setIsDrawerOpen((prev) => !prev);
    }
  };

  return (
    <>
      {/* ─── DESKTOP CART PREVIEW PANEL (Anchored directly above the bottom-right floating bar) ─── */}
      {!isMobile && (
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

      {/* ─── FLOATING VIEW CART BAR (Desktop: Bottom-Right | Mobile: Compact Bottom) ─── */}
      <div
        id="floating-cart-anchor"
        className={`floating-cart-bar fixed z-40 transition-all duration-350 ease-out ${
          // Desktop: bottom-right corner with safe padding
          // Mobile: centered bottom bar above BottomNavBar
          isMobile
            ? `left-3 right-3 max-w-lg mx-auto ${
                isNavVisible
                  ? "bottom-[66px] sm:bottom-[72px]"
                  : "bottom-3"
              }`
            : "right-6 bottom-6 left-auto w-auto max-w-md min-w-[340px]"
        } ${
          isVisible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-8 pointer-events-none"
        }`}
        style={{
          paddingBottom: isMobile
            ? "max(0.25rem, env(safe-area-inset-bottom, 0px))"
            : "0px",
        }}
      >
        {/* Floating Pill Card (Matching Reference Image 5 & MohallaMart Purple Theme) */}
        <div
          onClick={handleBarClick}
          className={`bg-[#5B21F5] text-white rounded-2xl sm:rounded-full p-2.5 sm:px-4 sm:py-2.5 shadow-2xl shadow-[#5B21F5]/40 border border-white/20 flex items-center justify-between gap-2.5 sm:gap-3.5 transition-all cursor-pointer select-none ${
            isBumping ? "cart-bar-bump" : ""
          }`}
        >
          {/* Left: Overlapping Circular Thumbnails + Price & Item Count */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              handleBarClick();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleBarClick();
              }
            }}
            aria-label={`Shopping cart bar with ${totalItems} items for ₹${totalPrice}. Tap to ${
              isMobile ? "view cart" : "toggle cart preview"
            }`}
            className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 cursor-pointer"
          >
            {/* Circular Product Thumbnails (Image 5 Style) */}
            <div className="flex -space-x-2 flex-shrink-0">
              {preview.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-[#5B21F5] overflow-hidden bg-white flex-shrink-0 shadow-xs"
                >
                  {item.img ? (
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs">
                      {item.emoji || "🛍️"}
                    </div>
                  )}
                </div>
              ))}
              {remainingCount > 0 && (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-[#5B21F5] bg-white/30 backdrop-blur-xs flex items-center justify-center text-white text-[9.5px] sm:text-[10.5px] font-black flex-shrink-0">
                  +{remainingCount}
                </div>
              )}
            </div>

            {/* Price & Items Info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 leading-tight">
                <span
                  key={`price-${totalPrice}`}
                  className="font-display font-black text-sm sm:text-base text-white tracking-tight animate-badge-pop"
                >
                  ₹{totalPrice}
                </span>
                <span
                  key={`count-${totalItems}`}
                  className="text-white/90 text-[10.5px] sm:text-xs font-semibold animate-badge-pop"
                >
                  • {totalItems} {totalItems === 1 ? "Item" : "Items"}
                </span>
              </div>
              <div className="text-white/80 text-[10px] sm:text-xs font-medium truncate mt-0.5">
                {preview.map((i) => i.name.split(" ")[0]).join(", ")}
                {remainingCount > 0 ? ` +${remainingCount} more` : ""}
              </div>
            </div>
          </div>

          {/* Right: [ View Cart > ] and [ X ] Close Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* White View Cart Pill Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleBarClick();
              }}
              className="bg-white text-[#5B21F5] hover:bg-[#EDE9FE] active:bg-[#DDD6FE] font-bold text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-xs flex items-center gap-1.5 transition-transform active:scale-95 whitespace-nowrap cursor-pointer select-none"
              aria-label={`View cart with ${totalItems} ${totalItems === 1 ? "Item" : "Items"} for ₹${totalPrice}`}
            >
              <CartIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5B21F5] flex-shrink-0" />
              <span className="font-display">View Cart</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#5B21F5] flex-shrink-0"
              >
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Circular Close / Dismiss (X) Button */}
            <button
              type="button"
              onClick={handleDismiss}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center transition-[transform,background-color] cursor-pointer border border-white/20 flex-shrink-0"
              aria-label="Dismiss cart bar"
              title="Dismiss cart bar"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-3.5 h-3.5 sm:w-4 sm:h-4"
              >
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
