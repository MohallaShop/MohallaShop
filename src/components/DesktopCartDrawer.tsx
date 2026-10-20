import React, { useState, useEffect, useCallback } from "react";
import type { CartItem } from "@/types";
import CartIcon from "./CartIcon";

type DesktopCartDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
  onProceedToCheckout: () => void;
  onViewFullCart: () => void;
};

export default function DesktopCartDrawer({
  isOpen,
  onClose,
  cartItems,
  totalItems,
  totalPrice,
  onAdd,
  onRemove,
  onProceedToCheckout,
  onViewFullCart,
}: DesktopCartDrawerProps) {
  const [isClosing, setIsClosing] = useState(false);

  // Close with reverse animation
  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 220);
  }, [onClose]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  // Lock background scroll when drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const freeDeliveryThreshold = 199;
  const isFreeDelivery = totalPrice >= freeDeliveryThreshold;
  const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - totalPrice);
  const freeDeliveryProgress = Math.min(100, (totalPrice / freeDeliveryThreshold) * 100);
  const deliveryFee = isFreeDelivery || totalPrice === 0 ? 0 : 40;
  const grandTotal = totalPrice + deliveryFee;

  return (
    <>
      {/* Backdrop overlay window */}
      <div
        className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Cart Window anchored comfortably at bottom-right with rich shadow */}
      <div
        className={`fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-55 w-[390px] sm:w-[430px] max-w-[calc(100vw-32px)] max-h-[88vh] bg-white rounded-3xl shadow-2xl shadow-purple-950/40 border border-[#E4E0F5] flex flex-col overflow-hidden select-none ${
          isClosing ? "animate-drawer-collapse" : "animate-drawer-expand"
        }`}
        role="dialog"
        aria-label="Shopping Cart Preview"
      >
        {/* ─── Header: [🛍️ Your Cart (N)] and [✕ Close] ─── */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#F0EEFF] bg-[#FAF9FF] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#5B21F5] text-white flex items-center justify-center shadow-xs flex-shrink-0">
              <CartIcon className="w-4 h-4 text-white drop-shadow-2xs" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-sm sm:text-base text-[#1A1A2E] leading-tight">
                  Your Cart
                </h2>
                <span className="text-[11px] font-extrabold bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full">
                  {totalItems}
                </span>
              </div>
              <p className="text-[10.5px] text-[#7C6FA0] mt-0.5 leading-none">
                Delivered in 10–15 minutes
              </p>
            </div>
          </div>

          {/* Close button: triggers smooth reverse collapse */}
          <button
            type="button"
            onClick={handleClose}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#5B21F5] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 text-sm font-bold active:scale-90"
            aria-label="Close cart preview"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* ─── Free Delivery Status Banner (Reference Image 2 & 4 Style) ─── */}
        <div className="px-4 py-2.5 bg-[#F5F3FF] border-b border-[#EDE9FE] flex-shrink-0">
          {isFreeDelivery ? (
            <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">
                  ✓
                </span>
                <span className="tracking-wide uppercase text-[11px]">ELIGIBLE FOR FREE DELIVERY</span>
              </span>
              <span className="text-sm">🚚</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#1A1A2E]">
                <span className="flex items-center gap-1 text-[#5B21F5]">
                  <span>🛵</span>
                  <span>
                    Add <strong className="text-[#5B21F5]">₹{amountForFreeDelivery}</strong> for{" "}
                    <span className="text-[#16A34A]">FREE Delivery</span>
                  </span>
                </span>
                <span className="text-[#7C6FA0] text-[10px]">
                  ₹{totalPrice}/₹{freeDeliveryThreshold}
                </span>
              </div>
              <div className="w-full bg-[#E8E4F8] h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] rounded-full transition-all duration-300"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ─── Scrollable Items List ─── */}
        <div className="flex-1 overflow-y-auto px-4 py-2.5 divide-y divide-[#F0EEFF] space-y-1">
          {cartItems.length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#F0EEFF] text-[#5B21F5] flex items-center justify-center mx-auto mb-2 text-xl">
                🛍️
              </div>
              <p className="text-xs font-bold text-[#1A1A2E]">Cart is empty</p>
              <p className="text-[11px] text-[#7C6FA0] mt-0.5">Add essentials to checkout</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.name}
                className="py-2.5 flex items-center justify-between gap-3 transition-colors hover:bg-slate-50/60 rounded-xl px-1"
              >
                {/* Product Image & Details */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl border border-[#E4E0F5] overflow-hidden bg-white flex items-center justify-center flex-shrink-0 shadow-2xs p-0.5">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-base">{item.emoji || "🛍️"}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.5px] font-bold text-[#7C6FA0] uppercase tracking-wider leading-none truncate">
                      {item.shop ? item.shop : "DAILY ESSENTIAL"}
                    </p>
                    <p className="text-xs font-bold text-[#1A1A2E] truncate mt-0.5 leading-tight">
                      {item.name}
                    </p>
                    <p className="text-xs font-black text-[#5B21F5] mt-0.5 leading-none">
                      ₹{item.price * item.qty}
                    </p>
                  </div>
                </div>

                {/* Stepper Controls */}
                <div className="flex items-center gap-1.5 bg-[#F0EEFF] border border-[#E4E0F5] rounded-xl p-0.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => onRemove(item.name)}
                    className="w-6 h-6 rounded-lg bg-white text-[#5B21F5] hover:bg-[#5B21F5] hover:text-white flex items-center justify-center text-xs font-bold shadow-2xs transition-all active:scale-90 cursor-pointer"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>
                  <span className="text-xs font-bold text-[#1A1A2E] w-5 text-center select-none">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    className="w-6 h-6 rounded-lg bg-[#5B21F5] text-white hover:bg-[#4A17D4] flex items-center justify-center text-xs font-bold shadow-2xs transition-all active:scale-90 cursor-pointer"
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ─── Cart Summary & Checkout Action (Reference Image 2 & 4 Style) ─── */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-[#FAF9FF] border-t border-[#E4E0F5] flex-shrink-0 space-y-2.5">
            {/* Subtotal line */}
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-[#7C6FA0] font-medium">Subtotal</span>
              <span className="font-display font-black text-sm text-[#1A1A2E]">₹{totalPrice}</span>
            </div>

            {/* Primary Action Button: Proceed to Checkout */}
            <button
              type="button"
              onClick={() => {
                handleClose();
                onProceedToCheckout();
              }}
              className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-[#5B21F5]/25 transition-all text-xs sm:text-sm flex items-center justify-between cursor-pointer"
            >
              <span className="font-display">Proceed to Checkout</span>
              <div className="flex items-center gap-1.5 font-black">
                <span>₹{grandTotal}</span>
                <span className="text-xs">›</span>
              </div>
            </button>

            {/* Secondary: View Full Cart Page */}
            <button
              type="button"
              onClick={() => {
                handleClose();
                onViewFullCart();
              }}
              className="w-full text-center text-[11px] font-bold text-[#5B21F5] hover:text-[#4A17D4] transition-colors py-0.5 cursor-pointer"
            >
              View Detailed Cart & Delivery Options
            </button>
          </div>
        )}
      </div>
    </>
  );
}
