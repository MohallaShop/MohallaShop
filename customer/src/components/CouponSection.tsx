import React, { useState } from "react";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountType: "flat" | "percent" | "free_delivery";
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  badge?: string;
  expiryText?: string;
}

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: "MOHALLA50",
    title: "FLAT ₹50 OFF",
    description: "Save ₹50 on groceries & daily essentials",
    discountType: "flat",
    discountValue: 50,
    minOrder: 199,
    badge: "RECOMMENDED",
    expiryText: "Valid today",
  },
  {
    code: "MOHALLA20",
    title: "20% OFF UP TO ₹80",
    description: "Get 20% discount on orders above ₹149",
    discountType: "percent",
    discountValue: 20,
    minOrder: 149,
    maxDiscount: 80,
    badge: "POPULAR",
    expiryText: "Super Saver",
  },
  {
    code: "FREEDEL",
    title: "FREE DELIVERY",
    description: "Enjoy zero delivery partner fee on this order",
    discountType: "free_delivery",
    discountValue: 40,
    minOrder: 0,
    badge: "ZERO FEE",
    expiryText: "Instant 10-15 min",
  },
  {
    code: "SUPER100",
    title: "FLAT ₹100 OFF",
    description: "Mega savings of ₹100 on orders above ₹499",
    discountType: "flat",
    discountValue: 100,
    minOrder: 499,
    badge: "MEGA SAVER",
    expiryText: "Special Offer",
  },
];

export function calculateCouponDiscount(
  coupon: Coupon | null,
  cartTotal: number,
  deliveryFee: number
): number {
  if (!coupon) return 0;
  if (cartTotal < coupon.minOrder) return 0;

  if (coupon.discountType === "flat") {
    return Math.min(cartTotal, coupon.discountValue);
  }
  if (coupon.discountType === "percent") {
    const calculated = Math.round((cartTotal * coupon.discountValue) / 100);
    return Math.min(coupon.maxDiscount || Infinity, calculated);
  }
  if (coupon.discountType === "free_delivery") {
    return deliveryFee;
  }
  return 0;
}

interface CouponSectionProps {
  appliedCoupon: Coupon | null;
  onApplyCoupon: (coupon: Coupon) => void;
  onRemoveCoupon: () => void;
  cartTotal: number;
  deliveryFee: number;
}

export default function CouponSection({
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  cartTotal,
  deliveryFee,
}: CouponSectionProps) {
  const [inputCode, setInputCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showAllCoupons, setShowAllCoupons] = useState(false);

  const handleApplyCode = (codeToApply?: string) => {
    setErrorMsg("");
    const code = (codeToApply || inputCode).trim().toUpperCase();
    if (!code) {
      setErrorMsg("Please enter a coupon code");
      return;
    }

    const found = AVAILABLE_COUPONS.find(
      (c) => c.code.toUpperCase() === code
    );

    if (!found) {
      setErrorMsg(`"${code}" is invalid. Try MOHALLA50 or FREEDEL`);
      return;
    }

    if (cartTotal < found.minOrder) {
      setErrorMsg(
        `Add items worth ₹${found.minOrder - cartTotal} more to apply ${found.code}`
      );
      return;
    }

    onApplyCoupon(found);
    setInputCode("");
    setShowAllCoupons(false);
  };

  // If a coupon is applied: Show sleek applied success card
  if (appliedCoupon) {
    const discount = calculateCouponDiscount(appliedCoupon, cartTotal, deliveryFee);
    return (
      <div className="couponsection__container-001 animate-fade-in">
        <div className="couponsection__layout-001">
          <div className="couponsection__layout-002">
            <div className="couponsection__layout-003">
              🎉
            </div>
            <div className="couponsection__container-002">
              <div className="couponsection__layout-004">
                <span className="couponsection__text-001">
                  {appliedCoupon.code}
                </span>
                <span className="couponsection__text-002">
                  Applied!
                </span>
              </div>
              <p className="couponsection__copy-001">
                {appliedCoupon.discountType === "free_delivery"
                  ? "Free delivery unlocked on this order!"
                  : `You're saving ₹${discount} with this coupon!`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemoveCoupon}
            className="couponsection__danger-button-001"
            title="Remove applied coupon"
          >
            Remove
          </button>
        </div>
      </div>
    );
  }

  // Default State: Apply Coupon Input + Popular Offers
  return (
    <div className="couponsection__card-001">
      {/* Header */}
      <div className="couponsection__layout-005">
        <div className="couponsection__layout-006">
          <span className="couponsection__text-003">
            🎟️
          </span>
          <div className="couponsection__container-002">
            <h3 className="couponsection__heading-001">
              Apply Coupons
            </h3>
            <p className="couponsection__copy-002">
              Avail promo codes & instant discounts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAllCoupons(!showAllCoupons)}
          className="couponsection__action-button-001"
        >
          <span>{showAllCoupons ? "Hide offers" : "View all (4)"}</span>
          <span className="couponsection__text-004">{showAllCoupons ? "▲" : "▼"}</span>
        </button>
      </div>

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleApplyCode();
        }}
        className="couponsection__form-001"
      >
        <div className="couponsection__container-003">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => {
              setInputCode(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Enter coupon code (e.g. MOHALLA50)"
            className="couponsection__form-field-001"
          />
        </div>

        <button
          type="submit"
          disabled={!inputCode.trim()}
          className="couponsection__action-button-002"
        >
          APPLY
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <div className="couponsection__layout-007 animate-fade-in">
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Pills (When collapsed) */}
      {!showAllCoupons && (
        <div className="couponsection__layout-008 no-scrollbar">
          {AVAILABLE_COUPONS.slice(0, 3).map((coupon) => {
            const isEligible = cartTotal >= coupon.minOrder;
            return (
              <button
                key={coupon.code}
                type="button"
                onClick={() => handleApplyCode(coupon.code)}
                className={`couponsection__action-button-003 ${
                  isEligible
                    ? "couponsection__action-button-004"
                    : "couponsection__action-button-005"
                }`}
                title={
                  isEligible
                    ? `Click to apply ${coupon.code}`
                    : `Add ₹${coupon.minOrder - cartTotal} more to unlock`
                }
              >
                <span className="couponsection__text-005">{coupon.code}</span>
                <span className="couponsection__text-006 py-0.2">
                  {coupon.badge}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Expanded Coupons List (When user clicks 'View all') */}
      {showAllCoupons && (
        <div className="couponsection__container-004 animate-fade-in">
          {AVAILABLE_COUPONS.map((coupon) => {
            const isEligible = cartTotal >= coupon.minOrder;
            const diff = coupon.minOrder - cartTotal;
            return (
              <div
                key={coupon.code}
                className={`couponsection__layout-009 ${
                  isEligible
                    ? "couponsection__container-005"
                    : "couponsection__container-006"
                }`}
              >
                <div className="couponsection__container-007">
                  <div className="couponsection__layout-004">
                    <span className="couponsection__text-007">
                      {coupon.code}
                    </span>
                    <span className="couponsection__text-008 py-0.2">
                      {coupon.title}
                    </span>
                  </div>
                  <p className="couponsection__copy-003">
                    {coupon.description}
                  </p>
                  {!isEligible && (
                    <p className="couponsection__copy-004">
                      Add ₹{diff} more to unlock this coupon
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isEligible}
                  onClick={() => handleApplyCode(coupon.code)}
                  className={`couponsection__action-button-006 ${
                    isEligible
                      ? "couponsection__action-button-007"
                      : "couponsection__action-button-008"
                  }`}
                >
                  APPLY
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
