import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from "react";
import ProductCard from "./ProductCard";
import { matchesProductSearch, matchesShopSearch } from "@/lib/searchUtils";
const POPULAR_SEARCHES = [
    { term: "Amul Milk", label: "Amul Milk", emoji: "🥛" },
    { term: "Tomato", label: "Tomato", emoji: "🍅" },
    { term: "Potato", label: "Potato", emoji: "🥔" },
    { term: "Atta", label: "Atta", emoji: "🌾" },
    { term: "Paneer", label: "Paneer", emoji: "🧀" },
    { term: "Paracetamol", label: "Paracetamol", emoji: "💊" },
    { term: "Red Apple", label: "Red Apple", emoji: "🍎" },
    { term: "Chips", label: "Chips", emoji: "🍿" },
];
const QUICK_FILTER_CHIPS = [
    { id: "all", label: "All Shops", emoji: "✨" },
    { id: "Grocery", label: "Grocery", emoji: "🛍️" },
    { id: "Fresh Produce", label: "Fresh Produce", emoji: "🥬" },
    { id: "Pharmacy", label: "Pharmacy", emoji: "💊" },
    { id: "Electronics", label: "Electronics", emoji: "🎧" },
];
/**
 * Robust category matching for shops
 */
function isShopMatchingCategory(shop, cat) {
    if (!cat || cat.toLowerCase() === "all")
        return true;
    const catLower = cat.toLowerCase().replace(/&/g, "and").trim();
    const tagLower = (shop.tag || "").toLowerCase().replace(/&/g, "and").trim();
    const nameLower = (shop.name || "").toLowerCase().replace(/&/g, "and").trim();
    if (tagLower === catLower || tagLower.includes(catLower) || catLower.includes(tagLower))
        return true;
    if ((catLower.includes("fruit") || catLower.includes("veg")) && (tagLower.includes("produce") || tagLower.includes("fresh")))
        return true;
    if (catLower.includes("grocer") && tagLower.includes("grocer"))
        return true;
    if (catLower.includes("pharm") && (tagLower.includes("pharm") || nameLower.includes("pharm")))
        return true;
    if (catLower.includes("electr") && (tagLower.includes("electr") || nameLower.includes("gadget")))
        return true;
    return false;
}
/**
 * Standard Shop Card Row
 * Master mobile target: 360 × 800 px
 * Uniform height: 72–76px
 * Full shop name visible on 1 line
 */
function ShopCardRow({ shop, onSelectShop, }) {
    const cleanDist = shop.dist
        ? shop.dist.includes("·")
            ? shop.dist.split("·")[0].trim()
            : shop.dist
        : "0.4 km";
    const reviewsCount = shop.reviews_count ||
        shop.review_count ||
        (shop.id === 1 ? 320 : shop.id === 2 ? 410 : shop.id === 3 ? 286 : shop.id === 4 ? 355 : shop.id === 5 ? 298 : 250);
    const freeDeliveryThreshold = shop.id === 4 ? "₹399" : shop.id === 5 ? "₹499" : "₹299";
    const shortOverlayName = shop.name.replace(/ Store$/i, "") + (shop.name.toLowerCase().includes("medplus") ? " ➕" : "");
    return (_jsxs("div", { onClick: () => onSelectShop(shop), className: "searchpage__card-001", children: [_jsxs("div", { className: "searchpage__container-001", children: [_jsx("div", { className: "searchpage__container-002 backdrop-blur-2xs", children: _jsx("span", { className: "searchpage__text-001", children: shortOverlayName }) }), _jsx("img", { src: shop.img || "/images/1655522060985-6769176edff7.jpg", alt: shop.name, className: "searchpage__image-001", loading: "lazy", onError: (e) => {
                            e.currentTarget.src =
                                "/images/1542838132-92c53300491e.jpg";
                        } })] }), _jsxs("div", { className: "searchpage__layout-001", children: [_jsx("div", { className: "searchpage__container-003", children: _jsx("h4", { className: "searchpage__heading-001", children: shop.name }) }), _jsx("div", { className: "searchpage__layout-002", children: _jsx("span", { className: `searchpage__status-badge-001 ${shop.tag?.toLowerCase().includes("grocer")
                                ? "searchpage__text-002"
                                : shop.tag?.toLowerCase().includes("produce") ||
                                    shop.tag?.toLowerCase().includes("fresh")
                                    ? "searchpage__text-003"
                                    : shop.tag?.toLowerCase().includes("pharm")
                                        ? "searchpage__text-003"
                                        : "searchpage__text-003"}`, children: shop.tag || "Local Shop" }) }), _jsxs("div", { className: "searchpage__layout-003", children: [_jsxs("span", { className: "searchpage__text-004", children: [_jsx("span", { children: "\u2B50" }), _jsx("span", { className: "searchpage__text-005", children: shop.rating }), _jsxs("span", { className: "searchpage__text-006", children: ["(", reviewsCount, ")"] })] }), _jsx("span", { className: "searchpage__text-007", children: "\u00B7" }), _jsxs("span", { className: "searchpage__text-008", children: [_jsx("span", { className: "searchpage__text-009", children: "\uD83D\uDE9A" }), _jsxs("span", { className: "searchpage__text-010", children: ["Free delivery above ", freeDeliveryThreshold] })] })] })] }), _jsxs("div", { className: "searchpage__layout-004", children: [_jsxs("span", { className: "searchpage__text-011", children: [_jsx("span", { children: "\uD83D\uDD52" }), _jsx("span", { children: shop.time || "15–25 min" })] }), _jsxs("span", { className: "searchpage__text-012", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: cleanDist })] })] })] }));
}
export default function SearchPage({ query, onQueryChange, products, shops, categories, cartItems, onAddToCart, onRemoveFromCart, onSelectShop, onBack: _onBack, initialCategory = null, onSelectCategory, onSelectProduct, }) {
    const [activeTab, setActiveTab] = useState("all");
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);
    // Sync initialCategory prop if it changes externally
    useEffect(() => {
        if (initialCategory !== undefined) {
            setSelectedCategory(initialCategory);
        }
    }, [initialCategory]);
    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    const handleCategoryChange = (cat) => {
        setSelectedCategory(cat);
        if (onSelectCategory) {
            onSelectCategory(cat || "all");
        }
    };
    const cleanQuery = query.trim().toLowerCase();
    // Filter Categories (Direct + Intelligent Synonym Matching)
    const matchedCategories = useMemo(() => {
        return categories.filter((c) => {
            const cleanLabel = c.label.toLowerCase().replace(/\n/g, " ");
            if (!cleanQuery)
                return true;
            if (cleanLabel.includes(cleanQuery) || cleanQuery.includes(cleanLabel))
                return true;
            return matchesProductSearch(cleanQuery, { name: cleanLabel, category: cleanLabel });
        });
    }, [categories, cleanQuery]);
    // Filter Shops
    const matchedShops = useMemo(() => {
        return shops.filter((s) => {
            if (selectedCategory && !isShopMatchingCategory(s, selectedCategory)) {
                return false;
            }
            if (!cleanQuery)
                return true;
            return matchesShopSearch(cleanQuery, s);
        });
    }, [shops, cleanQuery, selectedCategory]);
    // Filter Products (Supports English, Hindi, Hinglish e.g. aalu -> potato, tamatar -> tomato)
    const matchedProducts = useMemo(() => {
        return products.filter((p) => {
            if (selectedCategory) {
                const catLower = selectedCategory.toLowerCase();
                const shopObj = shops.find((s) => s.name === p.shop);
                if (shopObj && !isShopMatchingCategory(shopObj, selectedCategory)) {
                    if (!matchesProductSearch(catLower, p))
                        return false;
                }
            }
            if (!cleanQuery)
                return true;
            return matchesProductSearch(cleanQuery, p);
        });
    }, [products, shops, cleanQuery, selectedCategory]);
    const totalResults = matchedProducts.length + matchedShops.length + matchedCategories.length;
    const getCartQty = (productName) => {
        const item = cartItems.find((i) => i.name === productName);
        return item ? item.qty : 0;
    };
    return (_jsxs("div", { className: "animate-in fade-in searchpage__container-004", children: [_jsx("h1", { className: "searchpage__heading-002", children: cleanQuery ? `Search Results for "${cleanQuery}" | MohallaShop` : "Search Local Stores & Products | MohallaShop" }), _jsx("div", { className: "searchpage__container-005", children: selectedCategory ? (_jsxs("div", { className: "searchpage__layout-005", children: [_jsxs("div", { className: "searchpage__layout-006", children: [_jsx("span", { className: "searchpage__text-013", children: "Filtered by:" }), _jsxs("button", { type: "button", onClick: () => handleCategoryChange(null), className: "searchpage__danger-button-001", "aria-label": `Remove ${selectedCategory} filter`, children: [_jsx("span", { className: "searchpage__status-badge-002" }), _jsx("span", { children: selectedCategory }), _jsx("span", { className: "searchpage__text-014", children: "\u2715" })] })] }), _jsx("button", { type: "button", onClick: () => handleCategoryChange(null), className: "searchpage__action-button-001", children: "Show all" })] })) : (_jsx("div", { className: "searchpage__layout-007 no-scrollbar", children: QUICK_FILTER_CHIPS.map((cat) => (_jsxs("button", { type: "button", onClick: () => {
                            if (cat.id === "all")
                                handleCategoryChange(null);
                            else
                                handleCategoryChange(cat.id);
                        }, className: `searchpage__action-button-002 ${(cat.id === "all" && !selectedCategory) || selectedCategory === cat.id
                            ? "searchpage__action-button-003"
                            : "searchpage__action-button-004"}`, children: [_jsx("span", { children: cat.emoji }), _jsx("span", { children: cat.label })] }, cat.id))) })) }), !cleanQuery && (_jsxs("div", { className: "searchpage__container-006", children: [_jsxs("div", { className: "searchpage__card-002", children: [_jsxs("div", { className: "searchpage__layout-008", children: [_jsxs("div", { className: "searchpage__layout-009", children: [_jsx("span", { className: "searchpage__text-015", children: "\u26A1" }), _jsx("h3", { className: "searchpage__heading-003", children: "Popular Searches" })] }), _jsx("span", { className: "searchpage__text-016", children: "Trending" })] }), _jsx("div", { className: "searchpage__layout-010", children: POPULAR_SEARCHES.map((item) => (_jsxs("button", { type: "button", onClick: () => onQueryChange(item.term), className: "searchpage__action-button-005", children: [_jsx("span", { className: "searchpage__text-017", children: item.emoji }), _jsx("span", { className: "searchpage__text-010", children: item.label })] }, item.term))) })] }), _jsxs("div", { className: "searchpage__container-007", children: [_jsxs("div", { className: "searchpage__layout-011", children: [_jsx("div", { className: "searchpage__layout-012", children: "\uD83C\uDFEA" }), _jsxs("div", { className: "searchpage__container-003", children: [_jsx("h3", { className: "searchpage__heading-004", children: "Search by Local Shops" }), _jsx("p", { className: "searchpage__copy-001", children: "Find trusted shops near you" })] })] }), matchedShops.length > 0 ? (_jsx("div", { className: "searchpage__layout-013", children: matchedShops.map((shop) => (_jsx(ShopCardRow, { shop: shop, onSelectShop: onSelectShop }, shop.name))) })) : (_jsxs("div", { className: "searchpage__card-003", children: [_jsxs("p", { className: "searchpage__copy-002", children: ["No shops found in \u201C", selectedCategory, "\u201D"] }), _jsx("button", { type: "button", onClick: () => handleCategoryChange(null), className: "searchpage__action-button-006", children: "View All Shops" })] }))] })] })), cleanQuery && totalResults === 0 && (_jsxs("div", { className: "searchpage__card-004", children: [_jsx("div", { className: "searchpage__container-008", children: "\uD83D\uDD0D" }), _jsxs("h3", { className: "searchpage__heading-005", children: ["No results found for \u201C", query, "\u201D"] }), _jsx("p", { className: "searchpage__copy-003", children: "We couldn't find any products, shops, or categories matching your search. Try different keywords like \u201Cmilk\u201D, \u201Ctomato\u201D, or \u201Ckirana\u201D." }), _jsx("div", { className: "searchpage__layout-014", children: ["Amul Milk", "Tomato", "Potato", "Atta", "Pharmacy", "Fresh Bazaar"].map((term) => (_jsxs("button", { type: "button", onClick: () => onQueryChange(term), className: "searchpage__action-button-007", children: ["Try \u201C", term, "\u201D"] }, term))) })] })), cleanQuery && totalResults > 0 && (_jsxs("div", { className: "searchpage__container-009", children: [_jsxs("div", { className: "searchpage__layout-007 no-scrollbar", children: [_jsxs("button", { type: "button", onClick: () => setActiveTab("all"), className: `searchpage__action-button-008 ${activeTab === "all"
                                    ? "searchpage__action-button-009"
                                    : "searchpage__action-button-010"}`, children: ["All (", totalResults, ")"] }), matchedShops.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("shops"), className: `searchpage__action-button-008 ${activeTab === "shops"
                                    ? "searchpage__action-button-009"
                                    : "searchpage__action-button-010"}`, children: ["Shops (", matchedShops.length, ")"] })), matchedProducts.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("products"), className: `searchpage__action-button-008 ${activeTab === "products"
                                    ? "searchpage__action-button-009"
                                    : "searchpage__action-button-010"}`, children: ["Products (", matchedProducts.length, ")"] })), matchedCategories.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("categories"), className: `searchpage__action-button-008 ${activeTab === "categories"
                                    ? "searchpage__action-button-009"
                                    : "searchpage__action-button-010"}`, children: ["Categories (", matchedCategories.length, ")"] }))] }), (activeTab === "all" || activeTab === "shops") && matchedShops.length > 0 && (_jsxs("div", { className: "searchpage__container-007", children: [_jsx("div", { className: "searchpage__layout-015", children: _jsxs("h3", { className: "searchpage__heading-006", children: [_jsx("span", { children: "\uD83C\uDFEA" }), " Local Shops (", matchedShops.length, ")"] }) }), _jsx("div", { className: "searchpage__layout-013", children: matchedShops.map((shop) => (_jsx(ShopCardRow, { shop: shop, onSelectShop: onSelectShop }, shop.name))) })] })), (activeTab === "all" || activeTab === "products") && matchedProducts.length > 0 && (_jsxs("div", { className: "searchpage__card-005", children: [_jsxs("div", { className: "searchpage__layout-016", children: [_jsxs("h3", { className: "searchpage__heading-006", children: [_jsx("span", { children: "\uD83D\uDCE6" }), " Products (", matchedProducts.length, ")"] }), _jsx("span", { className: "searchpage__text-018", children: "Tap to add or view shop" })] }), _jsx("div", { className: "product-grid", children: matchedProducts.map((product, idx) => {
                                    const qty = getCartQty(product.name);
                                    return (_jsx(ProductCard, { product: product, cartQty: qty, onAdd: onAddToCart, onRemove: onRemoveFromCart, onProductClick: onSelectProduct, onImageClick: () => {
                                            if (onSelectProduct) {
                                                onSelectProduct(product);
                                            }
                                            else {
                                                const targetShop = shops.find((s) => s.name === product.shop);
                                                if (targetShop)
                                                    onSelectShop(targetShop);
                                            }
                                        } }, `${product.name}-${product.shop}-${idx}`));
                                }) })] })), (activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (_jsxs("div", { className: "searchpage__card-005", children: [_jsx("div", { className: "searchpage__layout-016", children: _jsxs("h3", { className: "searchpage__heading-006", children: [_jsx("span", { children: "\uD83C\uDFF7\uFE0F" }), " Categories (", matchedCategories.length, ")"] }) }), _jsx("div", { className: "searchpage__layout-017", children: matchedCategories.map((cat, idx) => (_jsxs("button", { type: "button", onClick: () => {
                                        const clean = cat.label.replace(/\n/g, " ");
                                        onQueryChange(clean);
                                    }, className: "searchpage__action-button-011 hover-lift", children: [_jsx("span", { className: "searchpage__text-019", children: cat.emoji }), _jsx("span", { children: cat.label.replace(/\n/g, " ") }), _jsx("span", { className: "searchpage__text-020", children: "\u2192" })] }, idx))) })] }))] }))] }));
}
