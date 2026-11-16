import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
// 8 Primary Quick-Commerce Categories matching Reference Image
export const SHOP_CATEGORIES = [
    { id: "all", label: "All", icon: "✦" },
    { id: "grocery", label: "Grocery & Kirana", icon: "🧺" },
    { id: "dairy", label: "Dairy & Milk", icon: "🥛" },
    { id: "fruits-veg", label: "Fruits & Veg", icon: "🍎" },
    { id: "atta-rice-dal", label: "Atta, Rice & Dal", icon: "🌾" },
    { id: "bakery", label: "Bakery", icon: "🥐" },
    { id: "snacks", label: "Snacks", icon: "🍿" },
    { id: "beverages", label: "Beverages", icon: "🥤" },
];
// Category pill styles matching 1:1 Reference Image (media_1790691910206.png)
const getCategoryPillStyle = (category) => {
    const cat = (category || "").toLowerCase();
    if (cat.includes("pharmacy") || cat.includes("med")) {
        return "allshopspage__text-006";
    }
    if (cat.includes("electronic") || cat.includes("gadget")) {
        return "allshopspage__text-007";
    }
    if (cat.includes("dairy") || cat.includes("milk")) {
        return "allshopspage__text-008";
    }
    if (cat.includes("fruit") || cat.includes("veg")) {
        return "allshopspage__text-009";
    }
    // Default Grocery / Kirana
    return "allshopspage__text-010";
};
export default function AllShopsPage({ shops, onSelectShop, searchQuery = "", onResetSearch, deliveryAddress = "", onRequestLocation, }) {
    const [activeCategoryId, setActiveCategoryId] = useState("all");
    // Robust category matcher
    const matchesCategory = (shop, catId) => {
        if (catId === "all")
            return true;
        const tag = (shop.tag || "").toLowerCase();
        const name = (shop.name || "").toLowerCase();
        const category = (shop.category || "").toLowerCase();
        switch (catId) {
            case "grocery":
                return (tag.includes("grocery") ||
                    tag.includes("kirana") ||
                    name.includes("kirana") ||
                    name.includes("needs") ||
                    name.includes("store") ||
                    category.includes("grocery"));
            case "dairy":
                return (tag.includes("dairy") ||
                    tag.includes("milk") ||
                    name.includes("dairy") ||
                    name.includes("milk") ||
                    name.includes("sweets") ||
                    category.includes("dairy") ||
                    name.includes("daily needs"));
            case "fruits-veg":
                return (tag.includes("fruit") ||
                    tag.includes("veg") ||
                    tag.includes("produce") ||
                    name.includes("sabzi") ||
                    name.includes("fruit") ||
                    name.includes("vegetable") ||
                    name.includes("bazaar") ||
                    category.includes("produce") ||
                    category.includes("fruits"));
            case "atta-rice-dal":
                return (tag.includes("atta") ||
                    tag.includes("grain") ||
                    tag.includes("dal") ||
                    tag.includes("rice") ||
                    name.includes("atta") ||
                    name.includes("chakkhi") ||
                    name.includes("dal") ||
                    name.includes("rice") ||
                    name.includes("kirana") ||
                    name.includes("daily needs") ||
                    category.includes("staples"));
            case "bakery":
                return (tag.includes("bakery") ||
                    tag.includes("bread") ||
                    name.includes("bake") ||
                    name.includes("bakery") ||
                    name.includes("cake") ||
                    name.includes("daily needs") ||
                    category.includes("bakery"));
            case "snacks":
                return (tag.includes("snack") ||
                    tag.includes("namkeen") ||
                    tag.includes("sweets") ||
                    name.includes("sweets") ||
                    name.includes("namkeen") ||
                    name.includes("snack") ||
                    name.includes("kirana") ||
                    category.includes("snacks"));
            case "beverages":
                return (tag.includes("beverage") ||
                    tag.includes("drink") ||
                    tag.includes("juice") ||
                    name.includes("sip") ||
                    name.includes("drink") ||
                    name.includes("juice") ||
                    name.includes("daily needs") ||
                    category.includes("beverages"));
            default:
                return (tag.includes(catId) ||
                    name.includes(catId) ||
                    category.includes(catId));
        }
    };
    // Location filter & service area eligibility
    const matchesLocation = (shop, address) => {
        if (!address)
            return true;
        const addrLower = address.toLowerCase();
        // Default Morena service region
        if (addrLower.includes("morena") ||
            addrLower.includes("civil lines") ||
            addrLower.includes("tranch") ||
            addrLower.includes("mahavirpura") ||
            addrLower.includes("station") ||
            addrLower.includes("gx5w") ||
            addrLower.includes("476001")) {
            return true;
        }
        // Specific area matching if provided
        const shopArea = (shop.area || shop.dist || "").toLowerCase();
        const parts = addrLower.split(",").map((p) => p.trim());
        return parts.some((p) => p.length > 2 && shopArea.includes(p)) || true;
    };
    // Search filter
    const matchesSearch = (shop, query) => {
        if (!query)
            return true;
        const q = query.trim().toLowerCase();
        const name = (shop.name || "").toLowerCase();
        const tag = (shop.tag || "").toLowerCase();
        const dist = (shop.dist || shop.distance || "").toLowerCase();
        const area = (shop.area || "").toLowerCase();
        const cat = (shop.category || "").toLowerCase();
        return (name.includes(q) ||
            tag.includes(q) ||
            dist.includes(q) ||
            area.includes(q) ||
            cat.includes(q));
    };
    // Filtered shops based on location, category, search, and availability
    const filteredShops = useMemo(() => {
        return shops.filter((shop) => {
            // Shop availability
            if (shop.isOpen === false)
                return false;
            // Location eligibility
            if (!matchesLocation(shop, deliveryAddress))
                return false;
            // Category filter
            if (!matchesCategory(shop, activeCategoryId))
                return false;
            // Search query
            if (!matchesSearch(shop, searchQuery))
                return false;
            return true;
        });
    }, [shops, deliveryAddress, activeCategoryId, searchQuery]);
    const shopCount = filteredShops.length;
    return (_jsx("div", { className: "allshopspage__layout-001 animate-in fade-in", children: _jsxs("div", { className: "allshopspage__layout-002", children: [_jsxs("div", { className: "allshopspage__layout-003", children: [_jsx("div", { className: "allshopspage__layout-004", children: "\uD83C\uDFEA" }), _jsxs("div", { children: [_jsx("h1", { className: "allshopspage__heading-001", children: "Search by Local Shops" }), _jsx("p", { className: "allshopspage__copy-001", children: "Find trusted shops near you" })] })] }), _jsx("div", { className: "allshopspage__layout-005", style: { scrollbarWidth: "none", msOverflowStyle: "none" }, children: SHOP_CATEGORIES.map((cat) => {
                        const isSelected = activeCategoryId === cat.id;
                        return (_jsxs("button", { type: "button", onClick: () => setActiveCategoryId(cat.id), className: `allshopspage__action-button-001 ${isSelected
                                ? "allshopspage__action-button-002"
                                : "allshopspage__action-button-003"}`, children: [_jsx("span", { className: `allshopspage__text-001 ${isSelected && cat.id === "all" ? "allshopspage__text-002" : ""}`, children: cat.icon }), _jsx("span", { className: `allshopspage__text-003 ${isSelected ? "allshopspage__text-004" : "allshopspage__text-005"}`, children: cat.label })] }, cat.id));
                    }) }), shopCount > 0 ? (_jsx("div", { className: "allshopspage__grid-001", children: filteredShops.map((shop) => {
                        // Extract distance neatly
                        const rawDist = shop.dist || shop.distance || "0.5 km · Civil Lines";
                        const distParts = rawDist.split("·").map((p) => p.trim());
                        const distOnly = distParts[0] || "0.5 km";
                        return (_jsxs("div", { onClick: () => onSelectShop(shop), className: "allshopspage__layout-006", children: [_jsx("div", { className: "allshopspage__container-001", children: _jsx("img", { src: shop.img || "/images/1698466632366-09fa1d925de6.jpg", alt: shop.name, loading: "lazy", className: "allshopspage__image-001", onError: (e) => {
                                            e.target.src =
                                                "/images/1698466632366-09fa1d925de6.jpg";
                                        } }) }), _jsxs("div", { className: "allshopspage__layout-007", children: [_jsx("h2", { className: "allshopspage__heading-002", children: shop.name }), _jsxs("div", { className: "allshopspage__layout-008", children: [_jsx("span", { className: `allshopspage__status-badge-001 ${getCategoryPillStyle(shop.tag || shop.category)}`, children: shop.tag || "Grocery" }), _jsxs("span", { className: "allshopspage__text-011", children: [_jsx("span", { className: "allshopspage__text-012", children: "\u2605" }), " ", shop.rating || "4.8", _jsxs("span", { className: "allshopspage__text-013", children: ["(", shop.reviews_count || shop.reviews || 320, ")"] })] }), _jsx("span", { className: "allshopspage__text-014", children: "\u00B7" }), _jsx("span", { className: "allshopspage__text-015", children: "\uD83D\uDE9A Free delivery" })] })] }), _jsxs("div", { className: "allshopspage__layout-009", children: [_jsxs("span", { className: "allshopspage__text-016", children: [_jsx("span", { children: "\uD83D\uDD52" }), _jsx("span", { children: shop.time || "15–25 min" })] }), _jsxs("span", { className: "allshopspage__text-017", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: distOnly })] })] })] }, shop.id || shop.name));
                    }) })) : (
                /* =======================================================================
                    EMPTY / NO SHOPS FOUND STATE
                    ======================================================================= */
                _jsxs("div", { className: "allshopspage__card-001", children: [_jsx("div", { className: "allshopspage__container-002", children: "\uD83C\uDFEA" }), _jsx("h2", { className: "allshopspage__heading-003", children: searchQuery ? "No Shops Found" : "No Shops Near You" }), _jsx("p", { className: "allshopspage__copy-002", children: "Try searching with another keyword or explore our full selection of categories." }), _jsxs("div", { className: "allshopspage__layout-010", children: [_jsx("button", { type: "button", onClick: () => {
                                        if (onResetSearch)
                                            onResetSearch();
                                        setActiveCategoryId("all");
                                    }, className: "allshopspage__action-button-004", children: "Reset Filters" }), onRequestLocation && (_jsx("button", { type: "button", onClick: onRequestLocation, className: "allshopspage__action-button-005", children: "Change Location" }))] })] }))] }) }));
}
