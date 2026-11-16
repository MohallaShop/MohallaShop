import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const BESTSELLER_CATEGORIES = [
    {
        id: "atta-flours",
        label: "Atta & Flours",
        categoryQuery: "Atta, Rice & Dal",
        badge: "+10 more",
        img1: "/categories/home-atta-dal.jpg",
        img2: "/categories/atta-rice-dal.jpg",
        fallbackEmoji1: "🌾",
        fallbackEmoji2: "🥣",
    },
    {
        id: "bath-body",
        label: "Bath & Body",
        categoryQuery: "Personal Care",
        badge: "+6 more",
        img1: "/images/1584464491033-06628f3a6b7b.jpg",
        img2: "/categories/personal-care.jpg",
        fallbackEmoji1: "🧼",
        fallbackEmoji2: "🧴",
    },
    {
        id: "electronics",
        label: "Electronics",
        categoryQuery: "Electronics",
        badge: "+5 more",
        img1: "/categories/devices.jpg",
        img2: "/images/1515543237350-b3eea1ec8082.jpg",
        fallbackEmoji1: "🎧",
        fallbackEmoji2: "🔌",
    },
    {
        id: "kids",
        label: "Kids",
        categoryQuery: "Baby Care",
        badge: "+6 more",
        img1: "/categories/baby-care.jpg",
        img2: "/images/1518110925495-5fe2fda0442c.jpg",
        fallbackEmoji1: "👶",
        fallbackEmoji2: "🍼",
    },
    {
        id: "atta-rice-dal",
        label: "Atta, Rice & Dal",
        categoryQuery: "Atta, Rice & Dal",
        badge: "+6 more",
        img1: "/categories/atta-rice-dal.jpg",
        img2: "/categories/home-atta-dal.jpg",
        fallbackEmoji1: "🍚",
        fallbackEmoji2: "🌾",
    },
    {
        id: "dairy-bread-eggs",
        label: "Dairy, Bread & Eggs",
        categoryQuery: "Dairy & Milk",
        badge: "+4 more",
        img1: "/categories/bakery-bread.jpg",
        img2: "/categories/dairy-milk.jpg",
        fallbackEmoji1: "🍞",
        fallbackEmoji2: "🥛",
    },
    {
        id: "snacks-munchies",
        label: "Snacks & Munchies",
        categoryQuery: "Snacks & Drinks",
        badge: "+8 more",
        img1: "/categories/snacks.jpg",
        img2: "/categories/biscuit-snacks.jpg",
        fallbackEmoji1: "🍟",
        fallbackEmoji2: "🍪",
    },
    {
        id: "drinks-juices",
        label: "Cold Drinks & Juices",
        categoryQuery: "Snacks & Drinks",
        badge: "+5 more",
        img1: "/images/1550572017-edd951b55104.jpg",
        img2: "/images/1551754655-cd27e38d2076.jpg",
        fallbackEmoji1: "🥤",
        fallbackEmoji2: "🧃",
    },
    {
        id: "tea-coffee",
        label: "Tea, Coffee & More",
        categoryQuery: "Grocery & Staples",
        badge: "+7 more",
        img1: "/categories/tea-coffee.jpg",
        img2: "/categories/oil-masala.jpg",
        fallbackEmoji1: "☕",
        fallbackEmoji2: "🍵",
    },
    {
        id: "cleaning-household",
        label: "Cleaning Essentials",
        categoryQuery: "Personal Care",
        badge: "+6 more",
        img1: "/categories/cleaning.jpg",
        img2: "/images/1584464491033-06628f3a6b7b.jpg",
        fallbackEmoji1: "🧹",
        fallbackEmoji2: "🧼",
    },
    {
        id: "fresh-fruits-veg",
        label: "Fruits & Vegetables",
        categoryQuery: "Fruits & Vegetables",
        badge: "+12 more",
        img1: "/images/1582284540020-8acbe03f4924.jpg",
        img2: "/images/1560806887-1e4cd0b6cbd6.jpg",
        fallbackEmoji1: "🍎",
        fallbackEmoji2: "🥦",
    },
    {
        id: "wellness-pharma",
        label: "Pharmacy & Wellness",
        categoryQuery: "Pharmacy",
        badge: "+9 more",
        img1: "/images/1584308666744-24d5c474f2ae.jpg",
        img2: "/categories/wellness.jpg",
        fallbackEmoji1: "💊",
        fallbackEmoji2: "🩹",
    },
];
export default function BestsellersGrid({ onSelectCategory, onViewAllProducts, className = "", }) {
    return (_jsxs("section", { "aria-label": "Bestsellers Category Showcase", className: `bestsellers-section w-full !mt-0 sm:!mt-0.5 pt-0 mb-3 sm:mb-4 px-0 ${className}`, children: [_jsx("div", { className: "mb-2 sm:mb-2.5 px-0.5", children: _jsx("h2", { className: "font-display font-black text-[#171329] text-base sm:text-lg md:text-xl tracking-tight leading-tight", children: "Bestsellers" }) }), _jsx("div", { className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3.5", children: BESTSELLER_CATEGORIES.map((item, index) => {
                    // Responsive visibility so each screen size gets 2 clean balanced rows
                    let visibilityClass = "flex";
                    if (index >= 6 && index < 8) {
                        visibilityClass = "hidden sm:flex"; // visible on tablet (sm: 4 cols x 2 rows = 8)
                    }
                    else if (index >= 8 && index < 10) {
                        visibilityClass = "hidden md:flex"; // visible on medium (md: 5 cols x 2 rows = 10)
                    }
                    else if (index >= 10) {
                        visibilityClass = "hidden lg:flex"; // visible on large desktop (lg: 6 cols x 2 rows = 12)
                    }
                    return (_jsxs("button", { type: "button", onClick: () => onSelectCategory(item.categoryQuery, item.label), className: `group bg-[#EAF3FD] hover:bg-[#E2F0FD] active:bg-[#D9EBFB] rounded-2xl p-2 sm:p-2.5 md:p-3 pb-2.5 sm:pb-3 ${visibilityClass} flex-col items-center justify-between text-center cursor-pointer transition-all duration-200 border border-[#D6E6F9] hover:border-[#BFDBFE] hover:shadow-xs active:scale-[0.98] select-none`, title: `Browse ${item.label}`, children: [_jsxs("div", { className: "relative w-full flex items-center justify-center gap-1 sm:gap-1.5 pt-0.5 pb-2", children: [_jsx("div", { className: "w-[38px] h-[38px] min-[360px]:w-[42px] min-[360px]:h-[42px] sm:w-[50px] sm:h-[50px] md:w-[56px] md:h-[56px] bg-white rounded-lg sm:rounded-xl p-1 flex items-center justify-center shadow-2xs border border-white/80 overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform duration-200", children: _jsx("img", { src: item.img1, alt: item.label, className: "w-full h-full object-contain", loading: "lazy", onError: (e) => {
                                                e.currentTarget.style.display = "none";
                                                const parent = e.currentTarget.parentElement;
                                                if (parent && !parent.querySelector(".fallback-emoji")) {
                                                    const span = document.createElement("span");
                                                    span.className = "fallback-emoji text-sm sm:text-base";
                                                    span.innerText = item.fallbackEmoji1;
                                                    parent.appendChild(span);
                                                }
                                            } }) }), _jsx("div", { className: "w-[38px] h-[38px] min-[360px]:w-[42px] min-[360px]:h-[42px] sm:w-[50px] sm:h-[50px] md:w-[56px] md:h-[56px] bg-white rounded-lg sm:rounded-xl p-1 flex items-center justify-center shadow-2xs border border-white/80 overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform duration-200", children: _jsx("img", { src: item.img2, alt: item.label, className: "w-full h-full object-contain", loading: "lazy", onError: (e) => {
                                                e.currentTarget.style.display = "none";
                                                const parent = e.currentTarget.parentElement;
                                                if (parent && !parent.querySelector(".fallback-emoji")) {
                                                    const span = document.createElement("span");
                                                    span.className = "fallback-emoji text-sm sm:text-base";
                                                    span.innerText = item.fallbackEmoji2;
                                                    parent.appendChild(span);
                                                }
                                            } }) }), _jsx("span", { className: "absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-xs text-[#374151] text-[7.5px] min-[360px]:text-[8.5px] sm:text-[9.5px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shadow-2xs border border-slate-200/70 whitespace-nowrap z-10 leading-none", children: item.badge })] }), _jsx("span", { className: "text-[10px] min-[360px]:text-[11px] sm:text-[12px] md:text-[13px] font-bold text-[#111827] group-hover:text-[#0284C7] transition-colors leading-tight text-center mt-2 sm:mt-2.5 px-0.5 line-clamp-2", children: item.label })] }, item.id));
                }) }), _jsxs("button", { type: "button", onClick: onViewAllProducts, className: "w-full bg-[#EAF3FD] hover:bg-[#E0EEFC] active:bg-[#D5E8FA] text-[#111827] text-xs sm:text-[13.5px] font-bold py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-2xl flex items-center justify-center gap-1.5 transition-colors border border-[#D6E6F9] hover:border-[#BFDBFE] cursor-pointer mt-2.5 sm:mt-3 active:scale-[0.99] shadow-2xs", title: "See all products", children: [_jsx("span", { children: "See all products" }), _jsx("span", { className: "text-[#374151] font-extrabold text-sm leading-none", children: "\u203A" })] })] }));
}
