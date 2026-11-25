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
        className="desktopcartdrawer__overlay-001"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Cart Window anchored comfortably at bottom-right with rich shadow */}
      <div
        className={`desktopcartdrawer__card-001 ${
          isClosing ? "animate-drawer-collapse" : "animate-drawer-expand"
        }`}
        role="dialog"
        aria-label="Shopping Cart Preview"
      >
        {/* ─── Header: [🛍️ Your Cart (N)] and [✕ Close] ─── */}
        <div className="desktopcartdrawer__layout-001">
          <div className="desktopcartdrawer__layout-002">
            <div className="desktopcartdrawer__layout-003">
              <CartIcon className="desktopcartdrawer__carticon-001 drop-shadow-2xs" />
            </div>
            <div className="desktopcartdrawer__container-001">
              <div className="desktopcartdrawer__layout-004">
                <h2 className="desktopcartdrawer__heading-001">
                  Your Cart
                </h2>
                <span className="desktopcartdrawer__status-badge-001">
                  {totalItems}
                </span>
              </div>
              <p className="desktopcartdrawer__copy-001">
                Delivered in 10–15 minutes
              </p>
            </div>
          </div>

          {/* Close button: triggers smooth reverse collapse */}
          <button
            type="button"
            onClick={handleClose}
            className="desktopcartdrawer__action-button-001"
            aria-label="Close cart preview"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* ─── Free Delivery Status Banner (Reference Image 2 & 4 Style) ─── */}
        <div className="desktopcartdrawer__container-002">
          {isFreeDelivery ? (
            <div className="desktopcartdrawer__layout-005">
              <span className="desktopcartdrawer__text-001">
                <span className="desktopcartdrawer__status-badge-002">
                  ✓
                </span>
                <span className="desktopcartdrawer__text-002">ELIGIBLE FOR FREE DELIVERY</span>
              </span>
              <span className="desktopcartdrawer__text-003">🚚</span>
            </div>
          ) : (
            <div className="desktopcartdrawer__container-003">
              <div className="desktopcartdrawer__layout-006">
                <span className="desktopcartdrawer__text-004">
                  <span>🛵</span>
                  <span>
                    Add <strong className="desktopcartdrawer__strong-001">₹{amountForFreeDelivery}</strong> for{" "}
                    <span className="desktopcartdrawer__text-005">FREE Delivery</span>
                  </span>
                </span>
                <span className="desktopcartdrawer__text-006">
                  ₹{totalPrice}/₹{freeDeliveryThreshold}
                </span>
              </div>
              <div className="desktopcartdrawer__pill-001">
                <div
                  className="desktopcartdrawer__pill-002"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ─── Scrollable Items List ─── */}
        <div className="desktopcartdrawer__container-004">
          {cartItems.length === 0 ? (
            <div className="desktopcartdrawer__container-005">
              <div className="desktopcartdrawer__layout-007">
                🛍️
              </div>
              <p className="desktopcartdrawer__copy-002">Cart is empty</p>
              <p className="desktopcartdrawer__copy-003">Add essentials to checkout</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.name}
                className="desktopcartdrawer__layout-008"
              >
                {/* Product Image & Details */}
                <div className="desktopcartdrawer__layout-009">
                  <div className="desktopcartdrawer__layout-010">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        className="desktopcartdrawer__image-001"
                        loading="lazy"
                      />
                    ) : (
                      <span className="desktopcartdrawer__text-007">{item.emoji || "🛍️"}</span>
                    )}
                  </div>
                  <div className="desktopcartdrawer__container-006">
                    <p className="desktopcartdrawer__copy-004">
                      {item.shop ? item.shop : "DAILY ESSENTIAL"}
                    </p>
                    <p className="desktopcartdrawer__copy-005">
                      {item.name}
                    </p>
                    {(item.unit || item.selectedColor || item.selectedSize) && (
                      <p className="desktopcartdrawer__copy-006">
                        {[item.selectedSize || item.unit, item.selectedColor].filter(Boolean).join(" • ")}
                      </p>
                    )}
                    <p className="desktopcartdrawer__copy-007">
                      ₹{item.price * item.qty}
                    </p>
                  </div>
                </div>

                {/* Stepper Controls */}
                <div className="desktopcartdrawer__layout-011">
                  <button
                    type="button"
                    onClick={() => onRemove(item.name)}
                    className="desktopcartdrawer__action-button-002"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>
                  <span className="desktopcartdrawer__text-008">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    className="desktopcartdrawer__action-button-003"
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
          <div className="desktopcartdrawer__container-007">
            {/* Subtotal line */}
            <div className="desktopcartdrawer__layout-012">
              <span className="desktopcartdrawer__text-009">Subtotal</span>
              <span className="desktopcartdrawer__text-010">₹{totalPrice}</span>
            </div>

            {/* Primary Action Button: Proceed to Checkout */}
            <button
              type="button"
              onClick={() => {
                handleClose();
                onProceedToCheckout();
              }}
              className="desktopcartdrawer__action-button-004"
            >
              <span className="desktopcartdrawer__text-011">Proceed to Checkout</span>
              <div className="desktopcartdrawer__layout-013">
                <span>₹{grandTotal}</span>
                <span className="desktopcartdrawer__text-012">›</span>
              </div>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
