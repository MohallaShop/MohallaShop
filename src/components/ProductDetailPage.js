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
    return (_jsx("div", { className: "productdetailpage__layout-001", children: _jsxs("div", { className: "productdetailpage__card-001", children: [_jsxs("div", { className: "productdetailpage__container-001", children: [_jsxs("div", { className: "productdetailpage__grid-001", children: [_jsxs("div", { className: "productdetailpage__layout-002", children: [_jsxs("div", { className: "productdetailpage__card-002", children: [_jsx("img", { src: currentProduct.img || "/images/tomato_detail.jpg", alt: currentProduct.name, className: "productdetailpage__image-001", onError: (e) => {
                                                        e.currentTarget.src = "/images/tomato_detail.jpg";
                                                    } }), selectedSize.discount && (_jsx("span", { className: "productdetailpage__status-badge-001", children: selectedSize.discount }))] }), _jsx("div", { className: "productdetailpage__container-002" }), (address || deliveryAddress) && (_jsxs("div", { className: "productdetailpage__layout-003", children: [_jsx("span", { className: "productdetailpage__text-001", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "productdetailpage__container-003", children: [_jsxs("div", { className: "productdetailpage__layout-004", children: [_jsx("span", { className: "productdetailpage__text-002", children: "Deliver to" }), _jsx("span", { className: "productdetailpage__status-badge-002 py-0.2", children: address?.tag || "Home" }), (address?.is_default === true || address?.isDefault === true) && (_jsx("span", { className: "productdetailpage__text-003", children: "Default" }))] }), address ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "productdetailpage__copy-001", children: [address.house, address.street].filter(Boolean).join(", ") }), _jsxs("p", { className: "productdetailpage__copy-002", children: [[address.area, address.city].filter(Boolean).join(", "), address.pincode ? ` – ${address.pincode}` : ""] })] })) : (_jsx("p", { className: "productdetailpage__copy-001", children: deliveryAddress }))] })] }))] }), _jsxs("div", { className: "productdetailpage__layout-005", children: [_jsxs("div", { className: "productdetailpage__container-004", children: [_jsxs("div", { className: "productdetailpage__layout-006", children: [_jsx("div", { children: _jsx("h3", { className: "productdetailpage__heading-001", children: "Available In Local Shops" }) }), _jsxs("span", { className: "productdetailpage__status-badge-003", children: [nearbyShops.length, " Near You"] })] }), _jsx("div", { className: "productdetailpage__layout-007", children: nearbyShops.map((shp) => {
                                                        const isSelected = shp.name === selectedShopName;
                                                        return (_jsxs("div", { onClick: () => setSelectedShopName(shp.name), className: `productdetailpage__layout-008 ${isSelected
                                                                ? "productdetailpage__container-005"
                                                                : "productdetailpage__container-006"}`, children: [_jsxs("div", { className: "productdetailpage__layout-009", children: [_jsx("img", { src: shp.img, alt: shp.name, className: "productdetailpage__image-002", loading: "lazy", onError: (e) => {
                                                                                e.currentTarget.style.display = "none";
                                                                            } }), _jsxs("div", { className: "productdetailpage__container-003", children: [_jsxs("div", { className: "productdetailpage__layout-010", children: [_jsx("h4", { className: "productdetailpage__heading-002", children: shp.name }), shp.fastest && (_jsx("span", { className: "productdetailpage__text-004 py-0.2", children: "FASTEST" }))] }), _jsxs("span", { className: `productdetailpage__status-badge-004 ${isSelected
                                                                                        ? "productdetailpage__text-005"
                                                                                        : "productdetailpage__text-006"}`, children: ["\u26A1 ", shp.time] })] }), _jsxs("div", { className: "productdetailpage__container-007", children: [_jsxs("span", { className: "productdetailpage__text-007", children: ["\u20B9", shp.price] }), _jsxs("span", { className: "productdetailpage__text-008", children: ["\u2605 ", shp.rating] })] })] }), _jsxs("div", { className: "productdetailpage__layout-011", children: [_jsxs("span", { className: "productdetailpage__text-009", children: ["\uD83D\uDCCD ", shp.distance] }), _jsx("button", { type: "button", onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                handleOpenShopProfile(shp.name);
                                                                            }, className: "productdetailpage__action-button-001", title: `View ${shp.name} profile`, children: "Profile" })] })] }, shp.id));
                                                    }) })] }), _jsxs("div", { className: "productdetailpage__card-003", children: [_jsxs("div", { children: [_jsx("h1", { className: "productdetailpage__heading-003", children: currentProduct.name }), _jsxs("p", { className: "productdetailpage__copy-003", children: [selectedSize.label, " (", selectedSize.pieces, ")"] })] }), _jsxs("div", { className: "productdetailpage__layout-012", children: [_jsxs("span", { className: "productdetailpage__text-010", children: ["\u20B9", selectedSize.price] }), selectedSize.mrp > selectedSize.price && (_jsxs("span", { className: "productdetailpage__text-011", children: ["\u20B9", selectedSize.mrp] })), _jsx("span", { className: "productdetailpage__text-012", children: selectedSize.discount })] }), _jsxs("div", { className: "productdetailpage__layout-004", children: [_jsxs("span", { className: "productdetailpage__text-013", children: [_jsx("span", { className: "productdetailpage__status-badge-005" }), _jsx("span", { className: "productdetailpage__status-badge-006" })] }), _jsx("span", { className: "productdetailpage__text-014", children: "In Stock \u2022 Delivery in 12\u201315 min" })] })] }), _jsxs("div", { className: "productdetailpage__container-008", children: [_jsxs("div", { className: "productdetailpage__layout-013", children: [_jsx("span", { className: "productdetailpage__text-015", children: "Select Pack Size / Quantity" }), _jsx("span", { className: "productdetailpage__text-016", children: "Save up to 35%" })] }), _jsx("div", { className: "productdetailpage__layout-014", children: sizeOptions.map((sz) => {
                                                        const isSelected = sz.id === selectedSizeId;
                                                        return (_jsxs("button", { type: "button", onClick: () => setSelectedSizeId(sz.id), className: `productdetailpage__action-button-002 ${isSelected
                                                                ? "productdetailpage__action-button-003"
                                                                : "productdetailpage__action-button-004"}`, children: [sz.isPopular && (_jsx("span", { className: "productdetailpage__status-badge-007 py-0.2", children: "Popular" })), _jsx("span", { className: `productdetailpage__text-017 ${isSelected ? "productdetailpage__text-018" : "productdetailpage__text-019"}`, children: sz.label }), _jsxs("div", { className: "productdetailpage__layout-015", children: [_jsxs("span", { className: "productdetailpage__text-020", children: ["\u20B9", sz.price] }), _jsxs("span", { className: "productdetailpage__text-021", children: ["\u20B9", sz.mrp] })] }), _jsx("span", { className: "productdetailpage__text-022", children: sz.discount })] }, sz.id));
                                                    }) })] }), _jsxs("div", { className: "productdetailpage__layout-016", children: [_jsx("span", { className: "productdetailpage__text-023", children: "Sold by" }), _jsxs("button", { type: "button", onClick: () => handleOpenShopProfile(selectedShopName), className: "productdetailpage__action-button-005", title: `Open ${selectedShopName} profile`, children: [nearbyShops.find((s) => s.name === selectedShopName) && (_jsx("img", { alt: selectedShopName, src: nearbyShops.find((s) => s.name === selectedShopName)?.img, className: "productdetailpage__image-003", loading: "lazy", onError: (e) => {
                                                                e.currentTarget.style.display = "none";
                                                            } })), _jsx("span", { className: "productdetailpage__text-024", children: selectedShopName })] })] }), !user && (_jsxs("div", { className: "productdetailpage__layout-017", children: [_jsxs("div", { className: "productdetailpage__layout-018", children: [_jsx("span", { className: "productdetailpage__status-badge-008", children: "\uD83D\uDC64" }), _jsxs("div", { className: "productdetailpage__container-009", children: [_jsx("p", { className: "productdetailpage__copy-004", children: "Login to MohallaShop" }), _jsx("p", { className: "productdetailpage__copy-002", children: "Unlock faster checkout & saved addresses" })] })] }), _jsx("button", { type: "button", onClick: onSignIn, className: "productdetailpage__action-button-006", children: "Login Now" })] })), _jsxs("div", { className: "productdetailpage__container-010", children: [_jsx("h2", { className: "productdetailpage__heading-004", children: "Product Details" }), _jsxs("p", { className: "productdetailpage__copy-005", children: ["Fresh and high quality ", currentProduct.name.toLowerCase(), ", sourced directly from trusted neighborhood vendors. Rich in flavor and perfect for everyday household consumption."] }), _jsxs("div", { className: "productdetailpage__grid-002", children: [_jsxs("div", { children: [_jsx("span", { className: "productdetailpage__text-025", children: "Shelf Life" }), _jsx("span", { className: "productdetailpage__text-026", children: "3\u20135 Days (Room Temp)" })] }), _jsxs("div", { children: [_jsx("span", { className: "productdetailpage__text-025", children: "Origin" }), _jsx("span", { className: "productdetailpage__text-026", children: "Verified Local Mandi" })] }), _jsxs("div", { children: [_jsx("span", { className: "productdetailpage__text-025", children: "Storage" }), _jsx("span", { className: "productdetailpage__text-026", children: "Dry & Cool Place" })] }), _jsxs("div", { children: [_jsx("span", { className: "productdetailpage__text-025", children: "Category" }), _jsx("span", { className: "productdetailpage__text-026", children: currentProduct.category || "Grocery" })] })] })] })] })] }), _jsxs("div", { className: "productdetailpage__container-011", children: [_jsxs("div", { className: "productdetailpage__layout-019", children: [_jsxs("div", { children: [_jsx("h3", { className: "productdetailpage__heading-005", children: "Recommended Fresh Essentials" }), _jsxs("p", { className: "productdetailpage__copy-006", children: ["Frequently bought together from ", selectedShopName] })] }), _jsx("span", { className: "productdetailpage__text-027", onClick: onBack, children: "See All" })] }), _jsx("div", { className: "productdetailpage__layout-020", children: recommendedProducts.map((rec) => {
                                        const recCartQty = cartItems.find((i) => i.name === rec.name)?.qty || 0;
                                        return (_jsxs("div", { className: "productdetailpage__card-004", children: [_jsxs("div", { className: "productdetailpage__container-012", onClick: () => onSelectProduct && onSelectProduct(rec), children: [rec.off && (_jsx("span", { className: "productdetailpage__text-028", children: rec.off })), _jsx("img", { src: rec.img, alt: rec.name, className: "productdetailpage__image-004", loading: "lazy", onError: (e) => {
                                                                e.currentTarget.style.display = "none";
                                                            } }), _jsx("div", { className: "productdetailpage__container-013", onClick: (e) => e.stopPropagation(), children: _jsx(AddToCartButton, { cartQty: recCartQty, size: "sm", className: "productdetailpage__addtocartbutton-001", onAdd: (e) => onAdd(rec, e), onRemove: () => onRemove(rec.name) }) })] }), _jsxs("div", { className: "productdetailpage__container-014", children: [_jsxs("div", { className: "productdetailpage__layout-021", children: [_jsxs("span", { className: "productdetailpage__text-029", children: ["\u20B9", rec.price] }), rec.old && (_jsx("span", { className: "productdetailpage__text-030", children: rec.old }))] }), rec.off && (_jsxs("div", { className: "productdetailpage__container-015", children: [rec.off, " on MRP"] })), _jsx("h4", { onClick: () => onSelectProduct && onSelectProduct(rec), className: "productdetailpage__heading-006", children: rec.name }), _jsx("div", { className: "productdetailpage__container-016", children: rec.qty }), _jsxs("div", { className: "productdetailpage__container-016", children: ["\uD83C\uDFEA ", rec.shop] })] })] }, rec.name));
                                    }) })] }), _jsxs("div", { className: "productdetailpage__container-017", children: [_jsxs("div", { className: "productdetailpage__layout-019", children: [_jsxs("div", { children: [_jsx("h3", { className: "productdetailpage__heading-005", children: "Customer Reviews" }), _jsx("p", { className: "productdetailpage__copy-006", children: "What people from your mohalla say" })] }), _jsxs("span", { className: "productdetailpage__status-badge-009", children: ["\u2605 4.6 \u00B7 ", PRODUCT_REVIEWS.length, " reviews"] })] }), _jsx("div", { className: "productdetailpage__container-018", children: PRODUCT_REVIEWS.map((rev) => (_jsxs("div", { className: "productdetailpage__card-005", children: [_jsxs("div", { className: "productdetailpage__layout-022", children: [_jsxs("div", { className: "productdetailpage__layout-023", children: [_jsx("div", { className: "productdetailpage__pill-001", children: rev.name.charAt(0) }), _jsxs("div", { className: "productdetailpage__container-009", children: [_jsxs("div", { className: "productdetailpage__layout-004", children: [_jsx("span", { className: "productdetailpage__text-031", children: rev.name }), rev.verified && (_jsx("span", { className: "productdetailpage__status-badge-010 py-0.2", children: "Verified" }))] }), _jsx("span", { className: "productdetailpage__text-032", children: rev.date })] })] }), _jsxs("span", { className: "productdetailpage__text-033", children: ["★".repeat(rev.rating), _jsx("span", { className: "productdetailpage__text-034", children: "★".repeat(5 - rev.rating) })] })] }), _jsx("p", { className: "productdetailpage__copy-007", children: rev.comment })] }, rev.name))) })] })] }), _jsx("div", { className: "productdetailpage__layout-024", style: {
                        bottom: isMobileScreen
                            ? isNavVisible !== false
                                ? "calc(56px + 0.5rem + env(safe-area-inset-bottom, 0px))"
                                : "0px"
                            : "0px",
                        transition: "bottom 0.35s cubic-bezier(0.33, 1, 0.68, 1)",
                    }, children: _jsxs("div", { className: "productdetailpage__layout-025", children: [_jsxs("div", { className: "productdetailpage__card-006", children: [_jsx("button", { type: "button", onClick: () => handleQtyChange(-1), className: "productdetailpage__action-button-007", title: "Decrease quantity", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "productdetailpage__text-035", children: localQty }), _jsx("button", { type: "button", onClick: () => handleQtyChange(1), className: "productdetailpage__action-button-007", title: "Increase quantity", "aria-label": "Increase quantity", children: "+" })] }), _jsxs("button", { type: "button", onClick: handleAddToCart, className: "productdetailpage__action-button-008", children: [_jsx("span", { children: "Add to Cart" }), _jsx("span", { className: "productdetailpage__text-036", children: "\u2022" }), _jsxs("span", { className: "productdetailpage__text-037", children: ["\u20B9", selectedSize.price * localQty] })] })] }) })] }) }));
}
