import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { ALL_SEARCH_PRODUCTS, DEALS_DATA, SHOPS } from "@/data/mockData";
import { matchesProductSearch } from "@/lib/searchUtils";
import { classifyProduct, getRankedProductsForSection } from "@/lib/productDiscoveryEngine";
const CATEGORY_FILTERS = [
    "All",
    "Fruits & Vegetables",
    "Dairy & Milk",
    "Grocery & Staples",
    "Snacks & Drinks",
    "Bakery & Breads",
    "Personal Care",
    "Medicines & Pharmacy",
    "Household Essentials",
];
export default function ProductListingPage({ title = "Products & Deals", subtitle = "Fresh essentials delivered in 15–25 minutes from local shops", initialCategory = "All", initialCollection, initialShopName, cartItems, onAdd, onRemove, onBack, onCartClick, onSelectShop, onSelectProduct, }) {
    const [selectedCategory, setSelectedCategory] = useState(initialCategory || "All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("featured");
    const [wishlist, setWishlist] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
        }
        catch {
            return [];
        }
    });
    useEffect(() => {
        if (initialCategory) {
            setSelectedCategory(initialCategory);
        }
    }, [initialCategory]);
    const totalCartCount = useMemo(() => {
        return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
    }, [cartItems]);
    const toggleWishlist = (productName) => {
        setWishlist((prev) => {
            const next = prev.includes(productName)
                ? prev.filter((id) => id !== productName)
                : [...prev, productName];
            try {
                localStorage.setItem("MohallShop_product_wishlist", JSON.stringify(next));
            }
            catch { }
            return next;
        });
    };
    const getQty = (productName) => {
        const item = cartItems.find((i) => i.name === productName);
        return item ? item.qty : 0;
    };
    // Combine and deduplicate base products
    const allAvailableProducts = useMemo(() => {
        const map = new Map();
        // First add Deals
        DEALS_DATA.forEach((d) => {
            const mrp = d.mrp || Math.round(d.price * 1.2);
            const discountPercent = mrp > d.price ? Math.round(((mrp - d.price) / mrp) * 100) : 15;
            map.set(d.name, {
                ...d,
                mrp,
                isDeal: true,
                discountPercent,
            });
        });
        // Then add all search products
        ALL_SEARCH_PRODUCTS.forEach((p) => {
            if (!map.has(p.name)) {
                const mrp = p.mrp || Math.round(p.price * 1.15);
                const discountPercent = mrp > p.price ? Math.round(((mrp - p.price) / mrp) * 100) : 10;
                map.set(p.name, {
                    ...p,
                    mrp,
                    isDeal: p.price <= 99,
                    discountPercent,
                });
            }
        });
        return Array.from(map.values());
    }, []);
    const filteredProducts = useMemo(() => {
        let list = [...allAvailableProducts];
        // Filter by collection if specified using deterministic discovery rules
        if (initialCollection === "deals" || title.toLowerCase().includes("deal")) {
            const classified = list.map((p) => classifyProduct(p));
            const ranked = getRankedProductsForSection(classified, "deals99", 100);
            list = ranked.length > 0 ? ranked : list.filter((p) => p.isDeal || p.price <= 99);
        }
        else if (initialCollection === "bestsellers") {
            const classified = list.map((p) => classifyProduct(p));
            const ranked = getRankedProductsForSection(classified, "bestsellers", 100);
            list = ranked.length > 0 ? ranked : list;
        }
        else if (initialCollection === "quick-needs") {
            const classified = list.map((p) => classifyProduct(p));
            const ranked = getRankedProductsForSection(classified, "everyday_essentials", 100);
            list = ranked.length > 0 ? ranked : list;
        }
        else if (initialCollection === "seasonal") {
            const classified = list.map((p) => classifyProduct(p));
            const ranked = getRankedProductsForSection(classified, "fresh_produce", 100);
            list = ranked.length > 0 ? ranked : list;
        }
        // Filter by category
        if (selectedCategory && selectedCategory !== "All") {
            const catLower = selectedCategory.toLowerCase();
            list = list.filter((p) => {
                const nameLower = p.name.toLowerCase();
                const shopLower = (p.shop || "").toLowerCase();
                if (catLower.includes("fruit") || catLower.includes("veg")) {
                    return (shopLower.includes("bazaar") ||
                        nameLower.includes("apple") ||
                        nameLower.includes("banana") ||
                        nameLower.includes("tomato") ||
                        nameLower.includes("potato") ||
                        nameLower.includes("onion") ||
                        nameLower.includes("cucumber") ||
                        nameLower.includes("chilli"));
                }
                if (catLower.includes("dairy") || catLower.includes("milk")) {
                    return (nameLower.includes("milk") ||
                        nameLower.includes("curd") ||
                        nameLower.includes("dahi") ||
                        nameLower.includes("paneer") ||
                        nameLower.includes("butter") ||
                        nameLower.includes("cheese") ||
                        nameLower.includes("amul"));
                }
                if (catLower.includes("atta") || catLower.includes("grain") || catLower.includes("staple") || catLower.includes("grocery")) {
                    return (nameLower.includes("atta") ||
                        nameLower.includes("rice") ||
                        nameLower.includes("dal") ||
                        nameLower.includes("sugar") ||
                        nameLower.includes("salt") ||
                        nameLower.includes("aashirvaad") ||
                        nameLower.includes("fortune") ||
                        shopLower.includes("kirana"));
                }
                if (catLower.includes("cold drink") || catLower.includes("juice") || catLower.includes("beverage")) {
                    return (nameLower.includes("drink") ||
                        nameLower.includes("coke") ||
                        nameLower.includes("pepsi") ||
                        nameLower.includes("juice") ||
                        nameLower.includes("frooti") ||
                        nameLower.includes("sprite") ||
                        nameLower.includes("soda"));
                }
                if (catLower.includes("snack") || catLower.includes("munchies")) {
                    return (nameLower.includes("chips") ||
                        nameLower.includes("namkeen") ||
                        nameLower.includes("lays") ||
                        nameLower.includes("kurkure") ||
                        nameLower.includes("biscuit") ||
                        nameLower.includes("snack"));
                }
                if (catLower.includes("sweet") || catLower.includes("chocolate") || catLower.includes("dessert")) {
                    return (nameLower.includes("chocolate") ||
                        nameLower.includes("silk") ||
                        nameLower.includes("cadbury") ||
                        nameLower.includes("kitkat") ||
                        nameLower.includes("ice cream") ||
                        nameLower.includes("sweet") ||
                        nameLower.includes("oreo"));
                }
                if (catLower.includes("tea") || catLower.includes("coffee") || catLower.includes("health drink")) {
                    return (nameLower.includes("tea") ||
                        nameLower.includes("coffee") ||
                        nameLower.includes("bournvita") ||
                        nameLower.includes("horlicks") ||
                        nameLower.includes("tata") ||
                        nameLower.includes("bru"));
                }
                if (catLower.includes("sauce") || catLower.includes("instant") || catLower.includes("maggi") || catLower.includes("noodle")) {
                    return (nameLower.includes("maggi") ||
                        nameLower.includes("ketchup") ||
                        nameLower.includes("sauce") ||
                        nameLower.includes("noodle") ||
                        nameLower.includes("pasta") ||
                        nameLower.includes("soup"));
                }
                if (catLower.includes("gourmet") || catLower.includes("world food")) {
                    return (nameLower.includes("olive") ||
                        nameLower.includes("pasta") ||
                        nameLower.includes("cheese") ||
                        nameLower.includes("dark chocolate") ||
                        nameLower.includes("sauce"));
                }
                if (catLower.includes("chicken") || catLower.includes("meat") || catLower.includes("fish") || catLower.includes("egg")) {
                    return (nameLower.includes("chicken") ||
                        nameLower.includes("meat") ||
                        nameLower.includes("fish") ||
                        nameLower.includes("egg") ||
                        shopLower.includes("meat"));
                }
                if (catLower.includes("oil") || catLower.includes("ghee") || catLower.includes("masala") || catLower.includes("spice")) {
                    return (nameLower.includes("oil") ||
                        nameLower.includes("ghee") ||
                        nameLower.includes("masala") ||
                        nameLower.includes("haldi") ||
                        nameLower.includes("mirch") ||
                        nameLower.includes("jeera") ||
                        nameLower.includes("fortune") ||
                        nameLower.includes("mustard"));
                }
                if (catLower.includes("bakery") || catLower.includes("bread")) {
                    return nameLower.includes("bread") || nameLower.includes("pav") || nameLower.includes("bun") || nameLower.includes("cake") || nameLower.includes("biscuit") || nameLower.includes("toast");
                }
                if (catLower.includes("personal") || catLower.includes("care")) {
                    return (nameLower.includes("soap") ||
                        nameLower.includes("shampoo") ||
                        nameLower.includes("paste") ||
                        nameLower.includes("dettol") ||
                        nameLower.includes("dove") ||
                        nameLower.includes("colgate"));
                }
                if (catLower.includes("pharmacy") || catLower.includes("medicine")) {
                    return (shopLower.includes("pharmacy") ||
                        nameLower.includes("tablet") ||
                        nameLower.includes("paracetamol") ||
                        nameLower.includes("pain") ||
                        nameLower.includes("balm"));
                }
                if (catLower.includes("cleaning") || catLower.includes("household")) {
                    return (nameLower.includes("surf") ||
                        nameLower.includes("vim") ||
                        nameLower.includes("cleaner") ||
                        nameLower.includes("harpic") ||
                        nameLower.includes("detergent") ||
                        nameLower.includes("dishwash"));
                }
                if (catLower.includes("baby")) {
                    return (nameLower.includes("pampers") ||
                        nameLower.includes("baby") ||
                        nameLower.includes("huggies") ||
                        nameLower.includes("diaper") ||
                        nameLower.includes("johnson"));
                }
                if (catLower.includes("pet")) {
                    return (nameLower.includes("pedigree") ||
                        nameLower.includes("whiskas") ||
                        nameLower.includes("pet") ||
                        nameLower.includes("dog") ||
                        nameLower.includes("cat"));
                }
                if (catLower.includes("stationery") || catLower.includes("game") || catLower.includes("book")) {
                    return (nameLower.includes("pen") ||
                        nameLower.includes("book") ||
                        nameLower.includes("note") ||
                        nameLower.includes("pencil"));
                }
                return true;
            });
        }
        // Filter by search query (intelligent synonym search)
        if (searchQuery.trim()) {
            list = list.filter((p) => matchesProductSearch(searchQuery, p));
        }
        // Filter by shop if specified
        if (initialShopName) {
            const sLower = initialShopName.toLowerCase();
            const shopMatches = list.filter((p) => (p.shop || "").toLowerCase().includes(sLower) ||
                sLower.includes((p.shop || "").toLowerCase()));
            if (shopMatches.length > 0) {
                list = shopMatches;
            }
        }
        // Sort
        if (sortBy === "price-asc") {
            list.sort((a, b) => a.price - b.price);
        }
        else if (sortBy === "price-desc") {
            list.sort((a, b) => b.price - a.price);
        }
        else if (sortBy === "discount") {
            list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
        }
        return list;
    }, [allAvailableProducts, initialCollection, initialShopName, title, selectedCategory, searchQuery, sortBy]);
    return (_jsxs("div", { className: "w-full animate-fade-in pb-20 pt-1 px-1 sm:px-2", children: [_jsx("div", { className: "flex items-center justify-between gap-3 mb-2 bg-white rounded-2xl px-3.5 py-2.5 border border-slate-100 shadow-xs", children: _jsxs("div", { children: [_jsxs("h1", { className: "font-extrabold text-xs sm:text-sm text-slate-900 leading-tight flex items-center gap-1.5", children: [_jsx("span", { children: title }), _jsxs("span", { className: "text-[9.5px] bg-[#6C2BD9] text-white font-bold px-2 py-0.2 rounded-full", children: [filteredProducts.length, " items"] })] }), _jsx("p", { className: "text-[9px] text-slate-500 font-medium mt-0.5", children: subtitle })] }) }), _jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mb-2", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search within products...", className: "w-full bg-white border border-slate-200 focus:border-[#6C2BD9] rounded-xl pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none shadow-2xs transition-all" }), _jsx("span", { className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs", children: "\uD83D\uDD0D" }), searchQuery && (_jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold w-4 h-4 flex items-center justify-center", children: "\u2715" }))] }), _jsxs("div", { className: "flex items-center gap-1 overflow-x-auto pb-0.5", style: { scrollbarWidth: "none" }, children: [_jsx("button", { type: "button", onClick: () => setSortBy("featured"), className: `px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${sortBy === "featured"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"}`, children: "\uD83D\uDD25 Featured" }), _jsx("button", { type: "button", onClick: () => setSortBy("price-asc"), className: `px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${sortBy === "price-asc"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"}`, children: "\u20B9 Low to High" }), _jsx("button", { type: "button", onClick: () => setSortBy("discount"), className: `px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${sortBy === "discount"
                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                    : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"}`, children: "\uD83C\uDFF7\uFE0F Max OFF" })] })] }), _jsx("div", { className: "flex gap-1.5 overflow-x-auto pb-2.5 mb-2 scroll-smooth", style: { scrollbarWidth: "none" }, children: CATEGORY_FILTERS.map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (_jsx("button", { type: "button", onClick: () => setSelectedCategory(cat), className: `px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 ${isActive
                            ? "bg-[#FFBE3B] text-slate-900 shadow-xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600 border border-transparent"}`, children: cat }, cat));
                }) }), filteredProducts.length === 0 ? (_jsxs("div", { className: "rounded-2xl bg-white border border-slate-100 p-8 text-center max-w-md mx-auto my-6 shadow-xs", children: [_jsx("div", { className: "text-4xl mb-2", children: "\uD83D\uDECD\uFE0F" }), _jsx("h3", { className: "font-extrabold text-slate-900 text-sm sm:text-base mb-1", children: "No Products Found" }), _jsx("p", { className: "text-xs text-slate-500 mb-4", children: "No items match your filter criteria. Try adjusting your query or category." }), _jsx("button", { type: "button", onClick: () => {
                            setSelectedCategory("All");
                            setSearchQuery("");
                            setSortBy("featured");
                        }, className: "bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer", children: "Reset Filters" })] })) : (_jsx("div", { className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5", children: filteredProducts.map((p, idx) => {
                    const qty = getQty(p.name);
                    const isFav = wishlist.includes(p.name);
                    const discount = p.discountPercent || (p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 20);
                    return (_jsxs("div", { className: "bg-white rounded-2xl border border-slate-100/90 shadow-2xs hover:shadow-md p-2 sm:p-2.5 flex flex-col justify-between transition-all group relative select-none h-full", children: [_jsxs("div", { className: "flex flex-col", children: [_jsx("button", { type: "button", onClick: (e) => {
                                            e.stopPropagation();
                                            toggleWishlist(p.name);
                                        }, className: `absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-transform active:scale-90 cursor-pointer z-10 ${isFav
                                            ? "text-rose-600"
                                            : "text-slate-400 hover:text-rose-500"}`, title: isFav ? "Remove from wishlist" : "Add to wishlist", "aria-label": "Toggle wishlist", children: _jsx("svg", { viewBox: "0 0 24 24", fill: isFav ? "currentColor" : "none", stroke: "currentColor", strokeWidth: 1.8, className: "w-3.5 h-3.5 sm:w-4 sm:h-4", children: _jsx("path", { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("div", { onClick: () => onSelectProduct && onSelectProduct(p), className: "relative rounded-xl overflow-hidden aspect-square bg-[#F8FAFC] mb-1.5 flex items-center justify-center p-1.5 cursor-pointer border border-slate-100/60", children: _jsx("img", { src: p.img || "/images/tomato_detail.jpg", alt: p.name, className: "w-full h-full object-contain", loading: "lazy", onError: (e) => {
                                                e.currentTarget.src = "/images/tomato_detail.jpg";
                                            } }) }), _jsx("div", { className: "h-7 sm:h-8 flex items-start overflow-hidden mb-0.5", children: _jsx("h3", { onClick: () => onSelectProduct && onSelectProduct(p), className: "font-extrabold text-[11px] sm:text-xs text-slate-900 leading-snug line-clamp-2 cursor-pointer hover:text-[#6C2BD9] transition-colors", title: p.name, children: p.name }) }), _jsx("div", { className: "h-4 flex items-center text-[8.5px] sm:text-[9.5px] text-slate-400 font-medium truncate mb-1", children: _jsxs("button", { type: "button", onClick: () => {
                                                if (onSelectShop) {
                                                    const matchedShop = SHOPS.find((s) => s.name === p.shop) || {
                                                        name: p.shop,
                                                        tag: "Grocery",
                                                        dist: "0.3 km",
                                                        time: "15–20 min",
                                                        min: "₹99",
                                                        rating: "4.8",
                                                        img: "/images/1655522060985-6769176edff7.jpg",
                                                    };
                                                    onSelectShop(matchedShop);
                                                }
                                            }, className: "hover:text-[#6C2BD9] hover:underline cursor-pointer truncate text-left", children: ["\uD83C\uDFEA ", p.shop] }) }), _jsxs("div", { className: "h-4 sm:h-5 flex items-baseline gap-1", children: [_jsxs("span", { className: "font-black text-xs sm:text-[13px] text-slate-900 leading-none", children: ["\u20B9", p.price] }), p.mrp && p.mrp > p.price && (_jsxs("span", { className: "text-[8.5px] sm:text-[9.5px] text-slate-400 line-through leading-none font-medium", children: ["\u20B9", p.mrp] }))] }), _jsx("div", { className: "h-4 sm:h-5 flex items-center my-1", children: _jsxs("span", { className: "bg-[#E6F8EE] text-[#00A859] font-black text-[8px] sm:text-[8.5px] px-1.5 py-0.5 rounded-md leading-tight", children: [discount, "% OFF"] }) })] }), _jsx("div", { className: "mt-auto pt-1.5 w-full", children: qty === 0 ? (_jsxs("button", { type: "button", onClick: (e) => onAdd({
                                        name: p.name,
                                        price: p.price,
                                        mrp: p.mrp,
                                        shop: p.shop,
                                        emoji: p.emoji || "🛍️",
                                        img: p.img || "",
                                        unit: p.qty,
                                    }, e), className: "w-full h-7 rounded-xl font-bold text-xs bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#D8C7FB] flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-2xs", children: [_jsx("span", { className: "text-xs font-black leading-none", children: "+" }), _jsx("span", { children: "Add" })] })) : (_jsxs("div", { className: "w-full h-7 rounded-xl bg-[#6C2BD9] text-white font-bold flex items-center justify-between px-1.5 shadow-2xs", children: [_jsx("button", { type: "button", onClick: () => onRemove(p.name), className: "w-5 h-full flex items-center justify-center font-black text-xs hover:bg-white/20 rounded active:scale-90 transition-transform cursor-pointer", title: "Decrease", children: "\u2013" }), _jsx("span", { className: "text-xs font-black px-1 min-w-[16px] text-center", children: qty }), _jsx("button", { type: "button", onClick: (e) => onAdd({
                                                name: p.name,
                                                price: p.price,
                                                mrp: p.mrp,
                                                shop: p.shop,
                                                emoji: p.emoji || "🛍️",
                                                img: p.img || "",
                                                unit: p.qty,
                                            }, e), className: "w-5 h-full flex items-center justify-center font-black text-xs hover:bg-white/20 rounded active:scale-90 transition-transform cursor-pointer", title: "Increase", children: "+" })] })) })] }, `${p.name}-${idx}`));
                }) }))] }));
}
