import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useCallback, useMemo } from "react";
export function NearbyShops({ shops, onShopSelect, onShopDetail, selectedShopName, activeCategoryLabel, onResetCategory, onViewAllShops, }) {
    const shopScrollRef = useRef(null);
    const [favorites, setFavorites] = useState([]);
    const toggleFavorite = (shopName, e) => {
        e.stopPropagation();
        setFavorites((prev) => prev.includes(shopName)
            ? prev.filter((n) => n !== shopName)
            : [...prev, shopName]);
    };
    const scrollShops = (dir) => {
        if (shopScrollRef.current) {
            shopScrollRef.current.scrollBy({
                left: dir === "right" ? 280 : -280,
                behavior: "smooth",
            });
        }
    };
    const cleanCat = activeCategoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
    const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));
    const filteredShops = isFiltered
        ? shops.filter((shop) => {
            const tagLower = (shop.tag || "").toLowerCase();
            const nameLower = (shop.name || "").toLowerCase();
            if (cleanCat.includes("fruit") || cleanCat.includes("veg")) {
                return (tagLower.includes("produce") ||
                    tagLower.includes("fruit") ||
                    tagLower.includes("veg") ||
                    nameLower.includes("sabzi") ||
                    nameLower.includes("fresh bazaar"));
            }
            if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
                return (tagLower.includes("dairy") ||
                    nameLower.includes("dairy") ||
                    nameLower.includes("milk"));
            }
            if (cleanCat.includes("grocery") ||
                cleanCat.includes("staples") ||
                cleanCat.includes("atta") ||
                cleanCat.includes("rice") ||
                cleanCat.includes("dal")) {
                if (tagLower.includes("pharmacy") || tagLower.includes("electronics"))
                    return false;
                return (tagLower.includes("grocery") ||
                    nameLower.includes("kirana") ||
                    nameLower.includes("daily") ||
                    nameLower.includes("super store"));
            }
            if (cleanCat.includes("snack") || cleanCat.includes("drink")) {
                return (tagLower.includes("snack") ||
                    tagLower.includes("grocery") ||
                    nameLower.includes("kirana") ||
                    nameLower.includes("daily"));
            }
            if (cleanCat.includes("personal") || cleanCat.includes("beauty") || cleanCat.includes("care")) {
                return (tagLower.includes("pharmacy") ||
                    tagLower.includes("personal") ||
                    tagLower.includes("beauty") ||
                    nameLower.includes("medplus"));
            }
            if (cleanCat.includes("pharmacy") || cleanCat.includes("medicine")) {
                return (tagLower.includes("pharmacy") ||
                    nameLower.includes("pharmacy") ||
                    nameLower.includes("medplus"));
            }
            if (cleanCat.includes("bakery") || cleanCat.includes("bread")) {
                return (tagLower.includes("bakery") ||
                    nameLower.includes("bakery") ||
                    nameLower.includes("bake"));
            }
            if (cleanCat.includes("meat") || cleanCat.includes("chicken") || cleanCat.includes("fish")) {
                return (tagLower.includes("meat") ||
                    nameLower.includes("meat") ||
                    nameLower.includes("bazaar"));
            }
            if (cleanCat.includes("oil") || cleanCat.includes("ghee") || cleanCat.includes("masala")) {
                return (tagLower.includes("grocery") ||
                    nameLower.includes("kirana") ||
                    nameLower.includes("daily"));
            }
            if (cleanCat.includes("pooja") || cleanCat.includes("clean") || cleanCat.includes("household")) {
                return (tagLower.includes("household") ||
                    tagLower.includes("grocery") ||
                    nameLower.includes("kirana") ||
                    nameLower.includes("daily"));
            }
            return tagLower.includes(cleanCat) || nameLower.includes(cleanCat);
        })
        : shops;
    const displayShops = isFiltered ? filteredShops : shops;
    const getReviewCount = (name) => {
        if (name.includes("Ramesh"))
            return 320;
        if (name.includes("Fresh Bazaar"))
            return 210;
        if (name.includes("Daily Needs") || name.includes("Gupta"))
            return 150;
        if (name.includes("MedPlus") || name.includes("Singh"))
            return 98;
        if (name.includes("Gadget"))
            return 142;
        return 185;
    };
    const formatDistance = (rawDist) => {
        if (!rawDist)
            return "0.4 km";
        return rawDist.split("·")[0].trim();
    };
    return (_jsxs("section", { id: "nearby-shops", className: `animate-slide-up stagger-1 ${isFiltered ? "homesections__section-001" : ""}`, children: [_jsxs("div", { className: "homesections__layout-001", children: [_jsxs("div", { className: "homesections__layout-002", children: [_jsx("div", { className: "homesections__layout-003", children: "\uD83C\uDFEA" }), _jsxs("div", { children: [_jsxs("div", { className: "homesections__layout-004", children: [_jsx("h2", { className: "homesections__heading-001", children: "Nearby Shops for You" }), isFiltered && (_jsxs("button", { type: "button", onClick: onResetCategory, className: "homesections__action-button-001 py-0.2", title: "Reset category filter", children: [_jsx("span", { children: activeCategoryLabel?.replace(/\n/g, " ") }), _jsx("span", { children: "\u2715" })] }))] }), _jsx("p", { className: "homesections__copy-001", children: "Fresh products from trusted local shops" })] })] }), _jsxs("div", { className: "homesections__layout-002", children: [_jsxs("div", { className: "homesections__container-001", children: [_jsx("button", { type: "button", onClick: () => scrollShops("left"), "aria-label": "Scroll shops left", className: "homesections__action-button-002", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "homesections__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("button", { type: "button", onClick: () => scrollShops("right"), "aria-label": "Scroll shops right", className: "homesections__action-button-002", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "homesections__icon-001", children: _jsx("path", { d: "M9 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("button", { type: "button", onClick: onViewAllShops, className: "homesections__action-button-003", children: [_jsx("span", { children: "View all shops" }), _jsx("span", { children: "\u2192" })] })] })] }), _jsx("div", { ref: shopScrollRef, className: "homesections__layout-005", style: { scrollbarWidth: "none" }, children: displayShops.length === 0 ? (_jsx("div", { className: "homesections__container-002", children: _jsxs("p", { className: "homesections__copy-002", children: ["No shops found matching \"", activeCategoryLabel?.replace(/\n/g, " "), "\" in this area."] }) })) : (displayShops.map((shop) => {
                    const isSelected = selectedShopName === shop.name;
                    const isFav = favorites.includes(shop.name);
                    return (_jsxs("div", { onClick: () => {
                            if (onShopDetail)
                                onShopDetail(shop);
                            else
                                onShopSelect(shop);
                        }, className: `homesections__card-001 hover-lift ${isSelected
                            ? "homesections__container-003"
                            : "homesections__container-004"}`, children: [_jsxs("div", { className: "homesections__container-005", children: [_jsx("img", { src: shop.img || shop.image_url || "/images/1655522060985-6769176edff7.jpg", alt: shop.name, className: "homesections__image-001", onError: (e) => {
                                            e.currentTarget.src = "/images/1655522060985-6769176edff7.jpg";
                                        } }), _jsx("div", { className: "homesections__pill-001 py-0.2", children: shop.time || "10–15 min" }), _jsx("button", { type: "button", onClick: (e) => toggleFavorite(shop.name, e), className: "homesections__action-button-004", title: "Save shop to wishlist", children: isFav ? "❤️" : "🤍" }), _jsx("div", { className: "homesections__pill-002 py-0.2", children: shop.tag })] }), _jsxs("div", { className: "homesections__layout-006", children: [_jsx("h3", { className: "homesections__heading-002", children: shop.name }), _jsxs("div", { className: "homesections__layout-007", children: [_jsxs("div", { className: "homesections__layout-008", children: [_jsx("span", { className: "homesections__text-001", children: "\u2605" }), _jsx("span", { children: shop.rating }), _jsxs("span", { className: "homesections__text-002", children: ["(", getReviewCount(shop.name), ")"] })] }), _jsx("span", { className: "homesections__status-badge-001 py-0.2", children: "Open" })] }), _jsx("div", { className: "homesections__layout-009", children: _jsxs("span", { children: ["\uD83D\uDCCD ", formatDistance(shop.dist)] }) }), _jsxs("div", { className: "homesections__container-006", children: ["\uD83D\uDEF5 Free delivery above ", shop.name.includes("Fresh") ? "₹79" : "₹99"] })] }), _jsxs("button", { type: "button", onClick: (e) => {
                                    e.stopPropagation();
                                    onShopDetail(shop);
                                }, className: "homesections__action-button-005", children: [_jsx("span", { children: "View Detail" }), _jsx("span", { children: "\u2192" })] })] }, shop.name));
                })) })] }));
}
export const ALL_CATEGORY_CARDS = [
    {
        name: "Fruits &\nVegetables",
        cleanQuery: "fruits & vegetables",
        image: "/categories/fruits-veg.jpg",
        badge: "Fresh",
        bgColor: "bg-[#E8F8EE]",
        borderColor: "border-[#B7F4CE]/80",
        hoverBg: "hover:bg-[#DCFCE7]",
    },
    {
        name: "Dairy &\nMilk",
        cleanQuery: "dairy & milk",
        image: "/categories/dairy-milk.jpg",
        bgColor: "bg-[#EBF5FE]",
        borderColor: "border-[#BEDDFE]/80",
        hoverBg: "hover:bg-[#DBEAFE]",
    },
    {
        name: "Atta, Rice\n& Dal",
        cleanQuery: "atta, rice & dal",
        image: "/categories/atta-rice-dal.jpg",
        bgColor: "bg-[#FEF8E7]",
        borderColor: "border-[#FEE69A]/80",
        hoverBg: "hover:bg-[#FEF3C7]",
    },
    {
        name: "Snacks &\nDrinks",
        cleanQuery: "snacks & drinks",
        image: "/categories/snacks-drinks.jpg",
        badge: "Popular",
        bgColor: "bg-[#FDF0F0]",
        borderColor: "border-[#FECDD3]/80",
        hoverBg: "hover:bg-[#FFE4E6]",
    },
    {
        name: "Bakery &\nBreads",
        cleanQuery: "bakery & breads",
        image: "/categories/bakery-bread.jpg",
        bgColor: "bg-[#FEF3E8]",
        borderColor: "border-[#FED7AA]/80",
        hoverBg: "hover:bg-[#FFEDD5]",
    },
    {
        name: "Personal\nCare",
        cleanQuery: "personal care",
        image: "/categories/personal-care.jpg",
        bgColor: "bg-[#EBF8F6]",
        borderColor: "border-[#A7F3E5]/80",
        hoverBg: "hover:bg-[#CCFBF1]",
    },
    {
        name: "Medicines &\nWellness",
        cleanQuery: "pharmacy",
        image: "/categories/medicines.jpg",
        bgColor: "bg-[#FDF0F3]",
        borderColor: "border-[#FECDD3]/80",
        hoverBg: "hover:bg-[#FFE4E6]",
    },
    {
        name: "Household\nEssentials",
        cleanQuery: "household essentials",
        image: "/categories/household.jpg",
        bgColor: "bg-[#F3F0FD]",
        borderColor: "border-[#DDD6FE]/80",
        hoverBg: "hover:bg-[#EDE9FE]",
    },
    {
        name: "Meat, Chicken\n& Fish",
        cleanQuery: "meat, chicken & fish",
        image: "/categories/meat-fish.jpg",
        bgColor: "bg-[#FDF0F0]",
        borderColor: "border-[#FED7D7]/80",
        hoverBg: "hover:bg-[#FEE2E2]",
    },
    {
        name: "Oil, Ghee\n& Masala",
        cleanQuery: "oil, ghee & masala",
        image: "/categories/oil-masala.jpg",
        bgColor: "bg-[#FEFAE7]",
        borderColor: "border-[#FEF08A]/80",
        hoverBg: "hover:bg-[#FEF9C3]",
    },
    {
        name: "Pet\nCare",
        cleanQuery: "pet care",
        image: "/categories/pet-care.jpg",
        bgColor: "bg-[#EBF5FE]",
        borderColor: "border-[#BAE6FD]/80",
        hoverBg: "hover:bg-[#E0F2FE]",
    },
    {
        name: "More\nCategories",
        cleanQuery: "more",
        isMore: true,
        bgColor: "bg-[#F3E8FF]",
        borderColor: "border-[#E9D5FF]/80",
        hoverBg: "hover:bg-[#EDE9FE]",
    },
];
// Backwards-compatibility aliases
export const ROW_1_CATEGORIES = ALL_CATEGORY_CARDS.slice(0, 6);
export const ROW_2_CATEGORIES = ALL_CATEGORY_CARDS.slice(6, 12);
/**
 * Intelligent Location-Aware Category Ranking
 * Prioritizes categories based on real local shops, availability and distance.
 * Gracefully preserves reference default order if location data is not available.
 */
export function getLocationRelevantCategories(baseCategories, shops, products, deliveryAddress) {
    if (!shops || shops.length === 0)
        return baseCategories;
    const scored = baseCategories.map((cat, originalIndex) => {
        // "More Categories" always stays at the end
        if (cat.isMore) {
            return { cat, score: -9999, originalIndex };
        }
        const q = cat.cleanQuery.toLowerCase();
        let score = 0;
        // 1. Nearby shops matching category
        const matchingShops = shops.filter((s) => {
            const tag = (s.tag || "").toLowerCase();
            const name = (s.name || "").toLowerCase();
            if (q.includes("fruit") || q.includes("vegetable")) {
                return tag.includes("fresh") || tag.includes("produce") || name.includes("bazaar");
            }
            if (q.includes("dairy") || q.includes("milk")) {
                return tag.includes("dairy") || tag.includes("grocery") || name.includes("daily");
            }
            if (q.includes("atta") || q.includes("rice") || q.includes("dal") || q.includes("staples")) {
                return tag.includes("grocery") || name.includes("kirana");
            }
            if (q.includes("snack") || q.includes("drink")) {
                return tag.includes("grocery") || tag.includes("snack");
            }
            if (q.includes("bakery") || q.includes("bread")) {
                return tag.includes("bakery") || tag.includes("grocery");
            }
            if (q.includes("personal") || q.includes("care")) {
                return tag.includes("grocery") || tag.includes("care") || tag.includes("pharmacy");
            }
            if (q.includes("pharmacy") || q.includes("wellness") || q.includes("medicine")) {
                return tag.includes("pharmacy") || tag.includes("med");
            }
            if (q.includes("meat") || q.includes("fish")) {
                return tag.includes("meat") || tag.includes("non-veg");
            }
            return tag.includes(q) || q.includes(tag);
        });
        score += matchingShops.length * 15;
        // Proximity factor
        matchingShops.forEach((s) => {
            const distMatch = s.dist ? parseFloat(s.dist) : NaN;
            if (!isNaN(distMatch)) {
                if (distMatch <= 0.4)
                    score += 8;
                else if (distMatch <= 0.7)
                    score += 4;
            }
        });
        // 2. Available products count
        if (products && products.length > 0) {
            const matchingProductCount = products.filter((p) => {
                const pName = (p.name || "").toLowerCase();
                const pCat = (p.category || "").toLowerCase();
                return pCat.includes(q) || pName.includes(q);
            }).length;
            score += Math.min(matchingProductCount * 2, 25);
        }
        // 3. User location context
        if (deliveryAddress) {
            const addrLower = deliveryAddress.toLowerCase();
            if ((addrLower.includes("colony") || addrLower.includes("pura") || addrLower.includes("lines")) &&
                (q.includes("fruit") || q.includes("dairy") || q.includes("atta"))) {
                score += 5;
            }
        }
        return { cat, score, originalIndex };
    });
    scored.sort((a, b) => {
        if (b.score !== a.score)
            return b.score - a.score;
        return a.originalIndex - b.originalIndex;
    });
    return scored.map((item) => item.cat);
}
export function ShopByCategory({ selectedCategory = "", activeCategoryIndex, items, shops, products, deliveryAddress, onSelectCategory, onViewAll, }) {
    const scrollContainerRef = useRef(null);
    const indicatorThumbRef = useRef(null);
    // Compute location-relevant category order
    const orderedCategories = useMemo(() => {
        return getLocationRelevantCategories(ALL_CATEGORY_CARDS, shops, products, deliveryAddress);
    }, [shops, products, deliveryAddress]);
    const activeLabel = selectedCategory ||
        (activeCategoryIndex !== undefined && items && items[activeCategoryIndex]
            ? items[activeCategoryIndex].label
            : "");
    const cleanSelected = activeLabel.replace(/\n/g, " ").trim().toLowerCase();
    const handleCardClick = (cat) => {
        if (cat.isMore) {
            if (onViewAll)
                onViewAll();
            else
                onSelectCategory("All Categories");
            return;
        }
        const catNameClean = cat.name.replace(/\n/g, " ").trim().toLowerCase();
        const isAlreadySelected = Boolean(cleanSelected) &&
            (cleanSelected === cat.cleanQuery || cleanSelected === catNameClean || cleanSelected.includes(cat.cleanQuery) || cat.cleanQuery.includes(cleanSelected));
        // If user clicks the already active category card, toggle back to All
        if (isAlreadySelected) {
            onSelectCategory(0);
            return;
        }
        if (items) {
            const matchingIndex = items.findIndex((item) => {
                const label = item.label.replace(/\n/g, " ").trim().toLowerCase();
                return label.includes(cat.cleanQuery) || cat.cleanQuery.includes(label) || label.includes(catNameClean) || catNameClean.includes(label);
            });
            if (matchingIndex !== -1) {
                onSelectCategory(matchingIndex);
                return;
            }
        }
        onSelectCategory(cat.cleanQuery);
    };
    // Lightweight 60fps scroll position tracker for progress indicator without React state re-renders
    const handleScroll = useCallback(() => {
        if (!scrollContainerRef.current || !indicatorThumbRef.current)
            return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        const maxScroll = scrollWidth - clientWidth;
        if (maxScroll > 0) {
            const ratio = Math.max(0, Math.min(1, scrollLeft / maxScroll));
            // Track width: 56px, thumb width: 22px => max travel: 34px
            const maxTravel = 34;
            indicatorThumbRef.current.style.transform = `translateX(${ratio * maxTravel}px)`;
        }
    }, []);
    const renderCard = (cat, isMobile = false) => {
        const isSelected = Boolean(cleanSelected) &&
            (cleanSelected === cat.cleanQuery || cleanSelected === cat.name.replace(/\n/g, " ").toLowerCase());
        return (_jsxs("button", { type: "button", onClick: () => {
                if (cat.isMore && onViewAll) {
                    onViewAll();
                }
                else {
                    handleCardClick(cat);
                }
            }, className: `homesections__action-button-006 hover-lift ${isMobile
                ? "homesections__action-button-007"
                : "homesections__action-button-008"} ${cat.bgColor} ${cat.borderColor} ${cat.hoverBg} ${isSelected
                ? "homesections__action-button-009"
                : "homesections__action-button-010"}`, children: [cat.badge && (_jsx("span", { className: `homesections__text-003 ${cat.badge === "Fresh"
                        ? "homesections__text-004"
                        : "homesections__text-005"} homesections__status-badge-002 py-0.2`, children: cat.badge })), _jsx("div", { className: `homesections__layout-010 ${isMobile ? "homesections__container-007" : "homesections__container-008"}`, children: cat.isMore ? (_jsx("div", { className: `${isMobile ? "homesections__container-009" : "homesections__container-010"} homesections__layout-011`, children: _jsxs("div", { className: "homesections__grid-001", children: [_jsx("div", { className: "homesections__pill-003" }), _jsx("div", { className: "homesections__pill-003" }), _jsx("div", { className: "homesections__pill-003" }), _jsx("div", { className: "homesections__pill-003" })] }) })) : (_jsx("img", { src: cat.image, alt: cat.name.replace(/\n/g, " "), className: "homesections__image-002", style: { mixBlendMode: "multiply" }, loading: "eager", decoding: "async", onError: (e) => {
                            e.currentTarget.style.display = "none";
                            const p = e.currentTarget.parentElement;
                            if (p && !p.querySelector(".fallback-emoji")) {
                                const s = document.createElement("span");
                                s.className = "fallback-emoji text-xl sm:text-2xl flex items-center justify-center w-full h-full select-none";
                                s.innerText = cat.emoji || "🛍️";
                                p.appendChild(s);
                            }
                        } })) }), _jsx("div", { className: `homesections__layout-012 ${isMobile
                        ? "homesections__container-011"
                        : "homesections__container-012"} ${isSelected ? "homesections__container-013" : "homesections__container-014"}`, children: cat.name.replace(/\n/g, " ") })] }, cat.name));
    };
    return (_jsxs("section", { id: "categories", className: "homesections__section-002 animate-slide-up stagger-2", children: [_jsxs("div", { className: "homesections__layout-013", children: [_jsxs("div", { className: "homesections__layout-014", children: [_jsx("svg", { className: "homesections__icon-002", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M4 4h16a1 1 0 0 1 1 1v2a3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3V5a1 1 0 0 1 1-1zm0 8v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a4.98 4.98 0 0 0-2 .42V18H6v-5.58A4.98 4.98 0 0 0 4 12zm5 1a1 1 0 0 1 1 1v3a1 1 0 0 1-2 0v-3a1 1 0 0 1 1-1z" }) }), _jsxs("div", { children: [_jsx("h2", { className: "homesections__heading-003", children: "Shop by Category" }), _jsx("p", { className: "homesections__copy-003", children: "Everything you need, in one place" })] })] }), _jsxs("button", { type: "button", onClick: onViewAll, className: "homesections__action-button-011", children: [_jsx("span", { children: "View all" }), _jsx("span", { children: "\u2192" })] })] }), _jsx("div", { className: "homesections__container-015", children: _jsxs("div", { className: "homesections__grid-002", children: [ROW_1_CATEGORIES.map((cat) => (_jsx("div", { className: "homesections__container-016", children: renderCard(cat, false) }, `desktop-r1-${cat.name}`))), ROW_2_CATEGORIES.map((cat) => (_jsx("div", { className: "homesections__container-016", children: renderCard(cat, false) }, `desktop-r2-${cat.name}`)))] }) }), _jsxs("div", { className: "homesections__container-017", children: [_jsx("div", { ref: scrollContainerRef, onScroll: handleScroll, className: "category-scroll-container homesections__container-018", style: {
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                        }, children: _jsx("div", { className: "homesections__layout-015", children: orderedCategories.map((cat, idx) => (_jsx("div", { className: "homesections__layout-016", children: renderCard(cat, true) }, `mobile-${cat.name}-${idx}`))) }) }), _jsx("div", { className: "homesections__layout-017", children: _jsx("div", { className: "homesections__pill-004", children: _jsx("div", { ref: indicatorThumbRef, className: "homesections__pill-005", style: { transform: "translateX(0px)" } }) }) })] })] }));
}
// ─── Backwards Compatibility Aliases ──────────────────────────────────────────
export { NearbyShops as ShopCards };
export { ShopByCategory as Categories };
