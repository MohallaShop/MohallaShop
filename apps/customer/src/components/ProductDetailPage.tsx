import React, { useState, useMemo, useEffect } from "react";
import type { Address, CartItem, ProductItem, Shop, User, AccountSection } from "@/types";
import { ALL_SEARCH_PRODUCTS, SHOPS, DEALS_DATA } from "@/data/mockData";
import AddToCartButton from "./AddToCartButton";

export type ProductDetailPageProps = {
  product?: ProductItem | null;
  cartItems: CartItem[];
  user?: User | null;
  address?: Address | null;
  deliveryAddress?: string;
  onSignIn?: () => void;
  onAccountPage?: (section: AccountSection) => void;
  onAdd: (product: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack: () => void;
  onCartClick: () => void;
  onSelectShop?: (shop: Shop) => void;
  onSelectProduct?: (product: ProductItem) => void;
  shops?: Shop[];
  isNavVisible?: boolean;
};

// Default fallback tomato product matching reference image
const DEFAULT_TOMATO: ProductItem = {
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

interface SizeOption {
  id: string;
  label: string;
  pieces?: string;
  price: number;
  mrp: number;
  discount: string;
  isPopular?: boolean;
}

interface ColorOption {
  id: string;
  name: string;
  colorCode: string;
  desc: string;
}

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

export default function ProductDetailPage({
  product,
  cartItems,
  user,
  address,
  deliveryAddress,
  onSignIn,
  onAccountPage,
  onAdd,
  onRemove,
  onBack,
  onCartClick,
  onSelectShop,
  onSelectProduct,
  shops = SHOPS,
  isNavVisible = true,
}: ProductDetailPageProps) {
  const currentProduct = product || DEFAULT_TOMATO;

  const [isMobileScreen, setIsMobileScreen] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(max-width: 639px)");
    const handler = (e: MediaQueryListEvent) => setIsMobileScreen(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Track wishlist state
  const [isWishlisted, setIsWishlisted] = useState<boolean>(() => {
    try {
      const list = JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
      return list.includes(currentProduct.name);
    } catch {
      return false;
    }
  });

  const toggleWishlist = () => {
    setIsWishlisted((prev) => {
      const next = !prev;
      try {
        const list: string[] = JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
        const updated = next
          ? Array.from(new Set([...list, currentProduct.name]))
          : list.filter((n) => n !== currentProduct.name);
        localStorage.setItem("MohallShop_product_wishlist", JSON.stringify(updated));
      } catch {}
      return next;
    });
  };

  // Dynamic sizes/quantities variants based on product
  const sizeOptions: SizeOption[] = useMemo(() => {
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

  const [selectedSizeId, setSelectedSizeId] = useState<string>("1kg");
  const selectedSize = sizeOptions.find((s) => s.id === selectedSizeId) || sizeOptions[1] || sizeOptions[0];

  // Selected fulfillment shop
  const [selectedShopName, setSelectedShopName] = useState<string>(currentProduct.shop || "Fresh Bazaar");

  // Quantity stepper local state
  const cartItem = cartItems.find((i) => i.name === currentProduct.name);
  const currentCartQty = cartItem?.qty || 0;
  const [localQty, setLocalQty] = useState<number>(currentCartQty > 0 ? currentCartQty : 1);

  // Update local qty if cart changes externally
  useEffect(() => {
    if (currentCartQty > 0) {
      setLocalQty(currentCartQty);
    }
  }, [currentCartQty]);

  const handleQtyChange = (delta: number) => {
    const next = Math.max(1, localQty + delta);
    setLocalQty(next);
  };

  const handleAddToCart = (e?: React.MouseEvent) => {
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
  const handleOpenShopProfile = (shopName: string) => {
    const matchedShop =
      shops.find(
        (s) =>
          s.name.toLowerCase() === shopName.toLowerCase() ||
          s.name.toLowerCase().includes(shopName.toLowerCase()) ||
          shopName.toLowerCase().includes(s.name.toLowerCase())
      ) || {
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
      img:
        shops.find((sh) =>
          sh.name.toLowerCase().startsWith(s.name.split(" ")[0].toLowerCase())
        )?.img || shops[0]?.img || "/images/1698466632366-09fa1d925de6.jpg",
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

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-800 pb-16 sm:pb-12 pt-0 sm:pt-3 px-0 sm:px-4 flex justify-center selection:bg-purple-100 selection:text-purple-900">
      {/* Centered Phone/Desktop Frame */}
      <div className="w-full max-w-[440px] md:max-w-2xl lg:max-w-4xl bg-white rounded-none sm:rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden flex flex-col relative transition-all">

        {/* ─── TOP APP HEADER (Back Button, Title, Wishlist Heart, Login / Profile, Cart) ─── */}
        <div
          className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 shadow-2xs will-change-transform"
          style={{
            transform: isNavVisible === false ? "translateY(-100%)" : "translateY(0)",
            opacity: isNavVisible === false ? 0 : 1,
            pointerEvents: isNavVisible === false ? "none" : "auto",
            transition: "transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), translate 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease",
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors active:scale-95 cursor-pointer shrink-0"
              title="Go back"
              aria-label="Back"
            >
              <svg
                className="w-5 h-5 stroke-[2.2]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>

            <div className="min-w-0">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 truncate block max-w-[150px] sm:max-w-[220px]">
                {currentProduct.name}
              </span>
              <span className="text-[10px] text-slate-400 font-medium block leading-none">
                {currentProduct.category || "MohallaShop Store"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Wishlist Heart Button */}
            <button
              type="button"
              onClick={toggleWishlist}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                isWishlisted
                  ? "bg-rose-50 text-rose-600 shadow-2xs"
                  : "text-slate-600 hover:text-rose-500 hover:bg-slate-100"
              }`}
              title={isWishlisted ? "In Wishlist" : "Add to Wishlist"}
              aria-label="Toggle Wishlist"
            >
              <svg
                viewBox="0 0 24 24"
                fill={isWishlisted ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={isWishlisted ? "0" : "2"}
                className="w-4 h-4 sm:w-4.5 sm:h-4.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                />
              </svg>
            </button>

            {/* Login / User Profile Pill Button */}
            {user ? (
              <button
                type="button"
                onClick={() => onAccountPage?.("menu")}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3EDFF] hover:bg-[#E9DFFF] text-[#6C2BD9] text-xs font-bold transition-all cursor-pointer border border-[#D8C7FB]"
                title="View Profile"
              >
                <span className="w-5 h-5 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center text-[10px] font-black">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </span>
                <span className="hidden min-[400px]:inline truncate max-w-[70px]">
                  {user.name ? user.name.split(" ")[0] : "Account"}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="px-2.5 py-1 rounded-full bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-[11px] sm:text-xs font-black shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                title="Sign In / Login"
              >
                <span>Login</span>
              </button>
            )}

            {/* Cart Icon Button with Badge */}
            <button
              type="button"
              onClick={onCartClick}
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
              title="View Cart"
              aria-label="View Cart"
            >
              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              {totalCartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#6C2BD9] text-white text-[9.5px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-xs">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ─── MAIN CONTENT CONTAINER (Scrollable) ─── */}
        <div className="overflow-y-auto flex-1">
          {/* Responsive Layout wrapper */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-6 p-3 sm:p-5">

            {/* LEFT COLUMN: HERO PRODUCT IMAGE */}
            <div className="flex flex-col items-center">
              {/* Product Hero Image Container */}
              <div className="w-full relative aspect-square max-h-[260px] sm:max-h-[320px] bg-white rounded-2xl border border-slate-100 flex items-center justify-center p-3 select-none">
                <img
                  src={currentProduct.img || "/images/tomato_detail.jpg"}
                  alt={currentProduct.name}
                  className="w-full h-full object-contain drop-shadow-sm"
                  onError={(e) => {
                    e.currentTarget.src = "/images/tomato_detail.jpg";
                  }}
                />

                {/* Discount Badge overlay */}
                {selectedSize.discount && (
                  <span className="absolute top-2 left-2 bg-[#6C2BD9] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow-xs tracking-tight">
                    {selectedSize.discount}
                  </span>
                )}
              </div>

              {/* Divider Line directly under product image (Per user requirement) */}
              <div className="w-full border-b border-slate-200/90 mt-1 mb-0.5" />
              {/* AVAILABLE IN LOCAL SHOPS (Switch shops or view profile) */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
                      Available In Local Shops
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold text-[#6C2BD9] bg-[#F3EDFF] px-1.5 py-0.5 rounded-full">
                    {nearbyShops.length} Near You
                  </span>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-0.5 -mx-1 px-1 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {nearbyShops.map((shp) => {
                    const isSelected = shp.name === selectedShopName;
                    return (
                      <div
                        key={shp.id}
                        onClick={() => setSelectedShopName(shp.name)}
                        className={`shrink-0 w-[196px] sm:w-[212px] snap-start p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                          isSelected
                            ? "bg-[#F3EDFF]/70 border-[#6C2BD9] ring-1 ring-[#6C2BD9]/20"
                            : "bg-white border-[#D8C7FB] hover:border-[#6C2BD9]/40 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <img
                            src={shp.img}
                            alt={shp.name}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-100 shrink-0"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <h4 className="font-bold text-[11px] text-slate-900 truncate">
                                {shp.name}
                              </h4>
                              {shp.fastest && (
                                <span className="bg-amber-100 text-amber-800 text-[8px] font-extrabold px-1 py-0.2 rounded leading-tight shrink-0">
                                  FASTEST
                                </span>
                              )}
                            </div>
                            <span
                              className={`inline-flex items-center gap-0.5 mt-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border ${
                                isSelected
                                  ? "bg-[#6C2BD9] text-white border-[#6C2BD9]"
                                  : "bg-[#F3EDFF] text-[#6C2BD9] border-[#D8C7FB]"
                              }`}
                            >
                              ⚡ {shp.time}
                            </span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[11px] font-black text-slate-900 block">
                              ₹{shp.price}
                            </span>
                            <span className="text-[9px] text-amber-600 font-bold flex items-center justify-end gap-0.5">
                              ★ {shp.rating}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-slate-100">
                          <span className="text-[9px] text-slate-500 font-medium truncate">
                            📍 {shp.distance}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenShopProfile(shp.name);
                            }}
                            className="text-[9px] font-bold text-[#6C2BD9] bg-[#F3EDFF] border border-[#D8C7FB] px-1.5 py-0.5 rounded-md hover:underline cursor-pointer shrink-0"
                            title={`View ${shp.name} profile`}
                          >
                            Profile
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: RECTANGULAR / SQUARE DETAILS BOX (Per user requirement) */}
            <div className="flex flex-col mt-1 md:mt-0">
              <div className="w-full bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 shadow-2xs space-y-1.5">
                {/* Product Title */}
                <div>
                  <h1 className="text-lg sm:text-xl font-black text-[#111827] tracking-tight leading-snug">
                    {currentProduct.name}
                  </h1>
                  <p className="text-slate-500 text-xs mt-0.5 font-medium">
                    {selectedSize.label} ({selectedSize.pieces})
                  </p>
                </div>

                {/* Price Row */}
                <div className="flex items-center gap-2 pt-0.5 border-t border-slate-100">
                  <span className="text-xl sm:text-2xl font-black text-[#111827]">
                    ₹{selectedSize.price}
                  </span>
                  {selectedSize.mrp > selectedSize.price && (
                    <span className="text-slate-400 text-sm line-through font-medium">
                      ₹{selectedSize.mrp}
                    </span>
                  )}
                  <span className="bg-[#F3EDFF] text-[#6C2BD9] font-black text-[10px] px-1.5 py-0.5 rounded-md">
                    {selectedSize.discount}
                  </span>
                </div>

                {/* In Stock status indicator */}
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B5CF6] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6C2BD9]"></span>
                  </span>
                  <span className="text-[#6C2BD9] font-bold text-[11px]">
                    In Stock • Delivery in 12–15 min
                  </span>
                </div>
              </div>

              {/* SIZES / QUANTITY PACK SELECTOR */}
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Select Pack Size / Quantity
                  </span>
                  <span className="text-[10px] text-slate-400">Save up to 35%</span>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 pt-1.5 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {sizeOptions.map((sz) => {
                    const isSelected = sz.id === selectedSizeId;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSelectedSizeId(sz.id)}
                        className={`relative shrink-0 w-[90px] sm:w-[102px] snap-start px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col gap-0.5 ${
                          isSelected
                            ? "border-[#6C2BD9] bg-[#F3EDFF]/70 ring-1 ring-[#6C2BD9]/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        {sz.isPopular && (
                          <span className="absolute -top-1.5 right-1 bg-amber-500 text-white text-[7px] font-black px-1 py-0.2 rounded-full uppercase tracking-wider">
                            Popular
                          </span>
                        )}
                        <span className={`text-[10.5px] font-bold ${isSelected ? "text-[#6C2BD9]" : "text-slate-800"}`}>
                          {sz.label}
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-[11px] font-black text-slate-900">₹{sz.price}</span>
                          <span className="text-[8.5px] text-slate-400 line-through">₹{sz.mrp}</span>
                        </div>
                        <span className="text-[8.5px] font-semibold text-[#6C2BD9]">
                          {sz.discount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sold by (shop switch/profile) — below pack size */}
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                <span className="font-medium text-slate-600">Sold by</span>
                <button
                  type="button"
                  onClick={() => handleOpenShopProfile(selectedShopName)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4EDFF] hover:bg-[#E9DFFF] text-[#6C2BD9] font-bold border border-[#D8C7FB] transition-all cursor-pointer active:scale-95 group shadow-2xs"
                  title={`Open ${selectedShopName} profile`}
                >
                  {nearbyShops.find((s) => s.name === selectedShopName)?.img && (
                    <img
                      src={nearbyShops.find((s) => s.name === selectedShopName)?.img}
                      alt={selectedShopName}
                      className="w-4 h-4 rounded object-cover border border-slate-200"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <span className="underline decoration-dotted underline-offset-2 group-hover:underline">
                    {selectedShopName}
                  </span>
                </button>
              </div>

              {/* LOGIN / GUEST PROMPT BANNER (if user is not signed in) */}
              {!user && (
                <div className="mt-2 p-2.5 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 flex items-center justify-between gap-2 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center text-xs font-black shrink-0">
                      👤
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 leading-tight truncate">
                        Login to MohallaShop
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        Unlock faster checkout & saved addresses
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-3 py-1.5 rounded-lg bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-black shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
                  >
                    Login Now
                  </button>
                </div>
              )}

              {/* Product Details Section */}
              <div className="mt-2 pt-2 border-t border-slate-100">
                <h2 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Product Details
                </h2>
                <p className="text-slate-600 text-[11px] leading-relaxed font-normal">
                  Fresh and high quality {currentProduct.name.toLowerCase()}, sourced directly from trusted neighborhood vendors. Rich in flavor and perfect for everyday household consumption.
                </p>

                {/* Extended Details Grid */}
                <div className="mt-1.5 grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 font-medium block text-[9px] uppercase">Shelf Life</span>
                    <span className="font-semibold text-slate-800">3–5 Days (Room Temp)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[9px] uppercase">Origin</span>
                    <span className="font-semibold text-slate-800">Verified Local Mandi</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[9px] uppercase">Storage</span>
                    <span className="font-semibold text-slate-800">Dry & Cool Place</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[9px] uppercase">Category</span>
                    <span className="font-semibold text-slate-800">{currentProduct.category || "Grocery"}</span>
                  </div>
                </div>
              </div>

              {/* Deliver to: customer's saved default address */}
              {(address || deliveryAddress) && (
                <div className="mt-2 p-2.5 rounded-xl bg-[#F7F3FF] border border-[#D8C7FB] flex items-start gap-2">
                  <span className="text-xs leading-none mt-0.5">📍</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#6C2BD9]">
                        Deliver to
                      </span>
                      <span className="text-[8.5px] font-bold text-[#6C2BD9] bg-white border border-[#D8C7FB] px-1.5 py-0.2 rounded-full">
                        {address?.tag || "Home"}
                      </span>
                      {(address?.is_default === true || address?.isDefault === true) && (
                        <span className="text-[8.5px] font-semibold text-slate-400">Default</span>
                      )}
                    </div>
                    {address ? (
                      <>
                        <p className="text-[11px] font-semibold text-slate-900 leading-snug truncate">
                          {[address.house, address.street].filter(Boolean).join(", ")}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {[address.area, address.city].filter(Boolean).join(", ")}
                          {address.pincode ? ` – ${address.pincode}` : ""}
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] font-semibold text-slate-900 leading-snug truncate">
                        {deliveryAddress}
                      </p>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* ─── RECOMMENDED & RELATED PRODUCTS SECTION ─── */}
          <div className="px-3 sm:px-5 pt-2.5 pb-4 border-t border-slate-100 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">
                  Recommended Fresh Essentials
                </h3>
                <p className="text-[10px] text-slate-500">
                  Frequently bought together from {selectedShopName}
                </p>
              </div>
              <span className="text-[10px] font-bold text-[#6C2BD9] cursor-pointer hover:underline" onClick={onBack}>
                See All
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {recommendedProducts.map((rec) => {
                const recCartQty = cartItems.find((i) => i.name === rec.name)?.qty || 0;
                return (
                  <div
                    key={rec.name}
                    className="shrink-0 w-[124px] sm:w-[140px] snap-start bg-white rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/40 p-1.5 flex flex-col shadow-xs hover:shadow-md transition-all relative group"
                  >
                    <div
                      className="relative rounded-xl overflow-hidden aspect-square bg-[#F8FAFC] border border-slate-100 cursor-pointer"
                      onClick={() => onSelectProduct && onSelectProduct(rec as ProductItem)}
                    >
                      {rec.off && (
                        <span className="absolute top-1 left-1 z-10 bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] text-white text-[7.5px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs leading-none">
                          {rec.off}
                        </span>
                      )}
                      <img
                        src={rec.img}
                        alt={rec.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      <div
                        className="absolute bottom-1 right-1 z-10 w-[64px] sm:w-[72px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AddToCartButton
                          cartQty={recCartQty}
                          size="sm"
                          className="h-6.5 sm:h-7 text-[10px] sm:text-[10.5px] font-black rounded-lg shadow-sm"
                          onAdd={(e) => onAdd(rec, e)}
                          onRemove={() => onRemove(rec.name)}
                        />
                      </div>
                    </div>

                    <div className="mt-2 px-0.5">
                      <div className="flex items-baseline gap-1 min-w-0">
                        <span className="text-sm sm:text-[15px] font-black text-[#0F172A] leading-none">
                          ₹{rec.price}
                        </span>
                        {rec.old && (
                          <span className="text-[10px] sm:text-[11px] text-slate-400 line-through leading-none font-medium">
                            {rec.old}
                          </span>
                        )}
                      </div>
                      {rec.off && (
                        <div className="text-[9px] sm:text-[10px] font-bold text-emerald-600 mt-0.5 leading-tight">
                          {rec.off} on MRP
                        </div>
                      )}
                      <h4
                        onClick={() => onSelectProduct && onSelectProduct(rec as ProductItem)}
                        className="text-[11px] sm:text-[12px] font-bold text-[#0F172A] leading-tight line-clamp-2 mt-0.5 cursor-pointer hover:text-[#6C2BD9] transition-colors"
                      >
                        {rec.name}
                      </h4>
                      <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium truncate mt-0.5">
                        {rec.qty}
                      </div>
                      <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium truncate mt-0.5">
                        🏪 {rec.shop}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ─── PRODUCT REVIEWS ─── */}
          <div className="px-3 sm:px-5 pt-2 pb-2 border-t border-slate-100 bg-white">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">
                  Customer Reviews
                </h3>
                <p className="text-[10px] text-slate-500">
                  What people from your mohalla say
                </p>
              </div>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                ★ 4.6 · {PRODUCT_REVIEWS.length} reviews
              </span>
            </div>

            <div className="space-y-2">
              {PRODUCT_REVIEWS.map((rev) => (
                <div
                  key={rev.name}
                  className="bg-white rounded-xl border border-[#D8C7FB] p-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-[#F3EDFF] text-[#6C2BD9] flex items-center justify-center font-black text-[10px] shrink-0">
                        {rev.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-900 truncate">
                            {rev.name}
                          </span>
                          {rev.verified && (
                            <span className="text-[8px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1 py-0.2 rounded-full">
                              Verified
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-400">{rev.date}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-amber-500 shrink-0">
                      {"★".repeat(rev.rating)}
                      <span className="text-slate-300">{"★".repeat(5 - rev.rating)}</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-1.5">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── FIXED BOTTOM STABLE ACTION BAR (Stacks cleanly above bottom nav & below cart bar) ─── */}
        <div
          className="fixed left-0 right-0 z-50 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex justify-center will-change-[bottom]"
          style={{
            bottom: isMobileScreen
              ? isNavVisible !== false
                ? "calc(56px + 0.5rem + env(safe-area-inset-bottom, 0px))"
                : "0px"
              : "0px",
            transition: "bottom 0.35s cubic-bezier(0.33, 1, 0.68, 1)",
          }}
        >
          <div className="w-full max-w-[440px] md:max-w-2xl lg:max-w-4xl flex items-center justify-between gap-2.5 sm:gap-3">
            {/* Quantity Stepper with refined subtle light border (not overly dark) */}
            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl h-11 w-28 px-2.5 shrink-0 shadow-2xs">
              <button
                type="button"
                onClick={() => handleQtyChange(-1)}
                className="text-slate-600 hover:text-slate-900 text-lg font-bold w-7 h-7 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                title="Decrease quantity"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="font-extrabold text-slate-900 text-sm">
                {localQty}
              </span>
              <button
                type="button"
                onClick={() => handleQtyChange(1)}
                className="text-slate-600 hover:text-slate-900 text-lg font-bold w-7 h-7 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                title="Increase quantity"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* ADD TO CART Primary Purple Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 h-11 bg-[#6C2BD9] hover:bg-[#5B21B6] active:scale-[0.98] text-white font-black text-sm sm:text-base rounded-xl shadow-md shadow-[#6C2BD9]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Add to Cart</span>
              <span className="text-white/80 font-normal">•</span>
              <span className="font-extrabold">₹{selectedSize.price * localQty}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
