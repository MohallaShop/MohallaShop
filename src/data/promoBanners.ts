export interface PromoBannerTarget {
  action: "shop" | "products" | "category" | "scroll";
  shopSlug?: string;
  shopId?: number;
  category?: string;
  productParams?: {
    title?: string;
    subtitle?: string;
    category?: string;
    collection?: string;
  };
}

export interface PromoBannerItem {
  id: string;
  type: "fresh" | "shop" | "deal" | "custom";
  badge: string;
  badgeIcon: string;
  badgeBg: string;
  badgeColor: string;
  title: string;
  titleHighlight?: string;
  subtitle: string;
  offerText?: string;
  ctaText: string;
  image: string;
  imageAlt: string;
  bgGradient: string;
  tags: Array<{ icon: string; label: string }>;
  target: PromoBannerTarget;
}

export const PROMO_BANNERS: PromoBannerItem[] = [
  // SLIDE 2: LOCAL FRESH SHOPPING
  {
    id: "promo-fresh-essentials",
    type: "fresh",
    badge: "Farm Fresh Selections",
    badgeIcon: "✓",
    badgeBg: "#DCFCE7",
    badgeColor: "#166534",
    title: "Fresh Essentials",
    titleHighlight: "From Your Mohalla.",
    subtitle: "Local Shops • Better Prices • Faster Delivery in 15-30 min",
    ctaText: "Shop Now →",
    image: "/images/combo-basket.jpg",
    imageAlt: "Fresh produce basket from local mohalla farms",
    bgGradient: "#F0FDF4",
    tags: [
      { icon: "•", label: "Farm Direct" },
      { icon: "•", label: "15-30 Min" },
      { icon: "•", label: "Best Rates" },
    ],
    target: {
      action: "products",
      category: "Fruits & Vegetables",
      productParams: {
        title: "Fresh Vegetables & Fruits",
        subtitle: "Direct from local mandi and verified farms",
        category: "Fruits & Vegetables",
      },
    },
  },

  // SLIDE 3: SHOP-SPECIFIC OFFER (Ramesh Kirana Store)
  {
    id: "promo-ramesh-kirana",
    type: "shop",
    badge: "Special Store Offer",
    badgeIcon: "★",
    badgeBg: "#FEF3C7",
    badgeColor: "#92400E",
    title: "Ramesh Kirana Store",
    titleHighlight: "FLAT ₹50 OFF",
    subtitle: "on orders above ₹499 • Grocery • Dairy • Snacks • Daily Needs",
    offerText: "Code: MOHALLA50",
    ctaText: "Order Now →",
    image: "/images/1655522060985-6769176edff7.jpg",
    imageAlt: "Ramesh Kirana Store Front and Grocery Items",
    bgGradient: "#FFFBEB",
    tags: [
      { icon: "•", label: "Civil Lines" },
      { icon: "•", label: "Verified Store" },
      { icon: "•", label: "Free Del above ₹99" },
    ],
    target: {
      action: "shop",
      shopSlug: "ramesh-kirana-store",
      shopId: 1,
    },
  },

  // SLIDE 4: CATEGORY / WEEKEND OFFER
  {
    id: "promo-weekend-deals",
    type: "deal",
    badge: "WEEKEND SPECIAL",
    badgeIcon: "★",
    badgeBg: "#FEE2E2",
    badgeColor: "#991B1B",
    title: "Weekend Grocery Deals",
    titleHighlight: "Up to 20% OFF",
    subtitle: "Fruits • Vegetables • Grocery • Dairy • Staples at Lowest Prices",
    ctaText: "Explore Deals →",
    image: "/images/1542838132-92c53300491e.jpg",
    imageAlt: "Fresh bazaar grocery deals & weekend offers",
    bgGradient: "#FEF2F2",
    tags: [
      { icon: "•", label: "Extra Savings" },
      { icon: "•", label: "Fresh Dairy" },
      { icon: "•", label: "Top Staples" },
    ],
    target: {
      action: "products",
      productParams: {
        title: "Weekend Grocery Deals",
        subtitle: "Grab top-rated groceries & staples at lowest prices",
        collection: "deals",
      },
    },
  },
];
