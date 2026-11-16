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
    return (_jsx("nav", { "aria-label": "Category Navigation", className: `categorynavigation__navigation-001 group/nav ${className}`, children: _jsx("div", { className: "categorynavigation__container-001", children: _jsx("div", { ref: scrollRef, className: "categorynavigation__layout-001", style: { scrollbarWidth: "none", msOverflowStyle: "none" }, children: _jsx("div", { className: "categorynavigation__layout-002", children: TOP_NAV_CATEGORIES.map((cat) => {
                        const isActive = selectedCategory === cat.id;
                        return (_jsxs("button", { "data-cat-id": cat.id, type: "button", onClick: () => handleClick(cat), className: "categorynavigation__action-button-001", title: `Filter by ${cat.label}`, children: [_jsx("div", { className: `categorynavigation__layout-003 ${isActive
                                        ? "categorynavigation__container-002"
                                        : "categorynavigation__container-003"}`, children: cat.iconType === "dots" ? (_jsx("div", { className: "categorynavigation__layout-004", children: "\u2022\u2022\u2022" })) : cat.image ? (_jsx("img", { src: cat.image, alt: cat.label, className: "categorynavigation__image-001", loading: "lazy", onError: (e) => {
                                            e.currentTarget.style.display = "none";
                                            const parent = e.currentTarget.parentElement;
                                            if (parent) {
                                                const span = document.createElement("span");
                                                span.className = "text-sm sm:text-lg";
                                                span.innerText = cat.fallbackEmoji;
                                                parent.appendChild(span);
                                            }
                                        } })) : (_jsx("span", { className: "categorynavigation__text-001", children: cat.fallbackEmoji })) }), _jsx("div", { className: "categorynavigation__layout-005", children: _jsx("span", { className: `categorynavigation__text-002 ${isActive
                                            ? "categorynavigation__text-003"
                                            : "categorynavigation__text-004"}`, children: cat.label }) }), isActive ? (_jsx("div", { className: "categorynavigation__pill-001" })) : (_jsx("div", { className: "categorynavigation__container-004" }))] }, cat.id));
                    }) }) }) }) }));
}
