import { useState, useEffect, useRef } from "react";
import type { CartItem } from "@/types";
import CartIcon from "./CartIcon";
import useScrollDirection from "@/hooks/useScrollDirection";

type Props = {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  onViewCart: () => void;
  onOpenDesktopDrawer?: () => void;
  isMobile?: boolean;
};

export default function CartBar({
  cartItems,
  totalItems,
  totalPrice,
  onViewCart,
  onOpenDesktopDrawer,
  isMobile = false,
}: Props) {
  const isNavVisible = useScrollDirection(18);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isBumping, setIsBumping] = useState(false);
  const prevTotalItemsRef = useRef(totalItems);
  const bumpTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Micro-interaction reaction when items or total price updates
  useEffect(() => {
    if (totalItems > prevTotalItemsRef.current) {
      setIsDismissed(false);
      setIsBumping(true);
      if (bumpTimeoutRef.current) clearTimeout(bumpTimeoutRef.current);
      bumpTimeoutRef.current = setTimeout(() => setIsBumping(false), 380);
    } else if (totalItems !== prevTotalItemsRef.current) {
      setIsBumping(true);
      if (bumpTimeoutRef.current) clearTimeout(bumpTimeoutRef.current);
      bumpTimeoutRef.current = setTimeout(() => setIsBumping(false), 380);
    }
    prevTotalItemsRef.current = totalItems;
    return () => {
      if (bumpTimeoutRef.current) clearTimeout(bumpTimeoutRef.current);
    };
  }, [totalItems, totalPrice]);

  if (!totalItems || !cartItems.length || isDismissed) return null;

  // Show up to 3 thumbnails on tablet/desktop, 2 on mobile
  const preview = cartItems.slice(0, 3);
  const remainingCount = cartItems.length - preview.length;

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissed(true);
  };

  const handleViewCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // MOBILE: Open existing mobile Cart page
    // DESKTOP: Open Desktop Cart Drawer smoothly
    if (isMobile) {
      onViewCart();
    } else if (onOpenDesktopDrawer) {
      onOpenDesktopDrawer();
    } else {
      onViewCart();
    }
  };

  return (
    <div
      id="floating-cart-bar"
      className={`fixed left-0 right-0 z-40 p-2 sm:p-3 pointer-events-none transition-all duration-300 ease-in-out ${
        isNavVisible ? "bottom-[60px] sm:bottom-[66px]" : "bottom-2 sm:bottom-3"
      }`}
      style={{
        paddingBottom: "max(0.25rem, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="max-w-xl sm:max-w-2xl mx-auto pointer-events-auto">
        {/* Moderate rounded-rectangle shape matching Search Bar style — with subtle reactive bump on add */}
        <div
          onClick={handleViewCartClick}
          className={`bg-[#5B21F5] text-white rounded-xl sm:rounded-2xl p-2.5 sm:px-4 sm:py-3 shadow-xl shadow-[#5B21F5]/35 border border-white/15 flex items-center justify-between gap-2 sm:gap-3.5 transition-all cursor-pointer ${
            isBumping ? "animate-cart-bump shadow-2xl shadow-[#5B21F5]/55" : ""
          }`}
        >
          {/* Left: Product Thumbnails + Price & Items + Subtitle */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            {/* Product thumbnails (gracefully adaptive) */}
            <div className="flex -space-x-1.5 sm:-space-x-2 flex-shrink-0">
              {preview.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 border-[#5B21F5] overflow-hidden bg-white flex-shrink-0 shadow-2xs transition-transform ${
                    isBumping && idx === 0 ? "scale-105" : ""
                  } ${idx >= 2 ? "hidden sm:block" : ""}`}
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
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 border-[#5B21F5] bg-white/25 flex items-center justify-center text-white text-[9px] sm:text-[10px] font-black flex-shrink-0">
                  +{remainingCount}
                </div>
              )}
            </div>

            {/* Price & Items Info with reactive micro-animations */}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 leading-tight">
                <span
                  className={`font-display font-black text-sm sm:text-base text-white tracking-tight inline-block ${
                    isBumping ? "animate-price-bump" : ""
                  }`}
                >
                  ₹{totalPrice}
                </span>
                <span
                  className={`text-white/80 text-[10px] sm:text-xs font-semibold inline-block ${
                    isBumping ? "animate-badge-pop text-white" : ""
                  }`}
                >
                  • {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>
              <div className="text-white/85 text-[10.5px] sm:text-xs font-medium truncate mt-0.5">
                {preview.map((i) => i.name.split(" ")[0]).join(", ")}
                {remainingCount > 0 ? ` +${remainingCount} more` : ""}
              </div>
            </div>
          </div>

          {/* Right: [ View Cart ] [ X ] */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* View Cart Button */}
            <button
              type="button"
              onClick={handleViewCartClick}
              className="bg-white text-[#5B21F5] hover:bg-[#EDE9FE] active:bg-[#DDD6FE] font-bold text-xs sm:text-sm px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl shadow-xs flex items-center gap-1.5 transition-transform active:scale-95 whitespace-nowrap cursor-pointer select-none"
              aria-label={`View cart with ${totalItems} items for ₹${totalPrice}`}
            >
              <CartIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5B21F5] flex-shrink-0" />
              <span className="font-display">View Cart</span>
              <span className="text-xs sm:text-sm leading-none font-bold">→</span>
            </button>

            {/* Close / Dismiss (X) Button */}
            <button
              type="button"
              onClick={handleDismiss}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/15 hover:bg-white/25 active:scale-90 text-white/90 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 flex-shrink-0"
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
    </div>
  );
}
