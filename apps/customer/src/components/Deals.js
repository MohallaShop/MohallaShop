import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { DEALS_DATA, matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import { isProductInStock } from "@/lib/productDiscoveryEngine";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
export default function Deals({ cartItems, onAdd, onRemove, shopName, categoryLabel, onResetCategory, onViewAllDeals, }) {
    const dealsScrollRef = useRef(null);
    const scrollDeals = (dir) => {
        if (dealsScrollRef.current) {
            dealsScrollRef.current.scrollBy({
                left: dir === "right" ? 320 : -320,
                behavior: "smooth",
            });
        }
    };
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    const cleanCat = categoryLabel?.replace(/\n/g, " ").trim() || "";
    const isFiltered = Boolean(cleanCat && !cleanCat.toLowerCase().includes("all"));
    let deals = shopName
        ? DEALS_DATA.filter((deal) => deal.shop === shopName && isProductInStock(deal))
        : isFiltered
            ? DEALS_DATA.filter((deal) => isProductInStock(deal))
            : DEALS_DATA.filter((deal) => deal.price <= 99 && isProductInStock(deal));
    if (isFiltered) {
        deals = deals.filter((deal) => matchesCategory(cleanCat, deal));
    }
    if (deals.length === 0) {
        return null;
    }
    return (_jsxs("div", { id: "deals", className: "-mx-3 sm:-mx-6 lg:-mx-8 px-3 sm:px-6 lg:px-8 py-3.5 sm:py-4 bg-[#FFF8E8] border-y border-[#FDE68A]/80 rounded-none border-x-0 my-3 animate-slide-up stagger-3", children: [_jsxs("div", { className: "flex items-center justify-between mb-2 sm:mb-2.5 flex-wrap gap-2 px-0.5", children: [_jsxs("div", { className: "flex flex-col", children: [_jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2", children: [_jsx("h2", { className: "font-display font-black text-[#171329] text-base sm:text-lg md:text-xl leading-tight tracking-tight", children: isFiltered
                                            ? `${cleanCat} Deals & Items`
                                            : shopName
                                                ? `${shopName}'s Best Sellers`
                                                : "₹99 Deals" }), isFiltered && (_jsxs("button", { type: "button", onClick: onResetCategory, className: "text-[8.5px] sm:text-[9.5px] bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-black px-1.5 py-0.2 rounded-full flex items-center gap-0.5 transition-colors border border-[#FDE68A]", title: "Reset category filter", children: [_jsxs("span", { children: [cleanCat, " (", deals.length, ")"] }), _jsx("span", { children: "\u2715" })] }))] }), _jsx("p", { className: "text-[10px] sm:text-xs text-[#78350F] leading-none mt-0.5 sm:mt-1 font-medium", children: isFiltered
                                    ? "Best prices from nearby shops"
                                    : shopName
                                        ? "Top picks from this store"
                                        : "Best budget deals under ₹99 from nearby shops" })] }), _jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2", children: [_jsxs("div", { className: "hidden sm:flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => scrollDeals("left"), "aria-label": "Scroll deals left", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scrollDeals("right"), "aria-label": "Scroll deals right", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => {
                                    if (onViewAllDeals) {
                                        onViewAllDeals();
                                    }
                                    else {
                                        document
                                            .getElementById("deals")
                                            ?.scrollIntoView({ behavior: "smooth" });
                                    }
                                }, className: "text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: dealsScrollRef, className: "flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth", style: { scrollbarWidth: "none" }, children: deals.map((deal, idx) => {
                    const qty = getQty(deal.name);
                    const theme = getProductTheme(deal.name, deal.category);
                    return (_jsxs("div", { className: "w-[126px] sm:w-[142px] md:w-[155px] lg:w-[165px] flex-shrink-0 snap-start flex flex-col justify-between bg-white rounded-2xl border border-[#FEF3C7] hover:border-[#F59E0B]/50 p-2 sm:p-2.5 hover-lift shadow-2xs transition-all group", children: [_jsxs("div", { children: [_jsxs("div", { className: "relative rounded-xl overflow-hidden aspect-square bg-[#FFFDF7] mb-1.5 flex items-center justify-center p-1 border border-[#FEF3C7]/60", children: [deal.off && (_jsx("span", { className: "absolute top-1 left-1 z-10 bg-[#EA580C] text-white text-[7.5px] sm:text-[8.5px] font-black px-1.5 py-0.5 rounded leading-none shadow-xs", children: deal.off })), _jsx("button", { type: "button", className: "absolute top-1 right-1 z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer", title: "Add to wishlist", children: "\u2661" }), deal.img ? (_jsx("img", { src: deal.img, alt: deal.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200", loading: "lazy", onError: (e) => {
                                                    e.currentTarget.style.display = "none";
                                                    const p = e.currentTarget.parentElement;
                                                    if (p && !p.querySelector(".fallback-emoji")) {
                                                        const s = document.createElement("span");
                                                        s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                                                        s.innerText = deal.emoji || "🛍️";
                                                        p.appendChild(s);
                                                    }
                                                } })) : (_jsxs("div", { className: "w-full h-full flex flex-col items-center justify-center text-center p-1", children: [_jsx("span", { className: "text-base leading-none mb-0.5", children: deal.emoji || "🛍️" }), _jsx("span", { className: "text-[7.5px] text-gray-500 font-bold truncate", children: deal.name })] })), deal.shop && (_jsx(ShopInfoPill, { shopName: deal.shop }))] }), _jsx("div", { className: "font-bold text-[#171329] text-[10px] sm:text-[11.5px] leading-tight truncate px-0.5", children: deal.name }), _jsxs("div", { className: "flex items-baseline gap-1 mt-0.5 mb-1.5 px-0.5", children: [_jsxs("span", { className: "text-[11px] sm:text-[12px] font-black text-[#171329]", children: ["\u20B9", deal.price] }), deal.old && (_jsx("span", { className: "text-[8px] sm:text-[9px] text-gray-400 line-through font-medium", children: deal.old }))] })] }), _jsx("div", { className: "w-full", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "h-6.5 sm:h-7.5 text-[9.5px] sm:text-[10.5px] px-1 font-bold rounded-lg sm:rounded-xl", onAdd: (e) => onAdd({
                                        name: deal.name,
                                        price: deal.price,
                                        shop: deal.shop,
                                        emoji: deal.emoji,
                                        img: deal.img,
                                    }, e), onRemove: () => onRemove(deal.name) }) })] }, `deal-${deal.name}-${idx}`));
                }) })] }));
}
