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
    <div className="productdetailpage__layout-001">
      {/* Centered Phone/Desktop Frame */}
      <div className="productdetailpage__card-001">

        {/* ─── MAIN CONTENT CONTAINER (Scrollable) ─── */}
        <div className="productdetailpage__container-001">
          {/* Responsive Layout wrapper */}
          <div className="productdetailpage__grid-001">

            {/* LEFT COLUMN: HERO PRODUCT IMAGE */}
            <div className="productdetailpage__layout-002">
              {/* Product Hero Image Container */}
              <div className="productdetailpage__card-002">
                <img
                  src={currentProduct.img || "/images/tomato_detail.jpg"}
                  alt={currentProduct.name}
                  className="productdetailpage__image-001"
                  onError={(e) => {
                    e.currentTarget.src = "/images/tomato_detail.jpg";
                  }}
                />

                {/* Discount Badge overlay */}
                {selectedSize.discount && (
                  <span className="productdetailpage__status-badge-001">
                    {selectedSize.discount}
                  </span>
                )}
              </div>

              {/* Divider Line directly under product image (Per user requirement) */}
              <div className="productdetailpage__container-002" />
              {/* Deliver to: customer's saved default address */}
              {(address || deliveryAddress) && (
                <div className="productdetailpage__layout-003">
                  <span className="productdetailpage__text-001">📍</span>
                  <div className="productdetailpage__container-003">
                    <div className="productdetailpage__layout-004">
                      <span className="productdetailpage__text-002">
                        Deliver to
                      </span>
                      <span className="productdetailpage__status-badge-002 py-0.2">
                        {address?.tag || "Home"}
                      </span>
                      {(address?.is_default === true || address?.isDefault === true) && (
                        <span className="productdetailpage__text-003">Default</span>
                      )}
                    </div>
                    {address ? (
                      <>
                        <p className="productdetailpage__copy-001">
                          {[address.house, address.street].filter(Boolean).join(", ")}
                        </p>
                        <p className="productdetailpage__copy-002">
                          {[address.area, address.city].filter(Boolean).join(", ")}
                          {address.pincode ? ` – ${address.pincode}` : ""}
                        </p>
                      </>
                    ) : (
                      <p className="productdetailpage__copy-001">
                        {deliveryAddress}
                      </p>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: RECTANGULAR / SQUARE DETAILS BOX (Per user requirement) */}
            <div className="productdetailpage__layout-005">

              {/* AVAILABLE IN LOCAL SHOPS (Switch shops or view profile) */}
              <div className="productdetailpage__container-004">
                <div className="productdetailpage__layout-006">
                  <div>
                    <h3 className="productdetailpage__heading-001">
                      Available In Local Shops
                    </h3>
                  </div>
                  <span className="productdetailpage__status-badge-003">
                    {nearbyShops.length} Near You
                  </span>
                </div>

                <div className="productdetailpage__layout-007">
                  {nearbyShops.map((shp) => {
                    const isSelected = shp.name === selectedShopName;
                    return (
                      <div
                        key={shp.id}
                        onClick={() => setSelectedShopName(shp.name)}
                        className={`productdetailpage__layout-008 ${
                          isSelected
                            ? "productdetailpage__container-005"
                            : "productdetailpage__container-006"
                        }`}
                      >
                        <div className="productdetailpage__layout-009">
                          <img
                            src={shp.img}
                            alt={shp.name}
                            className="productdetailpage__image-002"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                          <div className="productdetailpage__container-003">
                            <div className="productdetailpage__layout-010">
                              <h4 className="productdetailpage__heading-002">
                                {shp.name}
                              </h4>
                              {shp.fastest && (
                                <span className="productdetailpage__text-004 py-0.2">
                                  FASTEST
                                </span>
                              )}
                            </div>
                            <span
                              className={`productdetailpage__status-badge-004 ${
                                isSelected
                                  ? "productdetailpage__text-005"
                                  : "productdetailpage__text-006"
                              }`}
                            >
                              ⚡ {shp.time}
                            </span>
                          </div>

                          <div className="productdetailpage__container-007">
                            <span className="productdetailpage__text-007">
                              ₹{shp.price}
                            </span>
                            <span className="productdetailpage__text-008">
                              ★ {shp.rating}
                            </span>
                          </div>
                        </div>

                        <div className="productdetailpage__layout-011">
                          <span className="productdetailpage__text-009">
                            📍 {shp.distance}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenShopProfile(shp.name);
                            }}
                            className="productdetailpage__action-button-001"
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

              <div className="productdetailpage__card-003">
                {/* Product Title */}
                <div>
                  <h1 className="productdetailpage__heading-003">
                    {currentProduct.name}
                  </h1>
                  <p className="productdetailpage__copy-003">
                    {selectedSize.label} ({selectedSize.pieces})
                  </p>
                </div>

                {/* Price Row */}
                <div className="productdetailpage__layout-012">
                  <span className="productdetailpage__text-010">
                    ₹{selectedSize.price}
                  </span>
                  {selectedSize.mrp > selectedSize.price && (
                    <span className="productdetailpage__text-011">
                      ₹{selectedSize.mrp}
                    </span>
                  )}
                  <span className="productdetailpage__text-012">
                    {selectedSize.discount}
                  </span>
                </div>

                {/* In Stock status indicator */}
                <div className="productdetailpage__layout-004">
                  <span className="productdetailpage__text-013">
                    <span className="productdetailpage__status-badge-005"></span>
                    <span className="productdetailpage__status-badge-006"></span>
                  </span>
                  <span className="productdetailpage__text-014">
                    In Stock • Delivery in 12–15 min
                  </span>
                </div>
              </div>

              {/* SIZES / QUANTITY PACK SELECTOR */}
              <div className="productdetailpage__container-008">
                <div className="productdetailpage__layout-013">
                  <span className="productdetailpage__text-015">
                    Select Pack Size / Quantity
                  </span>
                  <span className="productdetailpage__text-016">Save up to 35%</span>
                </div>

                <div className="productdetailpage__layout-014">
                  {sizeOptions.map((sz) => {
                    const isSelected = sz.id === selectedSizeId;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSelectedSizeId(sz.id)}
                        className={`productdetailpage__action-button-002 ${
                          isSelected
                            ? "productdetailpage__action-button-003"
                            : "productdetailpage__action-button-004"
                        }`}
                      >
                        {sz.isPopular && (
                          <span className="productdetailpage__status-badge-007 py-0.2">
                            Popular
                          </span>
                        )}
                        <span className={`productdetailpage__text-017 ${isSelected ? "productdetailpage__text-018" : "productdetailpage__text-019"}`}>
                          {sz.label}
                        </span>
                        <div className="productdetailpage__layout-015">
                          <span className="productdetailpage__text-020">₹{sz.price}</span>
                          <span className="productdetailpage__text-021">₹{sz.mrp}</span>
                        </div>
                        <span className="productdetailpage__text-022">
                          {sz.discount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sold by (shop switch/profile) — below pack size */}
              <div className="productdetailpage__layout-016">
                <span className="productdetailpage__text-023">Sold by</span>
                <button
                  type="button"
                  onClick={() => handleOpenShopProfile(selectedShopName)}
                  className="productdetailpage__action-button-005"
                  title={`Open ${selectedShopName} profile`}
                >
                  {nearbyShops.find((s) => s.name === selectedShopName) && (
                    <img
                      alt={selectedShopName}
                      src={nearbyShops.find((s) => s.name === selectedShopName)?.img}
                      className="productdetailpage__image-003"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <span className="productdetailpage__text-024">
                    {selectedShopName}
                  </span>
                </button>
              </div>

              {/* LOGIN / GUEST PROMPT BANNER (if user is not signed in) */}
              {!user && (
                <div className="productdetailpage__layout-017">
                  <div className="productdetailpage__layout-018">
                    <span className="productdetailpage__status-badge-008">
                      👤
                    </span>
                    <div className="productdetailpage__container-009">
                      <p className="productdetailpage__copy-004">
                        Login to MohallaShop
                      </p>
                      <p className="productdetailpage__copy-002">
                        Unlock faster checkout & saved addresses
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="productdetailpage__action-button-006"
                  >
                    Login Now
                  </button>
                </div>
              )}

              {/* Product Details Section */}
              <div className="productdetailpage__container-010">
                <h2 className="productdetailpage__heading-004">
                  Product Details
                </h2>
                <p className="productdetailpage__copy-005">
                  Fresh and high quality {currentProduct.name.toLowerCase()}, sourced directly from trusted neighborhood vendors. Rich in flavor and perfect for everyday household consumption.
                </p>

                {/* Extended Details Grid */}
                <div className="productdetailpage__grid-002">
                  <div>
                    <span className="productdetailpage__text-025">Shelf Life</span>
                    <span className="productdetailpage__text-026">3–5 Days (Room Temp)</span>
                  </div>
                  <div>
                    <span className="productdetailpage__text-025">Origin</span>
                    <span className="productdetailpage__text-026">Verified Local Mandi</span>
                  </div>
                  <div>
                    <span className="productdetailpage__text-025">Storage</span>
                    <span className="productdetailpage__text-026">Dry & Cool Place</span>
                  </div>
                  <div>
                    <span className="productdetailpage__text-025">Category</span>
                    <span className="productdetailpage__text-026">{currentProduct.category || "Grocery"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ─── RECOMMENDED & RELATED PRODUCTS SECTION ─── */}
          <div className="productdetailpage__container-011">
            <div className="productdetailpage__layout-019">
              <div>
                <h3 className="productdetailpage__heading-005">
                  Recommended Fresh Essentials
                </h3>
                <p className="productdetailpage__copy-006">
                  Frequently bought together from {selectedShopName}
                </p>
              </div>
              <span className="productdetailpage__text-027" onClick={onBack}>
                See All
              </span>
            </div>

            <div className="productdetailpage__layout-020">
              {recommendedProducts.map((rec) => {
                const recCartQty = cartItems.find((i) => i.name === rec.name)?.qty || 0;
                return (
                  <div
                    key={rec.name}
                    className="productdetailpage__card-004"
                  >
                    <div
                      className="productdetailpage__container-012"
                      onClick={() => onSelectProduct && onSelectProduct(rec as ProductItem)}
                    >
                      {rec.off && (
                        <span className="productdetailpage__text-028">
                          {rec.off}
                        </span>
                      )}
                      <img
                        src={rec.img}
                        alt={rec.name}
                        className="productdetailpage__image-004"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      <div
                        className="productdetailpage__container-013"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AddToCartButton
                          cartQty={recCartQty}
                          size="sm"
                          className="productdetailpage__addtocartbutton-001"
                          onAdd={(e) => onAdd(rec, e)}
                          onRemove={() => onRemove(rec.name)}
                        />
                      </div>
                    </div>

                    <div className="productdetailpage__container-014">
                      <div className="productdetailpage__layout-021">
                        <span className="productdetailpage__text-029">
                          ₹{rec.price}
                        </span>
                        {rec.old && (
                          <span className="productdetailpage__text-030">
                            {rec.old}
                          </span>
                        )}
                      </div>
                      {rec.off && (
                        <div className="productdetailpage__container-015">
                          {rec.off} on MRP
                        </div>
                      )}
                      <h4
                        onClick={() => onSelectProduct && onSelectProduct(rec as ProductItem)}
                        className="productdetailpage__heading-006"
                      >
                        {rec.name}
                      </h4>
                      <div className="productdetailpage__container-016">
                        {rec.qty}
                      </div>
                      <div className="productdetailpage__container-016">
                        🏪 {rec.shop}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ─── PRODUCT REVIEWS ─── */}
          <div className="productdetailpage__container-017">
            <div className="productdetailpage__layout-019">
              <div>
                <h3 className="productdetailpage__heading-005">
                  Customer Reviews
                </h3>
                <p className="productdetailpage__copy-006">
                  What people from your mohalla say
                </p>
              </div>
              <span className="productdetailpage__status-badge-009">
                ★ 4.6 · {PRODUCT_REVIEWS.length} reviews
              </span>
            </div>

            <div className="productdetailpage__container-018">
              {PRODUCT_REVIEWS.map((rev) => (
                <div
                  key={rev.name}
                  className="productdetailpage__card-005"
                >
                  <div className="productdetailpage__layout-022">
                    <div className="productdetailpage__layout-023">
                      <div className="productdetailpage__pill-001">
                        {rev.name.charAt(0)}
                      </div>
                      <div className="productdetailpage__container-009">
                        <div className="productdetailpage__layout-004">
                          <span className="productdetailpage__text-031">
                            {rev.name}
                          </span>
                          {rev.verified && (
                            <span className="productdetailpage__status-badge-010 py-0.2">
                              Verified
                            </span>
                          )}
                        </div>
                        <span className="productdetailpage__text-032">{rev.date}</span>
                      </div>
                    </div>
                    <span className="productdetailpage__text-033">
                      {"★".repeat(rev.rating)}
                      <span className="productdetailpage__text-034">{"★".repeat(5 - rev.rating)}</span>
                    </span>
                  </div>
                  <p className="productdetailpage__copy-007">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── FIXED BOTTOM STABLE ACTION BAR (Stacks cleanly above bottom nav & below cart bar) ─── */}
        <div
          className="productdetailpage__layout-024"
          style={{
            bottom: isMobileScreen
              ? isNavVisible !== false
                ? "calc(56px + 0.5rem + env(safe-area-inset-bottom, 0px))"
                : "0px"
              : "0px",
            transition: "bottom 0.35s cubic-bezier(0.33, 1, 0.68, 1)",
          }}
        >
          <div className="productdetailpage__layout-025">
            {/* Quantity Stepper with refined subtle light border (not overly dark) */}
            <div className="productdetailpage__card-006">
              <button
                type="button"
                onClick={() => handleQtyChange(-1)}
                className="productdetailpage__action-button-007"
                title="Decrease quantity"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="productdetailpage__text-035">
                {localQty}
              </span>
              <button
                type="button"
                onClick={() => handleQtyChange(1)}
                className="productdetailpage__action-button-007"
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
              className="productdetailpage__action-button-008"
            >
              <span>Add to Cart</span>
              <span className="productdetailpage__text-036">•</span>
              <span className="productdetailpage__text-037">₹{selectedSize.price * localQty}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
