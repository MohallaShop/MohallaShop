import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { SHOPS } from "@/data/mockData";
import AddToCartButton from "./AddToCartButton";
// Default fallback tomato product matching reference image
const DEFAULT_TOMATO = {
    name: "Tomato",
    qty: "1 kg (Approx. 8-10 pcs)",
    price: 22,
    mrp: 30,
    old: "₹30",
    off: "27% OFF",
    emoji: "🍅",
    shop: "Fresh Bazaar",
    img: "/images/tomato_detail.jpg",
    category: "Fruits & Vegetables",
};
const PRODUCT_REVIEWS = [
    {
        name: "Pooja Sharma",
        rating: 5,
        date: "2 days ago",
        comment: "Very fresh and well packed. Delivered in 15 minutes from the nearby store.",
        verified: true,
    },
    {
        name: "Rahul Verma",
        rating: 4,
        date: "1 week ago",
        comment: "Good quality for the price. Quantity matched the description.",
        verified: true,
    },
    {
        name: "Anjali Gupta",
        rating: 5,
        date: "2 weeks ago",
        comment: "Ordering again. The local shop had the best price nearby.",
        verified: false,
    },
];
export default function ProductDetailPage({ product, cartItems, user, address, deliveryAddress, onSignIn, onAccountPage, onAdd, onRemove, onBack, onCartClick, onSelectShop, onSelectProduct, shops = SHOPS, isNavVisible = true, }) {
    const currentProduct = product || DEFAULT_TOMATO;
    const [isMobileScreen, setIsMobileScreen] = useState(() => {
        if (typeof window === "undefined")
            return false;
        return window.matchMedia("(max-width: 639px)").matches;
    });
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const mql = window.matchMedia("(max-width: 639px)");
        const handler = (e) => setIsMobileScreen(e.matches);
        mql.addEventListener("change", handler);
        return () => mql.removeEventListener("change", handler);
    }, []);
    // Track wishlist state
    const [isWishlisted, setIsWishlisted] = useState(() => {
        try {
            const list = JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
            return list.includes(currentProduct.name);
        }
        catch {
            return false;
        }
    });
    const toggleWishlist = () => {
        setIsWishlisted((prev) => {
            const next = !prev;
            try {
                const list = JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
                const updated = next
                    ? Array.from(new Set([...list, currentProduct.name]))
                    : list.filter((n) => n !== currentProduct.name);
                localStorage.setItem("MohallShop_product_wishlist", JSON.stringify(updated));
            }
            catch { }
            return next;
        });
    };
    // Dynamic sizes/quantities variants based on product
    const sizeOptions = useMemo(() => {
        const basePrice = currentProduct.price || 22;
        const baseMrp = currentProduct.mrp || Math.round(basePrice * 1.3);
        const unitStr = (currentProduct.qty || currentProduct.unit || "").toLowerCase();
        // Vegetables / Fruits / Atta / Rice / Dal (kg / g)
        if (unitStr.includes("kg") || unitStr.includes("g") || unitStr.includes("gm")) {
            return [
                {
                    id: "500g",
                    label: "500 g",
                    pieces: "Small Pack",
                    price: Math.max(10, Math.round(basePrice * 0.55)),
                    mrp: Math.round(baseMrp * 0.55),
                    discount: "18% OFF",
                },
                {
                    id: "1kg",
                    label: "1 kg",
                    pieces: "Standard Pack",
                    price: basePrice,
                    mrp: baseMrp,
                    discount: currentProduct.off || "25% OFF",
                    isPopular: true,
                },
                {
                    id: "2kg",
                    label: "2 kg",
                    pieces: "Value Pack",
                    price: Math.round(basePrice * 1.85),
                    mrp: Math.round(baseMrp * 2),
                    discount: "30% OFF",
                },
                {
                    id: "5kg",
                    label: "5 kg",
                    pieces: "Family Savings",
                    price: Math.round(basePrice * 4.3),
                    mrp: Math.round(baseMrp * 5),
                    discount: "35% OFF",
                },
            ];
        }
        // Liquids (ml / L)
        if (unitStr.includes("l") || unitStr.includes("ml") || unitStr.includes("litre")) {
            return [
                {
                    id: "200ml",
                    label: "200 ml",
                    pieces: "Single Serve",
                    price: Math.max(15, Math.round(basePrice * 0.35)),
                    mrp: Math.round(baseMrp * 0.35),
                    discount: "10% OFF",
                },
                {
                    id: "500ml",
                    label: "500 ml",
                    pieces: "Medium Bottle",
                    price: Math.max(25, Math.round(basePrice * 0.6)),
                    mrp: Math.round(baseMrp * 0.6),
                    discount: "15% OFF",
                },
                {
                    id: "1l",
                    label: "1 Litre",
                    pieces: "Standard Pack",
                    price: basePrice,
                    mrp: baseMrp,
                    discount: currentProduct.off || "20% OFF",
                    isPopular: true,
                },
            ];
        }
        // Pieces / Units / Default
        return [
            {
                id: "1pc",
                label: "1 Pack",
                pieces: currentProduct.qty || "Standard",
                price: basePrice,
                mrp: baseMrp,
                discount: currentProduct.off || "15% OFF",
                isPopular: true,
            },
            {
                id: "2pc",
                label: "Pack of 2",
                pieces: "Combo Savings",
                price: Math.round(basePrice * 1.88),
                mrp: baseMrp * 2,
                discount: "22% OFF",
            },
            {
                id: "3pc",
                label: "Pack of 3",
                pieces: "Mega Saver Pack",
                price: Math.round(basePrice * 2.7),
                mrp: baseMrp * 3,
                discount: "28% OFF",
            },
        ];
    }, [currentProduct]);
    const [selectedSizeId, setSelectedSizeId] = useState("1kg");
    const selectedSize = sizeOptions.find((s) => s.id === selectedSizeId) || sizeOptions[1] || sizeOptions[0];
    // Selected fulfillment shop
    const [selectedShopName, setSelectedShopName] = useState(currentProduct.shop || "Fresh Bazaar");
    // Quantity stepper local state
    const cartItem = cartItems.find((i) => i.name === currentProduct.name);
    const currentCartQty = cartItem?.qty || 0;
    const [localQty, setLocalQty] = useState(currentCartQty > 0 ? currentCartQty : 1);
    // Update local qty if cart changes externally
    useEffect(() => {
        if (currentCartQty > 0) {
            setLocalQty(currentCartQty);
        }
    }, [currentCartQty]);
    const handleQtyChange = (delta) => {
        const next = Math.max(1, localQty + delta);
        setLocalQty(next);
    };
    const handleAddToCart = (e) => {
        const itemToAdd = {
            name: currentProduct.name,
            price: selectedSize.price,
            mrp: selectedSize.mrp,
            unit: `${selectedSize.label} (${selectedSize.pieces})`,
            weight: selectedSize.label,
            shop: selectedShopName,
            emoji: currentProduct.emoji || "🛍️",
            img: currentProduct.img || "/images/tomato_detail.jpg",
        };
        // Add with selected quantity
        for (let i = 0; i < localQty; i++) {
            onAdd(itemToAdd, e);
        }
    };
    // Open shop profile logic
    const handleOpenShopProfile = (shopName) => {
        const matchedShop = shops.find((s) => s.name.toLowerCase() === shopName.toLowerCase() ||
            s.name.toLowerCase().includes(shopName.toLowerCase()) ||
            shopName.toLowerCase().includes(s.name.toLowerCase())) || {
            id: 1,
            slug: shopName.toLowerCase().replace(/\s+/g, "-"),
            name: shopName,
            tag: "Verified Local Store",
            dist: "0.4 km · Morena",
            time: "15–20 min",
            min: "₹99",
            rating: "4.8",
            img: "/images/1655522060985-6769176edff7.jpg",
        };
        if (onSelectShop) {
            onSelectShop(matchedShop);
        }
    };
    // Nearby shops list selling this product with distance & delivery time
    const nearbyShops = useMemo(() => {
        return [
            {
                id: "shop-1",
                name: "Fresh Bazaar",
                distance: "0.4 km · Mandi Road",
                time: "12–15 min",
                rating: "4.9",
                reviews: "420+ reviews",
                price: selectedSize.price,
                inStock: true,
                fastest: true,
                isOpen: true,
            },
            {
                id: "shop-2",
                name: "Apna Sabzi Bhandar",
                distance: "0.6 km · Civil Lines",
                time: "15–20 min",
                rating: "4.7",
                reviews: "280+ reviews",
                price: Math.max(10, selectedSize.price - 1),
                inStock: true,
                fastest: false,
                isOpen: true,
            },
            {
                id: "shop-3",
                name: "Ramesh Kirana Store",
                distance: "0.8 km · Station Road",
                time: "18–25 min",
                rating: "4.8",
                reviews: "510+ reviews",
                price: selectedSize.price + 1,
                inStock: true,
                fastest: false,
                isOpen: true,
            },
            {
                id: "shop-4",
                name: "Daily Needs Store",
                distance: "1.2 km · Main Market",
                time: "25–30 min",
                rating: "4.6",
                reviews: "190+ reviews",
                price: selectedSize.price,
                inStock: true,
                fastest: false,
                isOpen: true,
            },
        ].map((s) => ({
            ...s,
            img: shops.find((sh) => sh.name.toLowerCase().startsWith(s.name.split(" ")[0].toLowerCase()))?.img || shops[0]?.img || "/images/1698466632366-09fa1d925de6.jpg",
        }));
    }, [selectedSize, shops]);
    // Recommended products list
    const recommendedProducts = useMemo(() => {
        const candidates = [
            {
                name: "Potato 1kg",
                price: 25,
                mrp: 30,
                old: "₹30",
                off: "16% OFF",
                emoji: "🥔",
                shop: selectedShopName,
                img: "/images/1590165482129-1b8b27698780.jpg",
                qty: "1 kg",
            },
            {
                name: "Onion 1kg",
                price: 28,
                mrp: 34,
                old: "₹34",
                off: "18% OFF",
                emoji: "🧅",
                shop: selectedShopName,
                img: "/images/1618512496248-a07fe83aa8cb.jpg",
                qty: "1 kg",
            },
            {
                name: "Fresh Bread 400g",
                price: 36,
                mrp: 45,
                old: "₹45",
                off: "20% OFF",
                emoji: "🍞",
                shop: selectedShopName,
                img: "/categories/bakery-bread.jpg",
                qty: "400g",
            },
            {
                name: "Amul Milk 1L",
                price: 64,
                mrp: 70,
                old: "₹70",
                off: "10% OFF",
                emoji: "🥛",
                shop: selectedShopName,
                img: "/images/1634141510639-d691d86f47be.jpg",
                qty: "1 Litre",
            },
            {
                name: "Farm Eggs (6 pcs)",
                price: 36,
                mrp: 46,
                old: "₹46",
                off: "22% OFF",
                emoji: "🥚",
                shop: selectedShopName,
                img: "/images/1582722872445-44dc5f7e3c8f.jpg",
                qty: "6 pcs",
            },
        ];
        return candidates.filter((p) => p.name.toLowerCase() !== currentProduct.name.toLowerCase());
    }, [currentProduct.name, selectedShopName]);
    const totalCartCount = cartItems.reduce((acc, it) => acc + it.qty, 0);
    return (_jsx("div", { className: "w-full min-h-screen bg-white text-slate-800 pb-16 sm:pb-12 pt-0 sm:pt-1 px-1 sm:pl-2 sm:pr-4 flex flex-col selection:bg-purple-100 selection:text-purple-900", children: _jsxs("div", { className: "w-full bg-white rounded-none sm:rounded-2xl border border-slate-100/80 overflow-hidden flex flex-col relative transition-all", children: [_jsxs("div", { className: "overflow-y-auto flex-1", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-8 p-2.5 sm:p-5 w-full", children: [_jsxs("div", { className: "md:col-span-5 lg:col-span-5 xl:col-span-4 flex flex-col items-center", children: [_jsxs("div", { className: "w-full relative aspect-square max-h-[260px] sm:max-h-[320px] lg:max-h-[420px] bg-white rounded-2xl border border-slate-100 flex items-center justify-center p-2 select-none", children: [_jsx("img", { src: currentProduct.img || "/images/tomato_detail.jpg", alt: currentProduct.name, className: "w-full h-full object-contain drop-shadow-sm", onError: (e) => {
                                                        e.currentTarget.src = "/images/tomato_detail.jpg";
                                                    } }), selectedSize.discount && (_jsx("span", { className: "absolute top-2 left-2 bg-[#6C2BD9] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow-xs tracking-tight", children: selectedSize.discount }))] }), _jsx("div", { className: "w-full border-b border-slate-200/90 mt-1 mb-0.5" }), (address || deliveryAddress) && (_jsxs("div", { className: "mt-2 p-2.5 w-full rounded-xl bg-[#F7F3FF] border border-[#D8C7FB] flex items-start gap-2", children: [_jsx("span", { className: "text-xs leading-none mt-0.5", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "text-[9px] font-bold uppercase tracking-wider text-[#6C2BD9]", children: "Deliver to" }), _jsx("span", { className: "text-[8.5px] font-bold text-[#6C2BD9] bg-white border border-[#D8C7FB] px-1.5 py-0.2 rounded-full", children: address?.tag || "Home" }), (address?.is_default === true || address?.isDefault === true) && (_jsx("span", { className: "text-[8.5px] font-semibold text-slate-400", children: "Default" }))] }), address ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-900 leading-snug truncate", children: [address.house, address.street].filter(Boolean).join(", ") }), _jsxs("p", { className: "text-[10px] text-slate-500 truncate", children: [[address.area, address.city].filter(Boolean).join(", "), address.pincode ? ` – ${address.pincode}` : ""] })] })) : (_jsx("p", { className: "text-[11px] font-semibold text-slate-900 leading-snug truncate", children: deliveryAddress }))] })] }))] }), _jsxs("div", { className: "md:col-span-7 lg:col-span-7 xl:col-span-8 flex flex-col mt-1 md:mt-0", children: [_jsxs("div", { className: "w-full", children: [_jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [_jsx("div", { children: _jsx("h3", { className: "text-[10px] font-bold text-slate-900 uppercase tracking-wider", children: "Available In Local Shops" }) }), _jsxs("span", { className: "text-[10px] font-bold text-[#6C2BD9] bg-[#F3EDFF] px-1.5 py-0.5 rounded-full", children: [nearbyShops.length, " Near You"] })] }), _jsx("div", { className: "flex gap-2 overflow-x-auto pb-0.5 -mx-1 px-1 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", children: nearbyShops.map((shp) => {
                                                        const isSelected = shp.name === selectedShopName;
                                                        return (_jsxs("div", { onClick: () => setSelectedShopName(shp.name), className: `shrink-0 w-[196px] sm:w-[212px] snap-start p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${isSelected
                                                                ? "bg-[#F3EDFF]/70 border-[#6C2BD9] ring-1 ring-[#6C2BD9]/20"
                                                                : "bg-white border-[#D8C7FB] hover:border-[#6C2BD9]/40 hover:bg-slate-50/50"}`, children: [_jsxs("div", { className: "flex items-start gap-2", children: [_jsx("img", { src: shp.img, alt: shp.name, className: "w-9 h-9 rounded-lg object-cover border border-slate-100 shrink-0", loading: "lazy", onError: (e) => {
                                                                                e.currentTarget.style.display = "none";
                                                                            } }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx("h4", { className: "font-bold text-[11px] text-slate-900 truncate", children: shp.name }), shp.fastest && (_jsx("span", { className: "bg-amber-100 text-amber-800 text-[8px] font-extrabold px-1 py-0.2 rounded leading-tight shrink-0", children: "FASTEST" }))] }), _jsxs("span", { className: `inline-flex items-center gap-0.5 mt-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border ${isSelected
                                                                                        ? "bg-[#6C2BD9] text-white border-[#6C2BD9]"
                                                                                        : "bg-[#F3EDFF] text-[#6C2BD9] border-[#D8C7FB]"}`, children: ["\u26A1 ", shp.time] })] }), _jsxs("div", { className: "text-right shrink-0", children: [_jsxs("span", { className: "text-[11px] font-black text-slate-900 block", children: ["\u20B9", shp.price] }), _jsxs("span", { className: "text-[9px] text-amber-600 font-bold flex items-center justify-end gap-0.5", children: ["\u2605 ", shp.rating] })] })] }), _jsxs("div", { className: "flex items-center justify-between gap-1 pt-1.5 border-t border-slate-100", children: [_jsxs("span", { className: "text-[9px] text-slate-500 font-medium truncate", children: ["\uD83D\uDCCD ", shp.distance] }), _jsx("button", { type: "button", onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                handleOpenShopProfile(shp.name);
                                                                            }, className: "text-[9px] font-bold text-[#6C2BD9] bg-[#F3EDFF] border border-[#D8C7FB] px-1.5 py-0.5 rounded-md hover:underline cursor-pointer shrink-0", title: `View ${shp.name} profile`, children: "Profile" })] })] }, shp.id));
                                                    }) })] }), _jsxs("div", { className: "w-full bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 shadow-2xs space-y-1.5", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-lg sm:text-xl font-black text-[#111827] tracking-tight leading-snug", children: currentProduct.name }), _jsxs("p", { className: "text-slate-500 text-xs mt-0.5 font-medium", children: [selectedSize.label, " (", selectedSize.pieces, ")"] })] }), _jsxs("div", { className: "flex items-center gap-2 pt-0.5 border-t border-slate-100", children: [_jsxs("span", { className: "text-xl sm:text-2xl font-black text-[#111827]", children: ["\u20B9", selectedSize.price] }), selectedSize.mrp > selectedSize.price && (_jsxs("span", { className: "text-slate-400 text-sm line-through font-medium", children: ["\u20B9", selectedSize.mrp] })), _jsx("span", { className: "bg-[#F3EDFF] text-[#6C2BD9] font-black text-[10px] px-1.5 py-0.5 rounded-md", children: selectedSize.discount })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("span", { className: "relative flex h-2 w-2", children: [_jsx("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B5CF6] opacity-75" }), _jsx("span", { className: "relative inline-flex rounded-full h-2 w-2 bg-[#6C2BD9]" })] }), _jsx("span", { className: "text-[#6C2BD9] font-bold text-[11px]", children: "In Stock \u2022 Delivery in 12\u201315 min" })] })] }), _jsxs("div", { className: "mt-2", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-wider text-slate-500", children: "Select Pack Size / Quantity" }), _jsx("span", { className: "text-[10px] text-slate-400", children: "Save up to 35%" })] }), _jsx("div", { className: "flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 pt-1.5 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", children: sizeOptions.map((sz) => {
                                                        const isSelected = sz.id === selectedSizeId;
                                                        return (_jsxs("button", { type: "button", onClick: () => setSelectedSizeId(sz.id), className: `relative shrink-0 w-[90px] sm:w-[102px] snap-start px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col gap-0.5 ${isSelected
                                                                ? "border-[#6C2BD9] bg-[#F3EDFF]/70 ring-1 ring-[#6C2BD9]/20"
                                                                : "border-slate-900 bg-white hover:border-[#6C2BD9]"}`, children: [sz.isPopular && (_jsx("span", { className: "absolute -top-1.5 right-1 bg-amber-500 text-white text-[7px] font-black px-1 py-0.2 rounded-full uppercase tracking-wider", children: "Popular" })), _jsx("span", { className: `text-[10.5px] font-bold ${isSelected ? "text-[#6C2BD9]" : "text-slate-800"}`, children: sz.label }), _jsxs("div", { className: "flex items-baseline gap-1", children: [_jsxs("span", { className: "text-[11px] font-black text-slate-900", children: ["\u20B9", sz.price] }), _jsxs("span", { className: "text-[8.5px] text-slate-400 line-through", children: ["\u20B9", sz.mrp] })] }), _jsx("span", { className: "text-[8.5px] font-semibold text-[#6C2BD9]", children: sz.discount })] }, sz.id));
                                                    }) })] }), _jsxs("div", { className: "mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap", children: [_jsx("span", { className: "font-medium text-slate-600", children: "Sold by" }), _jsxs("button", { type: "button", onClick: () => handleOpenShopProfile(selectedShopName), className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4EDFF] hover:bg-[#E9DFFF] text-[#6C2BD9] font-bold border border-[#D8C7FB] transition-all cursor-pointer active:scale-95 group shadow-2xs", title: `Open ${selectedShopName} profile`, children: [nearbyShops.find((s) => s.name === selectedShopName) && (_jsx("img", { alt: selectedShopName, src: nearbyShops.find((s) => s.name === selectedShopName)?.img, className: "w-4 h-4 rounded object-cover border border-slate-200", loading: "lazy", onError: (e) => {
                                                                e.currentTarget.style.display = "none";
                                                            } })), _jsx("span", { className: "underline decoration-dotted underline-offset-2 group-hover:underline", children: selectedShopName })] })] }), !user && (_jsxs("div", { className: "mt-2 p-2.5 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 flex items-center justify-between gap-2 shadow-2xs", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("span", { className: "w-7 h-7 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center text-xs font-black shrink-0", children: "\uD83D\uDC64" }), _jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-xs font-bold text-slate-900 leading-tight truncate", children: "Login to MohallaShop" }), _jsx("p", { className: "text-[10px] text-slate-500 truncate", children: "Unlock faster checkout & saved addresses" })] })] }), _jsx("button", { type: "button", onClick: onSignIn, className: "px-3 py-1.5 rounded-lg bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-black shadow-xs transition-all active:scale-95 cursor-pointer shrink-0", children: "Login Now" })] })), _jsxs("div", { className: "mt-2 pt-2 border-t border-slate-100", children: [_jsx("h2", { className: "text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-1", children: "Product Details" }), _jsxs("p", { className: "text-slate-600 text-[11px] leading-relaxed font-normal", children: ["Fresh and high quality ", currentProduct.name.toLowerCase(), ", sourced directly from trusted neighborhood vendors. Rich in flavor and perfect for everyday household consumption."] }), _jsxs("div", { className: "mt-1.5 grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100", children: [_jsxs("div", { children: [_jsx("span", { className: "text-slate-400 font-medium block text-[9px] uppercase", children: "Shelf Life" }), _jsx("span", { className: "font-semibold text-slate-800", children: "3\u20135 Days (Room Temp)" })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-400 font-medium block text-[9px] uppercase", children: "Origin" }), _jsx("span", { className: "font-semibold text-slate-800", children: "Verified Local Mandi" })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-400 font-medium block text-[9px] uppercase", children: "Storage" }), _jsx("span", { className: "font-semibold text-slate-800", children: "Dry & Cool Place" })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-400 font-medium block text-[9px] uppercase", children: "Category" }), _jsx("span", { className: "font-semibold text-slate-800", children: currentProduct.category || "Grocery" })] })] })] })] })] }), _jsxs("div", { className: "px-3 sm:px-5 pt-2.5 pb-2 border-t border-slate-100 bg-slate-50/50", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-[11px] font-bold text-slate-900 uppercase tracking-wider", children: "Recommended Fresh Essentials" }), _jsxs("p", { className: "text-[10px] text-slate-500", children: ["Frequently bought together from ", selectedShopName] })] }), _jsx("span", { className: "text-[10px] font-bold text-[#6C2BD9] cursor-pointer hover:underline", onClick: onBack, children: "See All" })] }), _jsx("div", { className: "flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", children: recommendedProducts.map((rec) => {
                                        const recCartQty = cartItems.find((i) => i.name === rec.name)?.qty || 0;
                                        return (_jsxs("div", { className: "shrink-0 w-[124px] sm:w-[140px] snap-start bg-white rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/40 p-1.5 flex flex-col shadow-xs hover:shadow-md transition-all relative group", children: [_jsxs("div", { className: "relative rounded-xl overflow-hidden aspect-square bg-[#F8FAFC] border border-slate-100 cursor-pointer", onClick: () => onSelectProduct && onSelectProduct(rec), children: [rec.off && (_jsx("span", { className: "absolute top-1 left-1 z-10 bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] text-white text-[7.5px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs leading-none", children: rec.off })), _jsx("img", { src: rec.img, alt: rec.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300", loading: "lazy", onError: (e) => {
                                                                e.currentTarget.style.display = "none";
                                                            } }), _jsx("div", { className: "absolute bottom-1 right-1 z-10 w-[64px] sm:w-[72px]", onClick: (e) => e.stopPropagation(), children: _jsx(AddToCartButton, { cartQty: recCartQty, size: "sm", className: "h-6.5 sm:h-7 text-[10px] sm:text-[10.5px] font-black rounded-lg shadow-sm", onAdd: (e) => onAdd(rec, e), onRemove: () => onRemove(rec.name) }) })] }), _jsxs("div", { className: "mt-2 px-0.5", children: [_jsxs("div", { className: "flex items-baseline gap-1 min-w-0", children: [_jsxs("span", { className: "text-sm sm:text-[15px] font-black text-[#0F172A] leading-none", children: ["\u20B9", rec.price] }), rec.old && (_jsx("span", { className: "text-[10px] sm:text-[11px] text-slate-400 line-through leading-none font-medium", children: rec.old }))] }), rec.off && (_jsxs("div", { className: "text-[9px] sm:text-[10px] font-bold text-emerald-600 mt-0.5 leading-tight", children: [rec.off, " on MRP"] })), _jsx("h4", { onClick: () => onSelectProduct && onSelectProduct(rec), className: "text-[11px] sm:text-[12px] font-bold text-[#0F172A] leading-tight line-clamp-2 mt-0.5 cursor-pointer hover:text-[#6C2BD9] transition-colors", children: rec.name }), _jsx("div", { className: "text-[9px] sm:text-[10px] text-slate-500 font-medium truncate mt-0.5", children: rec.qty }), _jsxs("div", { className: "text-[9px] sm:text-[10px] text-slate-500 font-medium truncate mt-0.5", children: ["\uD83C\uDFEA ", rec.shop] })] })] }, rec.name));
                                    }) })] }), _jsxs("div", { className: "px-3 sm:px-5 pt-1 pb-2 border-t border-slate-100 bg-white", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-[11px] font-bold text-slate-900 uppercase tracking-wider", children: "Customer Reviews" }), _jsx("p", { className: "text-[10px] text-slate-500", children: "What people from your mohalla say" })] }), _jsxs("span", { className: "text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full", children: ["\u2605 4.6 \u00B7 ", PRODUCT_REVIEWS.length, " reviews"] })] }), _jsx("div", { className: "space-y-2", children: PRODUCT_REVIEWS.map((rev) => (_jsxs("div", { className: "bg-white rounded-xl border border-[#D8C7FB] p-2.5 shadow-2xs", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [_jsx("div", { className: "w-7 h-7 rounded-full bg-[#F3EDFF] text-[#6C2BD9] flex items-center justify-center font-black text-[10px] shrink-0", children: rev.name.charAt(0) }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "text-[11px] font-bold text-slate-900 truncate", children: rev.name }), rev.verified && (_jsx("span", { className: "text-[8px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1 py-0.2 rounded-full", children: "Verified" }))] }), _jsx("span", { className: "text-[9px] text-slate-400", children: rev.date })] })] }), _jsxs("span", { className: "text-[10px] font-bold text-amber-500 shrink-0", children: ["★".repeat(rev.rating), _jsx("span", { className: "text-slate-300", children: "★".repeat(5 - rev.rating) })] })] }), _jsx("p", { className: "text-[11px] text-slate-600 leading-relaxed mt-1.5", children: rev.comment })] }, rev.name))) })] })] }), _jsx("div", { className: "fixed left-0 right-0 z-50 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex justify-center will-change-[bottom]", style: {
                        bottom: isMobileScreen
                            ? isNavVisible !== false
                                ? "calc(56px + 0.5rem + env(safe-area-inset-bottom, 0px))"
                                : "0px"
                            : "0px",
                        transition: "bottom 0.35s cubic-bezier(0.33, 1, 0.68, 1)",
                    }, children: _jsxs("div", { className: "w-full max-w-[440px] md:max-w-2xl lg:max-w-none flex items-center justify-between gap-2.5 sm:gap-3", children: [_jsxs("div", { className: "flex items-center justify-between bg-white border border-slate-400 rounded-xl h-11 w-28 px-2.5 shrink-0 shadow-2xs", children: [_jsx("button", { type: "button", onClick: () => handleQtyChange(-1), className: "text-slate-600 hover:text-slate-900 text-lg font-bold w-7 h-7 flex items-center justify-center active:scale-90 transition-transform cursor-pointer", title: "Decrease quantity", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "font-extrabold text-slate-900 text-sm", children: localQty }), _jsx("button", { type: "button", onClick: () => handleQtyChange(1), className: "text-slate-600 hover:text-slate-900 text-lg font-bold w-7 h-7 flex items-center justify-center active:scale-90 transition-transform cursor-pointer", title: "Increase quantity", "aria-label": "Increase quantity", children: "+" })] }), _jsxs("button", { type: "button", onClick: handleAddToCart, className: "flex-1 h-11 bg-[#6C2BD9] hover:bg-[#5B21B6] active:scale-[0.98] text-white font-black text-sm sm:text-base rounded-xl shadow-md shadow-[#6C2BD9]/25 flex items-center justify-center gap-2 transition-all cursor-pointer", children: [_jsx("span", { children: "Add to Cart" }), _jsx("span", { className: "text-white/80 font-normal", children: "\u2022" }), _jsxs("span", { className: "font-extrabold", children: ["\u20B9", selectedSize.price * localQty] })] })] }) })] }) }));
}
