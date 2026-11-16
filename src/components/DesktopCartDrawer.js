import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from "react";
import CartIcon from "./CartIcon";
export default function DesktopCartDrawer({ isOpen, onClose, cartItems, totalItems, totalPrice, onAdd, onRemove, onProceedToCheckout, onViewFullCart, }) {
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
        if (!isOpen)
            return;
        const onKeyDown = (e) => {
            if (e.key === "Escape")
                handleClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, handleClose]);
    // Lock background scroll when drawer is open
    useEffect(() => {
        if (!isOpen)
            return;
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [isOpen]);
    if (!isOpen)
        return null;
    const freeDeliveryThreshold = 199;
    const isFreeDelivery = totalPrice >= freeDeliveryThreshold;
    const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - totalPrice);
    const freeDeliveryProgress = Math.min(100, (totalPrice / freeDeliveryThreshold) * 100);
    const deliveryFee = isFreeDelivery || totalPrice === 0 ? 0 : 40;
    const grandTotal = totalPrice + deliveryFee;
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "desktopcartdrawer__overlay-001", onClick: handleClose, "aria-hidden": "true" }), _jsxs("div", { className: `desktopcartdrawer__card-001 ${isClosing ? "animate-drawer-collapse" : "animate-drawer-expand"}`, role: "dialog", "aria-label": "Shopping Cart Preview", children: [_jsxs("div", { className: "desktopcartdrawer__layout-001", children: [_jsxs("div", { className: "desktopcartdrawer__layout-002", children: [_jsx("div", { className: "desktopcartdrawer__layout-003", children: _jsx(CartIcon, { className: "desktopcartdrawer__carticon-001 drop-shadow-2xs" }) }), _jsxs("div", { className: "desktopcartdrawer__container-001", children: [_jsxs("div", { className: "desktopcartdrawer__layout-004", children: [_jsx("h2", { className: "desktopcartdrawer__heading-001", children: "Your Cart" }), _jsx("span", { className: "desktopcartdrawer__status-badge-001", children: totalItems })] }), _jsx("p", { className: "desktopcartdrawer__copy-001", children: "Delivered in 10\u201315 minutes" })] })] }), _jsx("button", { type: "button", onClick: handleClose, className: "desktopcartdrawer__action-button-001", "aria-label": "Close cart preview", title: "Close", children: "\u2715" })] }), _jsx("div", { className: "desktopcartdrawer__container-002", children: isFreeDelivery ? (_jsxs("div", { className: "desktopcartdrawer__layout-005", children: [_jsxs("span", { className: "desktopcartdrawer__text-001", children: [_jsx("span", { className: "desktopcartdrawer__status-badge-002", children: "\u2713" }), _jsx("span", { className: "desktopcartdrawer__text-002", children: "ELIGIBLE FOR FREE DELIVERY" })] }), _jsx("span", { className: "desktopcartdrawer__text-003", children: "\uD83D\uDE9A" })] })) : (_jsxs("div", { className: "desktopcartdrawer__container-003", children: [_jsxs("div", { className: "desktopcartdrawer__layout-006", children: [_jsxs("span", { className: "desktopcartdrawer__text-004", children: [_jsx("span", { children: "\uD83D\uDEF5" }), _jsxs("span", { children: ["Add ", _jsxs("strong", { className: "desktopcartdrawer__strong-001", children: ["\u20B9", amountForFreeDelivery] }), " for", " ", _jsx("span", { className: "desktopcartdrawer__text-005", children: "FREE Delivery" })] })] }), _jsxs("span", { className: "desktopcartdrawer__text-006", children: ["\u20B9", totalPrice, "/\u20B9", freeDeliveryThreshold] })] }), _jsx("div", { className: "desktopcartdrawer__pill-001", children: _jsx("div", { className: "desktopcartdrawer__pill-002", style: { width: `${freeDeliveryProgress}%` } }) })] })) }), _jsx("div", { className: "desktopcartdrawer__container-004", children: cartItems.length === 0 ? (_jsxs("div", { className: "desktopcartdrawer__container-005", children: [_jsx("div", { className: "desktopcartdrawer__layout-007", children: "\uD83D\uDECD\uFE0F" }), _jsx("p", { className: "desktopcartdrawer__copy-002", children: "Cart is empty" }), _jsx("p", { className: "desktopcartdrawer__copy-003", children: "Add essentials to checkout" })] })) : (cartItems.map((item) => (_jsxs("div", { className: "desktopcartdrawer__layout-008", children: [_jsxs("div", { className: "desktopcartdrawer__layout-009", children: [_jsx("div", { className: "desktopcartdrawer__layout-010", children: item.img ? (_jsx("img", { src: item.img, alt: item.name, className: "desktopcartdrawer__image-001", loading: "lazy" })) : (_jsx("span", { className: "desktopcartdrawer__text-007", children: item.emoji || "🛍️" })) }), _jsxs("div", { className: "desktopcartdrawer__container-006", children: [_jsx("p", { className: "desktopcartdrawer__copy-004", children: item.shop ? item.shop : "DAILY ESSENTIAL" }), _jsx("p", { className: "desktopcartdrawer__copy-005", children: item.name }), (item.unit || item.selectedColor || item.selectedSize) && (_jsx("p", { className: "desktopcartdrawer__copy-006", children: [item.selectedSize || item.unit, item.selectedColor].filter(Boolean).join(" • ") })), _jsxs("p", { className: "desktopcartdrawer__copy-007", children: ["\u20B9", item.price * item.qty] })] })] }), _jsxs("div", { className: "desktopcartdrawer__layout-011", children: [_jsx("button", { type: "button", onClick: () => onRemove(item.name), className: "desktopcartdrawer__action-button-002", "aria-label": `Decrease quantity of ${item.name}`, children: "\u2212" }), _jsx("span", { className: "desktopcartdrawer__text-008", children: item.qty }), _jsx("button", { type: "button", onClick: () => onAdd(item), className: "desktopcartdrawer__action-button-003", "aria-label": `Increase quantity of ${item.name}`, children: "+" })] })] }, item.name)))) }), cartItems.length > 0 && (_jsxs("div", { className: "desktopcartdrawer__container-007", children: [_jsxs("div", { className: "desktopcartdrawer__layout-012", children: [_jsx("span", { className: "desktopcartdrawer__text-009", children: "Subtotal" }), _jsxs("span", { className: "desktopcartdrawer__text-010", children: ["\u20B9", totalPrice] })] }), _jsxs("button", { type: "button", onClick: () => {
                                    handleClose();
                                    onProceedToCheckout();
                                }, className: "desktopcartdrawer__action-button-004", children: [_jsx("span", { className: "desktopcartdrawer__text-011", children: "Proceed to Checkout" }), _jsxs("div", { className: "desktopcartdrawer__layout-013", children: [_jsxs("span", { children: ["\u20B9", grandTotal] }), _jsx("span", { className: "desktopcartdrawer__text-012", children: "\u203A" })] })] })] }))] })] }));
}
