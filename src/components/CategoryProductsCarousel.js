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
    return (_jsxs("div", { className: "categoryproductscarousel__card-001", children: [_jsxs("div", { className: "categoryproductscarousel__layout-001", children: [_jsxs("div", { className: "categoryproductscarousel__layout-002", children: [_jsx("div", { className: "categoryproductscarousel__layout-003", children: meta.emoji }), _jsxs("div", { className: "categoryproductscarousel__container-001", children: [_jsxs("div", { className: "categoryproductscarousel__layout-004", children: [_jsx("h3", { className: "categoryproductscarousel__heading-001", children: meta.title }), _jsxs("span", { className: "categoryproductscarousel__status-badge-001", children: [products.length, " items"] })] }), _jsx("p", { className: "categoryproductscarousel__copy-001", children: meta.subtitle })] })] }), _jsxs("div", { className: "categoryproductscarousel__layout-005", children: [_jsxs("div", { className: "categoryproductscarousel__container-002", children: [_jsx("button", { type: "button", onClick: () => scroll("left"), "aria-label": "Scroll products left", className: "categoryproductscarousel__action-button-001", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "categoryproductscarousel__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scroll("right"), "aria-label": "Scroll products right", className: "categoryproductscarousel__action-button-001", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "categoryproductscarousel__icon-001", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => onOpenProducts?.({
                                    title: meta.title,
                                    subtitle: meta.subtitle,
                                    category: categoryLabel || categoryKey,
                                }), className: "categoryproductscarousel__action-button-002", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: scrollRef, className: "categoryproductscarousel__layout-006", style: { scrollbarWidth: "none" }, children: products.map((product, idx) => {
                    const qty = getQty(product.name);
                    const theme = getProductTheme(product.name, product.category || categoryKey);
                    const targetShop = shops.find((s) => s.name === product.shop);
                    return (_jsxs("div", { className: `categoryproductscarousel__layout-007 ${theme.cardBg} categoryproductscarousel__container-003 ${theme.border} categoryproductscarousel__container-004 hover-lift`, children: [_jsxs("div", { children: [_jsxs("div", { onClick: () => {
                                            if (targetShop && onSelectShop)
                                                onSelectShop(targetShop);
                                        }, className: `categoryproductscarousel__container-005 ${theme.bg} categoryproductscarousel__container-006`, children: [product.off && (_jsx("span", { className: "categoryproductscarousel__text-001", children: product.off })), _jsx("button", { type: "button", onClick: (e) => e.stopPropagation(), className: "categoryproductscarousel__danger-button-001", title: "Add to wishlist", children: "\u2661" }), product.img ? (_jsx("img", { src: product.img, alt: product.name, className: "categoryproductscarousel__image-001", loading: "lazy" })) : (_jsxs("div", { className: "categoryproductscarousel__layout-008", children: [_jsx("span", { className: "categoryproductscarousel__text-002", children: product.emoji || "🛍️" }), _jsx("span", { className: "categoryproductscarousel__text-003", children: product.name })] })), product.shop && (_jsx(ShopInfoPill, { shopName: product.shop }))] }), _jsx("div", { className: "categoryproductscarousel__container-007", children: product.name }), _jsxs("div", { className: "categoryproductscarousel__layout-009", children: [_jsxs("span", { className: "categoryproductscarousel__text-004", children: ["\u20B9", product.price] }), product.mrp && product.mrp > product.price ? (_jsxs("span", { className: "categoryproductscarousel__text-005", children: ["\u20B9", product.mrp] })) : product.old ? (_jsx("span", { className: "categoryproductscarousel__text-005", children: product.old })) : null] })] }), _jsx("div", { className: "categoryproductscarousel__container-008", children: _jsx(AddToCartButton, { cartQty: qty, onAdd: (e) => onAdd({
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
