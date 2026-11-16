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
    return (_jsxs("div", { onClick: () => onSelectShop(shop), className: "bg-white rounded-2xl border border-[#EBE7F5] hover:border-[#6C2BD9]/50 hover:bg-[#FAF9FF]/40 p-2 min-[360px]:p-2 sm:p-2.5 transition-all cursor-pointer group shadow-2xs hover:shadow-xs flex items-center gap-2 min-[360px]:gap-2.5 sm:gap-3.5 relative overflow-hidden min-h-[70px] min-[360px]:min-h-[74px] sm:min-h-[78px]", children: [_jsxs("div", { className: "w-[52px] h-[52px] min-[360px]:w-[56px] min-[360px]:h-[56px] sm:w-[64px] sm:h-[64px] rounded-xl overflow-hidden shrink-0 relative border border-black/5 bg-[#F6F4FB]", children: [_jsx("div", { className: "absolute top-0 inset-x-0 bg-black/65 backdrop-blur-2xs py-0.5 px-0.5 text-center z-10", children: _jsx("span", { className: "text-[6.5px] min-[360px]:text-[7px] sm:text-[7.5px] font-bold text-white tracking-tight truncate block leading-tight", children: shortOverlayName }) }), _jsx("img", { src: shop.img || "/images/1655522060985-6769176edff7.jpg", alt: shop.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300", loading: "lazy", onError: (e) => {
                            e.currentTarget.src =
                                "/images/1542838132-92c53300491e.jpg";
                        } })] }), _jsxs("div", { className: "min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5 overflow-hidden", children: [_jsx("div", { className: "min-w-0", children: _jsx("h4", { className: "font-display font-bold text-[#171329] text-[12px] min-[360px]:text-[12.5px] min-[400px]:text-[13px] leading-tight group-hover:text-[#6C2BD9] transition-colors truncate", children: shop.name }) }), _jsx("div", { className: "flex items-center gap-1.5 min-w-0", children: _jsx("span", { className: `text-[7px] min-[360px]:text-[7.5px] font-bold px-1.5 py-0.5 rounded-full shrink-0 whitespace-nowrap leading-none ${shop.tag?.toLowerCase().includes("grocer")
                                ? "bg-[#DCFCE7] text-[#15803D]"
                                : shop.tag?.toLowerCase().includes("produce") ||
                                    shop.tag?.toLowerCase().includes("fresh")
                                    ? "bg-[#EDE9FE] text-[#6C2BD9]"
                                    : shop.tag?.toLowerCase().includes("pharm")
                                        ? "bg-[#EDE9FE] text-[#6C2BD9]"
                                        : "bg-[#EDE9FE] text-[#6C2BD9]"}`, children: shop.tag || "Local Shop" }) }), _jsxs("div", { className: "flex items-center gap-1.5 min-w-0 text-[8px] min-[360px]:text-[8.5px] leading-none whitespace-nowrap", children: [_jsxs("span", { className: "flex items-center gap-0.5 shrink-0", children: [_jsx("span", { children: "\u2B50" }), _jsx("span", { className: "font-bold text-[#171329]", children: shop.rating }), _jsxs("span", { className: "text-[#6B6580]", children: ["(", reviewsCount, ")"] })] }), _jsx("span", { className: "text-[#D1D5DB] shrink-0", children: "\u00B7" }), _jsxs("span", { className: "font-semibold text-[#15803D] flex items-center gap-0.5 truncate", children: [_jsx("span", { className: "shrink-0", children: "\uD83D\uDE9A" }), _jsxs("span", { className: "truncate", children: ["Free delivery above ", freeDeliveryThreshold] })] })] })] }), _jsxs("div", { className: "flex flex-col items-end justify-center self-stretch shrink-0 py-0.5 gap-1 text-right", children: [_jsxs("span", { className: "text-[9.5px] min-[360px]:text-[10px] font-bold text-[#6C2BD9] bg-purple-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 border border-purple-100 whitespace-nowrap", children: [_jsx("span", { children: "\uD83D\uDD52" }), _jsx("span", { children: shop.time || "15–25 min" })] }), _jsxs("span", { className: "text-[9px] min-[360px]:text-[9.5px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 border border-amber-200/60 whitespace-nowrap", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: cleanDist })] })] })] }));
}
export default function SearchPage({ query, onQueryChange, products, shops, categories, cartItems, onAddToCart, onRemoveFromCart, onSelectShop, onBack: _onBack, initialCategory = null, onSelectCategory, }) {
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
    return (_jsxs("div", { className: "animate-in fade-in duration-200 pb-4 sm:pb-6 w-full px-0 sm:px-1", children: [_jsx("h1", { className: "sr-only", children: cleanQuery ? `Search Results for "${cleanQuery}" | MohallaShop` : "Search Local Stores & Products | MohallaShop" }), _jsx("div", { className: "pt-1.5 pb-2 px-0.5", children: selectedCategory ? (_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-[11px] text-[#7C6FA0] font-medium", children: "Filtered by:" }), _jsxs("button", { type: "button", onClick: () => handleCategoryChange(null), className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#EDE9FE] text-[#5B21F5] border border-[#DDD6FE] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all cursor-pointer shadow-2xs group", "aria-label": `Remove ${selectedCategory} filter`, children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block shrink-0" }), _jsx("span", { children: selectedCategory }), _jsx("span", { className: "text-[11px] font-black text-[#6C2BD9] group-hover:text-rose-600", children: "\u2715" })] })] }), _jsx("button", { type: "button", onClick: () => handleCategoryChange(null), className: "text-[11px] font-semibold text-[#7C6FA0] hover:text-[#5B21F5] cursor-pointer", children: "Show all" })] })) : (_jsx("div", { className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5", children: QUICK_FILTER_CHIPS.map((cat) => (_jsxs("button", { type: "button", onClick: () => {
                            if (cat.id === "all")
                                handleCategoryChange(null);
                            else
                                handleCategoryChange(cat.id);
                        }, className: `px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-all cursor-pointer flex items-center gap-1 leading-none ${(cat.id === "all" && !selectedCategory) || selectedCategory === cat.id
                            ? "bg-[#6C2BD9] text-white shadow-2xs font-bold"
                            : "bg-[#FAF9FF] text-[#5B21F5] border border-[#DDD6FE] hover:bg-[#EDE9FE]"}`, children: [_jsx("span", { children: cat.emoji }), _jsx("span", { children: cat.label })] }, cat.id))) })) }), !cleanQuery && (_jsxs("div", { className: "space-y-3 min-[360px]:space-y-3.5 sm:space-y-4", children: [_jsxs("div", { className: "bg-white rounded-xl border border-[#EDE8F8] p-2 min-[360px]:p-2.5 sm:p-3 shadow-2xs", children: [_jsxs("div", { className: "flex items-center justify-between mb-1.5 px-0.5", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "text-[11px] min-[360px]:text-[12px] text-amber-500 leading-none", children: "\u26A1" }), _jsx("h3", { className: "text-[11px] min-[360px]:text-[11.5px] sm:text-xs font-bold text-[#171329] tracking-tight", children: "Popular Searches" })] }), _jsx("span", { className: "text-[9px] min-[360px]:text-[9.5px] text-[#7C6FA0] font-medium", children: "Trending" })] }), _jsx("div", { className: "flex flex-wrap gap-1 min-[360px]:gap-1.5", children: POPULAR_SEARCHES.map((item) => (_jsxs("button", { type: "button", onClick: () => onQueryChange(item.term), className: "inline-flex items-center gap-1 px-2 min-[360px]:px-2.5 py-1 rounded-full text-[10px] min-[360px]:text-[10.5px] sm:text-[11px] font-medium bg-[#FAF9FF] hover:bg-[#EDE8FE] text-[#5B21F5] border border-[#E3DEF5] hover:border-[#C4B5FD] transition-all cursor-pointer active:scale-95 leading-none", children: [_jsx("span", { className: "text-[10.5px] min-[360px]:text-[11px] shrink-0", children: item.emoji }), _jsx("span", { className: "truncate", children: item.label })] }, item.term))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center gap-2 px-0.5", children: [_jsx("div", { className: "w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-sm min-[360px]:text-base shadow-2xs shrink-0", children: "\uD83C\uDFEA" }), _jsxs("div", { className: "min-w-0", children: [_jsx("h3", { className: "font-display font-black text-[#171329] text-[13.5px] min-[360px]:text-[14.5px] sm:text-base tracking-tight leading-tight", children: "Search by Local Shops" }), _jsx("p", { className: "text-[9.5px] min-[360px]:text-[10px] sm:text-[11px] text-[#6B6580] mt-0.5 leading-none", children: "Find trusted shops near you" })] })] }), matchedShops.length > 0 ? (_jsx("div", { className: "flex flex-col gap-2 sm:gap-2.5", children: matchedShops.map((shop) => (_jsx(ShopCardRow, { shop: shop, onSelectShop: onSelectShop }, shop.name))) })) : (_jsxs("div", { className: "bg-white rounded-2xl border border-[#EBE7F5] p-6 text-center shadow-2xs", children: [_jsxs("p", { className: "text-xs text-[#7C6FA0] mb-2", children: ["No shops found in \u201C", selectedCategory, "\u201D"] }), _jsx("button", { type: "button", onClick: () => handleCategoryChange(null), className: "px-3 py-1 bg-[#6C2BD9] text-white text-xs font-bold rounded-lg cursor-pointer", children: "View All Shops" })] }))] })] })), cleanQuery && totalResults === 0 && (_jsxs("div", { className: "bg-white rounded-2xl border border-[#E4E0F5] p-6 sm:p-10 text-center shadow-xs", children: [_jsx("div", { className: "text-4xl sm:text-5xl mb-3", children: "\uD83D\uDD0D" }), _jsxs("h3", { className: "text-base sm:text-lg font-bold text-[#1A1A2E] mb-1", children: ["No results found for \u201C", query, "\u201D"] }), _jsx("p", { className: "text-xs sm:text-sm text-[#7C6FA0] max-w-md mx-auto mb-5", children: "We couldn't find any products, shops, or categories matching your search. Try different keywords like \u201Cmilk\u201D, \u201Ctomato\u201D, or \u201Ckirana\u201D." }), _jsx("div", { className: "flex flex-wrap justify-center gap-1.5 sm:gap-2", children: ["Amul Milk", "Tomato", "Potato", "Atta", "Pharmacy", "Fresh Bazaar"].map((term) => (_jsxs("button", { type: "button", onClick: () => onQueryChange(term), className: "px-3 py-1.5 bg-[#F0EEFF] text-[#5B21F5] text-xs font-bold rounded-xl hover:bg-[#E0DAFE] transition-colors", children: ["Try \u201C", term, "\u201D"] }, term))) })] })), cleanQuery && totalResults > 0 && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5", children: [_jsxs("button", { type: "button", onClick: () => setActiveTab("all"), className: `px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${activeTab === "all"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"}`, children: ["All (", totalResults, ")"] }), matchedShops.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("shops"), className: `px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${activeTab === "shops"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"}`, children: ["Shops (", matchedShops.length, ")"] })), matchedProducts.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("products"), className: `px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${activeTab === "products"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"}`, children: ["Products (", matchedProducts.length, ")"] })), matchedCategories.length > 0 && (_jsxs("button", { type: "button", onClick: () => setActiveTab("categories"), className: `px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${activeTab === "categories"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-[#6B6580] border border-[#E4E0F5]"}`, children: ["Categories (", matchedCategories.length, ")"] }))] }), (activeTab === "all" || activeTab === "shops") && matchedShops.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "flex items-center justify-between px-0.5", children: _jsxs("h3", { className: "text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5", children: [_jsx("span", { children: "\uD83C\uDFEA" }), " Local Shops (", matchedShops.length, ")"] }) }), _jsx("div", { className: "flex flex-col gap-2 sm:gap-2.5", children: matchedShops.map((shop) => (_jsx(ShopCardRow, { shop: shop, onSelectShop: onSelectShop }, shop.name))) })] })), (activeTab === "all" || activeTab === "products") && matchedProducts.length > 0 && (_jsxs("div", { className: "bg-white rounded-2xl border border-[#E4E0F5] p-3 sm:p-4 shadow-xs", children: [_jsxs("div", { className: "flex items-center justify-between mb-2.5", children: [_jsxs("h3", { className: "text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5", children: [_jsx("span", { children: "\uD83D\uDCE6" }), " Products (", matchedProducts.length, ")"] }), _jsx("span", { className: "text-[11px] text-[#7C6FA0]", children: "Tap to add or view shop" })] }), _jsx("div", { className: "product-grid", children: matchedProducts.map((product, idx) => {
                                    const qty = getCartQty(product.name);
                                    return (_jsx(ProductCard, { product: product, cartQty: qty, onAdd: onAddToCart, onRemove: onRemoveFromCart, onImageClick: () => {
                                            const targetShop = shops.find((s) => s.name === product.shop);
                                            if (targetShop)
                                                onSelectShop(targetShop);
                                        } }, `${product.name}-${product.shop}-${idx}`));
                                }) })] })), (activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (_jsxs("div", { className: "bg-white rounded-2xl border border-[#E4E0F5] p-3 sm:p-4 shadow-xs", children: [_jsx("div", { className: "flex items-center justify-between mb-2.5", children: _jsxs("h3", { className: "text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-1.5", children: [_jsx("span", { children: "\uD83C\uDFF7\uFE0F" }), " Categories (", matchedCategories.length, ")"] }) }), _jsx("div", { className: "flex flex-wrap gap-2", children: matchedCategories.map((cat, idx) => (_jsxs("button", { type: "button", onClick: () => {
                                        const clean = cat.label.replace(/\n/g, " ");
                                        onQueryChange(clean);
                                    }, className: "flex items-center gap-2 px-3 py-1.5 bg-[#FAF9FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl text-xs font-bold text-[#5B21F5] transition-all hover-lift", children: [_jsx("span", { className: "text-base", children: cat.emoji }), _jsx("span", { children: cat.label.replace(/\n/g, " ") }), _jsx("span", { className: "text-xs text-[#7C3AED]", children: "\u2192" })] }, idx))) })] }))] }))] }));
}
