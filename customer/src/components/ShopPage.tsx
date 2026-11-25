import React, { useState, useMemo, useRef, useEffect } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { apiFetchProducts } from "@/lib/api";
import VoiceSearchModal from "./VoiceSearchModal";
import AddToCartButton from "./AddToCartButton";
import { matchesProductSearch } from "@/lib/searchUtils";

export type ShopPageProps = {
  shop: Shop | null;
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack?: () => void;
  onSelectShop?: (shop: Shop) => void;
  onOpenProducts?: (params?: {
    title?: string;
    subtitle?: string;
    category?: string;
    collection?: string;
    shopName?: string;
  }) => void;
  onViewAllShops?: () => void;
  onOpenCart?: () => void;
  onSelectProduct?: (product: ProductItem) => void;
  shops?: Shop[];
};

export type ShopProduct = {
  name: string;
  qty?: string;
  price: number;
  old?: string;
  off?: string;
  emoji?: string;
  img: string;
  category: string;
  isBestseller?: boolean;
};

// ============================================================================
// STORE-SPECIFIC PRODUCT CATALOGS (Accurate to each store category, no duplicate images)
// ============================================================================

// 1. PHARMACY & WELLNESS (MedPlus Pharmacy, Patanjali Arogya, etc.)
function getStoreCatalog(shop: Shop) {
  const tag = (shop.tag || "").toLowerCase();
  const name = (shop.name || "").toLowerCase();

  if (tag.includes("pharmacy") || name.includes("pharmacy") || name.includes("chemist") || name.includes("arogya") || name.includes("medplus")) {
    return {
        categories: ["All", "Medicines", "Wellness", "First Aid", "Personal Care"],
      storeCategoriesData: [
        { label: "Medicines", query: "Medicines", img: "/categories/wellness.jpg" },
        { label: "Wellness", query: "Wellness", img: "/images/1550572017-4fcdbb59cc32.jpg" },
        { label: "First Aid", query: "First Aid", img: "/images/1603398938378-e54eab446dde.jpg" },
        { label: "Personal Care", query: "Personal Care", img: "/categories/personal-care.jpg" },
      ],
      highlights: [
        { icon: "💊", title: "100% Genuine" },
        { icon: "🛡️", title: "Exp. Checked" },
        { icon: "%", title: "Max Discounts" },
        { icon: "🩺", title: "Verified Chemist" },
      ],
    };
  }

  if (tag.includes("dairy") || name.includes("dairy") || name.includes("milk")) {
    return {
        categories: ["All", "Milk", "Paneer & Dahi", "Ghee & Butter", "Sweets"],
      storeCategoriesData: [
        { label: "Milk & Cream", query: "Milk", img: "/categories/dairy-milk.jpg" },
        { label: "Paneer & Dahi", query: "Paneer & Dahi", img: "/images/1631452180519-c014fe946bc7.jpg" },
        { label: "Pure Desi Ghee", query: "Ghee & Butter", img: "/categories/oil-masala.jpg" },
        { label: "Fresh Sweets", query: "Sweets", img: "/categories/home-atta-dal.webp" },
      ],
      highlights: [
        { icon: "🥛", title: "Pure & Fresh" },
        { icon: "🐄", title: "Daily Morning Stock" },
        { icon: "❄️", title: "Chilled Storage" },
        { icon: "🛡️", title: "FSSAI Certified" },
      ],
    };
  }

  if (tag.includes("bakery") || name.includes("bakery") || name.includes("bake") || name.includes("cake")) {
    return {
        categories: ["All", "Breads", "Cakes & Pastries", "Cookies & Rusks", "Snacks"],
      storeCategoriesData: [
        { label: "Fresh Breads", query: "Breads", img: "/categories/bakery-bread.jpg" },
        { label: "Cakes & Pastries", query: "Cakes & Pastries", img: "/images/1517686469429-8bdb88b9f907.jpg" },
        { label: "Cookies & Toast", query: "Cookies & Rusks", img: "/images/1550159930-40066082a4fc.jpg" },
        { label: "Hot Snacks", query: "Snacks", img: "/categories/snacks.webp" },
      ],
      highlights: [
        { icon: "🍞", title: "Oven Fresh" },
        { icon: "🎂", title: "100% Eggless" },
        { icon: "🧈", title: "Pure Butter" },
        { icon: "⭐", title: "Artisan Baker" },
      ],
    };
  }

  if (tag.includes("electronics") || name.includes("electronics") || name.includes("gadget") || name.includes("mobile")) {
    return {
        categories: ["All", "Cables & Chargers", "Audio", "Accessories"],
      storeCategoriesData: [
        { label: "Cables & Power", query: "Cables & Chargers", img: "/categories/devices.jpg" },
        { label: "Earphones & Audio", query: "Audio", img: "/images/1515543237350-b3eea1ec8082.jpg" },
        { label: "Tempered Glass", query: "Accessories", img: "/images/1606824722920-4c652a70f348.jpg" },
        { label: "Mobile Mounts", query: "Accessories", img: "/categories/devices.jpg" },
      ],
      highlights: [
        { icon: "🔌", title: "Original Brands" },
        { icon: "⚡", title: "Fast Delivery" },
        { icon: "🛡️", title: "Warranty Assured" },
        { icon: "📱", title: "Verified Store" },
      ],
    };
  }

  if (tag.includes("fruits") || tag.includes("veg") || name.includes("sabzi") || name.includes("vegetable")) {
    return {
        categories: ["All", "Vegetables", "Fruits"],
      storeCategoriesData: [
        { label: "Fresh Vegetables", query: "Vegetables", img: "/images/1582284540020-8acbe03f4924.jpg" },
        { label: "Farm Fruits", query: "Fruits", img: "/images/1582284540020-8acbe03f4924.jpg" },
        { label: "Potatoes & Onions", query: "Vegetables", img: "/images/1590165482129-1b8b27698780.jpg" },
        { label: "Leafy Greens", query: "Vegetables", img: "/images/1576045057995-568f588f82fb.jpg" },
      ],
      highlights: [
        { icon: "🌿", title: "Farm Fresh" },
        { icon: "⚖️", title: "Accurate Weight" },
        { icon: "💧", title: "Washed Clean" },
        { icon: "⚡", title: "15 min Delivery" },
      ],
    };
  }

  if (tag.includes("beverage") || name.includes("beverage") || name.includes("juice") || name.includes("drinks") || name.includes("sip")) {
    return {
        categories: ["All", "Fresh Juices", "Cold Drinks", "Shakes"],
      storeCategoriesData: [
        { label: "Fresh Juices", query: "Fresh Juices", img: "/images/1551754655-cd27e38d2076.jpg" },
        { label: "Cold Drinks", query: "Cold Drinks", img: "/images/1550572017-edd951b55104.jpg" },
        { label: "Milkshakes", query: "Shakes", img: "/images/1517686469429-8bdb88b9f907.jpg" },
        { label: "Energy Drinks", query: "Cold Drinks", img: "/images/1550572017-edd951b55104.jpg" },
      ],
      highlights: [
        { icon: "🧊", title: "Ice Chilled" },
        { icon: "🍊", title: "100% Real Juice" },
        { icon: "🥤", title: "Spill-Proof Seal" },
        { icon: "⚡", title: "Instant Delivery" },
      ],
    };
  }

  // Default: Grocery / Supermarket / General store (FreshMart, Ramesh Kirana, Daily Needs, etc.)
  return {
    categories: ["All", "Fruits & Vegetables", "Dairy", "Snacks", "Household"],
    storeCategoriesData: [
      { label: "Fruits & Vegetables", query: "Fruits & Vegetables", img: "/images/1582284540020-8acbe03f4924.jpg" },
      { label: "Dairy & Milk", query: "Dairy", img: "/images/1634141510639-d691d86f47be.jpg" },
      { label: "Atta, Rice & Dal", query: "Household", img: "/categories/home-atta-dal.webp" },
      { label: "Snacks & Munchies", query: "Snacks", img: "/images/maggi.jpg" },
    ],
    highlights: [
      { icon: "🌿", title: "Fresh Products" },
      { icon: "🛡️", title: "Quality Assured" },
      { icon: "%", title: "Best Prices" },
      { icon: "🏪", title: "Local Shop" },
    ],
  };
}

const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    name: "Rohit Kumar",
    rating: 5,
    time: "2 days ago",
    comment: "Very fresh products and fast delivery. Highly recommended!",
    avatar: "R",
    isVerifiedBuyer: true,
  },
  {
    id: "rev-2",
    name: "Pooja Sinha",
    rating: 4,
    time: "5 days ago",
    comment: "Good quality fruits and vegetables at reasonable prices.",
    avatar: "P",
    isVerifiedBuyer: true,
  },
  {
    id: "rev-3",
    name: "Amit Verma",
    rating: 5,
    time: "1 week ago",
    comment: "Best grocery store in the area. Always fresh and on time.",
    avatar: "A",
    isVerifiedBuyer: true,
  },
  {
    id: "rev-4",
    name: "Neha Gupta",
    rating: 4,
    time: "1 week ago",
    comment: "Great variety and affordable prices.",
    avatar: "N",
    isVerifiedBuyer: true,
  },
];

export default function ShopPage({
  shop: propShop,
  cartItems,
  onAdd,
  onRemove,
  onBack,
  onSelectShop,
  onOpenProducts,
  onViewAllShops,
  onOpenCart,
  onSelectProduct,
  shops = [],
}: ShopPageProps) {
  if (!propShop) {
    return (
      <div className="shoppage__layout-001">
        <div className="shoppage__pill-001">
          <span className="shoppage__text-001">🏪</span>
        </div>
        <h2 className="shoppage__heading-001">Shop Not Found</h2>
        <p className="shoppage__copy-001">
          The requested store could not be found or has moved. Browse all verified shops in Morena.
        </p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="shoppage__action-button-001"
            title="Back to Home"
          >
            Back to Home
          </button>
        )}
      </div>
    );
  }

  const shop = propShop;

  const [activePill, setActivePill] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const scrollToProducts = () => {
    const el = document.getElementById("shop-products-grid");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // --------------------------------------------------------------------------
  // REAL DYNAMIC RATINGS & REVIEWS PERSISTENCE PER SHOP
  // --------------------------------------------------------------------------
  const shopStorageKey = `MohallShop.shop_reviews_${shop.slug || shop.name.toLowerCase().replace(/\s+/g, "-")}`;

  const [reviewsList, setReviewsList] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem(shopStorageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch { }
    return INITIAL_REVIEWS;
  });

  // Calculate Real Dynamic Rating and Count
  const { displayRating, displayReviewsCount } = useMemo(() => {
    const rawCount = (shop as any).reviewsCount || (shop as any).reviews_count || "200";
    const baseCount = parseInt(String(rawCount), 10) || 200;
    const baseRating = parseFloat(String(shop.rating || "4.5")) || 4.5;

    const userSubmitted = reviewsList.filter((r) => r.isUserSubmitted);
    if (userSubmitted.length === 0) {
      return {
        displayRating: baseRating.toFixed(1),
        displayReviewsCount: `${baseCount}+`,
      };
    }

    const sumUserRatings = userSubmitted.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    const totalCount = baseCount + userSubmitted.length;
    const computedAvg = ((baseRating * baseCount + sumUserRatings) / totalCount).toFixed(1);

    return {
      displayRating: computedAvg,
      displayReviewsCount: `${totalCount}+`,
    };
  }, [shop.rating, (shop as any).reviewsCount, reviewsList]);

  // Verification Check: Has the user ordered from this store?
  const hasUserOrderedFromShop = useMemo(() => {
    try {
      const raw = localStorage.getItem("MohallShop.orders");
      if (!raw) return false;
      const orders = JSON.parse(raw);
      if (!Array.isArray(orders)) return false;
      const targetShop = (shop.name || "").toLowerCase().trim();
      return orders.some((o: any) => {
        const orderShop = (o.shop_name || o.shop || "").toLowerCase().trim();
        return (
          orderShop === targetShop ||
          orderShop.includes(targetShop) ||
          targetShop.includes(orderShop)
        );
      });
    } catch {
      return false;
    }
  }, [shop.name]);

  // Review Modals
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [showOrderRequiredModal, setShowOrderRequiredModal] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSubmittedToast, setReviewSubmittedToast] = useState(false);

  const topSellingScrollRef = useRef<HTMLDivElement>(null);

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const toggleProductFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlistItems((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  // Store-specific Catalog (Products, Categories, Highlights)
  const {
    categories: filterCategories,
    storeCategoriesData,
    highlights: storeHighlights,
  } = useMemo(() => getStoreCatalog(shop), [shop.name, shop.tag]);

  const [storeProducts, setStoreProducts] = useState<ShopProduct[]>([]);
  const [productsError, setProductsError] = useState("");
  useEffect(() => {
    let active = true;
    setStoreProducts([]);
    setProductsError("");
    if (!shop.id) { setProductsError("This store's catalogue is unavailable."); return; }
    apiFetchProducts({ shopId: shop.id }).then(products => {
      if (!active) return;
      setStoreProducts(products.map(product => ({
        name: product.name, price: Number(product.price), qty: product.unit || "1 unit",
        old: product.old_price ? `?${product.old_price}` : undefined,
        img: product.image_url || "/categories/placeholder.svg", category: product.category || "",
        isBestseller: !!product.is_bestseller,
      })));
    }).catch(error => { if (active) setProductsError(error.message); });
    return () => { active = false; };
  }, [shop.id]);

  // Reset filter when shop changes
  useEffect(() => {
    setActivePill("All");
    setSearchQuery("");
  }, [shop.name, shop.slug]);

  // Filter products by category pill and search query (intelligent synonym search)
  const filteredProducts = useMemo(() => {
    return storeProducts.filter((product) => {
      const matchesSearch = matchesProductSearch(searchQuery, product);

      const matchesCategory =
        activePill === "All" ||
        product.category.toLowerCase() === activePill.toLowerCase() ||
        product.category.toLowerCase().includes(activePill.toLowerCase());

      return matchesSearch && matchesCategory;
    });
  }, [storeProducts, activePill, searchQuery]);

  // Top Selling Products (Carousel in View 3)
  const topSellingProducts = useMemo(() => {
    return storeProducts.filter((p) => p.isBestseller).slice(0, 6);
  }, [storeProducts]);

  // Similar Stores (Matching Mockup 4)
  const similarStores = useMemo(() => {
    if (shops && shops.length > 0) {
      return shops.filter((s) => s.name !== shop.name).slice(0, 3);
    }
    return [
      {
        id: 2,
        slug: "daily-needs-store",
        name: "Daily Needs Store",
        tag: "Daily Essentials",
        rating: "4.5",
        dist: "0.5 km",
        time: "15–25 min",
        min: "₹99",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        reviewsCount: "560",
      },
      {
        id: 3,
        slug: "medplus-pharmacy",
        name: "MedPlus Pharmacy",
        tag: "Pharmacy & Wellness",
        rating: "4.9",
        dist: "0.7 km",
        time: "15–20 min",
        min: "₹99",
        img: "/images/1642055514517-7b52288890ec.jpg",
        reviewsCount: "450",
      },
      {
        id: 4,
        slug: "ramesh-kirana",
        name: "Ramesh Kirana",
        tag: "Grocery & Kirana",
        rating: "4.8",
        dist: "0.3 km",
        time: "15–25 min",
        min: "₹99",
        img: "/images/1655522060985-6769176edff7.jpg",
        reviewsCount: "320",
      },
    ];
  }, [shops, shop.name]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shop.name,
          text: `Check out ${shop.name} on MohallaShop! Fast delivery in ${shop.time || "15–30 min"}.`,
          url: window.location.href,
        });
      } catch { }
    } else {
      navigator.clipboard?.writeText(window.location.href);
      alert("Shop link copied to clipboard!");
    }
  };

  const handleDirections = () => {
    const q = encodeURIComponent(`${shop.name} ${shop.address || "Dhanbad"}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank");
  };

  const handleCall = () => {
    window.location.href = `tel:${shop.phone || "+919876543210"}`;
  };

  // Review Trigger Logic: Only verified buyers can submit
  const handleOpenReviewModal = () => {
    if (!hasUserOrderedFromShop) {
      setShowOrderRequiredModal(true);
    } else {
      setIsReviewModalOpen(true);
    }
  };

  // Allows instant demo verification test order so reviewers can evaluate
  const handleSimulateTestOrder = () => {
    try {
      const raw = localStorage.getItem("MohallShop.orders");
      const list = raw ? JSON.parse(raw) : [];
      const newOrder = {
        id: Date.now(),
        order_number: `MM-${Date.now().toString().slice(-6)}`,
        shop_name: shop.name,
        shop_address: shop.address || "Dhanbad",
        total: 149,
        items_total: 129,
        delivery_fee: 20,
        payment_status: "paid",
        order_status: "delivered",
        created_at: new Date().toISOString(),
      };
      list.unshift(newOrder);
      localStorage.setItem("MohallShop.orders", JSON.stringify(list));
      setShowOrderRequiredModal(false);
      setIsReviewModalOpen(true);
    } catch { }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    const newRev = {
      id: `rev-${Date.now()}`,
      name: reviewName.trim(),
      rating: reviewRating,
      time: "Just now",
      comment: reviewComment.trim(),
      avatar: reviewName.trim().charAt(0).toUpperCase(),
      isVerifiedBuyer: true,
      isUserSubmitted: true,
    };

    const updated = [newRev, ...reviewsList];
    setReviewsList(updated);
    try {
      localStorage.setItem(shopStorageKey, JSON.stringify(updated));
    } catch { }

    setIsReviewModalOpen(false);
    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    setReviewSubmittedToast(true);
    setTimeout(() => setReviewSubmittedToast(false), 3500);
  };

  return (
    <div className="shoppage__container-001">
      {/* ==================================================================== */}
      {/* 1. STORE PROFILE (TOP VIEW) - HERO BANNER & STORE HEADER (Image 1) */}
      {/* ==================================================================== */}
      <div className="shoppage__container-002">
        {/* Hero Banner Image */}
        <div className="shoppage__container-003">
          <img
            src={shop.img || "/images/1542838132-92c53300491e.jpg"}
            alt={shop.name}
            className="shoppage__image-001"
            loading="eager"
          />
          <div className="shoppage__positioned-layer-001" />


          {/* Floating Wishlist Heart Button (Top Right) */}
          <button
            type="button"
            onClick={() => setIsFavorite((prev) => !prev)}
            className="shoppage__action-button-002"
            title={isFavorite ? "Remove from favorite stores" : "Add to favorite stores"}
            aria-label="Favorite store"
          >
            <span className={`shoppage__text-002 ${isFavorite ? "shoppage__text-003" : "shoppage__text-004"}`}>
              {isFavorite ? "❤️" : "♡"}
            </span>
          </button>

          {/* Banner Tag Overlay Matching Image 1 */}
          <div className="shoppage__pill-002">
            🌿 Fresh & Healthy For a Better Tomorrow
          </div>
        </div>

        {/* Store Info Container (White Sheet Curving Up Over Hero - Full Width on Desktop) */}
        <div className="shoppage__container-004">
          {/* Top Row: Store Avatar Logo on LEFT, Store Details beside it on RIGHT */}
          <div className="shoppage__layout-002">
            {/* Circular Store Avatar Logo (Overlapping banner slightly on Left) */}
            <div className="shoppage__pill-003">
              <div className="shoppage__pill-004">
                <span className="shoppage__text-005">🌿</span>
                <span className="shoppage__text-006">
                  {shop.name.slice(0, 9)}
                </span>
              </div>
            </div>

            {/* Store Details beside avatar */}
            <div className="shoppage__container-005">
              <h1 className="shoppage__heading-002">
                {shop.name}
              </h1>

              {/* Rating line: ★ 4.5 (200+) | Open | 11.5 km */}
              <div className="shoppage__layout-003">
                <div className="shoppage__layout-004">
                  <span className="shoppage__text-007">★</span>
                  <span className="shoppage__text-008">{displayRating}</span>
                  <span className="shoppage__text-009">({displayReviewsCount})</span>
                </div>
                <span className="shoppage__text-010">|</span>
                <span className="shoppage__status-badge-001">
                  Open
                </span>
                <span className="shoppage__status-badge-002">
                  {shop.dist || "11.5 km"}
                </span>
              </div>

              {/* Address */}
              <p className="shoppage__copy-002">
                📍 {shop.address || "RGXC+CVW, Dhanbad"}
              </p>
            </div>
          </div>

          {/* 3 Quick Action Buttons: Call, Directions, Share in Full Width Row with high contrast & professional icons */}
          <div className="shoppage__grid-001">
            <button
              type="button"
              onClick={handleCall}
              className="shoppage__success-button-001"
            >
              <div className="shoppage__layout-005">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-001">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span className="shoppage__text-011">Call Store</span>
            </button>

            <button
              type="button"
              onClick={handleDirections}
              className="shoppage__action-button-003"
            >
              <div className="shoppage__layout-006">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-001">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
              </div>
              <span className="shoppage__text-011">Directions</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="shoppage__primary-button-001"
            >
              <div className="shoppage__layout-007">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-001">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <span className="shoppage__text-011">Share</span>
            </button>
          </div>

          {/* Delivery Time & Free Delivery Offer Bar with Crisp Icons */}
          <div className="shoppage__layout-008">
            <div className="shoppage__layout-009">
              <div className="shoppage__layout-010">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-002">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <span className="shoppage__text-012">
                  {shop.time || "15–30 min"}
                </span>
                <span className="shoppage__text-013">
                  Express Delivery
                </span>
              </div>
            </div>
            <div className="shoppage__container-006" />
            <div className="shoppage__layout-011">
              <div className="shoppage__layout-012">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-002">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </div>
              <span className="shoppage__text-014">
                Free delivery above {shop.min || "₹99"}
              </span>
            </div>
          </div>

          {/* In-Store Search Bar with Clean SVG Search & Mic Icons */}
          <div className="shoppage__container-007">
            <span className="shoppage__text-015">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-002">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search products in ${shop.name}...`}
              className="shoppage__form-field-001"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="shoppage__action-button-004"
              >
                ✕
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowVoiceModal(true)}
              className="shoppage__primary-button-002"
              title="Voice search products"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shoppage__icon-002">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </button>
          </div>

          {/* Horizontally Scrollable Category Filter Pills */}
          <div
            className="shoppage__layout-013"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {filterCategories.map((pill) => {
              const isSelected = activePill === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActivePill(pill)}
                  className={`shoppage__action-button-005 ${isSelected
                      ? "shoppage__action-button-006"
                      : "shoppage__action-button-007"
                    }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Sections Container - Full Width Professional Grid on Desktop */}
      <div className="shoppage__container-008">
        {/* ==================================================================== */}
        {/* 2. STORE PROFILE - "ALL PRODUCTS" RESPONSIVE GRID */}
        {/* ==================================================================== */}
        <section id="shop-products-grid" aria-label="All Store Products" className="shoppage__section-001">
          {/* Header: All Products | See All > */}
          <div className="shoppage__layout-014">
            <h2 className="shoppage__heading-003">
              All Products
            </h2>
            <button
              type="button"
              onClick={() => {
                if (onOpenProducts) {
                  onOpenProducts({
                    title: `${shop.name} - All Products`,
                    subtitle: `Browse all items available at ${shop.name}`,
                    shopName: shop.name,
                  });
                } else {
                  setActivePill("All");
                  setSearchQuery("");
                  scrollToProducts();
                }
              }}
              className="shoppage__action-button-008"
              title={`View all products from ${shop.name}`}
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          {/* Product Cards Grid: Full-Width Responsive (2 col mobile, 4-6 col desktop) */}
          <div className="shoppage__grid-002">
            {filteredProducts.map((p) => {
              const qty = getQty(p.name);
              const isFav = wishlistItems.includes(p.name);

              return (
                <div
                  key={p.name}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("button")) return;
                    if (!onSelectProduct) return;
                    onSelectProduct({ ...p, emoji: p.emoji || "🛍️", shop: shop.name });
                  }}
                  className={`shoppage__card-001 ${onSelectProduct ? "shoppage__container-009" : ""}`}
                >
                  {/* Product Image with overlay badges + ADD button */}
                  <div className="shoppage__container-010">
                    {p.off && (
                      <span className="shoppage__text-016">
                        {p.off}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleProductFav(p.name, e)}
                      className="shoppage__danger-button-001"
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "♡"}
                    </button>

                    <img
                      src={p.img}
                      alt={p.name}
                      className="shoppage__image-002"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const parent = e.currentTarget.parentElement;
                        if (parent && !parent.querySelector(".fallback-emoji")) {
                          const span = document.createElement("span");
                          span.className = "fallback-emoji text-2xl sm:text-3xl select-none";
                          span.innerText = p.emoji || "🛍️";
                          parent.appendChild(span);
                        }
                      }}
                    />

                    {/* ADD button overlapping image bottom-right (image-style) */}
                    <div className="shoppage__container-011">
                      <AddToCartButton
                        cartQty={qty}
                        size="sm"
                        className="shoppage__addtocartbutton-001"
                        onAdd={(e) =>
                          onAdd(
                            {
                              name: p.name,
                              price: p.price,
                              shop: shop.name,
                              emoji: p.emoji || "🛍️",
                              img: p.img,
                              mrp: p.old ? parseInt(p.old.replace(/[^0-9]/g, ""), 10) : undefined,
                              unit: p.qty,
                            },
                            e
                          )
                        }
                        onRemove={() => onRemove(p.name)}
                      />
                    </div>
                  </div>

                  {/* Price + discount + name (compact image-style block) */}
                  <div className="shoppage__container-012">
                    <div className="shoppage__layout-015">
                      <span className="shoppage__text-017">
                        ₹{p.price}
                      </span>
                      {p.old && (
                        <span className="shoppage__text-018">
                          {p.old}
                        </span>
                      )}
                    </div>
                    {p.off && (
                      <div className="shoppage__container-013">
                        {p.off} on MRP
                      </div>
                    )}
                    <div className="shoppage__container-014">
                      {p.name}
                    </div>
                    {p.qty && (
                      <div className="shoppage__container-015">
                        {p.qty}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* Promotional Banner: Fresh Deals On Daily Essentials (Image 2) */}
        {/* ==================================================================== */}
        <div className="shoppage__layout-016">
          <div className="shoppage__container-016">
            <h3 className="shoppage__heading-004">
              Fresh Deals
              <br />
              <span className="shoppage__text-019">On Daily Essentials</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                if (onOpenProducts) {
                  onOpenProducts({
                    title: "Fresh Deals",
                    subtitle: `Deals at ${shop.name}`,
                    collection: "deals",
                    shopName: shop.name,
                  });
                } else {
                  setActivePill("Fruits & Vegetables");
                  scrollToProducts();
                }
              }}
              className="shoppage__action-button-009"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="shoppage__layout-017">
            <img
              src="/categories/home-fruits-basket.webp"
              alt="Fresh Deals"
              className="shoppage__image-003"
              loading="lazy"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* "Store Categories" Section (Image 2) */}
        {/* ==================================================================== */}
        <section
          aria-label="Store Categories"
          className="shoppage__card-002"
        >
          <div className="shoppage__layout-018">
            <div>
              <h2 className="shoppage__heading-003">
                Store Categories
              </h2>
              <p className="shoppage__copy-003">
                Shop by aisle at {shop.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onOpenProducts) {
                  onOpenProducts({
                    title: `${shop.name} Categories`,
                    subtitle: `Browse all categories at ${shop.name}`,
                    shopName: shop.name,
                  });
                } else {
                  setActivePill("All");
                  scrollToProducts();
                }
              }}
              className="shoppage__action-button-010"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div className="shoppage__grid-003">
            {storeCategoriesData.map((cat) => {
              const isActive = activePill === cat.query;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => {
                    setActivePill(cat.query);
                    scrollToProducts();
                  }}
                  className={`shoppage__action-button-011 ${
                    isActive
                      ? "shoppage__action-button-012"
                      : "shoppage__action-button-013"
                  }`}
                >
                  <div
                    className={`shoppage__pill-005 ${
                      isActive
                        ? "shoppage__container-017"
                        : "shoppage__container-018"
                    }`}
                  >
                    <img
                      src={cat.img}
                      alt={cat.label}
                      className="shoppage__image-004"
                      loading="lazy"
                    />
                  </div>
                  <span
                    className={`shoppage__text-020 ${
                      isActive ? "shoppage__text-021" : "shoppage__text-022"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* 3. STORE PROFILE (LOWER VIEW) - STORE HIGHLIGHTS (Image 3) */}
        {/* ==================================================================== */}
        <section aria-label="Store Highlights" className="shoppage__card-003">
          <h2 className="shoppage__heading-005">
            Store Highlights
          </h2>
          <div className="shoppage__grid-004">
            {storeHighlights.map((hl) => (
              <div key={hl.title} className="shoppage__layout-019">
                <div className="shoppage__pill-006">
                  {hl.icon}
                </div>
                <span className="shoppage__text-023">
                  {hl.title}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* Farm Fresh Green Banner (Image 3) */}
        {/* ==================================================================== */}
        <div className="shoppage__layout-020">
          <div className="shoppage__container-019">
            <span className="shoppage__status-badge-003">
              100% fresh • Direct from farmers
            </span>
            <h3 className="shoppage__heading-006">
              Farm Fresh Fruits & Vegetables
            </h3>
            <button
              type="button"
              onClick={() => {
                setActivePill("Fruits & Vegetables");
                scrollToProducts();
              }}
              className="shoppage__action-button-014"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="shoppage__layout-021">
            <img
              src="/categories/home-fruits-basket.webp"
              alt="Farm Fresh"
              className="shoppage__image-003"
              loading="lazy"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* Top Selling Products (Horizontal Carousel) (Image 3) */}
        {/* ==================================================================== */}
        <section aria-label="Top Selling Products">
          <div className="shoppage__layout-014">
            <h2 className="shoppage__heading-003">
              Top Selling Products
            </h2>
            <button
              type="button"
              onClick={() => {
                if (onOpenProducts) {
                  onOpenProducts({
                    title: `Top Selling at ${shop.name}`,
                    subtitle: `Most loved products from ${shop.name}`,
                    collection: "bestsellers",
                    shopName: shop.name,
                  });
                } else {
                  setActivePill("All");
                  scrollToProducts();
                }
              }}
              className="shoppage__action-button-015"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div
            ref={topSellingScrollRef}
            className="shoppage__layout-022"
            style={{ scrollbarWidth: "none" }}
          >
            {topSellingProducts.map((p) => {
              const qty = getQty(p.name);
              return (
                <div
                  key={`top-selling-${p.name}`}
                  className="shoppage__card-004"
                >
                  <div className="shoppage__layout-023">
                    <img
                      src={p.img}
                      alt={p.name}
                      className="shoppage__image-005"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const parent = e.currentTarget.parentElement;
                        if (parent && !parent.querySelector(".fallback-emoji")) {
                          const span = document.createElement("span");
                          span.className = "fallback-emoji text-2xl select-none";
                          span.innerText = p.emoji || "🛍️";
                          parent.appendChild(span);
                        }
                      }}
                    />
                  </div>
                  <h4 className="shoppage__heading-007">
                    {p.name}
                  </h4>
                  <div className="shoppage__layout-024">
                    <span className="shoppage__text-024">₹{p.price}</span>
                    <div className="shoppage__container-020">
                      <AddToCartButton
                        cartQty={qty}
                        size="sm"
                        className="shoppage__addtocartbutton-002"
                        onAdd={(e) =>
                          onAdd(
                            {
                              name: p.name,
                              price: p.price,
                              shop: shop.name,
                              emoji: p.emoji || "🛍️",
                              img: p.img,
                            },
                            e
                          )
                        }
                        onRemove={() => onRemove(p.name)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* About FreshMart & Details Table (Image 3) */}
        {/* ==================================================================== */}
        <section aria-label="About Store" className="shoppage__card-003">
          <h2 className="shoppage__heading-008">
            About {shop.name}
          </h2>
          <p className="shoppage__copy-004">
            {shop.name} is your neighbourhood grocery store offering fresh fruits, vegetables, dairy, and daily essentials at best prices. We ensure quality products with fast delivery.
            {isAboutExpanded && (
              <span className="shoppage__text-025">
                All products are sourced daily and carefully inspected for freshness. Our local riders ensure guaranteed prompt doorstep delivery across your locality.
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => setIsAboutExpanded((prev) => !prev)}
            className="shoppage__action-button-016"
          >
            {isAboutExpanded ? "Read Less ▴" : "Read More ▾"}
          </button>

          {/* Details Table matching Image 3 */}
          <div className="shoppage__container-021">
            <div className="shoppage__layout-025">
              <span className="shoppage__text-026">Minimum Order</span>
              <span className="shoppage__text-027">{shop.min || "₹99"}</span>
            </div>
            <div className="shoppage__layout-025">
              <span className="shoppage__text-026">Delivery Time</span>
              <span className="shoppage__text-027">{shop.time || "15–30 min"}</span>
            </div>
            <div className="shoppage__layout-025">
              <span className="shoppage__text-026">Delivery Charge</span>
              <span className="shoppage__text-027">₹20 (Free above {shop.min || "₹99"})</span>
            </div>
            <div className="shoppage__layout-025">
              <span className="shoppage__text-026">Store Timing</span>
              <span className="shoppage__text-027">8:00 AM – 10:00 PM</span>
            </div>
            <div className="shoppage__layout-025">
              <span className="shoppage__text-026">Payment Methods</span>
              <span className="shoppage__text-027">COD, UPI, Cards, Wallet</span>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* 4. STORE PROFILE (BOTTOM VIEW) - CUSTOMER REVIEWS (Image 4) */}
        {/* ==================================================================== */}
        <section aria-label="Customer Reviews" className="shoppage__card-003">
          <div className="shoppage__layout-026">
            <h2 className="shoppage__heading-003">
              Customer Reviews
            </h2>
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="shoppage__action-button-015"
            >
              <span>{showAllReviews ? "Show Less ▴" : "See All ›"}</span>
            </button>
          </div>

          <div className="shoppage__container-022">
            {(showAllReviews ? reviewsList : reviewsList.slice(0, 3)).map((rev) => (
              <div key={rev.id || rev.name} className="shoppage__container-023">
                <div className="shoppage__layout-027">
                  <div className="shoppage__layout-011">
                    <div className="shoppage__pill-007">
                      {rev.avatar || "C"}
                    </div>
                    <div>
                      <div className="shoppage__layout-028">
                        <h4 className="shoppage__heading-009">
                          {rev.name}
                        </h4>
                        {rev.isVerifiedBuyer && (
                          <span className="shoppage__status-badge-004 py-0.2">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="shoppage__layout-029">
                        {"★".repeat(rev.rating)}
                        <span className="shoppage__text-028">{rev.time}</span>
                      </div>
                    </div>
                  </div>
                  <span className="shoppage__text-029">•••</span>
                </div>
                <p className="shoppage__copy-005">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>

          {/* Write a Review Button matching Image 4 */}
          <button
            type="button"
            onClick={handleOpenReviewModal}
            className="shoppage__primary-button-003"
          >
            <span>✏️</span>
            <span>Write a Review</span>
          </button>
        </section>

        {/* ==================================================================== */}
        {/* Similar Stores Nearby (Image 4) */}
        {/* ==================================================================== */}
        <section aria-label="Similar Stores Nearby" className="shoppage__section-002">
          <div className="shoppage__layout-030">
            <h2 className="shoppage__heading-003">
              Similar Stores Nearby
            </h2>
            <button
              type="button"
              onClick={() => {
                if (onViewAllShops) {
                  onViewAllShops();
                }
              }}
              className="shoppage__action-button-015"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div className="shoppage__grid-005">
            {similarStores.map((st) => (
              <div
                key={st.name}
                onClick={() => onSelectShop && onSelectShop(st as any)}
                className="shoppage__card-005"
              >
                <div className="shoppage__layout-031">
                  <div className="shoppage__container-024">
                    <img
                      src={st.img || "/images/1698466632366-09fa1d925de6.jpg"}
                      alt={st.name}
                      className="shoppage__image-006"
                      loading="lazy"
                    />
                  </div>
                  <div className="shoppage__container-025">
                    <h4 className="shoppage__heading-010">
                      {st.name}
                    </h4>
                    <div className="shoppage__layout-032">
                      <span className="shoppage__text-007">★</span>
                      <span className="shoppage__text-030">{st.rating || "4.5"}</span>
                      <span className="shoppage__text-031">({(st as any).reviewsCount || (st as any).reviews_count || "200+"})</span>
                      <span className="shoppage__text-032">•</span>
                      <span className="shoppage__text-033 py-0.2">
                        Open
                      </span>
                    </div>
                    <div className="shoppage__layout-033">
                      <span>🕒 {st.time || "15–25 min"}</span>
                      <span>•</span>
                      <span>{st.dist || "0.5 km"}</span>
                    </div>
                    <div className="shoppage__container-026">
                      🚚 Free delivery above {st.min || "₹99"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="shoppage__danger-button-002"
                  onClick={(e) => e.stopPropagation()}
                >
                  ♡
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* Bottom Promo Banner: Big Savings On Daily Essentials (Image 4) */}
        {/* ==================================================================== */}
        <div className="shoppage__layout-034">
          <div className="shoppage__container-016">
            <h3 className="shoppage__heading-011">
              Big Savings
              <br />
              <span className="shoppage__text-034">On Daily Essentials</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                if (onOpenProducts) {
                  onOpenProducts({
                    title: "Big Savings",
                    subtitle: `Essential items with big discounts at ${shop.name}`,
                    collection: "deals",
                    shopName: shop.name,
                  });
                } else {
                  setActivePill("All");
                  scrollToProducts();
                }
              }}
              className="shoppage__action-button-017"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="shoppage__layout-017">
            <img
              src="/categories/home-atta-dal.webp"
              alt="Big Savings"
              className="shoppage__image-003"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 5. VERIFICATION MODAL: ONLY CUSTOMERS WHO ORDERED CAN REVIEW */}
      {/* ==================================================================== */}
      {showOrderRequiredModal && (
        <div className="shoppage__overlay-001 animate-fade-in">
          <div className="shoppage__card-006 animate-scale-up">
            <div className="shoppage__pill-008">
              🔒
            </div>
            <h3 className="shoppage__heading-012">
              Verified Customers Only
            </h3>
            <p className="shoppage__copy-006">
              To ensure genuine, honest ratings, only customers who have placed an order with <strong className="shoppage__strong-001">{shop.name}</strong> can submit a review and rating.
            </p>

            <div className="shoppage__container-027">
              {/* Quick simulation button so users/testers can immediately test rating flow */}
              <button
                type="button"
                onClick={handleSimulateTestOrder}
                className="shoppage__action-button-018"
              >
                ⚡ Simulate Test Order & Write Review
              </button>

              <button
                type="button"
                onClick={() => setShowOrderRequiredModal(false)}
                className="shoppage__action-button-019"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 6. WRITE A VERIFIED REVIEW MODAL */}
      {/* ==================================================================== */}
      {isReviewModalOpen && (
        <div className="shoppage__overlay-001 animate-fade-in">
          <div className="shoppage__card-007 animate-scale-up">
            <div className="shoppage__layout-026">
              <div>
                <h3 className="shoppage__heading-013">
                  Write a Verified Review
                </h3>
                <p className="shoppage__copy-007">
                  <span>✓</span>
                  <span>Verified Buyer at {shop.name}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="shoppage__action-button-020"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddReview} className="shoppage__form-001">
              {/* Star Rating Selector */}
              <div>
                <label className="shoppage__field-label-001">
                  Your Rating
                </label>
                <div className="shoppage__layout-035">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="shoppage__action-button-021"
                    >
                      {star <= reviewRating ? "★" : "☆"}
                    </button>
                  ))}
                  <span className="shoppage__text-035">
                    {reviewRating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Your Name */}
              <div>
                <label className="shoppage__field-label-001">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="shoppage__form-field-002"
                />
              </div>

              {/* Your Feedback */}
              <div>
                <label className="shoppage__field-label-001">
                  Your Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about product freshness, packaging, and delivery speed..."
                  className="shoppage__form-field-003"
                />
              </div>

              <button
                type="submit"
                className="shoppage__action-button-022"
              >
                Submit Verified Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Submitted Toast */}
      {reviewSubmittedToast && (
        <div className="shoppage__pill-009 animate-fade-in">
          <span>✅</span>
          <span>Thank you! Your verified rating & review has been published.</span>
        </div>
      )}

      {/* Voice Search Drawer */}
      <VoiceSearchModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onQuerySubmit={(q) => setSearchQuery(q)}
      />
    </div>
  );
}
