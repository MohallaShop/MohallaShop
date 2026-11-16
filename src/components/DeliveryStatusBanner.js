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
    return (_jsxs("div", { onClick: handleCardClick, className: `deliverystatusbanner__container-001 animate-slide-up ${className}`, style: {
            background: "radial-gradient(circle at 92% 50%, rgba(216, 196, 255, 0.35) 0%, rgba(243, 237, 255, 0.18) 45%, transparent 70%), linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 50%, #FFFFFF 100%)",
            boxShadow: "0 4px 16px -4px rgba(108, 43, 217, 0.08), 0 1px 4px -1px rgba(108, 43, 217, 0.03)",
        }, children: [onClose && (_jsx("button", { type: "button", onClick: (e) => {
                    e.stopPropagation();
                    onClose();
                }, className: "deliverystatusbanner__action-button-001", title: "Deselect shop", "aria-label": "Close shop card", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", className: "deliverystatusbanner__icon-001", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) })), _jsx("div", { className: "deliverystatusbanner__layout-001", children: _jsxs("div", { className: "deliverystatusbanner__layout-002", children: [_jsx("div", { className: "deliverystatusbanner__container-002", children: !imageFailed && rawImage ? (_jsx("img", { src: rawImage, alt: shop.name, onError: () => setImageFailed(true), className: "deliverystatusbanner__image-001" })) : (_jsx("div", { className: "deliverystatusbanner__layout-003", children: "\uD83C\uDFEA" })) }), _jsxs("div", { className: "deliverystatusbanner__container-003", children: [_jsx("h2", { className: "deliverystatusbanner__heading-001", children: shop.name }), _jsxs("div", { className: "deliverystatusbanner__layout-004", children: [_jsxs("span", { className: "deliverystatusbanner__text-001", children: ["\uD83D\uDCCD ", distance, " \u00B7 ", locationArea] }), _jsx("span", { className: "deliverystatusbanner__text-002", children: "\u2022" }), _jsxs("span", { className: "deliverystatusbanner__text-003", children: [_jsx("span", { children: "\u26A1" }), _jsx("span", { children: deliveryTime })] })] })] })] }) })] }));
}
// Backwards compatibility alias
export { DeliveryStatusBanner as ShopCard };
