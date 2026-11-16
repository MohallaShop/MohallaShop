import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from "react";
import { matchesCategory } from "@/data/mockData";
import { MasterProductCard } from "./ShowcaseMasterComponents";
const POPULAR_ITEMS = [
    {
        name: "Amul Milk 1L",
        price: 64,
        old: "₹76",
        off: "22% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1634141510639-d691d86f47be.jpg",
        emoji: "🥛",
    },
    {
        name: "Bread 400g",
        price: 36,
        old: "₹45",
        off: "20% OFF",
        shop: "Daily Needs",
        img: "/images/1509440159596-0249088772ff.jpg",
        emoji: "🍞",
    },
    {
        name: "Eggs (6 pcs)",
        price: 36,
        old: "₹44",
        off: "10% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1582722872445-44dc5f7e3c8f.jpg",
        emoji: "🥚",
    },
    {
        name: "Aashirvaad Atta 5kg",
        price: 285,
        old: "₹340",
        off: "18% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1610725664285-7c57e6eeac3f.jpg",
        emoji: "🌾",
    },
    {
        name: "Tomato 1kg",
        price: 32,
        old: "₹42",
        off: "25% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1582284540020-8acbe03f4924.jpg",
        emoji: "🍅",
    },
    {
        name: "Maggi 280g Pack",
        price: 52,
        old: "₹62",
        off: "15% OFF",
        shop: "Ramesh Kirana",
        img: "/images/maggi.jpg",
        emoji: "🍜",
    },
    {
        name: "Mustard Oil 1L",
        price: 158,
        old: "₹190",
        off: "20% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1654245201134-49f7e8115817.jpg",
        emoji: "🫙",
    },
    {
        name: "Fresh Malai Paneer 200g",
        price: 85,
        old: "₹98",
        off: "12% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1631452180519-c014fe946bc7.jpg",
        emoji: "🧀",
    },
    {
        name: "Tata Salt 1kg",
        price: 24,
        old: "₹28",
        off: "14% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1610725664285-7c57e6eeac3f.jpg",
        emoji: "🧂",
    },
    {
        name: "Potato 1kg",
        price: 25,
        old: "₹30",
        off: "16% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1590165482129-1b8b27698780.jpg",
        emoji: "🥔",
    },
    {
        name: "Paracetamol 500mg",
        price: 22,
        old: "₹28",
        off: "21% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1584308666744-24d5c474f2ae.jpg",
        emoji: "💊",
    },
    {
        name: "Vitamin C 60 tabs",
        price: 219,
        old: "₹280",
        off: "21% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1550572017-4fcdbb59cc32.jpg",
        emoji: "🍊",
    },
    {
        name: "Hand Sanitizer 300ml",
        price: 79,
        old: "₹99",
        off: "20% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1584744982491-665216d95f8b.jpg",
        emoji: "🧴",
    },
    {
        name: "Face Mask 50 pcs",
        price: 129,
        old: "₹160",
        off: "19% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1609501676725-7186f017a4b7.jpg",
        emoji: "😷",
    },
];
export const PopularProductsSection = ({ cartItems, onAdd, onRemove, onOpenProducts, onSelectProduct, onViewAllDeals, categoryLabel, }) => {
    const scrollRef = useRef(null);
    const [favorites, setFavorites] = useState([]);
    const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
    const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));
    const filteredItems = isFiltered
        ? POPULAR_ITEMS.filter((item) => matchesCategory(cleanCat, item))
        : POPULAR_ITEMS;
    if (filteredItems.length === 0) {
        return null;
    }
    const toggleFavorite = (name, e) => {
        e.stopPropagation();
        setFavorites((prev) => prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]);
    };
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    const scroll = (dir) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({
                left: dir === "right" ? 340 : -340,
                behavior: "smooth",
            });
        }
    };
    return (_jsxs("div", { className: "space-y-3.5 my-3 animate-slide-up", children: [_jsxs("div", { onClick: () => onOpenProducts
                    ? onOpenProducts({
                        title: "Monsoon Essentials",
                        subtitle: "Stay prepared this season with rainy day essentials",
                        collection: "seasonal",
                    })
                    : onViewAllDeals?.(), className: "rounded-2xl bg-gradient-to-r from-[#DCEEFF] via-[#BAE6FD] to-[#E2F1FF] border border-[#BAE6FD] p-3.5 sm:p-5 relative overflow-hidden flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group", children: [_jsxs("div", { className: "z-10 max-w-[65%]", children: [_jsxs("div", { className: "flex items-center gap-1.5 mb-1", children: [_jsx("span", { className: "w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center text-[10px]", children: "\u2614" }), _jsx("span", { className: "font-bold text-xs text-[#0369A1] tracking-tight", children: "Monsoon Essentials" })] }), _jsx("h3", { className: "font-display font-black text-[#0F172A] text-sm sm:text-lg leading-tight", children: "Stay Prepared This Season" }), _jsx("p", { className: "text-[10px] sm:text-xs text-[#0369A1] font-medium mt-0.5 mb-2.5", children: "Umbrellas, hot beverages, snacks & rainy day essentials" }), _jsxs("button", { type: "button", onClick: (e) => {
                                    e.stopPropagation();
                                    if (onOpenProducts) {
                                        onOpenProducts({
                                            title: "Monsoon Essentials",
                                            subtitle: "Rainy day essentials from neighborhood shops",
                                            collection: "seasonal",
                                        });
                                    }
                                    else {
                                        onViewAllDeals?.();
                                    }
                                }, className: "bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[10px] sm:text-[11px] font-extrabold px-4 py-1.5 sm:py-2 rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95", children: [_jsx("span", { children: "Shop Now" }), _jsx("span", { children: "\u2192" })] })] }), _jsxs("div", { className: "flex flex-col items-end justify-center z-10 pr-1 sm:pr-4", children: [_jsxs("div", { className: "font-black text-right text-xs sm:text-base md:text-lg text-[#0369A1] leading-tight tracking-tight uppercase", children: ["Rain", _jsx("br", {}), "Ready", _jsx("br", {}), _jsx("span", { className: "text-[#0284C7]", children: "Always" })] }), _jsx("span", { className: "text-2xl sm:text-4xl mt-1 drop-shadow-sm group-hover:scale-110 transition-transform", children: "\u2602\uFE0F" })] })] }), _jsxs("div", { className: "space-y-2 pt-1 pb-1", children: [_jsxs("div", { className: "flex items-center justify-between mb-1.5 pb-1.5 border-b border-gray-100/80", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-2xs border border-amber-200", children: "\u2B50" }), _jsxs("div", { children: [_jsx("h3", { className: "font-display font-black text-[#0F172A] text-sm sm:text-base leading-tight tracking-tight", children: "Popular Products" }), _jsx("p", { className: "text-[10px] sm:text-xs text-[#64748B] mt-0.5 leading-none", children: "Fresh essentials at great prices" })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "hidden sm:flex items-center gap-1", children: [_jsx("button", { type: "button", onClick: () => scroll("left"), "aria-label": "Scroll left", className: "w-7 h-7 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scroll("right"), "aria-label": "Scroll right", className: "w-7 h-7 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => onOpenProducts
                                            ? onOpenProducts({
                                                title: "Popular Products",
                                                subtitle: "Fresh essentials at great prices",
                                                collection: "popular",
                                            })
                                            : onViewAllDeals?.(), className: "text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5 shrink-0", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: scrollRef, className: "flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 pt-1 -mx-1 px-1", style: { scrollbarWidth: "none" }, children: filteredItems.map((item, idx) => {
                            const qty = getQty(item.name);
                            const isFav = favorites.includes(item.name);
                            return (_jsx(MasterProductCard, { item: item, qty: qty, isFav: isFav, onToggleFav: toggleFavorite, 
                                /* onSelectProduct not supported */
                                onAdd: onAdd, onRemove: onRemove }, `popular-${item.name}-${idx}`));
                        }) })] })] }));
};
export default PopularProductsSection;
