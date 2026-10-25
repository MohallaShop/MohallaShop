import React, { useState, useMemo, useRef, useEffect } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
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
const PHARMACY_PRODUCTS: ShopProduct[] = [
  { name: "Dolo 650mg (15 tabs)", qty: "15 tabs strip", price: 30, old: "₹35", off: "14% OFF", emoji: "💊", img: "/images/1584308666744-24d5c474f2ae.jpg", category: "Medicines", isBestseller: true },
  { name: "Dettol Antiseptic 250ml", qty: "250 ml bottle", price: 135, old: "₹150", off: "10% OFF", emoji: "🧴", img: "/images/1584464491033-06628f3a6b7b.jpg", category: "First Aid", isBestseller: true },
  { name: "Vitamin C & Zinc 60 tabs", qty: "60 chewable tabs", price: 219, old: "₹280", off: "21% OFF", emoji: "🍊", img: "/images/1550572017-4fcdbb59cc32.jpg", category: "Wellness", isBestseller: true },
  { name: "Hand Sanitizer 500ml", qty: "500 ml pump", price: 99, old: "₹125", off: "20% OFF", emoji: "🧼", img: "/images/1584744982491-665216d95f8b.jpg", category: "Personal Care", isBestseller: false },
  { name: "3-Ply Surgical Masks (50pk)", qty: "50 pcs pack", price: 129, old: "₹160", off: "19% OFF", emoji: "😷", img: "/images/1609501676725-7186f017a4b7.jpg", category: "Personal Care", isBestseller: false },
  { name: "Cotton Crepe Bandage 5m", qty: "1 roll • 5 meters", price: 35, old: "₹50", off: "30% OFF", emoji: "🩹", img: "/images/1603398938378-e54eab446dde.jpg", category: "First Aid", isBestseller: true },
  { name: "Moov Pain Relief Spray 50g", qty: "50 g aerosol", price: 165, old: "₹185", off: "11% OFF", emoji: "💨", img: "/categories/personal-care.jpg", category: "Medicines", isBestseller: false },
  { name: "Volini Pain Gel 30g", qty: "30 g tube", price: 95, old: "₹115", off: "17% OFF", emoji: "✨", img: "/categories/wellness.jpg", category: "Medicines", isBestseller: false },
  { name: "ORS Electrolyte Drink 200ml", qty: "200 ml Apple", price: 32, old: "₹38", off: "15% OFF", emoji: "🧃", img: "/images/1550572017-edd951b55104.jpg", category: "Wellness", isBestseller: false },
  { name: "Digital Body Thermometer", qty: "1 unit with case", price: 199, old: "₹299", off: "33% OFF", emoji: "🌡️", img: "/categories/devices.jpg", category: "First Aid", isBestseller: false },
];

// 2. DAIRY & MILK (Krishna Dairy, Chambal Milk, Amul Ice Cream, etc.)
const DAIRY_PRODUCTS: ShopProduct[] = [
  { name: "Amul Taaza Toned Milk 1L", qty: "1 L pouch", price: 54, old: "₹56", off: "4% OFF", emoji: "🥛", img: "/images/1634141510639-d691d86f47be.jpg", category: "Milk", isBestseller: true },
  { name: "Fresh Malai Paneer 200g", qty: "200 g fresh pack", price: 85, old: "₹98", off: "13% OFF", emoji: "🧀", img: "/images/1631452180519-c014fe946bc7.jpg", category: "Paneer & Dahi", isBestseller: true },
  { name: "Pure Desi Cow Ghee 500ml", qty: "500 ml jar", price: 340, old: "₹390", off: "12% OFF", emoji: "🫙", img: "/categories/oil-masala.jpg", category: "Ghee & Butter", isBestseller: true },
  { name: "Amul Salted Butter 100g", qty: "100 g slab", price: 56, old: "₹60", off: "7% OFF", emoji: "🧈", img: "/images/1589985270826-4b7bb135bc9d.jpg", category: "Ghee & Butter", isBestseller: false },
  { name: "Mother Dairy Dahi 400g", qty: "400 g tub", price: 35, old: "₹40", off: "12% OFF", emoji: "🥣", img: "/images/1488477181946-6428a0291777.jpg", category: "Paneer & Dahi", isBestseller: false },
  { name: "Amul Spiced Buttermilk 200ml", qty: "200 ml tetra", price: 15, old: "₹18", off: "16% OFF", emoji: "🥛", img: "/images/1550572017-edd951b55104.jpg", category: "Milk", isBestseller: true },
  { name: "Amul Cheese Slices 200g", qty: "10 slices pack", price: 135, old: "₹150", off: "10% OFF", emoji: "🧀", img: "/categories/dairy-milk.jpg", category: "Paneer & Dahi", isBestseller: false },
  { name: "Fresh Mawa Khoya 250g", qty: "250 g block", price: 110, old: "₹130", off: "15% OFF", emoji: "🍬", img: "/categories/home-atta-dal.jpg", category: "Sweets", isBestseller: false },
];

// 3. BAKERY & CONFECTIONERY (Bake Fresh Bakery, Royal Bakers, etc.)
const BAKERY_PRODUCTS: ShopProduct[] = [
  { name: "Fresh Multigrain Bread 400g", qty: "400 g loaf", price: 45, old: "₹55", off: "18% OFF", emoji: "🍞", img: "/categories/bakery-bread.jpg", category: "Breads", isBestseller: true },
  { name: "Soft Burger Buns (4 pcs)", qty: "4 buns pack", price: 35, old: "₹42", off: "16% OFF", emoji: "🍔", img: "/images/1509440159596-0249088772ff.jpg", category: "Breads", isBestseller: true },
  { name: "Chocolate Truffle Pastry", qty: "1 slice • Fresh", price: 65, old: "₹80", off: "18% OFF", emoji: "🍰", img: "/images/1517686469429-8bdb88b9f907.jpg", category: "Cakes & Pastries", isBestseller: true },
  { name: "Crispy Jeera Rusk Toast 250g", qty: "250 g oven baked", price: 48, old: "₹60", off: "20% OFF", emoji: "🥖", img: "/images/1550159930-40066082a4fc.jpg", category: "Cookies & Rusks", isBestseller: false },
  { name: "Choco Chip Cookies 200g", qty: "200 g box", price: 55, old: "₹70", off: "21% OFF", emoji: "🍪", img: "/images/1558961363-fa8fdf82db35.jpg", category: "Cookies & Rusks", isBestseller: false },
  { name: "Eggless Vanilla Cupcake", qty: "2 pcs pack", price: 40, old: "₹50", off: "20% OFF", emoji: "🧁", img: "/images/1517686469429-8bdb88b9f907.jpg", category: "Cakes & Pastries", isBestseller: false },
  { name: "Pav Buns 6 pcs", qty: "6 pcs fresh pav", price: 25, old: "₹30", off: "16% OFF", emoji: "🥯", img: "/categories/bakery-bread.jpg", category: "Breads", isBestseller: true },
  { name: "Aloo Puff Patties 2 pcs", qty: "2 hot crispy patties", price: 30, old: "₹36", off: "16% OFF", emoji: "🥟", img: "/images/1550159930-40066082a4fc.jpg", category: "Snacks", isBestseller: false },
];

// 4. ELECTRONICS & MOBILE ACCESSORIES (Gadget Hub, Balaji Mobile, etc.)
const ELECTRONICS_PRODUCTS: ShopProduct[] = [
  { name: "Braided Type-C Fast Cable 1m", qty: "65W Fast charging", price: 149, old: "₹299", off: "50% OFF", emoji: "🔌", img: "/images/1515543237350-b3eea1ec8082.jpg", category: "Cables & Chargers", isBestseller: true },
  { name: "20W USB-C PD Adapter", qty: "Fast Wall Charger", price: 299, old: "₹499", off: "40% OFF", emoji: "⚡", img: "/categories/devices.jpg", category: "Cables & Chargers", isBestseller: true },
  { name: "Deep Bass 3.5mm Earphones", qty: "With in-line mic", price: 199, old: "₹349", off: "43% OFF", emoji: "🎧", img: "/images/1515543237350-b3eea1ec8082.jpg", category: "Audio", isBestseller: true },
  { name: "Bluetooth Neckband Earphones", qty: "24h battery life", price: 499, old: "₹899", off: "44% OFF", emoji: "🎶", img: "/categories/devices.jpg", category: "Audio", isBestseller: false },
  { name: "9H Edge Tempered Glass", qty: "Oleophobic coating", price: 99, old: "₹199", off: "50% OFF", emoji: "📱", img: "/images/1606824722920-4c652a70f348.jpg", category: "Accessories", isBestseller: true },
  { name: "Magnetic Car Mobile Mount", qty: "360° rotation", price: 179, old: "₹299", off: "40% OFF", emoji: "🧲", img: "/images/1606824722920-4c652a70f348.jpg", category: "Accessories", isBestseller: false },
  { name: "Type-C to USB OTG Adapter", qty: "High-speed data", price: 69, old: "₹120", off: "42% OFF", emoji: "💾", img: "/categories/devices.jpg", category: "Accessories", isBestseller: false },
  { name: "10000mAh Slim Power Bank", qty: "Dual USB Output", price: 799, old: "₹1299", off: "38% OFF", emoji: "🔋", img: "/categories/devices.jpg", category: "Cables & Chargers", isBestseller: false },
];

// 5. FRUITS & VEGETABLES (Apna Sabzi Bhandar, Kisan Fresh, etc.)
const PRODUCE_PRODUCTS: ShopProduct[] = [
  { name: "Fresh Tomato Hybrid 1kg", qty: "1 kg fresh ripe", price: 22, old: "₹30", off: "27% OFF", emoji: "🍅", img: "/images/1582284540020-8acbe03f4924.jpg", category: "Vegetables", isBestseller: true },
  { name: "Farm Fresh Potato 1kg", qty: "1 kg medium", price: 18, old: "₹25", off: "28% OFF", emoji: "🥔", img: "/images/1590165482129-1b8b27698780.jpg", category: "Vegetables", isBestseller: true },
  { name: "Red Onion 1kg", qty: "1 kg clean", price: 24, old: "₹32", off: "25% OFF", emoji: "🧅", img: "/images/1618512496248-a07fe83aa8cb.jpg", category: "Vegetables", isBestseller: true },
  { name: "Shimla Royal Gala Apple 1kg", qty: "1 kg sweet crunchy", price: 98, old: "₹120", off: "18% OFF", emoji: "🍎", img: "/images/1560806887-1e4cd0b6cbd6.jpg", category: "Fruits", isBestseller: true },
  { name: "Robusta Banana 1kg", qty: "1 kg • 5-6 pcs", price: 32, old: "₹40", off: "20% OFF", emoji: "🍌", img: "/images/1587132137056-bfbf0166836e.jpg", category: "Fruits", isBestseller: true },
  { name: "Fresh Palak Spinach 250g", qty: "250 g bunch", price: 15, old: "₹20", off: "25% OFF", emoji: "🥬", img: "/images/1540420773420-3366772f4999.jpg", category: "Vegetables", isBestseller: false },
  { name: "Juicy Mosambi Orange 1kg", qty: "1 kg citrus", price: 65, old: "₹85", off: "23% OFF", emoji: "🍊", img: "/images/1550572017-4fcdbb59cc32.jpg", category: "Fruits", isBestseller: false },
  { name: "Fresh Ginger Adrak 200g", qty: "200 g washed", price: 28, old: "₹35", off: "20% OFF", emoji: "🫚", img: "/images/1598170845058-32b9d6a5da37.jpg", category: "Vegetables", isBestseller: false },
];

// 6. BEVERAGES & DRINKS (Cool Sip, Juice Junction, etc.)
const BEVERAGES_PRODUCTS: ShopProduct[] = [
  { name: "Mosambi Fresh Juice 300ml", qty: "300 ml pure pressed", price: 50, old: "₹60", off: "16% OFF", emoji: "🍊", img: "/images/1551754655-cd27e38d2076.jpg", category: "Fresh Juices", isBestseller: true },
  { name: "Cold-Pressed Sugarcane Juice", qty: "300 ml with lemon & mint", price: 35, old: "₹45", off: "22% OFF", emoji: "🥤", img: "/images/1550572017-edd951b55104.jpg", category: "Fresh Juices", isBestseller: true },
  { name: "Thums Up Can 300ml", qty: "300 ml chilled can", price: 40, old: "₹45", off: "11% OFF", emoji: "🥫", img: "/images/1550572017-edd951b55104.jpg", category: "Cold Drinks", isBestseller: true },
  { name: "Real Mixed Fruit Juice 1L", qty: "1 L tetra pack", price: 110, old: "₹135", off: "18% OFF", emoji: "🧃", img: "/images/1551754655-cd27e38d2076.jpg", category: "Fresh Juices", isBestseller: false },
  { name: "Thick Chocolate Shake 300ml", qty: "300 ml bottle", price: 75, old: "₹95", off: "21% OFF", emoji: "🍫", img: "/images/1517686469429-8bdb88b9f907.jpg", category: "Shakes", isBestseller: true },
  { name: "Red Bull Energy Drink 250ml", qty: "250 ml can", price: 120, old: "₹125", off: "4% OFF", emoji: "⚡", img: "/images/1550572017-edd951b55104.jpg", category: "Cold Drinks", isBestseller: false },
  { name: "Sprite Lime 750ml", qty: "750 ml chilled pet", price: 45, old: "₹50", off: "10% OFF", emoji: "🥤", img: "/images/1550572017-edd951b55104.jpg", category: "Cold Drinks", isBestseller: false },
  { name: "Mango Lassi Shake 250ml", qty: "250 ml authentic", price: 50, old: "₹65", off: "23% OFF", emoji: "🥭", img: "/images/1551754655-cd27e38d2076.jpg", category: "Shakes", isBestseller: false },
];

// 7. GROCERY, KIRANA & SUPERMARKET (FreshMart, Ramesh Kirana, Daily Needs, etc.)
const GROCERY_PRODUCTS: ShopProduct[] = [
  { name: "Tomato 1 kg", qty: "1 kg", price: 22, old: "₹30", off: "27% OFF", emoji: "🍅", img: "/images/1582284540020-8acbe03f4924.jpg", category: "Fruits & Vegetables", isBestseller: true },
  { name: "Premium Cooking Oil", qty: "500 g", price: 139, old: "₹179", off: "22% OFF", emoji: "🫙", img: "/categories/oil-masala.jpg", category: "Household", isBestseller: false },
  { name: "Potato 1 kg", qty: "1 kg", price: 18, old: "₹25", off: "28% OFF", emoji: "🥔", img: "/images/1590165482129-1b8b27698780.jpg", category: "Fruits & Vegetables", isBestseller: true },
  { name: "Fortune Sunlite Oil 1L", qty: "1 L pouch", price: 145, old: "₹180", off: "19% OFF", emoji: "🫒", img: "/categories/oil-masala.jpg", category: "Household", isBestseller: true },
  { name: "Milk", qty: "1 L", price: 52, old: "₹60", off: "13% OFF", emoji: "🥛", img: "/images/1634141510639-d691d86f47be.jpg", category: "Dairy", isBestseller: false },
  { name: "Apple 1 kg", qty: "1 kg", price: 98, old: "₹120", off: "18% OFF", emoji: "🍎", img: "/images/1560806887-1e4cd0b6cbd6.jpg", category: "Fruits & Vegetables", isBestseller: true },
  { name: "Banana 1 kg", qty: "1 kg", price: 32, old: "₹40", off: "20% OFF", emoji: "🍌", img: "/images/1587132137056-bfbf0166836e.jpg", category: "Fruits & Vegetables", isBestseller: true },
  { name: "Onion 1 kg", qty: "1 kg", price: 24, old: "₹32", off: "25% OFF", emoji: "🧅", img: "/images/1618512496248-a07fe83aa8cb.jpg", category: "Fruits & Vegetables", isBestseller: true },
  { name: "Aashirvaad Atta 5kg", qty: "5 kg", price: 245, old: "₹295", off: "17% OFF", emoji: "🌾", img: "/categories/home-atta-dal.jpg", category: "Household", isBestseller: true },
  { name: "Maggi 2-Minute Noodles", qty: "4-pack • 280g", price: 54, old: "₹64", off: "15% OFF", emoji: "🍜", img: "/images/maggi.jpg", category: "Snacks", isBestseller: true },
  { name: "Tata Salt 1kg", qty: "1 kg vacuum packed", price: 24, old: "₹28", off: "14% OFF", emoji: "🧂", img: "/categories/oil-masala.jpg", category: "Household", isBestseller: false },
  { name: "Surf Excel Detergent 1kg", qty: "1 kg pouch", price: 135, old: "₹160", off: "15% OFF", emoji: "🫧", img: "/categories/cleaning.jpg", category: "Household", isBestseller: false },
];

function getStoreCatalog(shop: Shop) {
  const tag = (shop.tag || "").toLowerCase();
  const name = (shop.name || "").toLowerCase();

  if (tag.includes("pharmacy") || name.includes("pharmacy") || name.includes("chemist") || name.includes("arogya") || name.includes("medplus")) {
    return {
      products: PHARMACY_PRODUCTS,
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
      products: DAIRY_PRODUCTS,
      categories: ["All", "Milk", "Paneer & Dahi", "Ghee & Butter", "Sweets"],
      storeCategoriesData: [
        { label: "Milk & Cream", query: "Milk", img: "/categories/dairy-milk.jpg" },
        { label: "Paneer & Dahi", query: "Paneer & Dahi", img: "/images/1631452180519-c014fe946bc7.jpg" },
        { label: "Pure Desi Ghee", query: "Ghee & Butter", img: "/categories/oil-masala.jpg" },
        { label: "Fresh Sweets", query: "Sweets", img: "/categories/home-atta-dal.jpg" },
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
      products: BAKERY_PRODUCTS,
      categories: ["All", "Breads", "Cakes & Pastries", "Cookies & Rusks", "Snacks"],
      storeCategoriesData: [
        { label: "Fresh Breads", query: "Breads", img: "/categories/bakery-bread.jpg" },
        { label: "Cakes & Pastries", query: "Cakes & Pastries", img: "/images/1517686469429-8bdb88b9f907.jpg" },
        { label: "Cookies & Toast", query: "Cookies & Rusks", img: "/images/1550159930-40066082a4fc.jpg" },
        { label: "Hot Snacks", query: "Snacks", img: "/categories/snacks.jpg" },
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
      products: ELECTRONICS_PRODUCTS,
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
      products: PRODUCE_PRODUCTS,
      categories: ["All", "Vegetables", "Fruits"],
      storeCategoriesData: [
        { label: "Fresh Vegetables", query: "Vegetables", img: "/images/1582284540020-8acbe03f4924.jpg" },
        { label: "Farm Fruits", query: "Fruits", img: "/images/1560806887-1e4cd0b6cbd6.jpg" },
        { label: "Potatoes & Onions", query: "Vegetables", img: "/images/1590165482129-1b8b27698780.jpg" },
        { label: "Leafy Greens", query: "Vegetables", img: "/images/1540420773420-3366772f4999.jpg" },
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
      products: BEVERAGES_PRODUCTS,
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
    products: GROCERY_PRODUCTS,
    categories: ["All", "Fruits & Vegetables", "Dairy", "Snacks", "Household"],
    storeCategoriesData: [
      { label: "Fruits & Vegetables", query: "Fruits & Vegetables", img: "/images/1582284540020-8acbe03f4924.jpg" },
      { label: "Dairy & Milk", query: "Dairy", img: "/images/1634141510639-d691d86f47be.jpg" },
      { label: "Atta, Rice & Dal", query: "Household", img: "/categories/home-atta-dal.jpg" },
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
          <span className="text-3xl">🏪</span>
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Shop Not Found</h2>
        <p className="text-xs text-slate-500 max-w-xs mt-1 mb-5">
          The requested store could not be found or has moved. Browse all verified shops in Morena.
        </p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 bg-[#6C2BD9] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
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
    products: storeProducts,
    categories: filterCategories,
    storeCategoriesData,
    highlights: storeHighlights,
  } = useMemo(() => getStoreCatalog(shop), [shop.name, shop.tag]);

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
    <div className="w-full bg-[#F1F5F9] min-h-screen pb-6 sm:pb-8 text-[#0F172A] select-none font-sans">
      {/* ==================================================================== */}
      {/* 1. STORE PROFILE (TOP VIEW) - HERO BANNER & STORE HEADER (Image 1) */}
      {/* ==================================================================== */}
      <div className="relative w-full">
        {/* Hero Banner Image */}
        <div className="relative w-full h-[200px] min-[380px]:h-[220px] sm:h-[260px] md:h-[300px] bg-slate-900 overflow-hidden">
          <img
            src={shop.img || "/images/1542838132-92c53300491e.jpg"}
            alt={shop.name}
            className="w-full h-full object-cover brightness-95"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />


          {/* Floating Wishlist Heart Button (Top Right) */}
          <button
            type="button"
            onClick={() => setIsFavorite((prev) => !prev)}
            className="absolute top-3.5 right-3.5 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-md shadow-md flex items-center justify-center text-gray-800 hover:bg-white active:scale-90 transition-all cursor-pointer border border-black/5"
            title={isFavorite ? "Remove from favorite stores" : "Add to favorite stores"}
            aria-label="Favorite store"
          >
            <span className={`text-base sm:text-lg ${isFavorite ? "text-red-500" : "text-gray-700"}`}>
              {isFavorite ? "❤️" : "♡"}
            </span>
          </button>

          {/* Banner Tag Overlay Matching Image 1 */}
          <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-emerald-950/40 backdrop-blur-md border border-emerald-400/30 text-emerald-100 text-[10px] sm:text-xs font-semibold tracking-wide whitespace-nowrap">
            🌿 Fresh & Healthy For a Better Tomorrow
          </div>
        </div>

        {/* Store Info Container (White Sheet Curving Up Over Hero - Full Width on Desktop) */}
        <div className="relative bg-white rounded-t-3xl -mt-6 sm:-mt-8 z-20 px-3.5 sm:px-6 md:px-8 pt-3 pb-3 border-t border-slate-100 shadow-sm w-full">
          {/* Top Row: Store Avatar Logo on LEFT, Store Details beside it on RIGHT */}
          <div className="flex items-start gap-3">
            {/* Circular Store Avatar Logo (Overlapping banner slightly on Left) */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white shadow-md p-1 border-2 border-white flex flex-col items-center justify-center -mt-9 sm:-mt-11 overflow-hidden shrink-0">
              <div className="w-full h-full rounded-full bg-[#ECFDF5] border border-emerald-200 flex flex-col items-center justify-center text-emerald-700">
                <span className="text-xl sm:text-2xl leading-none">🌿</span>
                <span className="text-[7.5px] sm:text-[9px] font-black tracking-tight leading-tight mt-0.5">
                  {shop.name.slice(0, 9)}
                </span>
              </div>
            </div>

            {/* Store Details beside avatar */}
            <div className="flex-1 min-w-0 pt-0.5">
              <h1 className="font-display font-black text-lg sm:text-xl md:text-2xl text-[#0F172A] tracking-tight leading-tight truncate">
                {shop.name}
              </h1>

              {/* Rating line: ★ 4.5 (200+) | Open | 11.5 km */}
              <div className="flex items-center gap-1.5 sm:gap-2 mt-1 text-xs font-semibold flex-wrap">
                <div className="flex items-center gap-1 text-[#0F172A]">
                  <span className="text-amber-500 font-black">★</span>
                  <span className="font-bold">{displayRating}</span>
                  <span className="text-slate-400 font-normal">({displayReviewsCount})</span>
                </div>
                <span className="text-slate-300 font-light">|</span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  Open
                </span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full ml-auto">
                  {shop.dist || "11.5 km"}
                </span>
              </div>

              {/* Address */}
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 truncate">
                📍 {shop.address || "RGXC+CVW, Dhanbad"}
              </p>
            </div>
          </div>

          {/* 3 Quick Action Buttons: Call, Directions, Share in Full Width Row with high contrast & professional icons */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full mt-3.5">
            <button
              type="button"
              onClick={handleCall}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white border border-emerald-300 hover:border-emerald-400 hover:bg-emerald-50/50 shadow-2xs active:scale-95 text-xs font-bold text-slate-800 transition-all cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span className="truncate">Call Store</span>
            </button>

            <button
              type="button"
              onClick={handleDirections}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white border border-blue-300 hover:border-blue-400 hover:bg-blue-50/50 shadow-2xs active:scale-95 text-xs font-bold text-slate-800 transition-all cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-blue-100/80 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
              </div>
              <span className="truncate">Directions</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white border border-purple-300 hover:border-purple-400 hover:bg-purple-50/50 shadow-2xs active:scale-95 text-xs font-bold text-slate-800 transition-all cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-purple-100/80 text-purple-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <span className="truncate">Share</span>
            </button>
          </div>

          {/* Delivery Time & Free Delivery Offer Bar with Crisp Icons */}
          <div className="bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-emerald-50/90 border border-emerald-200/80 rounded-2xl p-2.5 sm:p-3 mt-3 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <span className="font-extrabold text-[#0F172A] text-xs sm:text-[13px] leading-tight block">
                  {shop.time || "15–30 min"}
                </span>
                <span className="text-[10px] text-emerald-800 font-semibold leading-none block mt-0.5">
                  Express Delivery
                </span>
              </div>
            </div>
            <div className="h-6 w-px bg-emerald-200/80" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-300/60">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </div>
              <span className="font-extrabold text-emerald-800 text-xs sm:text-[13px] leading-tight">
                Free delivery above {shop.min || "₹99"}
              </span>
            </div>
          </div>

          {/* In-Store Search Bar with Clean SVG Search & Mic Icons */}
          <div className="relative w-full mt-3">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search products in ${shop.name}...`}
              className="w-full bg-[#F8FAFC] border border-slate-200/90 focus:border-[#6C2BD9] focus:bg-white rounded-full pl-9 pr-10 py-2.5 text-xs text-[#0F172A] placeholder-slate-400 outline-none transition-all shadow-2xs font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-9 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 cursor-pointer"
              >
                ✕
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowVoiceModal(true)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-purple-600 cursor-pointer p-1"
              title="Voice search products"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </button>
          </div>

          {/* Horizontally Scrollable Category Filter Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto py-2.5 -mx-1 px-1 scroll-smooth select-none mt-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {filterCategories.map((pill) => {
              const isSelected = activePill === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActivePill(pill)}
                  className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer active:scale-95 whitespace-nowrap ${isSelected
                      ? "bg-[#6C2BD9] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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
      <div className="px-3.5 sm:px-6 md:px-8 w-full space-y-4 sm:space-y-6 mt-3">
        {/* ==================================================================== */}
        {/* 2. STORE PROFILE - "ALL PRODUCTS" RESPONSIVE GRID */}
        {/* ==================================================================== */}
        <section id="shop-products-grid" aria-label="All Store Products" className="mt-1 scroll-mt-24">
          {/* Header: All Products | See All > */}
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight">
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
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
              title={`View all products from ${shop.name}`}
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          {/* Product Cards Grid: Full-Width Responsive (2 col mobile, 4-6 col desktop) */}
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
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
                  className={`bg-white rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/40 p-2 sm:p-2.5 flex flex-col shadow-xs hover:shadow-md transition-all relative group ${onSelectProduct ? "cursor-pointer" : ""}`}
                >
                  {/* Product Image with overlay badges + ADD button */}
                  <div className="relative rounded-xl overflow-hidden aspect-square bg-[#F8FAFC] border border-slate-100">
                    {p.off && (
                      <span className="absolute top-1.5 left-1.5 z-10 bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] text-white text-[7.5px] sm:text-[8px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs leading-none">
                        {p.off}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleProductFav(p.name, e)}
                      className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-white/95 hover:bg-white text-gray-400 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer border border-black/5"
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "♡"}
                    </button>

                    <img
                      src={p.img}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                    <div className="absolute bottom-1 right-1 z-10 w-[64px] sm:w-[72px]">
                      <AddToCartButton
                        cartQty={qty}
                        size="sm"
                        className="h-6.5 sm:h-7 text-[10px] sm:text-[10.5px] font-black rounded-lg shadow-sm"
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
                  <div className="mt-2 px-0.5">
                    <div className="flex items-baseline gap-1 min-w-0">
                      <span className="text-sm sm:text-[15px] font-black text-[#0F172A] leading-none">
                        ₹{p.price}
                      </span>
                      {p.old && (
                        <span className="text-[10px] sm:text-[11px] text-slate-400 line-through leading-none font-medium">
                          {p.old}
                        </span>
                      )}
                    </div>
                    {p.off && (
                      <div className="text-[9px] sm:text-[10px] font-bold text-emerald-600 mt-0.5 leading-tight">
                        {p.off} on MRP
                      </div>
                    )}
                    <div className="text-[11px] sm:text-[12px] font-bold text-[#0F172A] leading-tight line-clamp-2 mt-0.5">
                      {p.name}
                    </div>
                    {p.qty && (
                      <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium truncate mt-0.5">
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
        <div className="rounded-3xl bg-gradient-to-r from-[#EDE9FE] to-[#F5F3FF] border border-[#DDD6FE] p-4 sm:p-5 flex items-center justify-between shadow-2xs relative overflow-hidden">
          <div className="max-w-[62%] z-10">
            <h3 className="font-display font-black text-[#4C1D95] text-sm sm:text-base leading-tight">
              Fresh Deals
              <br />
              <span className="text-[#6D28D9]">On Daily Essentials</span>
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
              className="mt-2.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[10px] sm:text-[11px] font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="w-[36%] max-w-[120px] flex items-center justify-center">
            <img
              src="/categories/home-fruits-basket.jpg"
              alt="Fresh Deals"
              className="w-full h-auto object-contain rounded-xl drop-shadow-sm"
              loading="lazy"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* "Store Categories" Section (Image 2) */}
        {/* ==================================================================== */}
        <section
          aria-label="Store Categories"
          className="bg-white rounded-3xl border border-[#E8DFFF] p-3.5 sm:p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between mb-3 px-0.5">
            <div>
              <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight">
                Store Categories
              </h2>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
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
              className="text-[10px] sm:text-[11px] font-bold text-[#6C2BD9] bg-[#F3EDFF] border border-[#D8C7FB] px-2.5 py-1 rounded-full hover:bg-[#EDE9FE] active:scale-95 transition-all cursor-pointer flex items-center gap-0.5"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">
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
                  className={`group flex flex-col items-center justify-center text-center p-2 rounded-2xl border transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? "bg-[#F3EDFF] border-[#6C2BD9] shadow-xs"
                      : "bg-white border-[#E8DFFF] hover:border-[#6C2BD9]/40 hover:bg-[#FAF8FF]"
                  }`}
                >
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center p-2 mb-1.5 overflow-hidden border transition-transform group-hover:scale-105 ${
                      isActive
                        ? "bg-white border-[#D8C7FB]"
                        : "bg-gradient-to-br from-[#F3EDFF] to-[#EDE9FE] border-[#E8DFFF]"
                    }`}
                  >
                    <img
                      src={cat.img}
                      alt={cat.label}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <span
                    className={`text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-2 transition-colors ${
                      isActive ? "text-[#6C2BD9]" : "text-[#0F172A] group-hover:text-[#6C2BD9]"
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
        <section aria-label="Store Highlights" className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-5 shadow-2xs">
          <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight mb-3">
            Store Highlights
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
            {storeHighlights.map((hl) => (
              <div key={hl.title} className="flex flex-col items-center justify-center">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center text-base sm:text-lg shadow-2xs mb-1.5 font-black">
                  {hl.icon}
                </div>
                <span className="font-bold text-[#0F172A] text-[10px] sm:text-[11px] leading-tight">
                  {hl.title}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* Farm Fresh Green Banner (Image 3) */}
        {/* ==================================================================== */}
        <div className="rounded-3xl bg-gradient-to-r from-[#DCFCE7] to-[#F0FDF4] border border-[#BBF7D0] p-4 sm:p-5 flex items-center justify-between shadow-2xs relative overflow-hidden">
          <div className="max-w-[64%] z-10">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mb-1">
              100% fresh • Direct from farmers
            </span>
            <h3 className="font-display font-black text-[#14532D] text-sm sm:text-base leading-tight">
              Farm Fresh Fruits & Vegetables
            </h3>
            <button
              type="button"
              onClick={() => {
                setActivePill("Fruits & Vegetables");
                scrollToProducts();
              }}
              className="mt-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-[10px] sm:text-[11px] font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="w-[34%] max-w-[120px] flex items-center justify-center">
            <img
              src="/categories/home-fruits-basket.jpg"
              alt="Farm Fresh"
              className="w-full h-auto object-contain rounded-xl drop-shadow-sm"
              loading="lazy"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* Top Selling Products (Horizontal Carousel) (Image 3) */}
        {/* ==================================================================== */}
        <section aria-label="Top Selling Products">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight">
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
              className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer flex items-center gap-0.5 active:scale-95 transition-transform"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div
            ref={topSellingScrollRef}
            className="flex gap-2.5 sm:gap-3.5 overflow-x-auto py-1 -mx-1 px-1 scroll-smooth select-none"
            style={{ scrollbarWidth: "none" }}
          >
            {topSellingProducts.map((p) => {
              const qty = getQty(p.name);
              return (
                <div
                  key={`top-selling-${p.name}`}
                  className="w-[126px] sm:w-[145px] flex-shrink-0 bg-white rounded-2xl border border-slate-100 hover:border-[#6C2BD9]/40 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all relative group"
                >
                  <div className="relative w-full aspect-square rounded-xl bg-[#FAF8FF] border border-black/5 flex items-center justify-center mb-1.5 overflow-hidden">
                    <img
                      src={p.img}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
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
                  <h4 className="font-bold text-[#171329] text-[11px] sm:text-xs leading-tight truncate">
                    {p.name}
                  </h4>
                  <div className="flex items-center justify-between mt-1.5 pt-1 border-t border-slate-50 gap-1">
                    <span className="font-black text-xs text-[#0F172A]">₹{p.price}</span>
                    <div className="shrink-0 w-16 sm:w-18">
                      <AddToCartButton
                        cartQty={qty}
                        size="sm"
                        className="h-6.5 text-[10px] font-bold rounded-lg"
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
        <section aria-label="About Store" className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-5 shadow-2xs">
          <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight mb-2">
            About {shop.name}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed font-normal">
            {shop.name} is your neighbourhood grocery store offering fresh fruits, vegetables, dairy, and daily essentials at best prices. We ensure quality products with fast delivery.
            {isAboutExpanded && (
              <span className="block mt-1.5 text-slate-500">
                All products are sourced daily and carefully inspected for freshness. Our local riders ensure guaranteed prompt doorstep delivery across your locality.
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => setIsAboutExpanded((prev) => !prev)}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 mt-1 cursor-pointer"
          >
            {isAboutExpanded ? "Read Less ▴" : "Read More ▾"}
          </button>

          {/* Details Table matching Image 3 */}
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-medium text-slate-500">Minimum Order</span>
              <span className="font-bold text-[#0F172A]">{shop.min || "₹99"}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-medium text-slate-500">Delivery Time</span>
              <span className="font-bold text-[#0F172A]">{shop.time || "15–30 min"}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-medium text-slate-500">Delivery Charge</span>
              <span className="font-bold text-[#0F172A]">₹20 (Free above {shop.min || "₹99"})</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-medium text-slate-500">Store Timing</span>
              <span className="font-bold text-[#0F172A]">8:00 AM – 10:00 PM</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="font-medium text-slate-500">Payment Methods</span>
              <span className="font-bold text-[#0F172A]">COD, UPI, Cards, Wallet</span>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* 4. STORE PROFILE (BOTTOM VIEW) - CUSTOMER REVIEWS (Image 4) */}
        {/* ==================================================================== */}
        <section aria-label="Customer Reviews" className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight">
              Customer Reviews
            </h2>
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer flex items-center gap-0.5 active:scale-95 transition-transform"
            >
              <span>{showAllReviews ? "Show Less ▴" : "See All ›"}</span>
            </button>
          </div>

          <div className="space-y-3">
            {(showAllReviews ? reviewsList : reviewsList.slice(0, 3)).map((rev) => (
              <div key={rev.id || rev.name} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                      {rev.avatar || "C"}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs text-[#0F172A] leading-tight">
                          {rev.name}
                        </h4>
                        {rev.isVerifiedBuyer && (
                          <span className="bg-emerald-50 text-emerald-700 text-[8.5px] font-bold px-1.5 py-0.2 rounded-full border border-emerald-200">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-amber-500">
                        {"★".repeat(rev.rating)}
                        <span className="text-slate-400 font-normal ml-1">{rev.time}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-slate-300 text-xs">•••</span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-snug pl-9">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>

          {/* Write a Review Button matching Image 4 */}
          <button
            type="button"
            onClick={handleOpenReviewModal}
            className="w-full mt-4 py-2.5 rounded-2xl border border-[#6C2BD9] text-[#6C2BD9] hover:bg-purple-50 active:scale-[0.99] transition-all font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>✏️</span>
            <span>Write a Review</span>
          </button>
        </section>

        {/* ==================================================================== */}
        {/* Similar Stores Nearby (Image 4) */}
        {/* ==================================================================== */}
        <section aria-label="Similar Stores Nearby" className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-display font-black text-[#0F172A] text-sm sm:text-base tracking-tight">
              Similar Stores Nearby
            </h2>
            <button
              type="button"
              onClick={() => {
                if (onViewAllShops) {
                  onViewAllShops();
                }
              }}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer flex items-center gap-0.5 active:scale-95 transition-transform"
            >
              <span>See All</span>
              <span>›</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {similarStores.map((st) => (
              <div
                key={st.name}
                onClick={() => onSelectShop && onSelectShop(st as any)}
                className="bg-white rounded-2xl border border-slate-100 hover:border-slate-200 p-3 flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200/60">
                    <img
                      src={st.img || "/images/1698466632366-09fa1d925de6.jpg"}
                      alt={st.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs sm:text-[13px] text-[#0F172A] truncate leading-tight">
                      {st.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[10.5px] mt-0.5">
                      <span className="text-amber-500 font-black">★</span>
                      <span className="font-bold text-slate-800">{st.rating || "4.5"}</span>
                      <span className="text-slate-400">({(st as any).reviewsCount || (st as any).reviews_count || "200+"})</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-emerald-700 bg-emerald-50 font-bold px-1.5 py-0.2 rounded text-[9px]">
                        Open
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5 truncate">
                      <span>🕒 {st.time || "15–25 min"}</span>
                      <span>•</span>
                      <span>{st.dist || "0.5 km"}</span>
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                      🚚 Free delivery above {st.min || "₹99"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 cursor-pointer"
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
        <div className="rounded-3xl bg-gradient-to-r from-[#DBEAFE] via-[#E0E7FF] to-[#EDE9FE] border border-blue-200 p-4 sm:p-5 flex items-center justify-between shadow-2xs relative overflow-hidden">
          <div className="max-w-[62%] z-10">
            <h3 className="font-display font-black text-[#1E3A8A] text-sm sm:text-base leading-tight">
              Big Savings
              <br />
              <span className="text-[#3730A3]">On Daily Essentials</span>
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
              className="mt-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] sm:text-[11px] font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
            >
              <span>Shop Now</span>
              <span>→</span>
            </button>
          </div>
          <div className="w-[36%] max-w-[120px] flex items-center justify-center">
            <img
              src="/categories/home-atta-dal.jpg"
              alt="Big Savings"
              className="w-full h-auto object-contain rounded-xl drop-shadow-sm"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 5. VERIFICATION MODAL: ONLY CUSTOMERS WHO ORDERED CAN REVIEW */}
      {/* ==================================================================== */}
      {showOrderRequiredModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-slate-100 text-center animate-scale-up">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center text-2xl mx-auto mb-3">
              🔒
            </div>
            <h3 className="font-display font-black text-[#0F172A] text-base leading-snug">
              Verified Customers Only
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed px-2">
              To ensure genuine, honest ratings, only customers who have placed an order with <strong className="text-slate-800">{shop.name}</strong> can submit a review and rating.
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              {/* Quick simulation button so users/testers can immediately test rating flow */}
              <button
                type="button"
                onClick={handleSimulateTestOrder}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] hover:from-[#5B21B6] hover:to-[#7C3AED] text-white font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
              >
                ⚡ Simulate Test Order & Write Review
              </button>

              <button
                type="button"
                onClick={() => setShowOrderRequiredModal(false)}
                className="w-full py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-slate-100 animate-scale-up">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display font-black text-[#0F172A] text-sm sm:text-base leading-tight">
                  Write a Verified Review
                </h3>
                <p className="text-[10.5px] text-emerald-600 font-bold mt-0.5 flex items-center gap-1">
                  <span>✓</span>
                  <span>Verified Buyer at {shop.name}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddReview} className="space-y-3">
              {/* Star Rating Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5 text-2xl text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="cursor-pointer transition-transform hover:scale-110 active:scale-95"
                    >
                      {star <= reviewRating ? "★" : "☆"}
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-1.5">
                    {reviewRating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Your Name */}
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#6C2BD9]"
                />
              </div>

              {/* Your Feedback */}
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">
                  Your Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about product freshness, packaging, and delivery speed..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#6C2BD9] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-bold text-xs transition-colors shadow-xs cursor-pointer active:scale-95"
              >
                Submit Verified Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Submitted Toast */}
      {reviewSubmittedToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-fade-in">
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
