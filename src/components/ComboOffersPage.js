import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { COMBO_PRODUCTS, COMBO_CATEGORIES, } from "@/data/combosData";
export default function ComboOffersPage({ cartItems, onAdd, onRemove, onBack: _onBack, onCartClick: _onCartClick, onSelectShop, }) {
    const [selectedCategory, setSelectedCategory] = useState("All Combos");
    const [searchQuery, setSearchQuery] = useState("");
    const [wishlist, setWishlist] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("MohallShop_combo_wishlist") || "[]");
        }
        catch {
            return [];
        }
    });
    const totalCartCount = useMemo(() => {
        return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
    }, [cartItems]);
    const toggleWishlist = (comboId) => {
        setWishlist((prev) => {
            const next = prev.includes(comboId)
                ? prev.filter((id) => id !== comboId)
                : [...prev, comboId];
            try {
                localStorage.setItem("MohallShop_combo_wishlist", JSON.stringify(next));
            }
            catch { }
            return next;
        });
    };
    const getComboQty = (comboName) => {
        const item = cartItems.find((c) => c.name === comboName);
        return item ? item.qty : 0;
    };
    const filteredCombos = useMemo(() => {
        return COMBO_PRODUCTS.filter((combo) => {
            if (selectedCategory !== "All Combos" && combo.category !== selectedCategory) {
                return false;
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                const matchesName = combo.name.toLowerCase().includes(q);
                const matchesShop = combo.shop.toLowerCase().includes(q);
                const matchesItems = combo.items.some((it) => it.toLowerCase().includes(q));
                if (!matchesName && !matchesShop && !matchesItems)
                    return false;
            }
            return true;
        });
    }, [selectedCategory, searchQuery]);
    return (_jsxs("div", { className: "comboofferspage__container-001 animate-fade-in", children: [_jsx("div", { className: "comboofferspage__layout-001", children: _jsxs("div", { className: "comboofferspage__layout-002", children: [_jsx("div", { className: "comboofferspage__layout-003", children: "\uD83E\uDDFA" }), _jsxs("div", { className: "comboofferspage__container-002", children: [_jsxs("h1", { className: "comboofferspage__heading-001", children: [_jsx("span", { children: "Combo Offers" }), _jsx("span", { className: "comboofferspage__status-badge-001", children: "Special Bundles" })] }), _jsxs("p", { className: "comboofferspage__copy-001", children: ["Save more with everyday grocery bundles (", filteredCombos.length, " available)"] })] })] }) }), _jsxs("div", { className: "comboofferspage__container-003", children: [_jsxs("div", { className: "comboofferspage__container-004", children: [_jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search combo packages, atta, oil, tea...", className: "comboofferspage__form-field-001" }), _jsx("span", { className: "comboofferspage__text-001", children: "\uD83D\uDD0D" }), searchQuery && (_jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "comboofferspage__action-button-001", children: "\u2715" }))] }), _jsx("div", { className: "comboofferspage__layout-004", style: { scrollbarWidth: "none" }, children: COMBO_CATEGORIES.map((cat) => {
                            const isActive = selectedCategory === cat.label;
                            return (_jsxs("button", { type: "button", onClick: () => setSelectedCategory(cat.label), className: `comboofferspage__action-button-002 ${isActive
                                    ? "comboofferspage__action-button-003"
                                    : "comboofferspage__action-button-004"}`, children: [_jsx("span", { children: cat.icon }), _jsx("span", { children: cat.label })] }, cat.label));
                        }) })] }), _jsxs("div", { className: "comboofferspage__layout-005", children: [_jsxs("div", { className: "comboofferspage__container-005", children: [_jsx("div", { className: "comboofferspage__pill-001", children: _jsx("span", { children: "\u26A1 LIMITED TIME VALUE PACKS" }) }), _jsx("h2", { className: "comboofferspage__heading-002", children: "Save More with Combo Offers" }), _jsx("p", { className: "comboofferspage__copy-002", children: "Handpicked grocery bundles of atta, dairy, oil & snacks delivered in 15\u201325 mins." }), _jsxs("div", { className: "comboofferspage__layout-006", children: [_jsxs("span", { className: "comboofferspage__text-002", children: [_jsx("span", { className: "comboofferspage__text-003", children: "\u2713" }), " Free delivery"] }), _jsxs("span", { className: "comboofferspage__text-002", children: [_jsx("span", { className: "comboofferspage__text-003", children: "\u2713" }), " 100% Genuine"] })] })] }), _jsxs("div", { className: "comboofferspage__container-006", children: [_jsxs("div", { className: "comboofferspage__pill-002", children: [_jsx("span", { className: "comboofferspage__text-004", children: "UP TO" }), _jsx("span", { className: "comboofferspage__text-005", children: "30%" }), _jsx("span", { className: "comboofferspage__text-004", children: "OFF" })] }), _jsx("div", { className: "comboofferspage__card-001", children: _jsx("img", { src: "/images/combo-basket.jpg", alt: "Combo Offers", className: "comboofferspage__image-001" }) })] })] }), filteredCombos.length === 0 ? (_jsxs("div", { className: "comboofferspage__card-002", children: [_jsx("div", { className: "comboofferspage__container-007", children: "\uD83E\uDDFA" }), _jsx("h3", { className: "comboofferspage__heading-003", children: "No Combos Found" }), _jsx("p", { className: "comboofferspage__copy-003", children: "No combo packages match your current search or category filter." }), _jsx("button", { type: "button", onClick: () => {
                            setSelectedCategory("All Combos");
                            setSearchQuery("");
                        }, className: "comboofferspage__action-button-005", children: "Reset Filters" })] })) : (_jsx("div", { className: "comboofferspage__grid-001", children: filteredCombos.map((combo) => {
                    const qty = getComboQty(combo.name);
                    const isFav = wishlist.includes(combo.id);
                    return (_jsxs("div", { className: "comboofferspage__card-003 hover-lift", children: [_jsxs("div", { children: [_jsxs("div", { className: "comboofferspage__container-008", children: [_jsx("img", { src: combo.img, alt: combo.name, className: "comboofferspage__image-002" }), _jsxs("div", { className: "comboofferspage__layout-007", children: [_jsx("span", { className: "comboofferspage__text-006", children: combo.discount }), _jsx("span", { className: "comboofferspage__text-007", children: combo.badge })] }), _jsx("button", { type: "button", onClick: () => toggleWishlist(combo.id), className: `comboofferspage__action-button-006 ${isFav
                                                    ? "comboofferspage__danger-button-001"
                                                    : "comboofferspage__danger-button-002"}`, title: isFav ? "Remove from wishlist" : "Add to wishlist", "aria-label": "Toggle wishlist", children: _jsx("svg", { viewBox: "0 0 24 24", fill: isFav ? "currentColor" : "none", stroke: "currentColor", strokeWidth: 2, className: "comboofferspage__icon-001", children: _jsx("path", { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsxs("div", { className: "comboofferspage__layout-008", children: [_jsxs("span", { className: "comboofferspage__status-badge-002", children: ["\u26A1 ", combo.deliveryTime] }), _jsxs("span", { className: "comboofferspage__status-badge-003", children: ["\u2605 ", combo.rating, " (", combo.ratingCount, ")"] })] })] }), _jsxs("div", { className: "comboofferspage__layout-009", children: [_jsx("button", { type: "button", onClick: () => onSelectShop && onSelectShop(combo.shop), className: "comboofferspage__action-button-007", children: _jsxs("span", { children: ["\uD83C\uDFEA ", combo.shop] }) }), _jsx("span", { className: "comboofferspage__text-008 py-0.2", children: combo.unit })] }), _jsx("h3", { className: "comboofferspage__heading-004", children: combo.name }), _jsxs("div", { className: "comboofferspage__container-009", children: [_jsx("div", { className: "comboofferspage__layout-010", children: _jsxs("span", { children: ["\uD83D\uDCE6 Pack Contents (", combo.items.length, " items):"] }) }), _jsx("ul", { className: "comboofferspage__ul-001", children: combo.items.map((it, i) => (_jsxs("li", { className: "comboofferspage__layout-011", children: [_jsx("span", { className: "comboofferspage__text-009", children: "\u2022" }), _jsx("span", { className: "comboofferspage__text-010", children: it })] }, i))) })] })] }), _jsxs("div", { className: "comboofferspage__layout-012", children: [_jsxs("div", { children: [_jsxs("div", { className: "comboofferspage__layout-013", children: [_jsxs("span", { className: "comboofferspage__text-011", children: ["\u20B9", combo.price] }), combo.mrp && (_jsxs("span", { className: "comboofferspage__text-012", children: ["\u20B9", combo.mrp] }))] }), _jsxs("div", { className: "comboofferspage__container-010", children: ["Save \u20B9", combo.mrp - combo.price] })] }), qty === 0 ? (_jsxs("button", { type: "button", onClick: (e) => onAdd({
                                            name: combo.name,
                                            price: combo.price,
                                            mrp: combo.mrp,
                                            shop: combo.shop,
                                            emoji: combo.emoji,
                                            img: combo.img,
                                            unit: combo.unit,
                                        }, e), className: "comboofferspage__action-button-008", children: [_jsx("span", { children: "Add Combo" }), _jsx("span", { className: "comboofferspage__text-013", children: "+" })] })) : (_jsxs("div", { className: "comboofferspage__layout-014", children: [_jsx("button", { type: "button", onClick: () => onRemove(combo.name), className: "comboofferspage__danger-button-003", title: "Decrease", children: "\u2013" }), _jsx("span", { className: "comboofferspage__text-014", children: qty }), _jsx("button", { type: "button", onClick: (e) => onAdd({
                                                    name: combo.name,
                                                    price: combo.price,
                                                    mrp: combo.mrp,
                                                    shop: combo.shop,
                                                    emoji: combo.emoji,
                                                    img: combo.img,
                                                    unit: combo.unit,
                                                }, e), className: "comboofferspage__action-button-009", title: "Increase", children: "+" })] }))] })] }, combo.id));
                }) }))] }));
}
