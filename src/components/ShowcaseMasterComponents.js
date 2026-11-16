import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
/**
 * MasterProductCard — EXACT 1:1 implementation matching the All/Home feed (2nd reference image)
 */
export const MasterProductCard = ({ item, qty, onAdd, onRemove, hideShopPill = false, isGrid = false, isExtraDesktopOnly = false, isFav = false, onToggleFav, onSelectProduct, className = "", }) => {
    const [internalFav, setInternalFav] = useState(false);
    const activeFav = onToggleFav ? isFav : internalFav;
    const handleFav = (e) => {
        e.stopPropagation();
        if (onToggleFav) {
            onToggleFav(item.name, e);
        }
        else {
            setInternalFav((prev) => !prev);
        }
    };
    const theme = getProductTheme(item.name);
    const displayOldPrice = item.old ||
        (item.oldPrice
            ? typeof item.oldPrice === "number"
                ? `₹${item.oldPrice}`
                : item.oldPrice
            : undefined);
    const handleProductOpen = (e) => {
        if (e.target.closest("button"))
            return;
        if (!onSelectProduct)
            return;
        onSelectProduct({
            name: item.name,
            price: item.price,
            mrp: typeof item.oldPrice === "number" ? item.oldPrice : item.price,
            old: item.old,
            off: item.off,
            emoji: item.emoji || "🛍️",
            shop: item.shop || "Daily Needs Store",
            img: item.img,
            qty: item.weight || item.unit || "1 pack",
        });
    };
    return (_jsxs("div", { onClick: handleProductOpen, className: isGrid
            ? `${isExtraDesktopOnly ? "showcasemastercomponents__container-001" : "showcasemastercomponents__layout-001"} showcasemastercomponents__card-001 hover-lift ${className} ${onSelectProduct ? "showcasemastercomponents__container-002" : ""}`
            : `showcasemastercomponents__card-002 hover-lift ${className} ${onSelectProduct ? "showcasemastercomponents__container-002" : ""}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "showcasemastercomponents__container-003", children: [item.off && (_jsx("span", { className: "showcasemastercomponents__text-001", children: item.off })), _jsx("button", { type: "button", onClick: handleFav, className: "showcasemastercomponents__danger-button-001", title: "Add to wishlist", children: activeFav ? "❤️" : "♡" }), _jsx("img", { src: item.img, alt: item.name, className: "showcasemastercomponents__image-001", loading: "lazy", onError: (e) => {
                                    e.currentTarget.style.display = "none";
                                    const p = e.currentTarget.parentElement;
                                    if (p && !p.querySelector(".fallback-emoji")) {
                                        const s = document.createElement("span");
                                        s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                                        s.innerText = item.emoji || "🛍️";
                                        p.appendChild(s);
                                    }
                                } }), !hideShopPill && item.shop && (_jsx(ShopInfoPill, { shopName: item.shop, dist: item.dist }))] }), _jsx("div", { className: "showcasemastercomponents__container-004", children: item.name }), (item.weight || item.unit) && (_jsx("div", { className: "showcasemastercomponents__container-005", children: item.weight || item.unit })), _jsxs("div", { className: "showcasemastercomponents__layout-002", children: [_jsxs("span", { className: "showcasemastercomponents__text-002", children: ["\u20B9", item.price] }), displayOldPrice && (_jsx("span", { className: "showcasemastercomponents__text-003", children: displayOldPrice }))] })] }), _jsx("div", { className: "showcasemastercomponents__container-006", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "showcasemastercomponents__addtocartbutton-001", onAdd: (e) => onAdd({
                        name: item.name,
                        price: item.price,
                        shop: item.shop || "MohallShop",
                        emoji: item.emoji || "🛍️",
                        img: item.img,
                        unit: item.weight || item.unit,
                    }, e), onRemove: () => onRemove(item.name) }) })] }));
};
/**
 * MasterShopCard — EXACT 1:1 implementation matching the All/Home feed (2nd reference image)
 */
export const MasterShopCard = ({ shop, onSelectShop, isFav = false, onToggleFav, className = "", }) => {
    const [internalFav, setInternalFav] = useState(false);
    const activeFav = onToggleFav ? isFav : internalFav;
    const handleFav = (e) => {
        e.stopPropagation();
        if (onToggleFav) {
            onToggleFav(shop.name, e);
        }
        else {
            setInternalFav((prev) => !prev);
        }
    };
    const shopImg = shop.img || shop.image_url || "/images/1542838132-92c53300491e.jpg";
    const displayDist = shop.dist ? shop.dist.split("·")[0].trim() : "0.4 km";
    const displayRating = shop.rating || "4.8";
    const displayReviews = shop.reviews || 180;
    const deliveryText = shop.freeDeliveryText ||
        `Free delivery above ${shop.min || (shop.name.includes("Fresh") ? "₹79" : "₹99")}`;
    return (_jsxs("div", { onClick: () => onSelectShop && onSelectShop(shop), className: `showcasemastercomponents__card-003 hover-lift ${className}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "showcasemastercomponents__container-007", children: [shop.time && (_jsx("div", { className: "showcasemastercomponents__pill-001 py-0.2", children: shop.time })), _jsx("button", { type: "button", onClick: handleFav, className: "showcasemastercomponents__action-button-001", title: "Wishlist shop", children: activeFav ? "❤️" : "🤍" }), shop.tag && (_jsx("div", { className: "showcasemastercomponents__pill-002 py-0.2", children: shop.tag })), _jsx("img", { src: shopImg, alt: shop.name, className: "showcasemastercomponents__image-002", loading: "lazy", onError: (e) => {
                                    e.currentTarget.src = "/images/1655522060985-6769176edff7.jpg";
                                } })] }), _jsx("div", { className: "showcasemastercomponents__container-008", children: shop.name }), _jsxs("div", { className: "showcasemastercomponents__layout-003", children: [_jsx("span", { className: "showcasemastercomponents__text-004", children: "\u2605" }), _jsxs("span", { children: [displayRating, " (", displayReviews, ")"] }), _jsx("span", { className: "showcasemastercomponents__text-005", children: "\u00B7" }), _jsx("span", { className: "showcasemastercomponents__text-006", children: displayDist }), _jsx("span", { className: "showcasemastercomponents__status-badge-001 py-0.1", children: "Open" })] }), _jsxs("div", { className: "showcasemastercomponents__container-009", children: ["\uD83D\uDEF5 ", deliveryText.startsWith("Free") ? deliveryText : `Free delivery above ${deliveryText}`] })] }), _jsxs("button", { type: "button", onClick: (e) => {
                    e.stopPropagation();
                    if (onSelectShop)
                        onSelectShop(shop);
                }, className: "showcasemastercomponents__action-button-002", children: [_jsx("span", { children: "View Shop" }), _jsx("span", { children: "\u2192" })] })] }));
};
/**
 * MasterSectionHeader — EXACT 1:1 section header from reference
 */
export const MasterSectionHeader = ({ title, subtitle, icon, onSeeAll, seeAllText = "See all", onScrollLeft, onScrollRight, showScrollButtons = true, }) => {
    return (_jsxs("div", { className: "showcasemastercomponents__layout-004", children: [_jsxs("div", { className: "showcasemastercomponents__layout-005", children: [icon && (_jsx("div", { className: "showcasemastercomponents__layout-006", children: icon })), _jsxs("div", { children: [_jsx("h3", { className: "showcasemastercomponents__heading-001", children: title }), subtitle && (_jsx("p", { className: "showcasemastercomponents__copy-001", children: subtitle }))] })] }), _jsxs("div", { className: "showcasemastercomponents__layout-005", children: [showScrollButtons && onScrollLeft && onScrollRight && (_jsxs("div", { className: "showcasemastercomponents__container-010", children: [_jsx("button", { type: "button", onClick: onScrollLeft, "aria-label": "Scroll left", className: "showcasemastercomponents__action-button-003", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "showcasemastercomponents__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: onScrollRight, "aria-label": "Scroll right", className: "showcasemastercomponents__action-button-003", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "showcasemastercomponents__icon-001", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] })), onSeeAll && (_jsxs("button", { type: "button", onClick: onSeeAll, className: "showcasemastercomponents__action-button-004", children: [_jsx("span", { children: seeAllText }), _jsx("span", { children: "\u2192" })] }))] })] }));
};
/**
 * MasterProductCarousel — Horizontal carousel of master product cards matching the All feed
 */
export const MasterProductCarousel = ({ title, subtitle, icon, items, cartItems, onAdd, onRemove, onSeeAll, hideShopPill = false, favorites = [], onToggleFav, wrapperBox = false, }) => {
    const scrollRef = useRef(null);
    const scroll = (direction) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({
                left: direction === "right" ? 320 : -320,
                behavior: "smooth",
            });
        }
    };
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    const content = (_jsxs(_Fragment, { children: [_jsx(MasterSectionHeader, { title: title, subtitle: subtitle, icon: icon, onSeeAll: onSeeAll, onScrollLeft: () => scroll("left"), onScrollRight: () => scroll("right") }), _jsx("div", { ref: scrollRef, className: "showcasemastercomponents__layout-007", style: { scrollbarWidth: "none" }, children: items.map((item, idx) => (_jsx(MasterProductCard, { item: item, qty: getQty(item.name), onAdd: onAdd, onRemove: onRemove, hideShopPill: hideShopPill, isFav: favorites.includes(item.name), onToggleFav: onToggleFav }, `${item.name}-${idx}`))) })] }));
    if (wrapperBox) {
        return (_jsx("div", { className: "showcasemastercomponents__card-004", children: content }));
    }
    return _jsx("div", { children: content });
};
/**
 * MasterShopCarousel — Horizontal carousel of master shop cards matching the All feed
 */
export const MasterShopCarousel = ({ title, subtitle, icon, shops, onSelectShop, onSeeAll, favorites = [], onToggleFav, }) => {
    const scrollRef = useRef(null);
    const scroll = (direction) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({
                left: direction === "right" ? 320 : -320,
                behavior: "smooth",
            });
        }
    };
    return (_jsxs("div", { children: [_jsx(MasterSectionHeader, { title: title, subtitle: subtitle, icon: icon, onSeeAll: onSeeAll, onScrollLeft: () => scroll("left"), onScrollRight: () => scroll("right") }), _jsx("div", { ref: scrollRef, className: "showcasemastercomponents__layout-007", style: { scrollbarWidth: "none" }, children: shops.map((shop, idx) => (_jsx(MasterShopCard, { shop: shop, onSelectShop: onSelectShop, isFav: favorites.includes(shop.name), onToggleFav: onToggleFav }, `${shop.name}-${idx}`))) })] }));
};
