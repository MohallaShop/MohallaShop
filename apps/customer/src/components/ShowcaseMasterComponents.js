import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
/**
 * MasterProductCard — EXACT 1:1 implementation matching the All/Home feed (2nd reference image)
 */
export const MasterProductCard = ({ item, qty, onAdd, onRemove, hideShopPill = false, isGrid = false, isExtraDesktopOnly = false, isFav = false, onToggleFav, className = "", }) => {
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
    return (_jsxs("div", { className: isGrid
            ? `${isExtraDesktopOnly ? "hidden sm:flex" : "flex"} w-full flex-col justify-between bg-white rounded-2xl border border-slate-100 hover:border-[#6C2BD9]/40 p-1.5 sm:p-2 md:p-2.5 hover-lift shadow-2xs group transition-all ${className}`
            : `w-[128px] sm:w-[145px] md:w-[155px] lg:w-[165px] xl:w-[175px] flex-shrink-0 snap-start flex flex-col justify-between bg-white rounded-2xl border border-slate-100 hover:border-[#6C2BD9]/40 p-1.5 sm:p-2 hover-lift shadow-2xs group transition-all ${className}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "relative rounded-xl overflow-hidden aspect-square bg-[#FAF8FF] mb-1 sm:mb-1.5 border border-black/5", children: [item.off && (_jsx("span", { className: "absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded leading-none shadow-xs", children: item.off })), _jsx("button", { type: "button", onClick: handleFav, className: "absolute top-1 right-1 z-10 w-5 h-5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer", title: "Add to wishlist", children: activeFav ? "❤️" : "♡" }), _jsx("img", { src: item.img, alt: item.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200", loading: "lazy", onError: (e) => {
                                    e.currentTarget.style.display = "none";
                                    const p = e.currentTarget.parentElement;
                                    if (p && !p.querySelector(".fallback-emoji")) {
                                        const s = document.createElement("span");
                                        s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                                        s.innerText = item.emoji || "🛍️";
                                        p.appendChild(s);
                                    }
                                } }), !hideShopPill && item.shop && (_jsx(ShopInfoPill, { shopName: item.shop, dist: item.dist }))] }), _jsx("div", { className: "font-bold text-[#171329] text-[10px] sm:text-[11.5px] lg:text-[12px] leading-tight truncate px-0.5", children: item.name }), (item.weight || item.unit) && (_jsx("div", { className: "text-[8px] sm:text-[9px] text-[#6B6580] leading-none mt-0.5 px-0.5 truncate", children: item.weight || item.unit })), _jsxs("div", { className: "flex items-baseline gap-1 mt-0.5 mb-1.5 px-0.5", children: [_jsxs("span", { className: "text-[11px] sm:text-[12px] lg:text-[13px] font-black text-[#171329]", children: ["\u20B9", item.price] }), displayOldPrice && (_jsx("span", { className: "text-[8px] sm:text-[9px] text-gray-400 line-through font-medium", children: displayOldPrice }))] })] }), _jsx("div", { className: "w-full", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "h-6.5 sm:h-7.5 text-[9.5px] sm:text-[10.5px] px-1 font-bold rounded-lg sm:rounded-xl", onAdd: (e) => onAdd({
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
    return (_jsxs("div", { onClick: () => onSelectShop && onSelectShop(shop), className: `w-[150px] sm:w-[175px] md:w-[195px] lg:w-[210px] flex-shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border border-[#E8DFFF] hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs cursor-pointer group hover-lift transition-all ${className}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "relative h-18 sm:h-22 md:h-24 rounded-lg sm:rounded-xl overflow-hidden mb-1.5 sm:mb-2 bg-[#F8F5FF]", children: [shop.time && (_jsx("div", { className: "absolute top-1.5 left-1.5 z-10 bg-white/95 backdrop-blur-xs text-[8px] sm:text-[9px] font-extrabold text-[#171329] px-1.5 py-0.2 rounded-full shadow-2xs border border-[#E8DFFF] leading-tight", children: shop.time })), _jsx("button", { type: "button", onClick: handleFav, className: "absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-xs flex items-center justify-center text-[10px] text-white cursor-pointer transition-transform active:scale-90", title: "Wishlist shop", children: activeFav ? "❤️" : "🤍" }), shop.tag && (_jsx("div", { className: "absolute bottom-1.5 left-1.5 z-10 bg-black/50 backdrop-blur-xs text-[7.5px] sm:text-[8px] font-bold text-white px-1.5 py-0.2 rounded-full leading-none", children: shop.tag })), _jsx("img", { src: shopImg, alt: shop.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300", loading: "lazy", onError: (e) => {
                                    e.currentTarget.src = "/images/1655522060985-6769176edff7.jpg";
                                } })] }), _jsx("div", { className: "font-display font-extrabold text-[#171329] text-[11px] sm:text-xs md:text-sm leading-tight truncate", children: shop.name }), _jsxs("div", { className: "flex items-center gap-1 text-[8px] sm:text-[9px] text-[#6C2BD9] font-bold mt-0.5 sm:mt-1", children: [_jsx("span", { className: "text-amber-500 text-[9px] sm:text-[10px]", children: "\u2605" }), _jsxs("span", { children: [displayRating, " (", displayReviews, ")"] }), _jsx("span", { className: "text-gray-300", children: "\u00B7" }), _jsx("span", { className: "text-gray-500", children: displayDist }), _jsx("span", { className: "bg-[#DCFCE7] text-[#16A34A] text-[7px] sm:text-[8px] font-bold px-1.5 py-0.1 rounded-full ml-auto leading-none border border-emerald-200", children: "Open" })] }), _jsxs("div", { className: "text-[7.5px] sm:text-[8.5px] text-[#16A34A] font-semibold mt-1 truncate", children: ["\uD83D\uDEF5 ", deliveryText.startsWith("Free") ? deliveryText : `Free delivery above ${deliveryText}`] })] }), _jsxs("button", { type: "button", onClick: (e) => {
                    e.stopPropagation();
                    if (onSelectShop)
                        onSelectShop(shop);
                }, className: "w-full mt-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white py-1.5 rounded-lg text-[8.5px] sm:text-[9.5px] font-extrabold transition-colors flex items-center justify-center gap-1 cursor-pointer", children: [_jsx("span", { children: "View Shop" }), _jsx("span", { children: "\u2192" })] })] }));
};
/**
 * MasterSectionHeader — EXACT 1:1 section header from reference
 */
export const MasterSectionHeader = ({ title, subtitle, icon, onSeeAll, seeAllText = "See all", onScrollLeft, onScrollRight, showScrollButtons = true, }) => {
    return (_jsxs("div", { className: "flex items-center justify-between mb-2 sm:mb-2.5", children: [_jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2", children: [icon && (_jsx("div", { className: "w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs", children: icon })), _jsxs("div", { children: [_jsx("h3", { className: "font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight", children: title }), subtitle && (_jsx("p", { className: "text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5", children: subtitle }))] })] }), _jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2", children: [showScrollButtons && onScrollLeft && onScrollRight && (_jsxs("div", { className: "hidden sm:flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: onScrollLeft, "aria-label": "Scroll left", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: onScrollRight, "aria-label": "Scroll right", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] })), onSeeAll && (_jsxs("button", { type: "button", onClick: onSeeAll, className: "text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5 shrink-0", children: [_jsx("span", { children: seeAllText }), _jsx("span", { children: "\u2192" })] }))] })] }));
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
    const content = (_jsxs(_Fragment, { children: [_jsx(MasterSectionHeader, { title: title, subtitle: subtitle, icon: icon, onSeeAll: onSeeAll, onScrollLeft: () => scroll("left"), onScrollRight: () => scroll("right") }), _jsx("div", { ref: scrollRef, className: "flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth", style: { scrollbarWidth: "none" }, children: items.map((item, idx) => (_jsx(MasterProductCard, { item: item, qty: getQty(item.name), onAdd: onAdd, onRemove: onRemove, hideShopPill: hideShopPill, isFav: favorites.includes(item.name), onToggleFav: onToggleFav }, `${item.name}-${idx}`))) })] }));
    if (wrapperBox) {
        return (_jsx("div", { className: "bg-white border border-[#E8DFFF] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-2xs", children: content }));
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
    return (_jsxs("div", { children: [_jsx(MasterSectionHeader, { title: title, subtitle: subtitle, icon: icon, onSeeAll: onSeeAll, onScrollLeft: () => scroll("left"), onScrollRight: () => scroll("right") }), _jsx("div", { ref: scrollRef, className: "flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth", style: { scrollbarWidth: "none" }, children: shops.map((shop, idx) => (_jsx(MasterShopCard, { shop: shop, onSelectShop: onSelectShop, isFav: favorites.includes(shop.name), onToggleFav: onToggleFav }, `${shop.name}-${idx}`))) })] }));
};
