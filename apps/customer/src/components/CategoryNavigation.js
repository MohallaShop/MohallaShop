import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
// Existing MohallaShop categories matching Approved Reference Image 3
export const TOP_NAV_CATEGORIES = [
    {
        id: "all",
        label: "All",
        iconType: "basket",
        image: "/categories/basket-all.jpg",
        fallbackEmoji: "🧺",
        bgClass: "bg-[#F3EEFF] text-[#6C2BD9]",
        borderClass: "border-[#E9DFFF]",
    },
    {
        id: "grocery",
        label: "Grocery",
        iconType: "image",
        image: "/categories/home-tomato.jpg",
        fallbackEmoji: "🍅",
        bgClass: "bg-[#FEF2F2] text-[#DC2626]",
        borderClass: "border-[#FECACA]",
    },
    {
        id: "fruits-veg",
        label: "Fruits & Veg",
        iconType: "image",
        image: "/categories/home-fruits-basket.jpg",
        fallbackEmoji: "🍎",
        bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
        borderClass: "border-[#FEF08A]",
    },
    {
        id: "dairy",
        label: "Milk",
        iconType: "image",
        image: "/categories/home-milk.jpg",
        fallbackEmoji: "🥛",
        bgClass: "bg-[#EBF5FE] text-[#2563EB]",
        borderClass: "border-[#BEDDFE]",
    },
    {
        id: "atta-dal",
        label: "Atta & Dal",
        iconType: "image",
        image: "/categories/home-atta-dal.jpg",
        fallbackEmoji: "🌾",
        bgClass: "bg-[#FEF8E7] text-[#D97706]",
        borderClass: "border-[#FDE68A]",
    },
    {
        id: "bakery",
        label: "Bakery",
        iconType: "image",
        image: "/categories/home-bakery.jpg",
        fallbackEmoji: "🍞",
        bgClass: "bg-[#FEF3E8] text-[#EA580C]",
        borderClass: "border-[#FED7AA]",
    },
    {
        id: "snacks",
        label: "Snacks",
        iconType: "image",
        image: "/categories/home-snacks.jpg",
        fallbackEmoji: "🍿",
        bgClass: "bg-[#FDF0F0] text-[#E11D48]",
        borderClass: "border-[#FECDD3]",
    },
    {
        id: "oil-masala",
        label: "Oil & Masale",
        iconType: "image",
        image: "/categories/oil-masala.jpg",
        fallbackEmoji: "🌶️",
        bgClass: "bg-[#FEFAE7] text-[#CA8A04]",
        borderClass: "border-[#FEF08A]",
    },
    {
        id: "personal-care",
        label: "Personal Care",
        iconType: "image",
        image: "/categories/personal-care.jpg",
        fallbackEmoji: "🧴",
        bgClass: "bg-[#EBF8F6] text-[#0D9488]",
        borderClass: "border-[#99F6E4]",
    },
    {
        id: "household",
        label: "Pooja & Clean",
        iconType: "image",
        image: "/categories/household.jpg",
        fallbackEmoji: "🪔",
        bgClass: "bg-[#F3F0FD] text-[#7C3AED]",
        borderClass: "border-[#DDD6FE]",
    },
    {
        id: "medicines",
        label: "Medicines",
        iconType: "image",
        image: "/categories/medicines.jpg",
        fallbackEmoji: "💊",
        bgClass: "bg-[#ECFDF5] text-[#059669]",
        borderClass: "border-[#A7F3D0]",
    },
    {
        id: "meat-fish",
        label: "Eggs & Meat",
        iconType: "image",
        image: "/categories/meat-fish.jpg",
        fallbackEmoji: "🥚",
        bgClass: "bg-[#FEF2F2] text-[#DC2626]",
        borderClass: "border-[#FECACA]",
    },
    {
        id: "pet-care",
        label: "Pet Care",
        iconType: "image",
        image: "/categories/pet-care.jpg",
        fallbackEmoji: "🐾",
        bgClass: "bg-[#F0F9FF] text-[#0284C7]",
        borderClass: "border-[#BAE6FD]",
    },
    {
        id: "more",
        label: "More",
        iconType: "dots",
        fallbackEmoji: "•••",
        bgClass: "bg-[#F3E8FF] text-[#6C2BD9]",
        borderClass: "border-[#E9D5FF]",
    },
];
export default function CategoryNavigation({ selectedCategory = "all", onSelectCategory, onOpenMore, className = "", }) {
    const scrollRef = React.useRef(null);
    const handleClick = (cat) => {
        if (cat.id === "more") {
            if (onOpenMore)
                onOpenMore();
            return;
        }
        onSelectCategory(cat.id);
    };
    // Scroll active item into view if selected
    React.useEffect(() => {
        if (!selectedCategory || !scrollRef.current)
            return;
        const activeBtn = scrollRef.current.querySelector(`[data-cat-id="${selectedCategory}"]`);
        if (activeBtn) {
            const container = scrollRef.current;
            const btnLeft = activeBtn.offsetLeft;
            const btnRight = btnLeft + activeBtn.offsetWidth;
            if (btnLeft < container.scrollLeft + 40 || btnRight > container.scrollLeft + container.clientWidth - 40) {
                activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
            }
        }
    }, [selectedCategory]);
    return (_jsx("nav", { "aria-label": "Category Navigation", className: `w-full overflow-hidden select-none relative group/nav ${className}`, children: _jsx("div", { className: "w-full", children: _jsx("div", { ref: scrollRef, className: "w-full overflow-x-auto py-1 sm:py-1.5 scroll-smooth select-none flex", style: { scrollbarWidth: "none", msOverflowStyle: "none" }, children: _jsx("div", { className: "flex items-start justify-start gap-1.5 sm:gap-3 min-w-max mx-auto px-2.5 sm:px-4 md:px-6", children: TOP_NAV_CATEGORIES.map((cat) => {
                        const isActive = selectedCategory === cat.id;
                        return (_jsxs("button", { "data-cat-id": cat.id, type: "button", onClick: () => handleClick(cat), className: "w-[58px] sm:w-[74px] md:w-[78px] flex flex-col items-center justify-start flex-shrink-0 cursor-pointer focus:outline-none transition-transform active:scale-95 group", title: `Filter by ${cat.label}`, children: [_jsx("div", { className: `w-[42px] h-[42px] sm:w-[50px] sm:h-[50px] md:w-[54px] md:h-[54px] rounded-xl flex items-center justify-center p-1 relative overflow-hidden transition-all duration-150 ${isActive
                                        ? "bg-[#F5F0FF] border-[1.8px] border-[#6C2BD9] shadow-xs"
                                        : "bg-white border border-[#EDE9F6] hover:border-[#6C2BD9]/50 hover:bg-[#FAF9FF] shadow-2xs"}`, children: cat.iconType === "dots" ? (_jsx("div", { className: "w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-[#F3EEFF] text-[#6C2BD9] flex items-center justify-center font-black text-[10px] sm:text-xs", children: "\u2022\u2022\u2022" })) : cat.image ? (_jsx("img", { src: cat.image, alt: cat.label, className: "w-full h-full object-contain rounded-lg", loading: "lazy", onError: (e) => {
                                            e.currentTarget.style.display = "none";
                                            const parent = e.currentTarget.parentElement;
                                            if (parent) {
                                                const span = document.createElement("span");
                                                span.className = "text-sm sm:text-lg";
                                                span.innerText = cat.fallbackEmoji;
                                                parent.appendChild(span);
                                            }
                                        } })) : (_jsx("span", { className: "text-sm sm:text-lg", children: cat.fallbackEmoji })) }), _jsx("div", { className: "w-full min-h-[22px] sm:min-h-[26px] flex items-center justify-center px-0.5 mt-1", children: _jsx("span", { className: `text-[9.5px] sm:text-[11px] text-center leading-[1.15] line-clamp-2 transition-colors tracking-tight ${isActive
                                            ? "font-bold text-[#6C2BD9]"
                                            : "font-semibold text-[#1E1B4B] group-hover:text-[#6C2BD9]"}`, children: cat.label }) }), isActive ? (_jsx("div", { className: "w-4 sm:w-6 h-[2px] bg-[#6C2BD9] rounded-full mx-auto mt-0.5 shadow-xs" })) : (_jsx("div", { className: "h-[2px] mt-0.5" }))] }, cat.id));
                    }) }) }) }) }));
}
