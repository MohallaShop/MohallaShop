import React, { useState, useRef, useEffect } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import { apiFetchDiscoverySections } from "@/lib/api";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
import MixedProductThemeShowcase from "./MixedProductThemeShowcase";
import PopularProductsSection from "./PopularProductsSection";
import {
  MasterProductCard,
  MasterShopCard,
  MasterSectionHeader,
} from "./ShowcaseMasterComponents";

export type HomeShowcasesProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onViewAllDeals?: () => void;
  onOpenComboOffers?: () => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onShopDetail?: (shop: Shop) => void;
  onSelectProduct?: (product: ProductItem) => void;
  shops?: Shop[];
  categoryLabel?: string;
  onResetCategory?: () => void;
  sectionGroup?: "grocery" | "global-promo" | "bestsellers-nearby" | "snacks" | "beauty" | "household" | "all";
};

type ShowcaseProduct = {
  name: string;
  price: number;
  old?: string;
  off?: string;
  shop: string;
  dist: string;
  img: string;
  emoji?: string;
};

// ============================================================================
// COMPREHENSIVE MOCK DATASETS (12-18 realistic items per section for full desktop coverage)
// ============================================================================

// 1. Bestsellers Nearby (18 items: 9 items on mobile in 3x3, 18 on desktop in 3x6)
const BESTSELLER_ITEMS: ShowcaseProduct[] = [
  {
    name: "Tomato 1kg",
    price: 32,
    old: "₹40",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    emoji: "🍅",
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹34",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
    emoji: "🧅",
  },
  {
    name: "Potato 1kg",
    price: 25,
    old: "₹30",
    off: "16% OFF",
    shop: "Gupta Stores",
    dist: "0.5 km",
    img: "/images/1590165482129-1b8b27698780.jpg",
    emoji: "🥔",
  },
  {
    name: "Carrot 1kg",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
    emoji: "🥕",
  },
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
  {
    name: "Farm Eggs (6 pcs)",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
    emoji: "🥚",
  },
  {
    name: "Maggi 70g",
    price: 14,
    old: "₹18",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Fresh Bread 400g",
    price: 36,
    old: "₹45",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/bakery-bread.jpg",
    emoji: "🍞",
  },
  {
    name: "Fresh Paneer 200g",
    price: 85,
    old: "₹105",
    off: "19% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1631452180519-c014fe946bc7.jpg",
    emoji: "🧀",
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🌾",
  },
  {
    name: "Cooking Oil 1L",
    price: 158,
    old: "₹190",
    off: "22% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/oil-masala.jpg",
    emoji: "🫙",
  },
  {
    name: "Capsicum 500g",
    price: 40,
    old: "₹50",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
    emoji: "🫑",
  },
  {
    name: "Red Apple 1kg",
    price: 120,
    old: "₹160",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
    emoji: "🍎",
  },
  {
    name: "Banana (1 Dozen)",
    price: 64,
    old: "₹85",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587132137056-bfbf0166836e.jpg",
    emoji: "🍌",
  },
  {
    name: "Tea 250g",
    price: 96,
    old: "₹118",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1576092768241-dec231879fc3.jpg",
    emoji: "☕",
  },
  {
    name: "Sugar 1kg",
    price: 48,
    old: "₹62",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/atta-rice-dal.jpg",
    emoji: "🍬",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1559598467-f8b76c8155d0.jpg",
    emoji: "🥣",
  },
  {
    name: "Biscuits 200g",
    price: 28,
    old: "₹34",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1558961363-fa8fdf82db35.jpg",
    emoji: "🍪",
  },
  {
    name: "Paracetamol 500mg",
    price: 22,
    old: "₹28",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "💊",
  },
  {
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
    emoji: "🍊",
  },
  {
    name: "Hand Sanitizer 300ml",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584744982491-665216d95f8b.jpg",
    emoji: "🧴",
  },
  {
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "😷",
  },
];

// 2. Fresh Vegetables (12 items)
const FRESH_VEGETABLES: ShowcaseProduct[] = [
  {
    name: "Spinach 500g",
    price: 24,
    old: "₹30",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1576045057995-568f588f82fb.jpg",
    emoji: "🥬",
  },
  {
    name: "Tomato 1kg",
    price: 32,
    old: "₹40",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    emoji: "🍅",
  },
  {
    name: "Capsicum 500g",
    price: 40,
    old: "₹50",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
    emoji: "🫑",
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹34",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
    emoji: "🧅",
  },
  {
    name: "Potato 1kg",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1590165482129-1b8b27698780.jpg",
    emoji: "🥔",
  },
  {
    name: "Carrot 1kg",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
    emoji: "🥕",
  },
  {
    name: "Cauliflower 1pc",
    price: 34,
    old: "₹45",
    off: "24% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
    emoji: "🥦",
  },
  {
    name: "Green Peas 500g",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587486913049-53fc88980cfc.jpg",
    emoji: "🫛",
  },
  {
    name: "Cucumber 500g",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1590080875515-8a3a8dc5735e.jpg",
    emoji: "🥒",
  },
  {
    name: "Ginger 200g",
    price: 28,
    old: "₹38",
    off: "26% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1615485500704-8e990f9900f7.jpg",
    emoji: "🫚",
  },
  {
    name: "Garlic 200g",
    price: 35,
    old: "₹48",
    off: "27% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1615485290382-441e4d049cb5.jpg",
    emoji: "🧄",
  },
  {
    name: "Lemon 250g",
    price: 30,
    old: "₹40",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1534432182912-63863115e106.jpg",
    emoji: "🍋",
  },
];

// 3. Top Deals from Fresh Bazaar (14 items)
const FRESH_BAZAAR_DEALS: ShowcaseProduct[] = [
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
  {
    name: "Fresh Bread 400g",
    price: 36,
    old: "₹45",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/categories/bakery-bread.jpg",
    emoji: "🍞",
  },
  {
    name: "Eggs (6 pcs)",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
    emoji: "🥚",
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🌾",
  },
  {
    name: "Fresh Paneer 200g",
    price: 85,
    old: "₹105",
    off: "19% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1631452180519-c014fe946bc7.jpg",
    emoji: "🧀",
  },
  {
    name: "Red Apple 1kg",
    price: 120,
    old: "₹160",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
    emoji: "🍎",
  },
  {
    name: "Banana (1 Dozen)",
    price: 64,
    old: "₹85",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587132137056-bfbf0166836e.jpg",
    emoji: "🍌",
  },
  {
    name: "Tomato 1kg",
    price: 32,
    old: "₹40",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    emoji: "🍅",
  },
  {
    name: "Carrot 1kg",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
    emoji: "🥕",
  },
  {
    name: "Spinach 500g",
    price: 24,
    old: "₹30",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1576045057995-568f588f82fb.jpg",
    emoji: "🥬",
  },
  {
    name: "Capsicum 500g",
    price: 40,
    old: "₹50",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
    emoji: "🫑",
  },
  {
    name: "Cucumber 500g",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1590080875515-8a3a8dc5735e.jpg",
    emoji: "🥒",
  },
  {
    name: "Cauliflower 1pc",
    price: 34,
    old: "₹45",
    off: "24% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
    emoji: "🥦",
  },
  {
    name: "Green Peas 500g",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587486913049-53fc88980cfc.jpg",
    emoji: "🫛",
  },
];

// 4. Quick Needs (Everyday Essentials, 14 items)
const QUICK_NEEDS: ShowcaseProduct[] = [
  {
    name: "Maggi 70g",
    price: 14,
    old: "₹18",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Biscuits 200g",
    price: 28,
    old: "₹34",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1558961363-fa8fdf82db35.jpg",
    emoji: "🍪",
  },
  {
    name: "Tea 250g",
    price: 96,
    old: "₹118",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1576092768241-dec231879fc3.jpg",
    emoji: "☕",
  },
  {
    name: "Sugar 1kg",
    price: 48,
    old: "₹62",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/atta-rice-dal.jpg",
    emoji: "🍬",
  },
  {
    name: "Salt 1kg",
    price: 20,
    old: "₹24",
    off: "15% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1585751119414-ef2636f8aede.jpg",
    emoji: "🧂",
  },
  {
    name: "Cooking Oil 1L",
    price: 158,
    old: "₹190",
    off: "22% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/oil-masala.jpg",
    emoji: "🫙",
  },
  {
    name: "Potato Chips 50g",
    price: 20,
    old: "₹25",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/snacks-drinks.jpg",
    emoji: "🍟",
  },
  {
    name: "Cold Drink 750ml",
    price: 40,
    old: "₹45",
    off: "11% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1622483767028-3f66f32aef97.jpg",
    emoji: "🥤",
  },
  {
    name: "Amul Butter 100g",
    price: 56,
    old: "₹62",
    off: "10% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/dairy-milk.jpg",
    emoji: "🧈",
  },
  {
    name: "Coffee 50g",
    price: 65,
    old: "₹80",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
    emoji: "☕",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1559598467-f8b76c8155d0.jpg",
    emoji: "🥣",
  },
  {
    name: "Rusks 300g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1509440159596-0249088772ff.jpg",
    emoji: "🥖",
  },
  {
    name: "Maggi 4-Pack",
    price: 68,
    old: "₹85",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1569718212165-3a8278d5f624.jpg",
    emoji: "🍜",
  },
  {
    name: "Roasted Peanuts 200g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1585435557343-3b092031a831.jpg",
    emoji: "🥜",
  },
];

// 5. Ramesh Kirana Deals (14 items)
const RAMESH_KIRANA_DEALS: ShowcaseProduct[] = [
  {
    name: "Maggi 70g",
    price: 14,
    old: "₹18",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹36",
    off: "22% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
    emoji: "🧅",
  },
  {
    name: "Potato 1kg",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1590165482129-1b8b27698780.jpg",
    emoji: "🥔",
  },
  {
    name: "Tea 250g",
    price: 96,
    old: "₹118",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1576092768241-dec231879fc3.jpg",
    emoji: "☕",
  },
  {
    name: "Biscuits 200g",
    price: 28,
    old: "₹34",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1558961363-fa8fdf82db35.jpg",
    emoji: "🍪",
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🌾",
  },
  {
    name: "Sugar 1kg",
    price: 48,
    old: "₹62",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/atta-rice-dal.jpg",
    emoji: "🍬",
  },
  {
    name: "Toor Dal 1kg",
    price: 128,
    old: "₹155",
    off: "17% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1515543237350-b3eea1ec8082.jpg",
    emoji: "🫘",
  },
  {
    name: "Moong Dal 1kg",
    price: 118,
    old: "₹145",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1543339308-43e59d6b73a6.jpg",
    emoji: "🫘",
  },
  {
    name: "Basmati Rice 5kg",
    price: 349,
    old: "₹420",
    off: "17% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1586201375761-83865001e31c.jpg",
    emoji: "🍚",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1474979266404-7eaacbcd87c5.jpg",
    emoji: "🫙",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1559598467-f8b76c8155d0.jpg",
    emoji: "🥣",
  },
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
  {
    name: "Red Chilli Powder 200g",
    price: 46,
    old: "₹58",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1599490659213-e2b9527bd087.jpg",
    emoji: "🌶️",
  },
];

// 6. Seasonal Picks (12 items)
const SEASONAL_PICKS: ShowcaseProduct[] = [
  {
    name: "Watermelon 1kg",
    price: 28,
    old: "₹35",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587049352846-4a222e784d38.jpg",
    emoji: "🍉",
  },
  {
    name: "Mango 1kg",
    price: 72,
    old: "₹90",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1553279768-865429fa0078.jpg",
    emoji: "🥭",
  },
  {
    name: "Litchi 1kg",
    price: 80,
    old: "₹96",
    off: "16% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1533038590840-1cde6e668a91.jpg",
    emoji: "🍒",
  },
  {
    name: "Sweet Corn 2 pcs",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1551754655-cd27e38d2076.jpg",
    emoji: "🌽",
  },
  {
    name: "Muskmelon 1kg",
    price: 40,
    old: "₹50",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1585032226651-759b368d7246.jpg",
    emoji: "🍈",
  },
  {
    name: "Grapes 500g",
    price: 70,
    old: "₹85",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1537640538966-79f369143f8f.jpg",
    emoji: "🍇",
  },
  {
    name: "Banana (1 Dozen)",
    price: 64,
    old: "₹85",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1587132137056-bfbf0166836e.jpg",
    emoji: "🍌",
  },
  {
    name: "Red Apple 1kg",
    price: 120,
    old: "₹160",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
    emoji: "🍎",
  },
  {
    name: "Orange 1kg",
    price: 68,
    old: "₹90",
    off: "24% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
    emoji: "🍊",
  },
  {
    name: "Pomegranate 1kg",
    price: 140,
    old: "₹180",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1550572017-edd951b55104.jpg",
    emoji: "🍎",
  },
  {
    name: "Papaya 1kg",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
    emoji: "🥭",
  },
  {
    name: "Guava 1kg",
    price: 50,
    old: "₹65",
    off: "23% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1546173159-315724a31696.jpg",
    emoji: "🍈",
  },
];

// 7. Daily Needs Deals (14 items)
const DAILY_NEEDS_DEALS: ShowcaseProduct[] = [
  {
    name: "Cooking Oil 1L",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/oil-masala.jpg",
    emoji: "🫙",
  },
  {
    name: "Toor Dal 1kg",
    price: 128,
    old: "₹155",
    off: "17% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1515543237350-b3eea1ec8082.jpg",
    emoji: "🫘",
  },
  {
    name: "Salt 1kg",
    price: 20,
    old: "₹24",
    off: "15% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1585751119414-ef2636f8aede.jpg",
    emoji: "🧂",
  },
  {
    name: "Fresh Bread 400g",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/bakery-bread.jpg",
    emoji: "🍞",
  },
  {
    name: "Surf Excel 1kg",
    price: 199,
    old: "₹250",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1593095948071-474c5cc2989d.jpg",
    emoji: "🧺",
  },
  {
    name: "Basmati Rice 5kg",
    price: 349,
    old: "₹420",
    off: "17% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1586201375761-83865001e31c.jpg",
    emoji: "🍚",
  },
  {
    name: "Moong Dal 1kg",
    price: 118,
    old: "₹145",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1543339308-43e59d6b73a6.jpg",
    emoji: "🫘",
  },
  {
    name: "Sunflower Oil 1L",
    price: 135,
    old: "₹165",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1558618666-fcd25c85cd64.jpg",
    emoji: "🌻",
  },
  {
    name: "Tea 250g",
    price: 96,
    old: "₹118",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1576092768241-dec231879fc3.jpg",
    emoji: "☕",
  },
  {
    name: "Dishwash Liquid 500ml",
    price: 85,
    old: "₹105",
    off: "19% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1584464491033-06628f3a6b7b.jpg",
    emoji: "🧴",
  },
  {
    name: "Bathing Soap 4pk",
    price: 120,
    old: "₹150",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1584744982491-665216d95f8b.jpg",
    emoji: "🧼",
  },
  {
    name: "Toothpaste 150g",
    price: 75,
    old: "₹92",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "🪥",
  },
  {
    name: "Chana Dal 1kg",
    price: 99,
    old: "₹125",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1586201375761-83865001e31c.jpg",
    emoji: "🫘",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1474979266404-7eaacbcd87c5.jpg",
    emoji: "🫙",
  },
];

// 8. Snacks & Munchies (14 items)
const SNACKS_MUNCHIES: ShowcaseProduct[] = [
  {
    name: "Potato Chips 50g",
    price: 20,
    old: "₹25",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/snacks-drinks.jpg",
    emoji: "🍟",
  },
  {
    name: "Maggi 70g",
    price: 14,
    old: "₹18",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Biscuits 200g",
    price: 28,
    old: "₹34",
    off: "16% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1558961363-fa8fdf82db35.jpg",
    emoji: "🍪",
  },
  {
    name: "Cold Drink 750ml",
    price: 40,
    old: "₹45",
    off: "11% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1622483767028-3f66f32aef97.jpg",
    emoji: "🥤",
  },
  {
    name: "Roasted Peanuts 200g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1585435557343-3b092031a831.jpg",
    emoji: "🥜",
  },
  {
    name: "Chocolate Bar",
    price: 35,
    old: "₹40",
    off: "12% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "🍫",
  },
  {
    name: "Maggi 4-Pack",
    price: 68,
    old: "₹85",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1569718212165-3a8278d5f624.jpg",
    emoji: "🍜",
  },
  {
    name: "Kurkure Masala Munch",
    price: 20,
    old: "₹25",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1583947581924-860bda6a26df.jpg",
    emoji: "🍿",
  },
  {
    name: "Rusks 300g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1509440159596-0249088772ff.jpg",
    emoji: "🥖",
  },
  {
    name: "Fruit Juice 1L",
    price: 95,
    old: "₹120",
    off: "20% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1556228720-195a672e8a03.jpg",
    emoji: "🧃",
  },
  {
    name: "Energy Drink 250ml",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1621506289937-a8e4df240d0b.jpg",
    emoji: "⚡",
  },
  {
    name: "Namkeen Bhujia 200g",
    price: 55,
    old: "₹68",
    off: "19% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1566478989037-eec170784d0b.jpg",
    emoji: "🥨",
  },
  {
    name: "Cheese Balls 60g",
    price: 30,
    old: "₹35",
    off: "14% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1583947581924-860bda6a26df.jpg",
    emoji: "🧀",
  },
  {
    name: "Dark Chocolate 50g",
    price: 50,
    old: "₹60",
    off: "16% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "🍫",
  },
];

// 9. Dairy & Breakfast Essentials (14 items)
const DAIRY_BREAKFAST: ShowcaseProduct[] = [
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
  {
    name: "Fresh Bread 400g",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/categories/bakery-bread.jpg",
    emoji: "🍞",
  },
  {
    name: "Farm Eggs (6 pcs)",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
    emoji: "🥚",
  },
  {
    name: "Amul Butter 100g",
    price: 56,
    old: "₹62",
    off: "10% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/categories/dairy-milk.jpg",
    emoji: "🧈",
  },
  {
    name: "Fresh Paneer 200g",
    price: 85,
    old: "₹105",
    off: "19% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1631452180519-c014fe946bc7.jpg",
    emoji: "🧀",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1559598467-f8b76c8155d0.jpg",
    emoji: "🥣",
  },
  {
    name: "Brown Bread 400g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1509440159596-0249088772ff.jpg",
    emoji: "🍞",
  },
  {
    name: "Cheese Slices 200g",
    price: 125,
    old: "₹150",
    off: "16% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1488477181946-6428a0291777.jpg",
    emoji: "🧀",
  },
  {
    name: "Eggs 12 pcs",
    price: 84,
    old: "₹100",
    off: "16% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
    emoji: "🥚",
  },
  {
    name: "Flavoured Milk 200ml",
    price: 35,
    old: "₹40",
    off: "12% OFF",
    shop: "Fresh Bazaar",
    dist: "0.4 km",
    img: "/images/1563565375-f3fdfdbefa83.jpg",
    emoji: "🥛",
  },
  {
    name: "Cow Ghee 500ml",
    price: 320,
    old: "₹380",
    off: "15% OFF",
    shop: "Ramesh Kirana",
    dist: "0.3 km",
    img: "/images/1526318896980-cf78c088247c.jpg",
    emoji: "🧈",
  },
  {
    name: "Poha 500g",
    price: 38,
    old: "₹48",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1586201375761-83865001e31c.jpg",
    emoji: "🥣",
  },
  {
    name: "Oats 500g",
    price: 95,
    old: "₹120",
    off: "20% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1586201375761-83865001e31c.jpg",
    emoji: "🥣",
  },
  {
    name: "Rusks 300g",
    price: 45,
    old: "₹55",
    off: "18% OFF",
    shop: "Daily Needs",
    dist: "0.5 km",
    img: "/images/1509440159596-0249088772ff.jpg",
    emoji: "🥖",
  },
];

// 11. MedPlus Pharmacy Essentials (9 items)
const MEDPLUS_DEALS: ShowcaseProduct[] = [
  {
    name: "Paracetamol 500mg",
    price: 22,
    old: "₹28",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "💊",
  },
  {
    name: "Hand Sanitizer 300ml",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584744982491-665216d95f8b.jpg",
    emoji: "🧴",
  },
  {
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
    emoji: "🍊",
  },
  {
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "😷",
  },
  {
    name: "Bandage Roll 5m",
    price: 35,
    old: "₹50",
    off: "30% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1603398938378-e54eab446dde.jpg",
    emoji: "🩹",
  },
  {
    name: "Thermometer Digital",
    price: 299,
    old: "₹420",
    off: "28% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "🌡️",
  },
  {
    name: "BP Monitor",
    price: 1299,
    old: "₹1599",
    off: "18% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1615461066841-6116e61058f4.jpg",
    emoji: "🩺",
  },
  {
    name: "Aloe Vera Gel 200ml",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1570197788417-0e82375c9371.jpg",
    emoji: "🌿",
  },
  {
    name: "Multivitamin 30 tabs",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    shop: "MedPlus Pharmacy",
    dist: "0.7 km",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    emoji: "💊",
  },
];

export default function HomeShowcases({
  cartItems,
  onAdd,
  onRemove,
  onViewAllDeals,
  onOpenComboOffers,
  onOpenProducts,
  onShopDetail,
  onSelectProduct,
  shops,
  categoryLabel,
  onResetCategory,
  sectionGroup,
}: HomeShowcasesProps) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [discovery, setDiscovery] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    apiFetchDiscoverySections().then((sec) => {
      if (mounted && sec) setDiscovery(sec);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Individual scroll references for every horizontal carousel
  const vegScrollRef = useRef<HTMLDivElement>(null);
  const freshBazaarScrollRef = useRef<HTMLDivElement>(null);
  const quickNeedsScrollRef = useRef<HTMLDivElement>(null);
  const rameshKiranaScrollRef = useRef<HTMLDivElement>(null);
  const seasonalScrollRef = useRef<HTMLDivElement>(null);
  const dailyNeedsScrollRef = useRef<HTMLDivElement>(null);
  const snacksScrollRef = useRef<HTMLDivElement>(null);
  const dairyScrollRef = useRef<HTMLDivElement>(null);
  const medplusScrollRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: "left" | "right") => {
    if (ref.current) {
      ref.current.scrollBy({
        left: dir === "right" ? 340 : -340,
        behavior: "smooth",
      });
    }
  };

  const toggleFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const freshBazaarShop = shops?.find((s) => s.name.includes("Fresh Bazaar")) || {
    name: "Fresh Bazaar",
    tag: "Fresh Produce",
    dist: "0.4 km · Civil Lines",
    time: "10–20 min",
    min: "₹79",
    rating: "4.9",
    img: "/images/1542838132-92c53300491e.jpg",
  };

  const rameshKiranaShop = shops?.find((s) => s.name.includes("Ramesh")) || {
    name: "Ramesh Kirana Store",
    tag: "Grocery",
    dist: "0.3 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1655522060985-6769176edff7.jpg",
  };

  const dailyNeedsShop = shops?.find((s) => s.name.includes("Daily Needs")) || {
    name: "Daily Needs Store",
    tag: "Grocery",
    dist: "0.5 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.9",
    img: "/images/1698466632366-09fa1d925de6.jpg",
  };

  const medplusShop = shops?.find(
    (s) => s.name.toLowerCase().includes("medplus") || s.tag?.toLowerCase().includes("pharmacy")
  ) || {
    id: 4,
    slug: "medplus-pharmacy",
    name: "MedPlus Pharmacy",
    tag: "Pharmacy",
    dist: "0.7 km · Civil Lines",
    time: "15–20 min",
    min: "₹199",
    rating: "4.9",
    img: "/images/1642055514517-7b52288890ec.jpg",
  };

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filterItems = (items: ShowcaseProduct[]) =>
    isFiltered ? items.filter((item) => matchesCategory(cleanCat, item)) : items;

  // Real-time ranked products from automatic discovery engine with cold-start fallbacks
  let bestsellersSource = (
    discovery?.bestsellers && discovery.bestsellers.length > 0
      ? discovery.bestsellers
      : BESTSELLER_ITEMS
  ).filter((item: any) => !(item.name || "").toLowerCase().includes("surf excel"));

  // Guarantee at least 9 items on mobile (3x3 grid) and 18 on desktop
  if (bestsellersSource.length < 18) {
    const existingNames = new Set(bestsellersSource.map((b: any) => (b.name || "").toLowerCase()));
    const extras = BESTSELLER_ITEMS.filter(
      (item) => !existingNames.has(item.name.toLowerCase()) && !item.name.toLowerCase().includes("surf excel")
    ).slice(0, 18 - bestsellersSource.length);
    bestsellersSource = [...bestsellersSource, ...extras];
  }

  const bestsellers = filterItems(bestsellersSource).filter(
    (item) => !item.name.toLowerCase().includes("surf excel")
  );
  const vegItems = filterItems(FRESH_VEGETABLES);
  const fbDeals = filterItems(FRESH_BAZAAR_DEALS);
  const quickItems = filterItems(QUICK_NEEDS);
  const rkDeals = filterItems(RAMESH_KIRANA_DEALS);
  const seasonalItems = filterItems(SEASONAL_PICKS);
  const dnDeals = filterItems(DAILY_NEEDS_DEALS);
  const snackItems = filterItems(
    discovery?.snacksShowcase && discovery.snacksShowcase.length > 0
      ? discovery.snacksShowcase
      : SNACKS_MUNCHIES
  );
  const dairyItems = filterItems(DAIRY_BREAKFAST);
  let rawMedDeals =
    discovery?.beautyShowcase && discovery.beautyShowcase.length > 0
      ? discovery.beautyShowcase
      : MEDPLUS_DEALS;

  if (rawMedDeals.length < 8) {
    const existing = new Set(rawMedDeals.map((m: any) => (m.name || "").toLowerCase()));
    const extras = MEDPLUS_DEALS.filter((d) => !existing.has(d.name.toLowerCase()));
    rawMedDeals = [...rawMedDeals, ...extras];
  }
  const medDeals = filterItems(rawMedDeals);

  const totalVisibleItems =
    bestsellers.length +
    vegItems.length +
    fbDeals.length +
    quickItems.length +
    rkDeals.length +
    seasonalItems.length +
    dnDeals.length +
    snackItems.length +
    dairyItems.length +
    medDeals.length;

  // Render Product Card with Shop Pill & Responsive Layout (Master Product Card 1:1)
  const renderProductCard = (
    item: ShowcaseProduct,
    hideShopPill = false,
    isGrid = false,
    isExtraDesktopOnly = false,
    itemKey?: string | number
  ) => {
    const qty = getQty(item.name);
    const isFav = favorites.includes(item.name);

    return (
      <MasterProductCard
        key={itemKey !== undefined ? itemKey : item.name}
        item={item}
        qty={qty}
        isFav={isFav}
        onToggleFav={toggleFav}
        onAdd={onAdd}
        onRemove={onRemove}
        /* onSelectProduct not supported */
        hideShopPill={hideShopPill}
        isGrid={isGrid}
        isExtraDesktopOnly={isExtraDesktopOnly}
      />
    );
  };

  // Reusable Shop Deals Showcase (Shop Card First + Full Set of Products in Same Row)
  const renderShopShowcase = (
    shop: Shop,
    deals: ShowcaseProduct[],
    sectionTitle: string,
    scrollRef: React.RefObject<HTMLDivElement | null>
  ) => (
    <div key={shop.name} className="animate-slide-up">
      {/* SECTION HEADER WITH TITLE + DESKTOP ARROWS + SEE ALL */}
      <MasterSectionHeader
        title={sectionTitle}
        icon={<span>🏪</span>}
        onSeeAll={() => onShopDetail && onShopDetail(shop)}
        onScrollLeft={() => scrollCarousel(scrollRef, "left")}
        onScrollRight={() => scrollCarousel(scrollRef, "right")}
      />

      {/* SINGLE HORIZONTAL CAROUSEL: Shop Card at start, followed by rich products */}
      <div
        ref={scrollRef}
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {/* Shop Card at start of row */}
        <MasterShopCard
          shop={shop}
          onSelectShop={() => onShopDetail && onShopDetail(shop)}
          isFav={favorites.includes(shop.name)}
          onToggleFav={toggleFav}
        />

        {/* Rich Product cards in the same scrolling row */}
        {deals.map((item, idx) =>
          renderProductCard(item, true, false, false, `deals-${item.name}-${idx}`)
        )}
      </div>
    </div>
  );

  const showAll = !sectionGroup || sectionGroup === "all";
  const showGrocery = showAll || sectionGroup === "grocery";
  const showPromo = showAll || sectionGroup === "global-promo";
  const showBestsellersNearby = showAll || sectionGroup === "bestsellers-nearby";
  const showSnacks = showAll || sectionGroup === "snacks";
  const showBeauty = showAll || sectionGroup === "beauty";
  const showHousehold = showAll || sectionGroup === "household";

  return (
    <div className="space-y-4 sm:space-y-5 my-2">
      {/* 1. COMBO OFFERS BANNER */}
      {showPromo && (
        <div
          onClick={() => {
            if (onOpenComboOffers) onOpenComboOffers();
            else onViewAllDeals?.();
          }}
          className="rounded-2xl bg-[#FFF4E5] border border-[#FDE68A] hover:border-[#F59E0B] p-3 sm:p-4.5 relative overflow-hidden flex items-center justify-between shadow-xs cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="z-10 max-w-[62%]">
            <h3 className="font-display font-black text-[#5C1D06] text-sm sm:text-base md:text-lg leading-tight">
              Combo Offers<br />
              <span className="text-[#872A08]">Save More Everyday</span>
            </h3>
            <p className="text-[9px] sm:text-[10.5px] text-[#9A3412] mt-0.5 mb-2.5 leading-tight">
              Daily essentials at special combo prices from neighborhood shops
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenComboOffers) onOpenComboOffers();
                else onViewAllDeals?.();
              }}
              className="bg-[#9A3412] hover:bg-[#7C2D12] text-white text-[10px] sm:text-[11px] font-extrabold px-3.5 py-1.5 sm:py-2 rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <span>Shop Combos</span>
              <span>→</span>
            </button>
          </div>

          {/* Circular Starburst Badge */}
          <div className="absolute right-[33%] sm:right-[35%] top-2 sm:top-3 z-10 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#EF4444] text-white flex flex-col items-center justify-center text-center font-black shadow-md border-2 border-dashed border-white">
            <span className="text-[6px] sm:text-[7px] leading-tight">UP TO</span>
            <span className="text-[10px] sm:text-[12px] leading-none">30%</span>
            <span className="text-[6px] sm:text-[7px] leading-tight">OFF</span>
          </div>

          {/* Poster Style Basket Graphic */}
          <div className="w-[36%] max-w-[150px] flex items-center justify-center">
            <img
              src="/images/combo-basket.jpg"
              alt="Combo Offers"
              className="w-full h-auto object-contain drop-shadow-md rounded-xl"
            />
          </div>
        </div>
      )}

      {/* 3. MOHALLA TOP PICKS (FORMERLY BESTSELLERS NEARBY) */}
      {showBestsellersNearby && bestsellers.length > 0 && (
        <section
          aria-label="Mohalla Top Picks"
          className="rounded-2xl sm:rounded-3xl p-1 sm:p-2 my-2 sm:my-3 space-y-2 animate-slide-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-slate-100 px-0.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                👑
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  {isFiltered ? `${cleanCat.charAt(0).toUpperCase() + cleanCat.slice(1)} Top Picks` : "Mohalla Top Picks"}
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
                  Most loved products in your neighborhood
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenProducts
                  ? onOpenProducts({
                      title: isFiltered ? `${cleanCat.charAt(0).toUpperCase() + cleanCat.slice(1)} Top Picks` : "Mohalla Top Picks",
                      subtitle: "Most loved products delivered in 15–25 minutes",
                      collection: "bestsellers",
                    })
                  : onViewAllDeals?.()
              }
              className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <span>See all</span>
              <span>→</span>
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-8 gap-1.5 sm:gap-2.5 md:gap-3">
            {bestsellers.slice(0, 18).map((item, index) =>
              renderProductCard(item, false, true, index >= 9, `bestseller-${item.name}-${index}`)
            )}
          </div>
        </section>
      )}

      {/* 4. MONSOON ESSENTIALS BANNER & POPULAR PRODUCTS (SCROLLABLE ROW) */}
      {showGrocery && (
        <PopularProductsSection
          cartItems={cartItems}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpenProducts={onOpenProducts}
          /* onSelectProduct not supported */
          onViewAllDeals={onViewAllDeals}
          categoryLabel={categoryLabel}
        />
      )}

      {/* 5. FRESH VEGETABLES SECTION (SOFT SAGE GREEN THEME) */}
      {showGrocery && vegItems.length > 0 && (
        <section
          aria-label="Fresh Vegetables"
          className="rounded-2xl sm:rounded-3xl bg-[#F1F7EF] border border-[#DCFCE7] p-3 sm:p-4.5 my-2 sm:my-3 shadow-2xs space-y-2 animate-slide-up"
        >
          <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-[#DCFCE7]/80 px-0.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                🍃
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Fresh Vegetables
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#166534]/80 leading-none mt-0.5 font-medium">
                  Direct from Local Farms & Vendors
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCarousel(vegScrollRef, "left")}
                  aria-label="Scroll left"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white text-[#166534] hover:bg-[#166534] hover:text-white border border-[#DCFCE7] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(vegScrollRef, "right")}
                  aria-label="Scroll right"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white text-[#166534] hover:bg-[#166534] hover:text-white border border-[#DCFCE7] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Fresh Vegetables & Fruits",
                        subtitle: "Direct from local mandi and verified farms",
                        category: "Fruits & Vegetables",
                      })
                    : onViewAllDeals?.()
                }
                className="text-[10.5px] sm:text-xs text-[#166534] font-black hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={vegScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {vegItems.map((item, idx) => renderProductCard(item, false, false, false, `veg-${item.name}-${idx}`))}
          </div>
        </section>
      )}

      {/* 6. SHOP SHOWCASE 1: FRESH BAZAAR */}
      {showGrocery && fbDeals.length > 0 && renderShopShowcase(freshBazaarShop, fbDeals, "Top Deals from Fresh Bazaar", freshBazaarScrollRef)}

      {/* 7. QUICK NEEDS */}
      {showSnacks && quickItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-2 sm:mb-2.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                ⚡
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Quick Needs
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
                  Everyday essentials, delivered in 15–30 min
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCarousel(quickNeedsScrollRef, "left")}
                  aria-label="Scroll left"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(quickNeedsScrollRef, "right")}
                  aria-label="Scroll right"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Quick Needs Essentials",
                        subtitle: "Daily essentials delivered in 15–30 min",
                        collection: "quick-needs",
                      })
                    : onViewAllDeals?.()
                }
                className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={quickNeedsScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {quickItems.map((item, idx) => renderProductCard(item, false, false, false, `quick-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 8. SHOP SHOWCASE 2: RAMESH KIRANA STORE */}
      {showSnacks && rkDeals.length > 0 && renderShopShowcase(rameshKiranaShop, rkDeals, "Best Deals from Ramesh Kirana", rameshKiranaScrollRef)}

      {/* 9. SEASONAL PICKS */}
      {showSnacks && seasonalItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-2 sm:mb-2.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EDE9FE] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                🍃
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Seasonal Picks
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
                  Fresh seasonal fruits & harvests
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCarousel(seasonalScrollRef, "left")}
                  aria-label="Scroll left"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(seasonalScrollRef, "right")}
                  aria-label="Scroll right"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Seasonal Picks & Fruits",
                        subtitle: "Fresh seasonal fruits & harvests",
                        collection: "seasonal",
                      })
                    : onViewAllDeals?.()
                }
                className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={seasonalScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {seasonalItems.map((item, idx) => renderProductCard(item, false, false, false, `seasonal-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 10. SHOP SHOWCASE 3: DAILY NEEDS STORE (PALE MINT / HOUSEHOLD THEME) */}
      {showHousehold && dnDeals.length > 0 && (
        <section
          aria-label="Household & Daily Essentials"
          className="rounded-2xl sm:rounded-3xl bg-[#EDF8F2] border border-[#D1FAE5] p-3 sm:p-4.5 my-2 sm:my-3 shadow-2xs animate-slide-up"
        >
          {renderShopShowcase(dailyNeedsShop, dnDeals, "Everyday Picks from Daily Needs", dailyNeedsScrollRef)}
        </section>
      )}

      {/* 11. SNACKS & MUNCHIES SECTION (VERY LIGHT PEACH THEME) */}
      {showSnacks && snackItems.length > 0 && (
        <section
          aria-label="Snacks & Drinks"
          className="rounded-2xl sm:rounded-3xl bg-[#FFF4ED] border border-[#FED7AA]/80 p-3 sm:p-4.5 my-2 sm:my-3 shadow-2xs space-y-2 animate-slide-up"
        >
          <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-[#FED7AA]/80 px-0.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                🍟
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Snacks & Munchies
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#C2410C]/80 leading-none mt-0.5 font-medium">
                  Crispy bites, noodles & tea-time favorites
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCarousel(snacksScrollRef, "left")}
                  aria-label="Scroll left"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(snacksScrollRef, "right")}
                  aria-label="Scroll right"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Snacks & Munchies",
                        subtitle: "Crispy bites, noodles & tea-time favorites",
                        category: "Snacks & Drinks",
                      })
                    : onViewAllDeals?.()
                }
                className="text-[10.5px] sm:text-xs text-[#C2410C] font-black hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={snacksScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {snackItems.map((item, idx) => renderProductCard(item, false, false, false, `snacks-${item.name}-${idx}`))}
          </div>
        </section>
      )}

      {/* 12. DAIRY & BREAKFAST ESSENTIALS */}
      {showGrocery && dairyItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-2 sm:mb-2.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-blue-500/15 text-blue-600 flex items-center justify-center text-xs sm:text-sm shadow-2xs">
                🥛
              </div>
              <div>
                <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Dairy & Breakfast
                </h3>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
                  Start your morning fresh with milk, bread & eggs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCarousel(dairyScrollRef, "left")}
                  aria-label="Scroll left"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(dairyScrollRef, "right")}
                  aria-label="Scroll right"
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#E9DFFF]/70 hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Dairy, Milk & Breakfast",
                        subtitle: "Start your morning fresh with milk, bread & eggs",
                        category: "Dairy & Milk",
                      })
                    : onViewAllDeals?.()
                }
                className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={dairyScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory pt-2.5 -mt-2 pb-2.5 -mx-1 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {dairyItems.map((item, idx) => renderProductCard(item, false, false, false, `dairy-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 13. SHOP SHOWCASE 4: MEDPLUS PHARMACY (VERY LIGHT LAVENDER / BEAUTY THEME) */}
      {showBeauty && medDeals.length > 0 && (
        <section
          aria-label="Personal Care & Health Deals"
          className="-mx-3 sm:-mx-6 lg:-mx-8 px-3 sm:px-6 lg:px-8 py-3.5 bg-[#F5F1FF] border-y border-[#EDE9FE] rounded-none border-x-0 my-3 animate-slide-up"
        >
          {renderShopShowcase(medplusShop, medDeals, "Pharmacy Deals • MedPlus", medplusScrollRef)}
        </section>
      )}

      {/* 14. EMPTY STATE (IF NO ITEMS MATCH) */}
      {(showHousehold || showAll) && isFiltered && totalVisibleItems === 0 && (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-6 text-center shadow-2xs my-4 animate-fade-in">
          <div className="text-3xl mb-2">🔍</div>
          <h4 className="font-display font-black text-sm sm:text-base text-[#171329] mb-1">
            No products found in {categoryLabel?.replace(/\n/g, " ").trim()}
          </h4>
          <p className="text-xs text-[#6B6580] mb-4">
            Try browsing other categories or view all products.
          </p>
          {onResetCategory && (
            <button
              type="button"
              onClick={onResetCategory}
              className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              Show All Products
            </button>
          )}
        </div>
      )}
    </div>
  );
}
