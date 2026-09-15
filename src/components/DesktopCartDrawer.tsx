import React, { useState, useEffect } from "react";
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
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 220);
  };

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const freeDeliveryThreshold = 199;
  const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - totalPrice);
  const freeDeliveryProgress = Math.min(100, (totalPrice / freeDeliveryThreshold) * 100);
  const deliveryFee = totalPrice >= freeDeliveryThreshold || totalPrice === 0 ? 0 : 40;
  const platformFee = totalPrice > 0 ? 6 : 0;
  const grandTotal = totalPrice + deliveryFee + platformFee;

  return (
    <>
      {/* Subtle backdrop overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Floating Drawer Card anchored at bottom-right (matching reference frames 13–23) */}
      <div
        className={`fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-50 w-[380px] sm:w-[420px] max-w-[calc(100vw-24px)] max-h-[85vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-purple-950/25 border border-[#E4E0F5] flex flex-col overflow-hidden ${
          isClosing ? "animate-drawer-collapse" : "animate-drawer-expand"
        }`}
        role="dialog"
        aria-label="Shopping Cart Drawer"
      >
        {/* ─── Drawer Header ─── */}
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
                <span className="text-[10.5px] sm:text-xs font-bold bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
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
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:bg-[#E4E0F5] text-[#7C6FA0] hover:text-[#1A1A2E] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 text-sm font-bold active:scale-90"
            aria-label="Close cart drawer"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* ─── Free Delivery Banner ─── */}
        <div className="px-4 py-2.5 bg-[#F5F3FF] border-b border-[#EDE9FE] flex-shrink-0">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#1A1A2E] mb-1">
            <span className="flex items-center gap-1.5">
              <span>{amountForFreeDelivery > 0 ? "🛵" : "🎉"}</span>
              {amountForFreeDelivery > 0 ? (
                <span>
                  Add <strong className="text-[#5B21F5]">₹{amountForFreeDelivery}</strong> for{" "}
                  <span className="text-[#16A34A]">FREE Delivery</span>
                </span>
              ) : (
                <span className="text-[#16A34A]">FREE Delivery Unlocked!</span>
              )}
            </span>
            <span className="text-[#5B21F5] text-[10px]">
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
                className="py-2.5 flex items-center justify-between gap-3 transition-colors hover:bg-slate-50/50 rounded-xl px-1"
              >
                {/* Thumbnail & Name */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl border border-[#E4E0F5] overflow-hidden bg-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-sm">{item.emoji || "🛍️"}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1A1A2E] truncate leading-tight">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-[#7C6FA0] mt-0.5 leading-none">
                      {item.unit || item.weight || (item.shop ? `Store: ${item.shop}` : "1 unit")}
                    </p>
                    <p className="text-xs font-black text-[#5B21F5] mt-1 leading-none">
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
                    aria-label={`Decrease ${item.name}`}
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
                    aria-label={`Increase ${item.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ─── Bill Summary & Checkout Button ─── */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-[#FAF9FF] border-t border-[#E4E0F5] flex-shrink-0 space-y-2.5">
            {/* Price lines */}
            <div className="space-y-1 text-[11px] text-[#524B66]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A2E]">₹{totalPrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-semibold text-[#1A1A2E]">
                  {deliveryFee === 0 ? (
                    <span className="text-[#16A34A] font-bold">FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#EDE9FE] text-xs font-extrabold text-[#1A1A2E]">
                <span>Total Amount</span>
                <span className="text-[#5B21F5] text-sm">₹{grandTotal}</span>
              </div>
            </div>

            {/* Primary Proceed to Checkout CTA */}
            <button
              type="button"
              onClick={() => {
                handleClose();
                onProceedToCheckout();
              }}
              className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-2xl shadow-lg shadow-[#5B21F5]/25 transition-all text-xs sm:text-sm flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <span>Proceed to Checkout</span>
                <span>→</span>
              </div>
              <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs font-black">
                ₹{grandTotal}
              </span>
            </button>

            {/* Secondary: View Full Cart Page */}
            <button
              type="button"
              onClick={() => {
                handleClose();
                onViewFullCart();
              }}
              className="w-full text-center text-[11px] font-bold text-[#5B21F5] hover:text-[#4A17D4] transition-colors py-1 cursor-pointer"
            >
              Open Full Cart Page & Bill Breakdown
            </button>
          </div>
        )}
      </div>
    </>
  );
}
