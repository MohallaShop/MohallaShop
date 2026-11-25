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
  // SLIDE 2: MANDI FRESH HARVEST
  {
    id: "promo-fresh-essentials",
    type: "fresh",
    badge: "Mandi Morning Harvest",
    badgeIcon: "🌱",
    badgeBg: "#DCFCE7",
    badgeColor: "#166534",
    title: "Farm Fresh Daily.",
    titleHighlight: "At Mandi Rates.",
    subtitle: "Crisp vegetables & juicy fruits directly from local mandi.",
    offerText: "UP TO 40% OFF",
    ctaText: "Shop Fresh →",
    image: "/categories/fruits.webp",
    imageAlt: "Fresh vegetables and fruits basket",
    bgGradient: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 45%, #BBF7D0 100%)",
    tags: [
      { icon: "🌱", label: "Mandi Direct" },
      { icon: "⚡", label: "15-30 Min" },
      { icon: "✓", label: "Quality Check" },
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
    badge: "Super Kirana Savings",
    badgeIcon: "⭐",
    badgeBg: "#FEF3C7",
    badgeColor: "#92400E",
    title: "Super Kirana Deals.",
    titleHighlight: "FLAT ₹50 OFF.",
    subtitle: "Atta, pulses, oil & daily essentials at wholesale prices.",
    offerText: "Code: MOHALLA50",
    ctaText: "Save ₹50 Now →",
    image: "/categories/home-atta-dal.webp",
    imageAlt: "Daily Kirana Essentials, Atta, Dal & Staples",
    bgGradient: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 45%, #FDE68A 100%)",
    tags: [
      { icon: "🏷️", label: "FLAT ₹50 OFF" },
      { icon: "⭐", label: "Verified Store" },
      { icon: "⚡", label: "Free Del > ₹99" },
    ],
    target: {
      action: "shop",
      shopSlug: "ramesh-kirana-store",
      shopId: 1,
    },
  },

  // SLIDE 4: SNACKS & MUNCHIES FESTIVAL
  {
    id: "promo-weekend-deals",
    type: "deal",
    badge: "Chai & Munchies Corner",
    badgeIcon: "🍿",
    badgeBg: "#FCE7F3",
    badgeColor: "#9D174D",
    title: "Snacks & Munchies.",
    titleHighlight: "Up to 30% OFF.",
    subtitle: "Chips, namkeen, cold drinks & sweets delivered in 15 mins.",
    offerText: "MIN 15% OFF",
    ctaText: "Order Snacks →",
    image: "/categories/home-snacks.webp",
    imageAlt: "Crispy snacks, namkeen and treats",
    bgGradient: "linear-gradient(135deg, #FFF1F2 0%, #FCE7F3 45%, #FBCFE8 100%)",
    tags: [
      { icon: "🍿", label: "Instant Bites" },
      { icon: "⚡", label: "15-30 Min" },
      { icon: "🥤", label: "Chilled Drinks" },
    ],
    target: {
      action: "products",
      productParams: {
        title: "Snacks & Munchies Festival",
        subtitle: "Grab chips, namkeen, chocolates & cold drinks at best prices",
        category: "Snacks & Munchies",
      },
    },
  },
];
