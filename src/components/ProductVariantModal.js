import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
// Helper: standard color code mappings for common colour names
const COLOR_MAP = {
    black: "#0F172A",
    "midnight black": "#020617",
    "jet black": "#09090B",
    white: "#F8FAFC",
    "pearl white": "#F1F5F9",
    red: "#DC2626",
    "crimson red": "#B91C1C",
    blue: "#2563EB",
    "navy blue": "#1E3A8A",
    "ocean blue": "#0284C7",
    green: "#16A34A",
    "olive green": "#3F6212",
    "forest green": "#14532D",
    yellow: "#EAB308",
    gold: "#CA8A04",
    "rose gold": "#FB7185",
    silver: "#94A3B8",
    gray: "#64748B",
    grey: "#64748B",
    pink: "#EC4899",
    purple: "#7C3AED",
    orange: "#EA580C",
    maroon: "#881337",
    brown: "#78350F",
    teal: "#0D9488",
};
function resolveColorCode(name, fallback) {
    if (fallback)
        return fallback;
    const clean = (name || "").toLowerCase().trim();
    if (COLOR_MAP[clean])
        return COLOR_MAP[clean];
    for (const [key, code] of Object.entries(COLOR_MAP)) {
        if (clean.includes(key))
            return code;
    }
    return "#6C2BD9"; // MohallaShop purple fallback
}
export default function ProductVariantModal({ product, isOpen, onClose, onAddToCart, }) {
    if (!isOpen || !product)
        return null;
    // 1. Normalize Size Options
    const sizeOptions = useMemo(() => {
        if (!product.sizes || !Array.isArray(product.sizes) || product.sizes.length === 0) {
            return [];
        }
        return product.sizes.map((s, idx) => {
            if (typeof s === "string") {
                return {
                    id: `size-${idx}-${s}`,
                    name: s,
                    label: s,
                    price: product.price,
                    mrp: product.mrp,
                };
            }
            return {
                id: s.id || `size-${idx}-${s.name || s.label}`,
                name: s.name || s.label || "",
                label: s.label || s.name || "",
                price: typeof s.price === "number" ? s.price : product.price,
                mrp: typeof s.mrp === "number" ? s.mrp : product.mrp,
                discount: s.discount,
            };
        });
    }, [product]);
    // 2. Normalize Color Options
    const colorOptions = useMemo(() => {
        if (!product.colors || !Array.isArray(product.colors) || product.colors.length === 0) {
            return [];
        }
        return product.colors.map((c, idx) => {
            if (typeof c === "string") {
                return {
                    id: `color-${idx}-${c}`,
                    name: c,
                    label: c,
                    colorCode: resolveColorCode(c),
                };
            }
            return {
                id: c.id || `color-${idx}-${c.name || c.label}`,
                name: c.name || c.label || "",
                label: c.label || c.name || "",
                colorCode: resolveColorCode(c.name || c.label || "", c.colorCode),
            };
        });
    }, [product]);
    // Selected Size State (defaults to first size)
    const [selectedSizeId, setSelectedSizeId] = useState(() => {
        return sizeOptions[0]?.id || "";
    });
    // Selected Color State (defaults to first color)
    const [selectedColorId, setSelectedColorId] = useState(() => {
        return colorOptions[0]?.id || "";
    });
    // Quantity State (defaults to 1)
    const [qty, setQty] = useState(1);
    // Sync defaults when product changes
    useEffect(() => {
        if (sizeOptions.length > 0) {
            setSelectedSizeId(sizeOptions[0].id || "");
        }
        if (colorOptions.length > 0) {
            setSelectedColorId(colorOptions[0].id || "");
        }
        setQty(1);
    }, [product, sizeOptions, colorOptions]);
    // Prevent background scroll when bottom sheet is open
    useEffect(() => {
        const origOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = origOverflow;
        };
    }, []);
    const activeSize = useMemo(() => {
        return sizeOptions.find((s) => s.id === selectedSizeId) || sizeOptions[0] || null;
    }, [sizeOptions, selectedSizeId]);
    const activeColor = useMemo(() => {
        return colorOptions.find((c) => c.id === selectedColorId) || colorOptions[0] || null;
    }, [colorOptions, selectedColorId]);
    const currentPrice = activeSize && typeof activeSize.price === "number" ? activeSize.price : product.price;
    const currentMrp = activeSize && typeof activeSize.mrp === "number" ? activeSize.mrp : product.mrp;
    const hasDiscount = currentMrp && currentMrp > currentPrice;
    const discountPercent = hasDiscount
        ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100)
        : 0;
    const handleConfirm = () => {
        const chosenUnit = [activeSize?.name, activeColor?.name].filter(Boolean).join(" • ") || product.unit || product.qty;
        onAddToCart({
            name: product.name,
            price: currentPrice,
            mrp: currentMrp,
            shop: product.shop,
            emoji: product.emoji || "🛍️",
            img: product.img,
            unit: chosenUnit,
            weight: activeSize?.name || product.weight,
            selectedSize: activeSize?.name,
            selectedColor: activeColor?.name,
            qty: Math.max(1, qty),
            __skipVariantModal: true,
        });
        onClose();
    };
    return (_jsxs("div", { className: "productvariantmodal__overlay-001", children: [_jsx("div", { className: "productvariantmodal__overlay-002 animate-in fade-in", onClick: onClose, "aria-hidden": "true" }), _jsxs("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "variant-modal-title", className: "productvariantmodal__card-001 animate-in slide-in-from-bottom-8", children: [_jsx("div", { className: "productvariantmodal__layout-001", children: _jsx("div", { className: "productvariantmodal__pill-001" }) }), _jsxs("div", { className: "productvariantmodal__layout-002", children: [_jsxs("div", { className: "productvariantmodal__layout-003", children: [_jsxs("div", { className: "productvariantmodal__card-002", children: [product.img ? (_jsx("img", { src: product.img, alt: product.name, className: "productvariantmodal__image-001" })) : (_jsx("span", { className: "productvariantmodal__text-001", children: product.emoji || "🛍️" })), hasDiscount && (_jsxs("span", { className: "productvariantmodal__text-002", children: [discountPercent, "% OFF"] }))] }), _jsxs("div", { className: "productvariantmodal__container-001", children: [product.shop && (_jsxs("span", { className: "productvariantmodal__status-badge-001", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsx("span", { className: "productvariantmodal__text-003", children: product.shop })] })), _jsx("h2", { id: "variant-modal-title", className: "productvariantmodal__heading-001", children: product.name }), _jsxs("div", { className: "productvariantmodal__layout-004", children: [_jsxs("span", { className: "productvariantmodal__text-004", children: ["\u20B9", currentPrice] }), hasDiscount && (_jsxs("span", { className: "productvariantmodal__text-005", children: ["\u20B9", currentMrp] }))] })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "productvariantmodal__action-button-001", "aria-label": "Close variant selector", children: "\u2715" })] }), _jsxs("div", { className: "productvariantmodal__container-002", children: [sizeOptions.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "productvariantmodal__layout-005", children: [_jsxs("span", { className: "productvariantmodal__text-006", children: [_jsx("span", { children: "\uD83D\uDCCF" }), _jsx("span", { children: "Select Size / Pack" })] }), activeSize && (_jsxs("span", { className: "productvariantmodal__text-007", children: ["Selected: ", activeSize.name] }))] }), _jsx("div", { className: "productvariantmodal__grid-001", children: sizeOptions.map((s) => {
                                            const isSelected = s.id === selectedSizeId;
                                            return (_jsxs("button", { type: "button", onClick: () => setSelectedSizeId(s.id || ""), className: `productvariantmodal__action-button-002 ${isSelected
                                                    ? "productvariantmodal__action-button-003"
                                                    : "productvariantmodal__primary-button-001"}`, children: [_jsxs("div", { className: "productvariantmodal__layout-006", children: [_jsx("span", { className: "productvariantmodal__text-008", children: s.name }), isSelected && (_jsx("span", { className: "productvariantmodal__status-badge-002", children: "\u2713" }))] }), _jsxs("div", { className: "productvariantmodal__layout-007", children: [_jsxs("span", { className: "productvariantmodal__text-009", children: ["\u20B9", s.price ?? product.price] }), s.mrp && s.mrp > (s.price ?? product.price) && (_jsxs("span", { className: "productvariantmodal__text-010", children: ["\u20B9", s.mrp] }))] })] }, s.id));
                                        }) })] })), colorOptions.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "productvariantmodal__layout-005", children: [_jsxs("span", { className: "productvariantmodal__text-006", children: [_jsx("span", { children: "\uD83C\uDFA8" }), _jsx("span", { children: "Select Colour" })] }), activeColor && (_jsx("span", { className: "productvariantmodal__text-007", children: activeColor.name }))] }), _jsx("div", { className: "productvariantmodal__layout-008", children: colorOptions.map((c) => {
                                            const isSelected = c.id === selectedColorId;
                                            return (_jsxs("button", { type: "button", onClick: () => setSelectedColorId(c.id || ""), className: `productvariantmodal__action-button-004 ${isSelected
                                                    ? "productvariantmodal__action-button-003"
                                                    : "productvariantmodal__primary-button-001"}`, children: [_jsx("span", { className: "productvariantmodal__status-badge-003", style: { backgroundColor: c.colorCode || "#6C2BD9" } }), _jsx("span", { children: c.name }), isSelected && (_jsx("span", { className: "productvariantmodal__text-011", children: "\u2713" }))] }, c.id));
                                        }) })] }))] }), _jsxs("div", { className: "productvariantmodal__layout-009", children: [_jsxs("div", { className: "productvariantmodal__layout-010", children: [_jsx("button", { type: "button", onClick: () => setQty((prev) => Math.max(1, prev - 1)), disabled: qty <= 1, className: "productvariantmodal__action-button-005", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "productvariantmodal__text-012", children: qty }), _jsx("button", { type: "button", onClick: () => setQty((prev) => Math.min(20, prev + 1)), className: "productvariantmodal__action-button-006", "aria-label": "Increase quantity", children: "+" })] }), _jsxs("button", { type: "button", onClick: handleConfirm, className: "productvariantmodal__primary-button-002", children: [_jsxs("span", { className: "productvariantmodal__text-013", children: [_jsx("span", { children: "\uD83D\uDED2" }), _jsx("span", { children: "Add to Cart" })] }), _jsxs("span", { className: "productvariantmodal__text-014", children: ["\u20B9", currentPrice * qty] })] })] })] })] }));
}
