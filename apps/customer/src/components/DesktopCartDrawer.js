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
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] transition-opacity duration-200", onClick: handleClose, "aria-hidden": "true" }), _jsxs("div", { className: `fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-55 w-[390px] sm:w-[430px] max-w-[calc(100vw-32px)] max-h-[88vh] bg-white rounded-3xl shadow-2xl shadow-purple-950/40 border border-[#E4E0F5] flex flex-col overflow-hidden select-none ${isClosing ? "animate-drawer-collapse" : "animate-drawer-expand"}`, role: "dialog", "aria-label": "Shopping Cart Preview", children: [_jsxs("div", { className: "px-4 sm:px-5 py-3.5 border-b border-[#F0EEFF] bg-[#FAF9FF] flex items-center justify-between gap-3 flex-shrink-0", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "w-8 h-8 rounded-xl bg-[#5B21F5] text-white flex items-center justify-center shadow-xs flex-shrink-0", children: _jsx(CartIcon, { className: "w-4 h-4 text-white drop-shadow-2xs" }) }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h2", { className: "font-display font-black text-sm sm:text-base text-[#1A1A2E] leading-tight", children: "Your Cart" }), _jsx("span", { className: "text-[11px] font-extrabold bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full", children: totalItems })] }), _jsx("p", { className: "text-[10.5px] text-[#7C6FA0] mt-0.5 leading-none", children: "Delivered in 10\u201315 minutes" })] })] }), _jsx("button", { type: "button", onClick: handleClose, className: "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#5B21F5] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 text-sm font-bold active:scale-90", "aria-label": "Close cart preview", title: "Close", children: "\u2715" })] }), _jsx("div", { className: "px-4 py-2.5 bg-[#F5F3FF] border-b border-[#EDE9FE] flex-shrink-0", children: isFreeDelivery ? (_jsxs("div", { className: "flex items-center justify-between text-xs font-bold text-emerald-700", children: [_jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black", children: "\u2713" }), _jsx("span", { className: "tracking-wide uppercase text-[11px]", children: "ELIGIBLE FOR FREE DELIVERY" })] }), _jsx("span", { className: "text-sm", children: "\uD83D\uDE9A" })] })) : (_jsxs("div", { className: "space-y-1.5", children: [_jsxs("div", { className: "flex items-center justify-between text-[11px] font-bold text-[#1A1A2E]", children: [_jsxs("span", { className: "flex items-center gap-1 text-[#5B21F5]", children: [_jsx("span", { children: "\uD83D\uDEF5" }), _jsxs("span", { children: ["Add ", _jsxs("strong", { className: "text-[#5B21F5]", children: ["\u20B9", amountForFreeDelivery] }), " for", " ", _jsx("span", { className: "text-[#16A34A]", children: "FREE Delivery" })] })] }), _jsxs("span", { className: "text-[#7C6FA0] text-[10px]", children: ["\u20B9", totalPrice, "/\u20B9", freeDeliveryThreshold] })] }), _jsx("div", { className: "w-full bg-[#E8E4F8] h-1.5 rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] rounded-full transition-all duration-300", style: { width: `${freeDeliveryProgress}%` } }) })] })) }), _jsx("div", { className: "flex-1 overflow-y-auto px-4 py-2.5 divide-y divide-[#F0EEFF] space-y-1", children: cartItems.length === 0 ? (_jsxs("div", { className: "py-8 text-center", children: [_jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#F0EEFF] text-[#5B21F5] flex items-center justify-center mx-auto mb-2 text-xl", children: "\uD83D\uDECD\uFE0F" }), _jsx("p", { className: "text-xs font-bold text-[#1A1A2E]", children: "Cart is empty" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] mt-0.5", children: "Add essentials to checkout" })] })) : (cartItems.map((item) => (_jsxs("div", { className: "py-2.5 flex items-center justify-between gap-3 transition-colors hover:bg-slate-50/60 rounded-xl px-1", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0 flex-1", children: [_jsx("div", { className: "w-11 h-11 rounded-xl border border-[#E4E0F5] overflow-hidden bg-[#F8F7FF] flex items-center justify-center flex-shrink-0 shadow-2xs", children: item.img ? (_jsx("img", { src: item.img, alt: item.name, className: "w-full h-full object-cover", loading: "lazy" })) : (_jsx("span", { className: "text-base", children: item.emoji || "🛍️" })) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("p", { className: "text-[9.5px] font-bold text-[#7C6FA0] uppercase tracking-wider leading-none truncate", children: item.shop ? item.shop : "DAILY ESSENTIAL" }), _jsx("p", { className: "text-xs font-bold text-[#1A1A2E] truncate mt-0.5 leading-tight", children: item.name }), (item.unit || item.selectedColor || item.selectedSize) && (_jsx("p", { className: "text-[10px] font-medium text-[#7C6FA0] truncate", children: [item.selectedSize || item.unit, item.selectedColor].filter(Boolean).join(" • ") })), _jsxs("p", { className: "text-xs font-black text-[#5B21F5] mt-0.5 leading-none", children: ["\u20B9", item.price * item.qty] })] })] }), _jsxs("div", { className: "flex items-center gap-1.5 bg-[#F0EEFF] border border-[#E4E0F5] rounded-xl p-0.5 flex-shrink-0", children: [_jsx("button", { type: "button", onClick: () => onRemove(item.name), className: "w-6 h-6 rounded-lg bg-white text-[#5B21F5] hover:bg-[#5B21F5] hover:text-white flex items-center justify-center text-xs font-bold shadow-2xs transition-all active:scale-90 cursor-pointer", "aria-label": `Decrease quantity of ${item.name}`, children: "\u2212" }), _jsx("span", { className: "text-xs font-bold text-[#1A1A2E] w-5 text-center select-none", children: item.qty }), _jsx("button", { type: "button", onClick: () => onAdd(item), className: "w-6 h-6 rounded-lg bg-[#5B21F5] text-white hover:bg-[#4A17D4] flex items-center justify-center text-xs font-bold shadow-2xs transition-all active:scale-90 cursor-pointer", "aria-label": `Increase quantity of ${item.name}`, children: "+" })] })] }, item.name)))) }), cartItems.length > 0 && (_jsxs("div", { className: "p-4 bg-[#FAF9FF] border-t border-[#E4E0F5] flex-shrink-0 space-y-2.5", children: [_jsxs("div", { className: "flex items-baseline justify-between text-xs", children: [_jsx("span", { className: "text-[#7C6FA0] font-medium", children: "Subtotal" }), _jsxs("span", { className: "font-display font-black text-sm text-[#1A1A2E]", children: ["\u20B9", totalPrice] })] }), _jsxs("button", { type: "button", onClick: () => {
                                    handleClose();
                                    onProceedToCheckout();
                                }, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-[#5B21F5]/25 transition-all text-xs sm:text-sm flex items-center justify-between cursor-pointer", children: [_jsx("span", { className: "font-display", children: "Proceed to Checkout" }), _jsxs("div", { className: "flex items-center gap-1.5 font-black", children: [_jsxs("span", { children: ["\u20B9", grandTotal] }), _jsx("span", { className: "text-xs", children: "\u203A" })] })] })] }))] })] }));
}
