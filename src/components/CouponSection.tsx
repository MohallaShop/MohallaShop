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
      <div className="bg-gradient-to-r from-[#F0FDF4] to-[#ECFDF5] border border-[#86EFAC] rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-xs relative overflow-hidden transition-all animate-fade-in">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex items-center justify-center text-lg flex-shrink-0 shadow-2xs">
              🎉
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-[#15803D] text-xs sm:text-sm tracking-wide font-mono bg-white px-2 py-0.5 rounded-md border border-[#86EFAC] shadow-2xs">
                  {appliedCoupon.code}
                </span>
                <span className="text-[11px] font-bold text-[#16A34A]">
                  Applied!
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#166534] font-medium mt-0.5">
                {appliedCoupon.discountType === "free_delivery"
                  ? "Free delivery unlocked on this order!"
                  : `You're saving ₹${discount} with this coupon!`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemoveCoupon}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer flex-shrink-0 shadow-2xs active:scale-95"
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
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E4E0F5] p-3.5 sm:p-5 shadow-xs transition-all space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[#FAF9FF] border border-[#E4E0F5] flex items-center justify-center text-sm shadow-2xs shrink-0">
            🎟️
          </span>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-[#1A1A2E] tracking-tight truncate">
              Apply Coupons
            </h3>
            <p className="text-[10px] sm:text-[11px] text-[#7C6FA0] truncate">
              Avail promo codes & instant discounts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAllCoupons(!showAllCoupons)}
          className="text-[11px] sm:text-xs font-bold text-[#5B21F5] hover:text-[#4A17D4] transition-colors cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap bg-[#EDE9FE]/50 hover:bg-[#EDE9FE] px-2 py-1 rounded-lg"
        >
          <span>{showAllCoupons ? "Hide offers" : "View all (4)"}</span>
          <span className="text-[10px] leading-none">{showAllCoupons ? "▲" : "▼"}</span>
        </button>
      </div>

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleApplyCode();
        }}
        className="relative flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => {
              setInputCode(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Enter coupon code (e.g. MOHALLA50)"
            className="w-full bg-[#FAF9FF] border border-[#D4CEF2] focus:border-[#5B21F5] focus:bg-white focus:outline-none rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#1A1A2E] placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-[#9E93BE] transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={!inputCode.trim()}
          className="bg-[#5B21F5] disabled:bg-[#D4CEF2] hover:bg-[#4A17D4] text-white font-extrabold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm shadow-[#5B21F5]/20 active:scale-95 flex-shrink-0"
        >
          APPLY
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-rose-600 font-semibold bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-lg animate-fade-in">
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Pills (When collapsed) */}
      {!showAllCoupons && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
          {AVAILABLE_COUPONS.slice(0, 3).map((coupon) => {
            const isEligible = cartTotal >= coupon.minOrder;
            return (
              <button
                key={coupon.code}
                type="button"
                onClick={() => handleApplyCode(coupon.code)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer shadow-2xs active:scale-95 ${
                  isEligible
                    ? "bg-[#FAF9FF] hover:bg-[#F0EEFF] text-[#5B21F5] border-[#D4CEF2]"
                    : "bg-gray-50 text-gray-400 border-gray-200 opacity-70"
                }`}
                title={
                  isEligible
                    ? `Click to apply ${coupon.code}`
                    : `Add ₹${coupon.minOrder - cartTotal} more to unlock`
                }
              >
                <span className="font-mono">{coupon.code}</span>
                <span className="text-[9.5px] bg-[#EDE9FE] text-[#5B21F5] px-1 py-0.2 rounded font-black">
                  {coupon.badge}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Expanded Coupons List (When user clicks 'View all') */}
      {showAllCoupons && (
        <div className="pt-2 space-y-2 border-t border-[#F0EEFF] animate-fade-in">
          {AVAILABLE_COUPONS.map((coupon) => {
            const isEligible = cartTotal >= coupon.minOrder;
            const diff = coupon.minOrder - cartTotal;
            return (
              <div
                key={coupon.code}
                className={`p-2.5 sm:p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  isEligible
                    ? "bg-[#FAF9FF] border-[#E4E0F5] hover:border-[#5B21F5]"
                    : "bg-gray-50/70 border-gray-200/80"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-xs text-[#1A1A2E] bg-white px-2 py-0.5 rounded border border-[#E4E0F5] shadow-2xs">
                      {coupon.code}
                    </span>
                    <span className="text-[9.5px] font-bold bg-[#DCFCE7] text-[#15803D] px-1.5 py-0.2 rounded">
                      {coupon.title}
                    </span>
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] text-[#524B66] mt-1 line-clamp-1">
                    {coupon.description}
                  </p>
                  {!isEligible && (
                    <p className="text-[10px] text-amber-600 font-semibold mt-0.5">
                      Add ₹{diff} more to unlock this coupon
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isEligible}
                  onClick={() => handleApplyCode(coupon.code)}
                  className={`text-xs font-black px-3 py-1.5 rounded-lg transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                    isEligible
                      ? "bg-[#5B21F5] hover:bg-[#4A17D4] text-white active:scale-95"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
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
