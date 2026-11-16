import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useMemo } from "react";
import { ALL_SEARCH_PRODUCTS, matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
const CATEGORY_TITLES = {
    grocery: {
        title: "Grocery & Staples Products",
        subtitle: "Flours, rice, dal, spices & everyday kitchen essentials",
        emoji: "🛍️",
    },
    "fruits-veg": {
        title: "Fresh Fruits & Vegetables",
        subtitle: "Farm fresh vegetables & fruits delivered in 15–25 mins",
        emoji: "🥬",
    },
    dairy: {
        title: "Dairy Products",
        subtitle: "Fresh milk, paneer, curd, butter & morning breakfast",
        emoji: "🥛",
    },
    snacks: {
        title: "Snacks & Munchies",
        subtitle: "Biscuits, chips, namkeen, cold drinks & instant foods",
        emoji: "🍿",
    },
    medicines: {
        title: "Medicines & Healthcare",
        subtitle: "OTC medicines, wellness, first aid & personal hygiene",
        emoji: "💊",
    },
    "personal-care": {
        title: "Personal Care Products",
        subtitle: "Soaps, shampoos, skincare & daily grooming essentials",
        emoji: "🧴",
    },
    electronics: {
        title: "Electronics & Accessories",
        subtitle: "Cables, chargers, earphones & mobile accessories",
        emoji: "🎧",
    },
};
export default function CategoryProductsCarousel({ categoryKey, categoryLabel = "", cartItems, onAdd, onRemove, onOpenProducts, onSelectShop, shops = [], }) {
    const scrollRef = useRef(null);
    const meta = CATEGORY_TITLES[categoryKey] || {
        title: `${categoryLabel || categoryKey} Products`,
        subtitle: "Top-rated items from trusted neighborhood shops",
        emoji: "🛍️",
    };
    // Filter products for this category using the master dataset and category matcher
    const products = useMemo(() => {
        const label = categoryLabel || categoryKey;
        const matched = ALL_SEARCH_PRODUCTS.filter((p) => matchesCategory(label, p));
        // Deduplicate by name
        const seen = new Set();
        const unique = [];
        for (const item of matched) {
            if (!seen.has(item.name)) {
                seen.add(item.name);
                unique.push(item);
            }
        }
        return unique;
    }, [categoryKey, categoryLabel]);
    const scroll = (dir) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({
                left: dir === "right" ? 300 : -300,
                behavior: "smooth",
            });
        }
    };
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    if (products.length === 0) {
        return null;
    }
    return (_jsxs("div", { className: "bg-white border border-[#E8DFFF] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-2xs", children: [_jsxs("div", { className: "flex items-center justify-between mb-2 sm:mb-2.5 flex-wrap gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2 min-w-0", children: [_jsx("div", { className: "w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs shrink-0", children: meta.emoji }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2", children: [_jsx("h3", { className: "font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight truncate", children: meta.title }), _jsxs("span", { className: "bg-[#EDE9FE] text-[#6C2BD9] text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0", children: [products.length, " items"] })] }), _jsx("p", { className: "text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5 truncate", children: meta.subtitle })] })] }), _jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2 shrink-0", children: [_jsxs("div", { className: "hidden sm:flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => scroll("left"), "aria-label": "Scroll products left", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scroll("right"), "aria-label": "Scroll products right", className: "w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3 sm:w-3.5 sm:h-3.5", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => onOpenProducts?.({
                                    title: meta.title,
                                    subtitle: meta.subtitle,
                                    category: categoryLabel || categoryKey,
                                }), className: "text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: scrollRef, className: "flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth", style: { scrollbarWidth: "none" }, children: products.map((product, idx) => {
                    const qty = getQty(product.name);
                    const theme = getProductTheme(product.name, product.category || categoryKey);
                    const targetShop = shops.find((s) => s.name === product.shop);
                    return (_jsxs("div", { className: `w-[126px] sm:w-[142px] md:w-[155px] lg:w-[165px] flex-shrink-0 snap-start flex flex-col justify-between ${theme.cardBg} rounded-xl sm:rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-1.5 sm:p-2 hover-lift shadow-2xs group transition-all`, children: [_jsxs("div", { children: [_jsxs("div", { onClick: () => {
                                            if (targetShop && onSelectShop)
                                                onSelectShop(targetShop);
                                        }, className: `relative rounded-lg sm:rounded-xl overflow-hidden aspect-square ${theme.bg} mb-1 sm:mb-1.5 border border-black/5 cursor-pointer`, children: [product.off && (_jsx("span", { className: "absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded leading-none shadow-xs", children: product.off })), _jsx("button", { type: "button", onClick: (e) => e.stopPropagation(), className: "absolute top-1 right-1 z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer", title: "Add to wishlist", children: "\u2661" }), product.img ? (_jsx("img", { src: product.img, alt: product.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200", loading: "lazy" })) : (_jsxs("div", { className: "w-full h-full flex flex-col items-center justify-center text-center p-1", children: [_jsx("span", { className: "text-base leading-none mb-0.5", children: product.emoji || "🛍️" }), _jsx("span", { className: "text-[7.5px] text-gray-500 font-bold truncate", children: product.name })] })), product.shop && (_jsx(ShopInfoPill, { shopName: product.shop }))] }), _jsx("div", { className: "font-bold text-[#171329] text-[10px] sm:text-[11.5px] leading-tight truncate px-0.5", children: product.name }), _jsxs("div", { className: "flex items-baseline gap-1 mt-0.5 mb-1.5 px-0.5", children: [_jsxs("span", { className: "text-[11px] sm:text-[12px] font-black text-[#171329]", children: ["\u20B9", product.price] }), product.mrp && product.mrp > product.price ? (_jsxs("span", { className: "text-[8px] sm:text-[9px] text-gray-400 line-through font-medium", children: ["\u20B9", product.mrp] })) : product.old ? (_jsx("span", { className: "text-[8px] sm:text-[9px] text-gray-400 line-through font-medium", children: product.old })) : null] })] }), _jsx("div", { className: "pt-0.5", children: _jsx(AddToCartButton, { cartQty: qty, onAdd: (e) => onAdd({
                                        name: product.name,
                                        price: product.price,
                                        shop: product.shop,
                                        emoji: product.emoji,
                                        img: product.img,
                                        mrp: product.mrp,
                                        unit: product.unit || product.qty,
                                    }, e), onRemove: () => onRemove(product.name) }) })] }, `cat-prod-${product.name}-${idx}`));
                }) })] }));
}
