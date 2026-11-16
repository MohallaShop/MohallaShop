import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export default function DeliveryStatusBanner({ shop, onClose, onShopDetail, className = "", }) {
    const [imageFailed, setImageFailed] = useState(false);
    if (!shop)
        return null;
    // 1. Dynamic Shop Profile Image: inspect shop profile image fields
    const rawImage = shop.profileImage ||
        shop.shopImage ||
        shop.image ||
        shop.img ||
        shop.image_url ||
        shop.logo;
    // 2. Distance and Location Area
    const distParts = (shop.dist || shop.distance || "0.3 km · Civil Lines").split("·");
    const distance = distParts[0]?.trim() || "0.3 km";
    const locationArea = distParts[1]?.trim() ||
        (shop.address ? shop.address.split(",")?.[0]?.trim() : "Civil Lines");
    // 5. Delivery Time
    const deliveryTime = shop.time || shop.delivery_time || "15–25 min";
    const handleCardClick = () => {
        if (onShopDetail) {
            onShopDetail(shop);
        }
    };
    return (_jsxs("div", { onClick: handleCardClick, className: `relative w-full rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-2 sm:p-3 mb-2 sm:mb-2.5 transition-all duration-200 cursor-pointer group select-none overflow-hidden animate-slide-up shadow-2xs hover:shadow-md ${className}`, style: {
            background: "radial-gradient(circle at 92% 50%, rgba(216, 196, 255, 0.35) 0%, rgba(243, 237, 255, 0.18) 45%, transparent 70%), linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 50%, #FFFFFF 100%)",
            boxShadow: "0 4px 16px -4px rgba(108, 43, 217, 0.08), 0 1px 4px -1px rgba(108, 43, 217, 0.03)",
        }, children: [onClose && (_jsx("button", { type: "button", onClick: (e) => {
                    e.stopPropagation();
                    onClose();
                }, className: "absolute top-2 right-2 sm:top-3 sm:right-3 z-20 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FAF5FF]/90 hover:bg-white border border-[#E8DFFF] flex items-center justify-center text-[#6B6580] hover:text-[#171329] transition-all cursor-pointer shadow-2xs active:scale-90", title: "Deselect shop", "aria-label": "Close shop card", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", className: "w-2.5 h-2.5 sm:w-3 sm:h-3", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) })), _jsx("div", { className: "flex items-center justify-between gap-2.5 sm:gap-3.5 pr-6 sm:pr-8", children: _jsxs("div", { className: "flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1", children: [_jsx("div", { className: "relative flex-shrink-0", children: !imageFailed && rawImage ? (_jsx("img", { src: rawImage, alt: shop.name, onError: () => setImageFailed(true), className: "w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-[#E8DFFF] shadow-2xs transition-transform duration-200 group-hover:scale-[1.03]" })) : (_jsx("div", { className: "w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E8DFFF] bg-[#FAF5FF] flex items-center justify-center text-lg text-[#6C2BD9] flex-shrink-0 shadow-2xs", children: "\uD83C\uDFEA" })) }), _jsxs("div", { className: "min-w-0 flex-1 text-left", children: [_jsx("h2", { className: "font-display font-black text-xs sm:text-sm text-[#171329] tracking-tight truncate leading-tight group-hover:text-[#6C2BD9] transition-colors", children: shop.name }), _jsxs("div", { className: "flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#6B6580] mt-0.5 truncate leading-tight", children: [_jsxs("span", { className: "font-medium text-[#4B4366]", children: ["\uD83D\uDCCD ", distance, " \u00B7 ", locationArea] }), _jsx("span", { className: "text-[#D8D0E8] font-light", children: "\u2022" }), _jsxs("span", { className: "text-[#16A34A] font-extrabold flex items-center gap-0.5", children: [_jsx("span", { children: "\u26A1" }), _jsx("span", { children: deliveryTime })] })] })] })] }) })] }));
}
// Backwards compatibility alias
export { DeliveryStatusBanner as ShopCard };
