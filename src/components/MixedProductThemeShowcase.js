import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from "react";
const THEMED_PACKS = [
    {
        id: "pack-greens",
        themeTitle: "Fresh Greens & Daily Farm Produce",
        bigCard: {
            name: "Fresh Spinach 500g",
            subtitle: "Rich in nutrients, perfect for your health",
            price: 24,
            old: "₹32",
            off: "28% OFF",
            shop: "Fresh Bazaar",
            img: "/images/1576045057995-568f588f82fb.jpg",
            emoji: "🥬",
            bgClass: "bg-[#EDFDF3]",
            borderClass: "border-[#C7F5D5]",
            badgeClass: "bg-[#6C2BD9] text-white",
        },
        smallCards: [
            {
                name: "Amul Milk 1L",
                price: 64,
                old: "₹70",
                off: "20% OFF",
                shop: "Fresh Bazaar",
                img: "/images/1634141510639-d691d86f47be.jpg",
                emoji: "🥛",
            },
            {
                name: "Tomato 1kg",
                price: 32,
                old: "₹40",
                off: "20% OFF",
                shop: "Fresh Bazaar",
                img: "/images/1582284540020-8acbe03f4924.jpg",
                emoji: "🍅",
            },
            {
                name: "Mustard Oil 1L",
                price: 158,
                old: "₹190",
                off: "18% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1654245201134-49f7e8115817.jpg",
                emoji: "🫙",
            },
            {
                name: "Aashirvaad Atta 5kg",
                price: 285,
                old: "₹340",
                off: "25% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1610725664285-7c57e6eeac3f.jpg",
                emoji: "🌾",
            },
        ],
    },
    {
        id: "pack-dairy",
        themeTitle: "Morning Breakfast & Fresh Dairy",
        bigCard: {
            name: "Fresh Malai Paneer 500g",
            subtitle: "Soft, creamy & 100% pure cow milk goodness",
            price: 185,
            old: "₹240",
            off: "23% OFF",
            shop: "Fresh Bazaar",
            img: "/images/1631452180519-c014fe946bc7.jpg",
            emoji: "🧀",
            bgClass: "bg-[#F6F2FF]",
            borderClass: "border-[#E4D7FF]",
            badgeClass: "bg-[#6C2BD9] text-white",
        },
        smallCards: [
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
                name: "Amul Butter 100g",
                price: 54,
                old: "₹60",
                off: "10% OFF",
                shop: "Daily Needs",
                img: "/images/1488477181946-6428a0291777.jpg",
                emoji: "🧈",
            },
            {
                name: "Fresh Curd 400g",
                price: 42,
                old: "₹48",
                off: "12% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1488477181946-6428a0291777.jpg",
                emoji: "🥣",
            },
        ],
    },
    {
        id: "pack-staples",
        themeTitle: "Kitchen Staples & Cooking Oils",
        bigCard: {
            name: "Fortune Sunflower Oil 5L",
            subtitle: "Light, healthy & refined for pure taste",
            price: 749,
            old: "₹899",
            off: "17% OFF",
            shop: "Ramesh Kirana",
            img: "/images/1654245201134-49f7e8115817.jpg",
            emoji: "🫙",
            bgClass: "bg-[#FFFBEB]",
            borderClass: "border-[#FDE68A]",
            badgeClass: "bg-[#6C2BD9] text-white",
        },
        smallCards: [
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
                name: "Toor Dal 1kg",
                price: 145,
                old: "₹170",
                off: "15% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1786994060314-eccbdd13066d.jpg",
                emoji: "🫘",
            },
            {
                name: "Basmati Rice 1kg",
                price: 85,
                old: "₹110",
                off: "22% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1586201375761-83865001e31c.jpg",
                emoji: "🍚",
            },
            {
                name: "Maggi 280g Pack",
                price: 52,
                old: "₹60",
                off: "13% OFF",
                shop: "Ramesh Kirana",
                img: "/images/maggi.jpg",
                emoji: "🍜",
            },
        ],
    },
    {
        id: "pack-snacks",
        themeTitle: "Evening Munchies & Refreshments",
        bigCard: {
            name: "Mixed Dry Fruits 500g",
            subtitle: "Premium California Almonds, Cashews & Raisins",
            price: 399,
            old: "₹540",
            off: "26% OFF",
            shop: "Daily Needs",
            img: "/images/1598256989800-fe5f95da9787.jpg",
            emoji: "🥜",
            bgClass: "bg-[#FFF1F2]",
            borderClass: "border-[#FECDD3]",
            badgeClass: "bg-[#6C2BD9] text-white",
        },
        smallCards: [
            {
                name: "Potato Chips 80g",
                price: 20,
                old: "₹25",
                off: "20% OFF",
                shop: "Daily Needs",
                img: "/images/1566478989037-eec170784d0b.jpg",
                emoji: "🥔",
            },
            {
                name: "Good Day Cookies",
                price: 28,
                old: "₹35",
                off: "20% OFF",
                shop: "Ramesh Kirana",
                img: "/images/1558961363-fa8fdf82db35.jpg",
                emoji: "🍪",
            },
            {
                name: "Real Mixed Juice 1L",
                price: 110,
                old: "₹130",
                off: "15% OFF",
                shop: "Daily Needs",
                img: "/images/1553279768-865429fa0078.jpg",
                emoji: "🧃",
            },
            {
                name: "Green Tea 25 Bags",
                price: 160,
                old: "₹190",
                off: "16% OFF",
                shop: "Fresh Bazaar",
                img: "/images/1576045057995-568f588f82fb.jpg",
                emoji: "🍵",
            },
        ],
    },
    {
        id: "pack-medicines",
        themeTitle: "First Aid & Pharmacy Essentials",
        bigCard: {
            name: "First Aid & Wellness Kit",
            subtitle: "Bandages, Antiseptic & Essential Care",
            price: 249,
            old: "₹349",
            off: "28% OFF",
            shop: "MedPlus Pharmacy",
            img: "/images/1584308666744-24d5c474f2ae.jpg",
            emoji: "💊",
            bgClass: "bg-[#F0FDF4]",
            borderClass: "border-[#BBF7D0]",
            badgeClass: "bg-[#6C2BD9] text-white",
        },
        smallCards: [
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
                name: "Hand Sanitizer 300ml",
                price: 79,
                old: "₹99",
                off: "20% OFF",
                shop: "MedPlus Pharmacy",
                img: "/images/1584744982491-665216d95f8b.jpg",
                emoji: "🧴",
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
                name: "Bandage Roll 5m",
                price: 35,
                old: "₹50",
                off: "30% OFF",
                shop: "MedPlus Pharmacy",
                img: "/images/1603398938378-e54eab446dde.jpg",
                emoji: "🩹",
            },
        ],
    },
];
export const MixedProductThemeShowcase = ({ cartItems, onAdd, onRemove, onOpenProducts, onSelectProduct, onViewAllDeals, categoryLabel, }) => {
    const scrollContainerRef = useRef(null);
    const [favorites, setFavorites] = useState([]);
    const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
    const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));
    const filteredPacks = isFiltered
        ? THEMED_PACKS.filter((pack) => {
            if (cleanCat.includes("fruit") || cleanCat.includes("veg")) {
                return pack.id === "pack-greens";
            }
            if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
                return pack.id === "pack-dairy";
            }
            if (cleanCat.includes("grocery") || cleanCat.includes("staple")) {
                return pack.id === "pack-staples";
            }
            if (cleanCat.includes("snack") || cleanCat.includes("drink") || cleanCat.includes("munchies")) {
                return pack.id === "pack-snacks";
            }
            if (cleanCat.includes("medicine") ||
                cleanCat.includes("medicines") ||
                cleanCat.includes("pharmacy") ||
                cleanCat.includes("med")) {
                return pack.id === "pack-medicines";
            }
            return true;
        })
        : THEMED_PACKS;
    if (filteredPacks.length === 0) {
        return null;
    }
    const toggleFavorite = (name, e) => {
        e.stopPropagation();
        setFavorites((prev) => prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]);
    };
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = direction === "right" ? 540 : -540;
            scrollContainerRef.current.scrollBy({
                left: scrollAmount,
                behavior: "smooth",
            });
        }
    };
    return (_jsxs("div", { className: "mixedproductthemeshowcase__card-001 animate-slide-up", children: [_jsxs("div", { className: "mixedproductthemeshowcase__layout-001", children: [_jsxs("div", { className: "mixedproductthemeshowcase__layout-002", children: [_jsx("div", { className: "mixedproductthemeshowcase__layout-003", children: "\u2728" }), _jsxs("div", { children: [_jsx("h3", { className: "mixedproductthemeshowcase__heading-001", children: "Featured Deals & Daily Savers" }), _jsx("p", { className: "mixedproductthemeshowcase__copy-001", children: "Handpicked savings on fresh vegetables, dairy & daily essentials" })] })] }), _jsxs("div", { className: "mixedproductthemeshowcase__layout-002", children: [_jsxs("div", { className: "mixedproductthemeshowcase__container-001", children: [_jsx("button", { type: "button", onClick: () => scroll("left"), "aria-label": "Scroll left", className: "mixedproductthemeshowcase__action-button-001", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "mixedproductthemeshowcase__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scroll("right"), "aria-label": "Scroll right", className: "mixedproductthemeshowcase__action-button-001", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "mixedproductthemeshowcase__icon-001", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => onOpenProducts
                                    ? onOpenProducts({
                                        title: "Featured Bundles & Combos",
                                        subtitle: "Best combination deals from neighborhood stores",
                                        collection: "combos",
                                    })
                                    : onViewAllDeals?.(), className: "mixedproductthemeshowcase__action-button-002", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: scrollContainerRef, className: "mixedproductthemeshowcase__layout-004", style: { scrollbarWidth: "none" }, children: filteredPacks.map((pack) => {
                    const bigQty = getQty(pack.bigCard.name);
                    const isBigFav = favorites.includes(pack.bigCard.name);
                    return (_jsxs("div", { className: "mixedproductthemeshowcase__layout-005", children: [_jsxs("div", { onClick: (e) => {
                                    if (e.target.closest("button"))
                                        return;
                                    if (!onSelectProduct)
                                        return;
                                    onSelectProduct({
                                        name: pack.bigCard.name,
                                        price: pack.bigCard.price,
                                        mrp: pack.bigCard.price,
                                        off: pack.bigCard.off,
                                        img: pack.bigCard.img,
                                        emoji: pack.bigCard.emoji || "🛒",
                                        shop: pack.bigCard.shop,
                                        qty: "1 pack",
                                    });
                                }, className: `mixedproductthemeshowcase__layout-006 ${pack.bigCard.bgClass} ${pack.bigCard.borderClass} mixedproductthemeshowcase__container-002 hover-lift ${onSelectProduct ? "mixedproductthemeshowcase__container-003" : ""}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "mixedproductthemeshowcase__layout-007", children: [pack.bigCard.off ? (_jsx("span", { className: `mixedproductthemeshowcase__text-001 ${pack.bigCard.badgeClass}`, children: pack.bigCard.off })) : (_jsx("span", {})), _jsx("button", { type: "button", onClick: (e) => toggleFavorite(pack.bigCard.name, e), className: "mixedproductthemeshowcase__danger-button-001", title: "Add to wishlist", children: isBigFav ? "❤️" : "♡" })] }), _jsxs("div", { className: "mixedproductthemeshowcase__layout-008", children: [_jsx("img", { src: pack.bigCard.img, alt: pack.bigCard.name, className: "mixedproductthemeshowcase__image-001", loading: "lazy" }), pack.bigCard.shop && (_jsx("div", { className: "mixedproductthemeshowcase__layout-009", children: _jsx("span", { className: "mixedproductthemeshowcase__text-002", children: pack.bigCard.shop }) }))] }), _jsx("h4", { className: "mixedproductthemeshowcase__heading-002", children: pack.bigCard.name }), _jsx("p", { className: "mixedproductthemeshowcase__copy-002", children: pack.bigCard.subtitle })] }), _jsxs("div", { children: [_jsxs("div", { className: "mixedproductthemeshowcase__layout-010", children: [_jsxs("span", { className: "mixedproductthemeshowcase__text-003", children: ["\u20B9", pack.bigCard.price] }), pack.bigCard.old && (_jsx("span", { className: "mixedproductthemeshowcase__text-004", children: pack.bigCard.old }))] }), bigQty === 0 ? (_jsx("button", { type: "button", onClick: (e) => onAdd({
                                                    name: pack.bigCard.name,
                                                    price: pack.bigCard.price,
                                                    shop: pack.bigCard.shop,
                                                    emoji: pack.bigCard.emoji || "🛍️",
                                                    img: pack.bigCard.img,
                                                }, e), className: "mixedproductthemeshowcase__action-button-003", children: _jsx("span", { children: "+ Add to Cart" }) })) : (_jsxs("div", { className: "mixedproductthemeshowcase__layout-011", children: [_jsx("button", { type: "button", onClick: () => onRemove(pack.bigCard.name), className: "mixedproductthemeshowcase__action-button-004", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "mixedproductthemeshowcase__text-005", children: bigQty }), _jsx("button", { type: "button", onClick: (e) => onAdd({
                                                            name: pack.bigCard.name,
                                                            price: pack.bigCard.price,
                                                            shop: pack.bigCard.shop,
                                                            emoji: pack.bigCard.emoji || "🛍️",
                                                            img: pack.bigCard.img,
                                                        }, e), className: "mixedproductthemeshowcase__action-button-004", "aria-label": "Increase quantity", children: "+" })] }))] })] }), pack.smallCards.map((item, idx) => {
                                const qty = getQty(item.name);
                                const isFav = favorites.includes(item.name);
                                return (_jsxs("div", { onClick: (e) => {
                                        if (e.target.closest("button"))
                                            return;
                                        if (!onSelectProduct)
                                            return;
                                        onSelectProduct({
                                            name: item.name,
                                            price: item.price,
                                            mrp: item.price,
                                            off: item.off,
                                            img: item.img,
                                            emoji: item.emoji || "🛒",
                                            shop: item.shop,
                                            qty: "1 pack",
                                        });
                                    }, className: `mixedproductthemeshowcase__card-002 hover-lift ${onSelectProduct ? "mixedproductthemeshowcase__container-003" : ""}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "mixedproductthemeshowcase__layout-007", children: [item.off ? (_jsx("span", { className: "mixedproductthemeshowcase__text-006", children: item.off })) : (_jsx("span", {})), _jsx("button", { type: "button", onClick: (e) => toggleFavorite(item.name, e), className: "mixedproductthemeshowcase__danger-button-002", title: "Add to wishlist", children: isFav ? "❤️" : "♡" })] }), _jsxs("div", { className: "mixedproductthemeshowcase__layout-012", children: [_jsx("img", { src: item.img, alt: item.name, className: "mixedproductthemeshowcase__image-002", loading: "lazy" }), _jsx("div", { className: "mixedproductthemeshowcase__layout-009", children: _jsx("span", { className: "mixedproductthemeshowcase__text-002", children: item.shop }) })] }), _jsx("div", { className: "mixedproductthemeshowcase__container-004", children: item.name }), _jsxs("div", { className: "mixedproductthemeshowcase__layout-013", children: [_jsxs("span", { className: "mixedproductthemeshowcase__text-007", children: ["\u20B9", item.price] }), item.old && (_jsx("span", { className: "mixedproductthemeshowcase__text-008", children: item.old }))] })] }), _jsx("div", { className: "mixedproductthemeshowcase__container-005", children: qty === 0 ? (_jsx("button", { type: "button", onClick: (e) => onAdd({
                                                    name: item.name,
                                                    price: item.price,
                                                    shop: item.shop,
                                                    emoji: item.emoji || "🛍️",
                                                    img: item.img,
                                                }, e), className: "mixedproductthemeshowcase__action-button-005", children: _jsx("span", { children: "+ Add" }) })) : (_jsxs("div", { className: "mixedproductthemeshowcase__layout-011", children: [_jsx("button", { type: "button", onClick: () => onRemove(item.name), className: "mixedproductthemeshowcase__action-button-004", children: "\u2212" }), _jsx("span", { className: "mixedproductthemeshowcase__text-009", children: qty }), _jsx("button", { type: "button", onClick: (e) => onAdd({
                                                            name: item.name,
                                                            price: item.price,
                                                            shop: item.shop,
                                                            emoji: item.emoji || "🛍️",
                                                            img: item.img,
                                                        }, e), className: "mixedproductthemeshowcase__action-button-004", children: "+" })] })) })] }, idx));
                            })] }, pack.id));
                }) })] }));
};
export default MixedProductThemeShowcase;
