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
    return (_jsxs("div", { className: "w-full animate-fade-in pb-4 sm:pb-6", children: [_jsx("div", { className: "flex items-center justify-between gap-3 mb-2.5 sm:mb-3 bg-white/90 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-[#E8DFFF] shadow-xs", children: _jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#EDE9FE] to-[#F5F3FF] border border-[#DDD6FE] text-[#6C2BD9] flex items-center justify-center text-base sm:text-lg flex-shrink-0 shadow-2xs", children: "\uD83E\uDDFA" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("h1", { className: "font-display font-black text-xs sm:text-sm md:text-base text-[#171329] leading-tight flex items-center gap-1.5 truncate", children: [_jsx("span", { children: "Combo Offers" }), _jsx("span", { className: "text-[9px] sm:text-[10px] bg-[#6C2BD9] text-white font-extrabold px-2 py-0.5 rounded-full shadow-2xs flex-shrink-0", children: "Special Bundles" })] }), _jsxs("p", { className: "text-[9.5px] sm:text-[11px] text-[#6B6580] truncate mt-0.5", children: ["Save more with everyday grocery bundles (", filteredCombos.length, " available)"] })] })] }) }), _jsxs("div", { className: "space-y-2 mb-3", children: [_jsxs("div", { className: "relative w-full", children: [_jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search combo packages, atta, oil, tea...", className: "w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] focus:ring-2 focus:ring-[#6C2BD9]/15 rounded-xl pl-9 pr-8 py-2 text-xs text-[#171329] placeholder:text-[#8E88A8] outline-none shadow-2xs transition-all" }), _jsx("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-[#8E88A8] text-xs", children: "\uD83D\uDD0D" }), searchQuery && (_jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold w-5 h-5 flex items-center justify-center cursor-pointer", children: "\u2715" }))] }), _jsx("div", { className: "flex gap-1.5 sm:gap-2 overflow-x-auto pt-1.5 -mt-1 pb-2 -mx-0.5 px-0.5 scroll-smooth", style: { scrollbarWidth: "none" }, children: COMBO_CATEGORIES.map((cat) => {
                            const isActive = selectedCategory === cat.label;
                            return (_jsxs("button", { type: "button", onClick: () => setSelectedCategory(cat.label), className: `flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-extrabold text-[11px] sm:text-xs whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 shadow-2xs ${isActive
                                    ? "bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white shadow-xs"
                                    : "bg-white hover:bg-[#F3EDFF] text-[#6B6580] hover:text-[#6C2BD9] border border-[#E8DFFF]"}`, children: [_jsx("span", { children: cat.icon }), _jsx("span", { children: cat.label })] }, cat.label));
                        }) })] }), _jsxs("div", { className: "rounded-2xl bg-gradient-to-r from-[#FFF4E5] via-[#FFF9F0] to-[#FDE8D0] border border-[#FDE68A] p-3 sm:p-4 mb-3.5 relative overflow-hidden shadow-2xs flex items-center justify-between gap-3", children: [_jsxs("div", { className: "z-10 min-w-0 flex-1", children: [_jsx("div", { className: "inline-flex items-center gap-1 bg-[#9A3412]/10 text-[#9A3412] font-black text-[8.5px] sm:text-[9.5px] px-2 py-0.5 rounded-full mb-1 border border-[#9A3412]/20", children: _jsx("span", { children: "\u26A1 LIMITED TIME VALUE PACKS" }) }), _jsx("h2", { className: "font-display font-black text-[#5C1D06] text-sm sm:text-lg md:text-xl leading-tight", children: "Save More with Combo Offers" }), _jsx("p", { className: "text-[10px] sm:text-xs text-[#9A3412] mt-0.5 mb-1.5 leading-snug line-clamp-2", children: "Handpicked grocery bundles of atta, dairy, oil & snacks delivered in 15\u201325 mins." }), _jsxs("div", { className: "flex items-center gap-2.5 text-[9.5px] sm:text-[10.5px] text-[#7C2D12] font-extrabold", children: [_jsxs("span", { className: "flex items-center gap-0.5", children: [_jsx("span", { className: "text-emerald-600", children: "\u2713" }), " Free delivery"] }), _jsxs("span", { className: "flex items-center gap-0.5", children: [_jsx("span", { className: "text-emerald-600", children: "\u2713" }), " 100% Genuine"] })] })] }), _jsxs("div", { className: "relative flex-shrink-0", children: [_jsxs("div", { className: "absolute -top-1 -left-1 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#EF4444] text-white flex flex-col items-center justify-center text-center font-black shadow-md border border-white", children: [_jsx("span", { className: "text-[6px] sm:text-[7px] leading-tight", children: "UP TO" }), _jsx("span", { className: "text-[9px] sm:text-[11px] leading-none", children: "30%" }), _jsx("span", { className: "text-[6px] sm:text-[7px] leading-tight", children: "OFF" })] }), _jsx("div", { className: "w-20 h-20 sm:w-28 sm:h-24 rounded-xl overflow-hidden shadow-xs bg-white border border-[#FDE68A] p-0.5", children: _jsx("img", { src: "/images/combo-basket.jpg", alt: "Combo Offers", className: "w-full h-full object-cover rounded-lg" }) })] })] }), filteredCombos.length === 0 ? (_jsxs("div", { className: "rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center max-w-md mx-auto my-6 shadow-xs", children: [_jsx("div", { className: "text-4xl mb-2", children: "\uD83E\uDDFA" }), _jsx("h3", { className: "font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1", children: "No Combos Found" }), _jsx("p", { className: "text-xs text-[#6B6580] mb-4", children: "No combo packages match your current search or category filter." }), _jsx("button", { type: "button", onClick: () => {
                            setSelectedCategory("All Combos");
                            setSearchQuery("");
                        }, className: "bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer", children: "Reset Filters" })] })) : (_jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 pt-1.5 -mt-1 pb-2", children: filteredCombos.map((combo) => {
                    const qty = getComboQty(combo.name);
                    const isFav = wishlist.includes(combo.id);
                    return (_jsxs("div", { className: "bg-white rounded-2xl border border-[#E8DFFF] hover:border-[#6C2BD9]/50 p-3 sm:p-3.5 flex flex-col justify-between shadow-2xs hover-lift transition-all group", children: [_jsxs("div", { children: [_jsxs("div", { className: "relative rounded-xl overflow-hidden aspect-[16/10] bg-[#F8F5FF] mb-2.5 border border-[#E8DFFF]/70", children: [_jsx("img", { src: combo.img, alt: combo.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" }), _jsxs("div", { className: "absolute top-2 left-2 flex flex-col gap-1 items-start z-10", children: [_jsx("span", { className: "bg-[#6C2BD9] text-white text-[9px] font-black px-2 py-0.5 rounded-md shadow-xs leading-none", children: combo.discount }), _jsx("span", { className: "bg-amber-500 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-2xs leading-none", children: combo.badge })] }), _jsx("button", { type: "button", onClick: () => toggleWishlist(combo.id), className: `absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-2xs transition-transform active:scale-90 cursor-pointer z-10 ${isFav
                                                    ? "bg-rose-50 text-rose-600 border border-rose-200"
                                                    : "bg-white/90 hover:bg-white text-gray-400 hover:text-rose-500"}`, title: isFav ? "Remove from wishlist" : "Add to wishlist", "aria-label": "Toggle wishlist", children: _jsx("svg", { viewBox: "0 0 24 24", fill: isFav ? "currentColor" : "none", stroke: "currentColor", strokeWidth: 2, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsxs("div", { className: "absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] text-white font-bold", children: [_jsxs("span", { className: "bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center gap-1 leading-none", children: ["\u26A1 ", combo.deliveryTime] }), _jsxs("span", { className: "bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center gap-1 leading-none text-amber-300", children: ["\u2605 ", combo.rating, " (", combo.ratingCount, ")"] })] })] }), _jsxs("div", { className: "flex items-center justify-between text-[10px] text-[#6B6580] mb-1", children: [_jsx("button", { type: "button", onClick: () => onSelectShop && onSelectShop(combo.shop), className: "font-bold text-[#6C2BD9] hover:underline flex items-center gap-1 truncate text-left cursor-pointer", children: _jsxs("span", { children: ["\uD83C\uDFEA ", combo.shop] }) }), _jsx("span", { className: "bg-[#E9DFFF] text-[#6C2BD9] text-[9px] font-bold px-1.5 py-0.2 rounded", children: combo.unit })] }), _jsx("h3", { className: "font-display font-black text-xs sm:text-sm text-[#171329] leading-snug line-clamp-2 mb-1.5", children: combo.name }), _jsxs("div", { className: "bg-[#F8F5FF] border border-[#E8DFFF] rounded-xl p-2 mb-3", children: [_jsx("div", { className: "text-[9px] font-extrabold text-[#6C2BD9] uppercase tracking-wider mb-1 flex items-center gap-1", children: _jsxs("span", { children: ["\uD83D\uDCE6 Pack Contents (", combo.items.length, " items):"] }) }), _jsx("ul", { className: "space-y-0.5", children: combo.items.map((it, i) => (_jsxs("li", { className: "text-[10px] sm:text-[10.5px] text-[#423D53] flex items-start gap-1", children: [_jsx("span", { className: "text-[#6C2BD9] font-bold leading-none mt-0.5", children: "\u2022" }), _jsx("span", { className: "truncate", children: it })] }, i))) })] })] }), _jsxs("div", { className: "pt-2 border-t border-[#F0EEFF] flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-baseline gap-1.5", children: [_jsxs("span", { className: "font-display font-black text-sm sm:text-base text-[#171329]", children: ["\u20B9", combo.price] }), combo.mrp && (_jsxs("span", { className: "text-[10px] text-gray-400 line-through", children: ["\u20B9", combo.mrp] }))] }), _jsxs("div", { className: "text-[8.5px] font-bold text-[#16A34A] leading-none", children: ["Save \u20B9", combo.mrp - combo.price] })] }), qty === 0 ? (_jsxs("button", { type: "button", onClick: (e) => onAdd({
                                            name: combo.name,
                                            price: combo.price,
                                            mrp: combo.mrp,
                                            shop: combo.shop,
                                            emoji: combo.emoji,
                                            img: combo.img,
                                            unit: combo.unit,
                                        }, e), className: "bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1", children: [_jsx("span", { children: "Add Combo" }), _jsx("span", { className: "text-sm leading-none", children: "+" })] })) : (_jsxs("div", { className: "flex items-center gap-2 bg-[#F3EDFF] border border-[#E8DFFF] rounded-xl px-1.5 py-0.5 shadow-2xs", children: [_jsx("button", { type: "button", onClick: () => onRemove(combo.name), className: "w-6 h-6 rounded-lg bg-white text-[#6C2BD9] hover:bg-rose-50 hover:text-rose-600 font-black text-sm flex items-center justify-center transition-colors cursor-pointer shadow-2xs", title: "Decrease", children: "\u2013" }), _jsx("span", { className: "font-black text-xs text-[#171329] min-w-[14px] text-center", children: qty }), _jsx("button", { type: "button", onClick: (e) => onAdd({
                                                    name: combo.name,
                                                    price: combo.price,
                                                    mrp: combo.mrp,
                                                    shop: combo.shop,
                                                    emoji: combo.emoji,
                                                    img: combo.img,
                                                    unit: combo.unit,
                                                }, e), className: "w-6 h-6 rounded-lg bg-[#6C2BD9] text-white hover:bg-[#5B21B6] font-black text-sm flex items-center justify-center transition-colors cursor-pointer shadow-2xs", title: "Increase", children: "+" })] }))] })] }, combo.id));
                }) }))] }));
}
