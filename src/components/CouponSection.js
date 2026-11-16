import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export const AVAILABLE_COUPONS = [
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
export function calculateCouponDiscount(coupon, cartTotal, deliveryFee) {
    if (!coupon)
        return 0;
    if (cartTotal < coupon.minOrder)
        return 0;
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
export default function CouponSection({ appliedCoupon, onApplyCoupon, onRemoveCoupon, cartTotal, deliveryFee, }) {
    const [inputCode, setInputCode] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [showAllCoupons, setShowAllCoupons] = useState(false);
    const handleApplyCode = (codeToApply) => {
        setErrorMsg("");
        const code = (codeToApply || inputCode).trim().toUpperCase();
        if (!code) {
            setErrorMsg("Please enter a coupon code");
            return;
        }
        const found = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === code);
        if (!found) {
            setErrorMsg(`"${code}" is invalid. Try MOHALLA50 or FREEDEL`);
            return;
        }
        if (cartTotal < found.minOrder) {
            setErrorMsg(`Add items worth ₹${found.minOrder - cartTotal} more to apply ${found.code}`);
            return;
        }
        onApplyCoupon(found);
        setInputCode("");
        setShowAllCoupons(false);
    };
    // If a coupon is applied: Show sleek applied success card
    if (appliedCoupon) {
        const discount = calculateCouponDiscount(appliedCoupon, cartTotal, deliveryFee);
        return (_jsx("div", { className: "couponsection__container-001 animate-fade-in", children: _jsxs("div", { className: "couponsection__layout-001", children: [_jsxs("div", { className: "couponsection__layout-002", children: [_jsx("div", { className: "couponsection__layout-003", children: "\uD83C\uDF89" }), _jsxs("div", { className: "couponsection__container-002", children: [_jsxs("div", { className: "couponsection__layout-004", children: [_jsx("span", { className: "couponsection__text-001", children: appliedCoupon.code }), _jsx("span", { className: "couponsection__text-002", children: "Applied!" })] }), _jsx("p", { className: "couponsection__copy-001", children: appliedCoupon.discountType === "free_delivery"
                                            ? "Free delivery unlocked on this order!"
                                            : `You're saving ₹${discount} with this coupon!` })] })] }), _jsx("button", { type: "button", onClick: onRemoveCoupon, className: "couponsection__danger-button-001", title: "Remove applied coupon", children: "Remove" })] }) }));
    }
    // Default State: Apply Coupon Input + Popular Offers
    return (_jsxs("div", { className: "couponsection__card-001", children: [_jsxs("div", { className: "couponsection__layout-005", children: [_jsxs("div", { className: "couponsection__layout-006", children: [_jsx("span", { className: "couponsection__text-003", children: "\uD83C\uDF9F\uFE0F" }), _jsxs("div", { className: "couponsection__container-002", children: [_jsx("h3", { className: "couponsection__heading-001", children: "Apply Coupons" }), _jsx("p", { className: "couponsection__copy-002", children: "Avail promo codes & instant discounts" })] })] }), _jsxs("button", { type: "button", onClick: () => setShowAllCoupons(!showAllCoupons), className: "couponsection__action-button-001", children: [_jsx("span", { children: showAllCoupons ? "Hide offers" : "View all (4)" }), _jsx("span", { className: "couponsection__text-004", children: showAllCoupons ? "▲" : "▼" })] })] }), _jsxs("form", { onSubmit: (e) => {
                    e.preventDefault();
                    handleApplyCode();
                }, className: "couponsection__form-001", children: [_jsx("div", { className: "couponsection__container-003", children: _jsx("input", { type: "text", value: inputCode, onChange: (e) => {
                                setInputCode(e.target.value.toUpperCase());
                                if (errorMsg)
                                    setErrorMsg("");
                            }, placeholder: "Enter coupon code (e.g. MOHALLA50)", className: "couponsection__form-field-001" }) }), _jsx("button", { type: "submit", disabled: !inputCode.trim(), className: "couponsection__action-button-002", children: "APPLY" })] }), errorMsg && (_jsxs("div", { className: "couponsection__layout-007 animate-fade-in", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errorMsg })] })), !showAllCoupons && (_jsx("div", { className: "couponsection__layout-008 no-scrollbar", children: AVAILABLE_COUPONS.slice(0, 3).map((coupon) => {
                    const isEligible = cartTotal >= coupon.minOrder;
                    return (_jsxs("button", { type: "button", onClick: () => handleApplyCode(coupon.code), className: `couponsection__action-button-003 ${isEligible
                            ? "couponsection__action-button-004"
                            : "couponsection__action-button-005"}`, title: isEligible
                            ? `Click to apply ${coupon.code}`
                            : `Add ₹${coupon.minOrder - cartTotal} more to unlock`, children: [_jsx("span", { className: "couponsection__text-005", children: coupon.code }), _jsx("span", { className: "couponsection__text-006 py-0.2", children: coupon.badge })] }, coupon.code));
                }) })), showAllCoupons && (_jsx("div", { className: "couponsection__container-004 animate-fade-in", children: AVAILABLE_COUPONS.map((coupon) => {
                    const isEligible = cartTotal >= coupon.minOrder;
                    const diff = coupon.minOrder - cartTotal;
                    return (_jsxs("div", { className: `couponsection__layout-009 ${isEligible
                            ? "couponsection__container-005"
                            : "couponsection__container-006"}`, children: [_jsxs("div", { className: "couponsection__container-007", children: [_jsxs("div", { className: "couponsection__layout-004", children: [_jsx("span", { className: "couponsection__text-007", children: coupon.code }), _jsx("span", { className: "couponsection__text-008 py-0.2", children: coupon.title })] }), _jsx("p", { className: "couponsection__copy-003", children: coupon.description }), !isEligible && (_jsxs("p", { className: "couponsection__copy-004", children: ["Add \u20B9", diff, " more to unlock this coupon"] }))] }), _jsx("button", { type: "button", disabled: !isEligible, onClick: () => handleApplyCode(coupon.code), className: `couponsection__action-button-006 ${isEligible
                                    ? "couponsection__action-button-007"
                                    : "couponsection__action-button-008"}`, children: "APPLY" })] }, coupon.code));
                }) }))] }));
}
