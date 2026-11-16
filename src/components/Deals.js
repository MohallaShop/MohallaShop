import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { DEALS_DATA, matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import { isProductInStock } from "@/lib/productDiscoveryEngine";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
export default function Deals({ cartItems, onAdd, onRemove, shopName, categoryLabel, onResetCategory, onViewAllDeals, onSelectProduct, }) {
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
    return (_jsxs("div", { id: "deals", className: "deals__container-001 animate-slide-up stagger-3", children: [_jsxs("div", { className: "deals__layout-001", children: [_jsxs("div", { className: "deals__layout-002", children: [_jsxs("div", { className: "deals__layout-003", children: [_jsx("h2", { className: "deals__heading-001", children: isFiltered
                                            ? `${cleanCat} Deals & Items`
                                            : shopName
                                                ? `${shopName}'s Best Sellers`
                                                : "₹99 Deals" }), isFiltered && (_jsxs("button", { type: "button", onClick: onResetCategory, className: "deals__action-button-001 py-0.2", title: "Reset category filter", children: [_jsxs("span", { children: [cleanCat, " (", deals.length, ")"] }), _jsx("span", { children: "\u2715" })] }))] }), _jsx("p", { className: "deals__copy-001", children: isFiltered
                                    ? "Best prices from nearby shops"
                                    : shopName
                                        ? "Top picks from this store"
                                        : "Best budget deals under ₹99 from nearby shops" })] }), _jsxs("div", { className: "deals__layout-003", children: [_jsxs("div", { className: "deals__container-002", children: [_jsx("button", { type: "button", onClick: () => scrollDeals("left"), "aria-label": "Scroll deals left", className: "deals__action-button-002", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "deals__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scrollDeals("right"), "aria-label": "Scroll deals right", className: "deals__action-button-002", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "deals__icon-001", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: () => {
                                    if (onViewAllDeals) {
                                        onViewAllDeals();
                                    }
                                    else {
                                        document
                                            .getElementById("deals")
                                            ?.scrollIntoView({ behavior: "smooth" });
                                    }
                                }, className: "deals__action-button-003", children: [_jsx("span", { children: "See all" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: dealsScrollRef, className: "deals__layout-004", style: { scrollbarWidth: "none" }, children: deals.map((deal, idx) => {
                    const qty = getQty(deal.name);
                    const theme = getProductTheme(deal.name, deal.category);
                    return (_jsxs("div", { className: "deals__card-001 hover-lift", children: [_jsxs("div", { children: [_jsxs("div", { onClick: () => onSelectProduct && onSelectProduct(deal), className: "deals__layout-005", children: [deal.off && (_jsx("span", { className: "deals__text-001", children: deal.off })), _jsx("button", { type: "button", onClick: (e) => e.stopPropagation(), className: "deals__danger-button-001", title: "Add to wishlist", children: "\u2661" }), deal.img ? (_jsx("img", { src: deal.img, alt: deal.name, className: "deals__image-001", loading: "lazy", onError: (e) => {
                                                    e.currentTarget.style.display = "none";
                                                    const p = e.currentTarget.parentElement;
                                                    if (p && !p.querySelector(".fallback-emoji")) {
                                                        const s = document.createElement("span");
                                                        s.className = "fallback-emoji text-2xl flex items-center justify-center w-full h-full select-none";
                                                        s.innerText = deal.emoji || "🛍️";
                                                        p.appendChild(s);
                                                    }
                                                } })) : (_jsxs("div", { className: "deals__layout-006", children: [_jsx("span", { className: "deals__text-002", children: deal.emoji || "🛍️" }), _jsx("span", { className: "deals__text-003", children: deal.name })] })), deal.shop && (_jsx(ShopInfoPill, { shopName: deal.shop }))] }), _jsx("div", { onClick: () => onSelectProduct && onSelectProduct(deal), className: "deals__container-003", children: deal.name }), _jsxs("div", { className: "deals__layout-007", children: [_jsxs("span", { className: "deals__text-004", children: ["\u20B9", deal.price] }), deal.old && (_jsx("span", { className: "deals__text-005", children: deal.old }))] })] }), _jsx("div", { className: "deals__container-004", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "deals__addtocartbutton-001", onAdd: (e) => onAdd({
                                        name: deal.name,
                                        price: deal.price,
                                        shop: deal.shop,
                                        emoji: deal.emoji,
                                        img: deal.img,
                                    }, e), onRemove: () => onRemove(deal.name) }) })] }, `deal-${deal.name}-${idx}`));
                }) })] }));
}
