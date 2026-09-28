import React, { useState, useMemo, useRef, useEffect } from "react";
import type { CartItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import AddToCartButton from "./AddToCartButton";
import DeliveryStatusBanner from "./DeliveryStatusBanner";

export type ShopPageProps = {
  shop: Shop | null;
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack?: () => void;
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
// RICH, COMPREHENSIVE PRODUCT CATALOG FOR EACH SHOP (30+ products per shop)
// ============================================================================
const CATALOG_BY_SHOP: Record<string, ShopProduct[]> = {
  "Bhanu Kirana & Daily Needs": [
    {
      name: "Aashirvaad Shudh Chakki Atta 5kg",
      qty: "5 kg",
      price: 245,
      old: "₹275",
      off: "11% OFF",
      emoji: "🌾",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },
    {
      name: "Amul Taaza Homogenised Toned Milk 1L",
      qty: "1 L",
      price: 72,
      old: "₹75",
      off: "4% OFF",
      emoji: "🥛",
      img: "/images/1542838132-92c53300491e.jpg",
      category: "Dairy & Eggs",
      isBestseller: true,
    },
    {
      name: "Fortune Sunlite Refined Sunflower Oil 1L",
      qty: "1 L",
      price: 145,
      old: "₹165",
      off: "12% OFF",
      emoji: "🫙",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },
    {
      name: "Tata Salt Vacuum Evaporated 1kg",
      qty: "1 kg",
      price: 28,
      old: "₹30",
      off: "7% OFF",
      emoji: "🧂",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Daily Essentials",
      isBestseller: true,
    },
    {
      name: "Maggi 2-Minute Masala Noodles 4-Pack",
      qty: "280 g (4x70g)",
      price: 56,
      old: "₹60",
      off: "7% OFF",
      emoji: "🍜",
      img: "/images/1542838132-92c53300491e.jpg",
      category: "Snacks",
      isBestseller: true,
    },
    {
      name: "Parle-G Gold Biscuits 1kg",
      qty: "1 kg",
      price: 115,
      old: "₹130",
      off: "12% OFF",
      emoji: "🍪",
      img: "/images/1542838132-92c53300491e.jpg",
      category: "Snacks",
      isBestseller: true,
    },
    {
      name: "Surf Excel Easy Wash Detergent Powder 1kg",
      qty: "1 kg",
      price: 135,
      old: "₹150",
      off: "10% OFF",
      emoji: "🧺",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Daily Essentials",
      isBestseller: true,
    },
    {
      name: "Dettol Original Bathing Soap Bar (3x125g)",
      qty: "3 x 125g",
      price: 148,
      old: "₹165",
      off: "10% OFF",
      emoji: "🧼",
      img: "/images/1542838132-92c53300491e.jpg",
      category: "Daily Essentials",
      isBestseller: true,
    },
    {
      name: "Taj Mahal Tea 500g",
      qty: "500 g",
      price: 310,
      old: "₹350",
      off: "11% OFF",
      emoji: "☕",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Beverages",
      isBestseller: true,
    },
    {
      name: "MDH Garam Masala 100g",
      qty: "100 g",
      price: 92,
      old: "₹102",
      off: "10% OFF",
      emoji: "🌶️",
      img: "/images/1604719312566-8912e9227c6a.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },
  ],
  "Fresh Bazaar": [
    // Top Deals & Bestsellers (4 items matching user screenshot 1:1)
    {
      name: "Spinach 500g",
      qty: "500g fresh bunch",
      price: 24,
      old: "₹30",
      off: "20% OFF",
      emoji: "🥬",
      img: "/images/1576045057995-568f588f82fb.jpg",
      category: "Vegetables",
      isBestseller: true,
    },
    {
      name: "Tomato 1kg",
      qty: "1 kg ripe red",
      price: 32,
      old: "₹40",
      off: "15% OFF",
      emoji: "🍅",
      img: "/images/1582284540020-8acbe03f4924.jpg",
      category: "Vegetables",
      isBestseller: true,
    },
    {
      name: "Potato 1kg",
      qty: "1 kg fresh",
      price: 28,
      old: "₹31",
      off: "10% OFF",
      emoji: "🥔",
      img: "/images/1590165482129-1b8b27698780.jpg",
      category: "Vegetables",
      isBestseller: true,
    },
    {
      name: "Onion 1kg",
      qty: "1 kg premium",
      price: 30,
      old: "₹38",
      off: "20% OFF",
      emoji: "🧅",
      img: "/images/1618512496248-a07fe83aa8cb.jpg",
      category: "Vegetables",
      isBestseller: true,
    },

    // All Products Catalog (matching screenshot bottom row & extensive list)
    {
      name: "Carrot 500g",
      qty: "500g sweet crunchy",
      price: 26,
      old: "₹32",
      off: "18% OFF",
      emoji: "🥕",
      img: "/images/1598170845058-32b9d6a5da37.jpg",
      category: "Vegetables",
    },
    {
      name: "Cucumber 1kg",
      qty: "1 kg crisp green",
      price: 22,
      old: "₹28",
      off: "20% OFF",
      emoji: "🥒",
      img: "/images/1590080875515-8a3a8dc5735e.jpg",
      category: "Vegetables",
    },
    {
      name: "Capsicum 500g",
      qty: "500g bell pepper",
      price: 34,
      old: "₹40",
      off: "15% OFF",
      emoji: "🫑",
      img: "/images/1589985270826-4b7bb135bc9d.jpg",
      category: "Vegetables",
    },
    {
      name: "Cauliflower 1pc",
      qty: "1 pc fresh harvest",
      price: 34,
      old: "₹45",
      off: "24% OFF",
      emoji: "🥦",
      img: "/images/1568584711075-3d021a7c3ca3.jpg",
      category: "Vegetables",
    },
    {
      name: "Green Peas 500g",
      qty: "500g sweet pods",
      price: 45,
      old: "₹60",
      off: "25% OFF",
      emoji: "🫛",
      img: "/images/1587486913049-53fc88980cfc.jpg",
      category: "Vegetables",
    },
    {
      name: "Ginger 200g",
      qty: "200g fresh adrak",
      price: 28,
      old: "₹38",
      off: "26% OFF",
      emoji: "🫚",
      img: "/images/1615485500704-8e990f9900f7.jpg",
      category: "Vegetables",
    },
    {
      name: "Garlic 200g",
      qty: "200g desi lahsun",
      price: 35,
      old: "₹48",
      off: "27% OFF",
      emoji: "🧄",
      img: "/images/1615485290382-441e4d049cb5.jpg",
      category: "Vegetables",
    },
    {
      name: "Lemon 250g",
      qty: "250g juicy yellow",
      price: 30,
      old: "₹40",
      off: "25% OFF",
      emoji: "🍋",
      img: "/images/1534432182912-63863115e106.jpg",
      category: "Vegetables",
    },
    {
      name: "Green Chilli 200g",
      qty: "200g spicy hari mirch",
      price: 20,
      old: "₹25",
      off: "20% OFF",
      emoji: "🌶️",
      img: "/images/1585565804112-f201f68c48b4.jpg",
      category: "Vegetables",
    },
    {
      name: "Coriander 100g",
      qty: "100g aromatic bunch",
      price: 15,
      old: "₹20",
      off: "25% OFF",
      emoji: "🌿",
      img: "/images/1584285405429-136bf988919c.jpg",
      category: "Vegetables",
    },
    {
      name: "Red Apple 1kg",
      qty: "1 kg royal gala",
      price: 120,
      old: "₹160",
      off: "25% OFF",
      emoji: "🍎",
      img: "/images/1630563451961-ac2ff27616ab.jpg",
      category: "Fruits",
    },
    {
      name: "Banana (1 Dozen)",
      qty: "1 Dozen ripe yellow",
      price: 64,
      old: "₹85",
      off: "25% OFF",
      emoji: "🍌",
      img: "/images/1587132137056-bfbf0166836e.jpg",
      category: "Fruits",
    },
    {
      name: "Sweet Mango 1kg",
      qty: "1 kg safeda mango",
      price: 72,
      old: "₹90",
      off: "20% OFF",
      emoji: "🥭",
      img: "/images/1553279768-865429fa0078.jpg",
      category: "Fruits",
    },
    {
      name: "Watermelon 1pc",
      qty: "1 pc sweet red flesh",
      price: 45,
      old: "₹60",
      off: "25% OFF",
      emoji: "🍉",
      img: "/images/1587049352846-4a222e784d38.jpg",
      category: "Fruits",
    },
    {
      name: "Pomegranate 1kg",
      qty: "1 kg ruby pearls",
      price: 140,
      old: "₹180",
      off: "22% OFF",
      emoji: "🍎",
      img: "/images/1550572017-edd951b55104.jpg",
      category: "Fruits",
    },
    {
      name: "Orange 1kg",
      qty: "1 kg nagpur sweet",
      price: 68,
      old: "₹90",
      off: "24% OFF",
      emoji: "🍊",
      img: "/images/1550572017-4fcdbb59cc32.jpg",
      category: "Fruits",
    },
    {
      name: "Grapes 500g",
      qty: "500g seedless green",
      price: 70,
      old: "₹85",
      off: "18% OFF",
      emoji: "🍇",
      img: "/images/1537640538966-79f369143f8f.jpg",
      category: "Fruits",
    },
    {
      name: "Papaya 1kg",
      qty: "1 kg ripe sweet",
      price: 45,
      old: "₹60",
      off: "25% OFF",
      emoji: "🥭",
      img: "/images/1517686469429-8bdb88b9f907.jpg",
      category: "Fruits",
    },
    {
      name: "Amul Fresh Milk 1L",
      qty: "1 L pasteurized pouch",
      price: 64,
      old: "₹70",
      off: "8% OFF",
      emoji: "🥛",
      img: "/images/1634141510639-d691d86f47be.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Farm Eggs (6 pcs)",
      qty: "6 pcs protein pack",
      price: 36,
      old: "₹46",
      off: "22% OFF",
      emoji: "🥚",
      img: "/images/1582722872445-44dc5f7e3c8f.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Fresh Paneer 200g",
      qty: "200g soft malai",
      price: 85,
      old: "₹105",
      off: "19% OFF",
      emoji: "🧀",
      img: "/images/1631452180519-c014fe946bc7.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Fresh Curd 400g",
      qty: "400g creamy dahi",
      price: 42,
      old: "₹55",
      off: "23% OFF",
      emoji: "🥣",
      img: "/images/1559598467-f8b76c8155d0.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Amul Butter 100g",
      qty: "100g salted butter",
      price: 56,
      old: "₹62",
      off: "10% OFF",
      emoji: "🧈",
      img: "/categories/dairy-milk.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Brown Bread 400g",
      qty: "400g whole wheat",
      price: 36,
      old: "₹45",
      off: "20% OFF",
      emoji: "🍞",
      img: "/categories/bakery-bread.jpg",
      category: "Bakery",
    },
    {
      name: "Fruit Rusk 300g",
      qty: "300g crispy elaichi",
      price: 45,
      old: "₹55",
      off: "18% OFF",
      emoji: "🥖",
      img: "/images/1509440159596-0249088772ff.jpg",
      category: "Bakery",
    },
    {
      name: "Aashirvaad Atta 5kg",
      qty: "5 kg chakki fresh",
      price: 285,
      old: "₹340",
      off: "16% OFF",
      emoji: "🌾",
      img: "/images/1610725664285-7c57e6eeac3f.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Basmati Rice 5kg",
      qty: "5 kg royal grain",
      price: 349,
      old: "₹420",
      off: "17% OFF",
      emoji: "🍚",
      img: "/images/1586201375761-83865001e31c.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Toor Dal 1kg",
      qty: "1 kg unpolished",
      price: 128,
      old: "₹155",
      off: "17% OFF",
      emoji: "🫘",
      img: "/images/1515543237350-b3eea1ec8082.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Sugar 1kg",
      qty: "1 kg sulfur free",
      price: 48,
      old: "₹62",
      off: "20% OFF",
      emoji: "🍬",
      img: "/categories/atta-rice-dal.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Fortune Mustard Oil 1L",
      qty: "1 L kachi ghani",
      price: 158,
      old: "₹190",
      off: "16% OFF",
      emoji: "🫙",
      img: "/categories/oil-masala.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Potato Chips 50g",
      qty: "50g salted crisps",
      price: 20,
      old: "₹25",
      off: "20% OFF",
      emoji: "🍟",
      img: "/categories/snacks-drinks.jpg",
      category: "Snacks",
    },
    {
      name: "Maggi 70g",
      qty: "70g classic masala",
      price: 14,
      old: "₹18",
      off: "22% OFF",
      emoji: "🍜",
      img: "/images/maggi.jpg",
      category: "Snacks",
    },
    {
      name: "Cold Drink 750ml",
      qty: "750ml chilled bottle",
      price: 40,
      old: "₹45",
      off: "11% OFF",
      emoji: "🥤",
      img: "/images/1622483767028-3f66f32aef97.jpg",
      category: "Beverages",
    },
    {
      name: "Mango Juice 1L",
      qty: "1 L real fruit juice",
      price: 95,
      old: "₹120",
      off: "20% OFF",
      emoji: "🧃",
      img: "/images/1556228720-195a672e8a03.jpg",
      category: "Beverages",
    },
  ],

  "Ramesh Kirana Store": [
    // Top Deals & Bestsellers
    {
      name: "Maggi 70g",
      qty: "70g classic masala",
      price: 14,
      old: "₹18",
      off: "22% OFF",
      emoji: "🍜",
      img: "/images/maggi.jpg",
      category: "Snacks",
      isBestseller: true,
    },
    {
      name: "Aashirvaad Atta 5kg",
      qty: "5 kg chakki fresh",
      price: 265,
      old: "₹310",
      off: "14% OFF",
      emoji: "🌾",
      img: "/images/1610725664285-7c57e6eeac3f.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },
    {
      name: "Fortune Mustard Oil 1L",
      qty: "1 L kachi ghani",
      price: 175,
      old: "₹205",
      off: "15% OFF",
      emoji: "🫙",
      img: "/images/1654245201134-49f7e8115817.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },
    {
      name: "Toor Dal Unpolished 1kg",
      qty: "1 kg desi dal",
      price: 140,
      old: "₹165",
      off: "15% OFF",
      emoji: "🫘",
      img: "/images/1515543237350-b3eea1ec8082.jpg",
      category: "Atta, Rice & Dal",
      isBestseller: true,
    },

    // All Products Catalog
    {
      name: "Potato 1kg",
      qty: "1 kg fresh mountain",
      price: 22,
      old: "₹28",
      off: "21% OFF",
      emoji: "🥔",
      img: "/images/1590165482129-1b8b27698780.jpg",
      category: "Vegetables",
    },
    {
      name: "Onion 1kg",
      qty: "1 kg fresh nasik",
      price: 30,
      old: "₹38",
      off: "21% OFF",
      emoji: "🧅",
      img: "/images/1618512496248-a07fe83aa8cb.jpg",
      category: "Vegetables",
    },
    {
      name: "Tomato 1kg",
      qty: "1 kg fresh red",
      price: 28,
      old: "₹35",
      off: "20% OFF",
      emoji: "🍅",
      img: "/images/1582284540020-8acbe03f4924.jpg",
      category: "Vegetables",
    },
    {
      name: "Basmati Rice Premium 5kg",
      qty: "5 kg royal long grain",
      price: 349,
      old: "₹420",
      off: "17% OFF",
      emoji: "🍚",
      img: "/images/1586201375761-83865001e31c.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Moong Dal 1kg",
      qty: "1 kg yellow dhuli",
      price: 118,
      old: "₹145",
      off: "18% OFF",
      emoji: "🫘",
      img: "/images/1543339308-43e59d6b73a6.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Tata Salt Iodized 1kg",
      qty: "1 kg vacuum pouch",
      price: 26,
      old: "₹28",
      off: "7% OFF",
      emoji: "🧂",
      img: "/images/1585751119414-ef2636f8aede.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Sugar 1kg",
      qty: "1 kg fine crystals",
      price: 48,
      old: "₹62",
      off: "20% OFF",
      emoji: "🍬",
      img: "/categories/atta-rice-dal.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Chana Dal 1kg",
      qty: "1 kg unpolished",
      price: 99,
      old: "₹125",
      off: "20% OFF",
      emoji: "🫘",
      img: "/images/1586201375761-83865001e31c.jpg",
      category: "Atta, Rice & Dal",
    },
    {
      name: "Amul Fresh Milk 1L",
      qty: "1 L toned pouch",
      price: 64,
      old: "₹70",
      off: "8% OFF",
      emoji: "🥛",
      img: "/images/1634141510639-d691d86f47be.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Farm Eggs (6 pcs)",
      qty: "6 pcs fresh pack",
      price: 36,
      old: "₹46",
      off: "22% OFF",
      emoji: "🥚",
      img: "/images/1582722872445-44dc5f7e3c8f.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Amul Butter 100g",
      qty: "100g salted pack",
      price: 56,
      old: "₹62",
      off: "10% OFF",
      emoji: "🧈",
      img: "/categories/dairy-milk.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Fresh Curd 400g",
      qty: "400g dahi pouch",
      price: 42,
      old: "₹55",
      off: "23% OFF",
      emoji: "🥣",
      img: "/images/1559598467-f8b76c8155d0.jpg",
      category: "Dairy & Eggs",
    },
    {
      name: "Biscuits 200g",
      qty: "200g tea-time pack",
      price: 28,
      old: "₹34",
      off: "16% OFF",
      emoji: "🍪",
      img: "/images/1558961363-fa8fdf82db35.jpg",
      category: "Snacks",
    },
    {
      name: "Potato Chips 50g",
      qty: "50g crispy wafers",
      price: 20,
      old: "₹25",
      off: "20% OFF",
      emoji: "🍟",
      img: "/categories/snacks-drinks.jpg",
      category: "Snacks",
    },
    {
      name: "Kurkure Masala Munch",
      qty: "80g spicy crunch",
      price: 20,
      old: "₹25",
      off: "20% OFF",
      emoji: "🍿",
      img: "/images/1583947581924-860bda6a26df.jpg",
      category: "Snacks",
    },
    {
      name: "Maggi 4-Pack",
      qty: "280g value pack",
      price: 68,
      old: "₹85",
      off: "20% OFF",
      emoji: "🍜",
      img: "/images/1569718212165-3a8278d5f624.jpg",
      category: "Snacks",
    },
    {
      name: "Roasted Peanuts 200g",
      qty: "200g salted namkeen",
      price: 45,
      old: "₹55",
      off: "18% OFF",
      emoji: "🥜",
      img: "/images/1585435557343-3b092031a831.jpg",
      category: "Snacks",
    },
    {
      name: "Tea 250g",
      qty: "250g premium leaf",
      price: 96,
      old: "₹118",
      off: "18% OFF",
      emoji: "☕",
      img: "/images/1576092768241-dec231879fc3.jpg",
      category: "Beverages",
    },
    {
      name: "Cold Drink 750ml",
      qty: "750ml chilled bottle",
      price: 40,
      old: "₹45",
      off: "11% OFF",
      emoji: "🥤",
      img: "/images/1622483767028-3f66f32aef97.jpg",
      category: "Beverages",
    },
    {
      name: "Coffee 50g",
      qty: "50g instant granules",
      price: 65,
      old: "₹80",
      off: "18% OFF",
      emoji: "☕",
      img: "/images/1517686469429-8bdb88b9f907.jpg",
      category: "Beverages",
    },
    {
      name: "Fresh Bread 400g",
      qty: "400g white sliced",
      price: 36,
      old: "₹45",
      off: "20% OFF",
      emoji: "🍞",
      img: "/categories/bakery-bread.jpg",
      category: "Bakery",
    },
    {
      name: "Rusks 300g",
      qty: "300g crispy toast",
      price: 45,
      old: "₹55",
      off: "18% OFF",
      emoji: "🥖",
      img: "/images/1509440159596-0249088772ff.jpg",
      category: "Bakery",
    },
    {
      name: "Surf Excel Easy Wash 1kg",
      qty: "1 kg detergent pack",
      price: 199,
      old: "₹230",
      off: "13% OFF",
      emoji: "🧺",
      img: "/images/1593095948071-474c5cc2989d.jpg",
      category: "Daily Essentials",
    },
    {
      name: "Dettol Soap (3x125g)",
      qty: "3 bars pack",
      price: 145,
      old: "₹170",
      off: "14% OFF",
      emoji: "🧼",
      img: "/images/1584744982491-665216d95f8b.jpg",
      category: "Daily Essentials",
    },
    {
      name: "Dishwash Liquid 500ml",
      qty: "500 ml lemon gel",
      price: 85,
      old: "₹105",
      off: "19% OFF",
      emoji: "🧴",
      img: "/images/1584464491033-06628f3a6b7b.jpg",
      category: "Daily Essentials",
    },
    {
      name: "Toothpaste 150g",
      qty: "150g fresh mint",
      price: 75,
      old: "₹92",
      off: "18% OFF",
      emoji: "🪥",
      img: "/images/1584308666744-24d5c474f2ae.jpg",
      category: "Daily Essentials",
    },
  ],

  "MedPlus Pharmacy": [
    {
      name: "Paracetamol 500mg Strip",
      qty: "10 tablets strip",
      price: 22,
      old: "₹26",
      off: "15% OFF",
      emoji: "💊",
      img: "/images/1584308666744-24d5c474f2ae.jpg",
      category: "Medicines",
      isBestseller: true,
    },
    {
      name: "Hand Sanitizer 300ml",
      qty: "300 ml pump bottle",
      price: 89,
      old: "₹110",
      off: "19% OFF",
      emoji: "🧴",
      img: "/images/1584744982491-665216d95f8b.jpg",
      category: "Wellness",
      isBestseller: true,
    },
    {
      name: "Vitamin C 500mg Chewable",
      qty: "60 tabs bottle",
      price: 249,
      old: "₹299",
      off: "16% OFF",
      emoji: "🍊",
      img: "/images/1550572017-4fcdbb59cc32.jpg",
      category: "Wellness",
      isBestseller: true,
    },
    {
      name: "Digital BP Monitor",
      qty: "1 pc auto-cuff",
      price: 1299,
      old: "₹1599",
      off: "18% OFF",
      emoji: "🩺",
      img: "/images/1615461066841-6116e61058f4.jpg",
      category: "Devices",
      isBestseller: true,
    },
    {
      name: "3-Ply Protective Face Masks",
      qty: "50 pcs box",
      price: 149,
      old: "₹199",
      off: "25% OFF",
      emoji: "😷",
      img: "/images/1609501676725-7186f017a4b7.jpg",
      category: "First Aid",
    },
    {
      name: "Digital Rapid Thermometer",
      qty: "1 pc quick-read",
      price: 199,
      old: "₹249",
      off: "20% OFF",
      emoji: "🌡️",
      img: "/images/1615461066841-6116e61058f4.jpg",
      category: "Devices",
    },
    {
      name: "Band-Aid Waterproof Pack",
      qty: "20 pcs pack",
      price: 65,
      old: "₹75",
      off: "13% OFF",
      emoji: "🩹",
      img: "/images/1584308666744-24d5c474f2ae.jpg",
      category: "First Aid",
    },
    {
      name: "Dettol Antiseptic Liquid 250ml",
      qty: "250 ml bottle",
      price: 115,
      old: "₹130",
      off: "11% OFF",
      emoji: "🧴",
      img: "/images/1584744982491-665216d95f8b.jpg",
      category: "First Aid",
    },
    {
      name: "Moov Pain Relief Spray",
      qty: "50g quick relief",
      price: 155,
      old: "₹175",
      off: "11% OFF",
      emoji: "🩹",
      img: "/images/1584308666744-24d5c474f2ae.jpg",
      category: "Wellness",
    },
    {
      name: "Vicks VapoRub 50g",
      qty: "50g soothing balm",
      price: 145,
      old: "₹160",
      off: "9% OFF",
      emoji: "🌿",
      img: "/images/1550572017-4fcdbb59cc32.jpg",
      category: "Wellness",
    },
  ],

  "Gadget Hub": [
    {
      name: "USB-C 65W Fast Charger",
      qty: "65W GaN Fast",
      price: 799,
      old: "₹999",
      off: "20% OFF",
      emoji: "🔌",
      img: "/images/1593642632559-0c6d3fc62b89.jpg",
      category: "Chargers & Power",
      isBestseller: true,
    },
    {
      name: "Wireless Earbuds Pro ANC",
      qty: "1 pair with case",
      price: 1499,
      old: "₹1999",
      off: "25% OFF",
      emoji: "🎧",
      img: "/images/1590658268037-6bf12165a8df.jpg",
      category: "Audio",
      isBestseller: true,
    },
    {
      name: "Metallic Desktop Phone Stand",
      qty: "1 pc aluminum",
      price: 299,
      old: "₹399",
      off: "25% OFF",
      emoji: "📱",
      img: "/images/1586953208448-b95a79798f07.jpg",
      category: "Accessories",
      isBestseller: true,
    },
    {
      name: "9H Tempered Screen Protector",
      qty: "2 pcs pack",
      price: 199,
      old: "₹249",
      off: "20% OFF",
      emoji: "🛡️",
      img: "/images/1601784551446-20c9e07cdbdb.jpg",
      category: "Protection",
      isBestseller: true,
    },
    {
      name: "20,000mAh Fast Power Bank",
      qty: "22.5W dual output",
      price: 1999,
      old: "₹2499",
      off: "20% OFF",
      emoji: "🔋",
      img: "/images/1609091839311-d5365f9ff1c5.jpg",
      category: "Chargers & Power",
    },
    {
      name: "Braided Type-C Cable 2m",
      qty: "60W durable nylon",
      price: 349,
      old: "₹499",
      off: "30% OFF",
      emoji: "🔌",
      img: "/images/1593642632559-0c6d3fc62b89.jpg",
      category: "Chargers & Power",
    },
    {
      name: "Bluetooth Portable Speaker",
      qty: "5W RMS deep bass",
      price: 899,
      old: "₹1199",
      off: "25% OFF",
      emoji: "🔊",
      img: "/images/1545454675-3531b543be5d.jpg",
      category: "Audio",
    },
    {
      name: "Magnetic Car Phone Mount",
      qty: "360° air vent grip",
      price: 449,
      old: "₹599",
      off: "25% OFF",
      emoji: "🚘",
      img: "/images/1586953208448-b95a79798f07.jpg",
      category: "Accessories",
    },
    {
      name: "Silicone Earbuds Case",
      qty: "With metal hook",
      price: 249,
      old: "₹349",
      off: "28% OFF",
      emoji: "🛡️",
      img: "/images/1590658268037-6bf12165a8df.jpg",
      category: "Protection",
    },
    {
      name: "Universal Stylus Pen",
      qty: "High precision tip",
      price: 599,
      old: "₹799",
      off: "25% OFF",
      emoji: "🖊️",
      img: "/images/1606824722920-4c652a70f348.jpg",
      category: "Accessories",
    },
  ],
};

// Dedicated catalog for Daily Needs Store (Daily Essentials, Breakfast, Dairy, Household, Stationery)
CATALOG_BY_SHOP["Daily Needs Store"] = [
  // Top Deals & Bestsellers
  {
    name: "Fresh Bread 400g",
    qty: "400g soft loaf",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    emoji: "🍞",
    img: "/images/1509440159596-0249088772ff.jpg",
    category: "Breakfast & Dairy",
    isBestseller: true,
  },
  {
    name: "Butter 500g",
    qty: "500g creamy salted",
    price: 225,
    old: "₹250",
    off: "10% OFF",
    emoji: "🧈",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
    category: "Breakfast & Dairy",
    isBestseller: true,
  },
  {
    name: "Dettol Soap 3pk",
    qty: "3 x 125g antiseptic",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    emoji: "🧼",
    img: "/images/1584464491033-06628f3a6b7b.jpg",
    category: "Daily Essentials",
    isBestseller: true,
  },
  {
    name: "Colgate 200g",
    qty: "200g dental cream",
    price: 89,
    old: "₹110",
    off: "19% OFF",
    emoji: "🪥",
    img: "/images/1598256989800-fe5f95da9787.jpg",
    category: "Daily Essentials",
    isBestseller: true,
  },
  {
    name: "Detergent Powder 2kg",
    qty: "2 kg stain fighter",
    price: 179,
    old: "₹230",
    off: "22% OFF",
    emoji: "🫧",
    img: "/images/1585771724684-38269d6639fd.jpg",
    category: "Household",
    isBestseller: true,
  },
  {
    name: "Shampoo 200ml",
    qty: "200ml hair care",
    price: 129,
    old: "₹170",
    off: "24% OFF",
    emoji: "🧴",
    img: "/images/1585751119414-ef2636f8aede.jpg",
    category: "Daily Essentials",
    isBestseller: true,
  },
  // All products catalog
  {
    name: "Fresh Curd 400g",
    qty: "400g probiotic dahi",
    price: 42,
    old: "₹48",
    off: "12% OFF",
    emoji: "🥣",
    img: "/images/1488477181946-6428a0291777.jpg",
    category: "Breakfast & Dairy",
  },
  {
    name: "Cornflakes 500g",
    qty: "500g crispy golden",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🌽",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
    category: "Breakfast & Dairy",
  },
  {
    name: "Oats 1kg",
    qty: "1 kg whole grain",
    price: 169,
    old: "₹220",
    off: "23% OFF",
    emoji: "🥣",
    img: "/images/1584285405429-136bf988919c.jpg",
    category: "Breakfast & Dairy",
  },
  {
    name: "Peanut Butter 400g",
    qty: "400g high protein",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    emoji: "🥜",
    img: "/images/1590080875515-8a3a8dc5735e.jpg",
    category: "Breakfast & Dairy",
  },
  {
    name: "Honey 500g",
    qty: "500g pure organic",
    price: 249,
    old: "₹320",
    off: "22% OFF",
    emoji: "🍯",
    img: "/images/1587049352846-4a222e784d38.jpg",
    category: "Breakfast & Dairy",
  },
  {
    name: "Green Tea 25 bags",
    qty: "25 tea bags",
    price: 119,
    old: "₹160",
    off: "25% OFF",
    emoji: "🍵",
    img: "/images/1556679343-c7306c1976bc.jpg",
    category: "Beverages",
  },
  {
    name: "Juice Orange 1L",
    qty: "1 L refreshing orange",
    price: 89,
    old: "₹115",
    off: "22% OFF",
    emoji: "🧃",
    img: "/images/1534432182912-63863115e106.jpg",
    category: "Beverages",
  },
  {
    name: "Cold Drink 750ml",
    qty: "750ml chilled bottle",
    price: 40,
    old: "₹45",
    off: "11% OFF",
    emoji: "🥤",
    img: "/images/1622483767028-3f66f32aef97.jpg",
    category: "Beverages",
  },
  {
    name: "Face Wash 100ml",
    qty: "100ml neem purifying",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🧖",
    img: "/images/1556228720-195a672e8a03.jpg",
    category: "Daily Essentials",
  },
  {
    name: "Body Lotion 200ml",
    qty: "200ml moisturizing",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🧴",
    img: "/images/1601049541289-9b1b7bbbfe19.jpg",
    category: "Daily Essentials",
  },
  {
    name: "Amla Hair Oil 200ml",
    qty: "200ml nourishment",
    price: 65,
    old: "₹85",
    off: "23% OFF",
    emoji: "💆",
    img: "/images/1526045612212-70caf35c14df.jpg",
    category: "Daily Essentials",
  },
  {
    name: "Dish Wash Gel 500ml",
    qty: "500ml lemon shine",
    price: 79,
    old: "₹105",
    off: "24% OFF",
    emoji: "🍽️",
    img: "/images/1585771724684-38269d6639fd.jpg",
    category: "Household",
  },
  {
    name: "Bathroom Cleaner",
    qty: "500ml power clean",
    price: 69,
    old: "₹90",
    off: "23% OFF",
    emoji: "🚽",
    img: "/images/1563453392212-326f5e854473.jpg",
    category: "Household",
  },
  {
    name: "Phenyl 500ml",
    qty: "500ml floor cleaner",
    price: 49,
    old: "₹65",
    off: "24% OFF",
    emoji: "🧹",
    img: "/images/1583947581924-860bda6a26df.jpg",
    category: "Household",
  },
  {
    name: "Toor Dal 1kg",
    qty: "1 kg premium",
    price: 128,
    old: "₹155",
    off: "17% OFF",
    emoji: "🫘",
    img: "/images/1515543237350-b3eea1ec8082.jpg",
    category: "Grocery & Staples",
  },
  {
    name: "Mustard Oil 1L",
    qty: "1 L cold pressed",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    emoji: "🫙",
    img: "/images/1474979266404-7eaacbcd87c5.jpg",
    category: "Grocery & Staples",
  },
  {
    name: "Salt 1kg",
    qty: "1 kg iodized",
    price: 18,
    old: "₹25",
    off: "28% OFF",
    emoji: "🧂",
    img: "/images/1518110925495-5fe2fda0442c.jpg",
    category: "Grocery & Staples",
  },
  {
    name: "Sugar 1kg",
    qty: "1 kg sulfur free",
    price: 45,
    old: "₹58",
    off: "22% OFF",
    emoji: "🍬",
    img: "/images/1550159930-40066082a4fc.jpg",
    category: "Grocery & Staples",
  },
  {
    name: "Notebook A4 3pk",
    qty: "Pack of 3 (120 pgs)",
    price: 79,
    old: "₹110",
    off: "28% OFF",
    emoji: "📓",
    img: "/images/1531346878377-a5be20888e57.jpg",
    category: "Stationery",
  },
  {
    name: "Pen Set 10 pcs",
    qty: "10 smooth gel pens",
    price: 45,
    old: "₹65",
    off: "30% OFF",
    emoji: "🖊️",
    img: "/images/1583485088034-697b5bc54ccd.jpg",
    category: "Stationery",
  },
];

// Top Category Squircle Definition
type SquircleCategory = {
  id: string;
  name: string;
  icon: string;
};

function getShopSquircleCategories(shop: Shop): SquircleCategory[] {
  const tag = (shop.tag || "").toLowerCase();
  const name = (shop.name || "").toLowerCase();

  if (tag.includes("electronic") || name.includes("gadget")) {
    return [
      { id: "All", name: "All", icon: "⊞" },
      { id: "Chargers & Power", name: "Chargers &\nPower", icon: "🔌" },
      { id: "Audio", name: "Audio &\nMusic", icon: "🎧" },
      { id: "Accessories", name: "Accessories", icon: "📱" },
      { id: "Protection", name: "Protection", icon: "🛡️" },
    ];
  }

  if (tag.includes("pharmacy") || name.includes("med")) {
    return [
      { id: "All", name: "All", icon: "⊞" },
      { id: "Medicines", name: "Medicines", icon: "💊" },
      { id: "Wellness", name: "Wellness", icon: "🌿" },
      { id: "First Aid", name: "First Aid", icon: "🩹" },
      { id: "Devices", name: "Health\nDevices", icon: "🩺" },
    ];
  }

  // Standard Grocery / Fresh Produce (Matching Screenshot 1:1)
  return [
    { id: "All", name: "All", icon: "⊞" },
    { id: "Vegetables", name: "Fresh\nProduce", icon: "🥦" },
    { id: "Dairy & Eggs", name: "Dairy &\nEggs", icon: "🥛" },
    { id: "Snacks", name: "Snacks", icon: "🍟" },
    { id: "Bakery", name: "Bakery", icon: "🍞" },
    { id: "Beverages", name: "Beverages", icon: "🧃" },
    { id: "Atta, Rice & Dal", name: "Staples &\nGrains", icon: "🌾" },
    { id: "Daily Essentials", name: "Daily\nEssentials", icon: "🧴" },
  ];
}

// "All Products" section filter pills
function getShopFilterPills(shop: Shop): string[] {
  const tag = (shop.tag || "").toLowerCase();
  const name = (shop.name || "").toLowerCase();

  if (tag.includes("electronic") || name.includes("gadget")) {
    return ["All", "Chargers & Power", "Audio", "Accessories", "Protection"];
  }

  if (tag.includes("pharmacy") || name.includes("med")) {
    return ["All", "Medicines", "Wellness", "First Aid", "Devices"];
  }

  // Matching screenshot pills: All, Vegetables, Fruits, Dairy & Eggs, Atta, Rice & Dal, Snacks
  return [
    "All",
    "Vegetables",
    "Fruits",
    "Dairy & Eggs",
    "Atta, Rice & Dal",
    "Snacks",
    "Bakery",
    "Beverages",
    "Daily Essentials",
  ];
}

export default function ShopPage({
  shop,
  cartItems,
  onAdd,
  onRemove,
  onBack,
}: ShopPageProps) {
  const [activeTab, setActiveTab] = useState("All");
  const [activePill, setActivePill] = useState("All");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc" | "discount">("default");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [remoteProducts, setRemoteProducts] = useState<ShopProduct[]>([]);

  useEffect(() => {
    if (!shop?.id && !shop?.name) return;
    const sid = shop.id || 6;
    fetch(`/api/products?shopId=${sid}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products) && data.products.length > 0) {
          const mapped: ShopProduct[] = data.products.map((p: any) => ({
            name: p.name,
            qty: p.unit || "1 pack",
            price: Number(p.price) || 0,
            old: p.mrp ? `₹${p.mrp}` : (p.old_price ? `₹${p.old_price}` : undefined),
            off: p.mrp && p.price ? `${Math.round(((p.mrp - p.price) / p.mrp) * 100)}% OFF` : undefined,
            emoji: "🛍️",
            img: p.image_url || "/images/1604719312566-8912e9227c6a.jpg",
            category: p.category || "General",
            isBestseller: true,
          }));
          setRemoteProducts(mapped);
        }
      })
      .catch(() => {});
  }, [shop?.id, shop?.name]);

  const toggleFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  // Retrieve products catalog for this shop
  const products: ShopProduct[] = useMemo(() => {
    if (remoteProducts.length > 0) {
      return remoteProducts;
    }
    if (!shop?.name) return [];
    const key = Object.keys(CATALOG_BY_SHOP).find(
      (k) =>
        k.toLowerCase() === shop.name.toLowerCase() ||
        shop.name.toLowerCase().includes(k.toLowerCase()) ||
        k.toLowerCase().includes(shop.name.toLowerCase())
    );
    if (key && CATALOG_BY_SHOP[key]) {
      return CATALOG_BY_SHOP[key];
    }
    // Query ALL_SEARCH_PRODUCTS for products strictly belonging to this shop
    const matching = ALL_SEARCH_PRODUCTS.filter(
      (p) =>
        p.shop &&
        (p.shop.toLowerCase() === shop.name.toLowerCase() ||
         shop.name.toLowerCase().includes(p.shop.toLowerCase()) ||
         p.shop.toLowerCase().includes(shop.name.toLowerCase()))
    ).map((p) => ({
      name: p.name,
      qty: p.qty,
      price: p.price,
      old: p.mrp ? `₹${p.mrp}` : undefined,
      off: p.off,
      emoji: p.emoji,
      img: p.img,
      category: p.unit || shop.tag || "General",
      isBestseller: true,
    }));
    return matching;
  }, [shop?.name, shop?.tag]);

  const filterPills = useMemo(() => {
    if (!shop) return [];
    const pills = new Set<string>();
    pills.add("All");
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        pills.add(p.category.trim());
      }
    });
    if (pills.size > 1) {
      return Array.from(pills);
    }
    return getShopFilterPills(shop);
  }, [shop, products]);

  // Bestsellers list (supplement to at least 8-10 items for smooth 2-row horizontal swipe)
  const bestsellers = useMemo(() => {
    const direct = products.filter((p) => p.isBestseller);
    if (direct.length >= 6) return direct;
    const others = products.filter((p) => !p.isBestseller);
    return [...direct, ...others].slice(0, 10);
  }, [products]);

  // Filtered & sorted products for "All Products" section
  const allProductsList = useMemo(() => {
    let list = [...products];

    // Filter by Top Squircle if not "All"
    if (activeTab !== "All") {
      list = list.filter((p) => p.category.toLowerCase().includes(activeTab.toLowerCase()));
    }

    // Filter by Filter Pill if not "All"
    if (activePill !== "All") {
      list = list.filter((p) => p.category.toLowerCase().includes(activePill.toLowerCase()));
    }

    // Filter by In-shop search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.qty && p.qty.toLowerCase().includes(q))
      );
    }

    // Sort order
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      const getDisc = (off?: string) => parseInt(off?.replace(/\D/g, "") || "0", 10);
      list.sort((a, b) => getDisc(b.off) - getDisc(a.off));
    }

    return list;
  }, [products, activeTab, activePill, searchQuery, sortBy]);

  const toggleSort = () => {
    if (sortBy === "default") setSortBy("price-asc");
    else if (sortBy === "price-asc") setSortBy("price-desc");
    else if (sortBy === "price-desc") setSortBy("discount");
    else setSortBy("default");
  };

  const getSortLabel = () => {
    if (sortBy === "price-asc") return "Price: Low to High";
    if (sortBy === "price-desc") return "Price: High to Low";
    if (sortBy === "discount") return "Discount: High to Low";
    return "Sort";
  };

  const bestsellersScrollRef = useRef<HTMLDivElement>(null);
  const [bestsellersScrollProgress, setBestsellersScrollProgress] = useState(0);

  const handleBestsellersScroll = () => {
    const el = bestsellersScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setBestsellersScrollProgress(0);
      return;
    }
    const progress = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setBestsellersScrollProgress(progress);
  };

  if (!shop) {
    return (
      <div className="animate-fade-in py-16 px-4 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 bg-[#EDE9FE] rounded-2xl flex items-center justify-center text-3xl mx-auto border border-[#E8DFFF]">
          🏪
        </div>
        <h2 className="font-display font-extrabold text-[#171329] text-xl">
          Shop Not Found
        </h2>
        <p className="text-xs text-[#6B6580]">
          The shop you are looking for is currently unavailable or may have been moved.
        </p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <span>←</span>
            <span>Back to Home</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-20 space-y-4">
      {/* Delivery status banner */}
      <div className="hidden sm:block">
        <DeliveryStatusBanner shop={shop} />
      </div>

      {/* Shop Hero Cover with Back Button */}
      <div className="relative h-32 sm:h-44 md:h-48 bg-[#F0EEFF] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs border border-[#E8DFFF]">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white transition-all active:scale-95 shadow-md cursor-pointer"
            title="Back to Home"
            aria-label="Back"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <img
          src={shop.img || shop.image_url || "/images/1655522060985-6769176edff7.jpg"}
          alt={shop.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

        {/* Floating Quick Shop Tag */}
        <div className="absolute bottom-3 left-3 right-3 text-white flex items-center justify-between">
          <span className="text-[10.5px] font-extrabold bg-white/25 backdrop-blur-sm border border-white/35 px-2.5 py-0.5 rounded-full">
            {shop.tag || "Local Partner Store"}
          </span>
          <span className="text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A] px-2 py-0.5 rounded-full">
            ● Open Now
          </span>
        </div>
      </div>

      {/* Shop Info Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-3 sm:p-4 -mt-5 relative z-10 shadow-2xs">
        <div className="flex items-start gap-3">
          {/* Shop Avatar Box */}
          <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-[#EDE9FE] border-2 border-white shadow-sm flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0 -mt-8 sm:-mt-10">
            🏪
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
              <div>
                <h1 className="font-display font-extrabold text-[#171329] text-base sm:text-xl leading-tight">
                  {shop.name}
                </h1>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#6B6580] mt-0.5 flex-wrap font-medium">
                  <span className="flex items-center gap-0.5 text-emerald-700 font-bold">
                    ★ {shop.rating} <span className="text-slate-500 font-normal">(Verified Store)</span>
                  </span>
                  <span>•</span>
                  <span>{shop.dist || "0.4 km"} away</span>
                  <span>•</span>
                  <span>{shop.time || "15-25 min"}</span>
                  <span>•</span>
                  <span>Min order {shop.min || "₹99"}</span>
                </div>
              </div>

              {/* Promo Chip */}
              <div className="bg-[#DCFCE7] text-[#166534] text-[10px] sm:text-[10.5px] font-extrabold px-2.5 py-1 rounded-lg flex-shrink-0 self-start mt-1 sm:mt-0 flex items-center gap-1 border border-[#BBF7D0]">
                <span>🏷️</span>
                <span>Free delivery above {shop.min || "₹99"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* In-Shop Search Input */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">
          🔍
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search products in ${shop.name}...`}
          className="w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] rounded-2xl pl-9 pr-8 py-2.5 text-xs sm:text-sm text-[#171329] placeholder-[#8E87A8] outline-none shadow-2xs transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* ==================================================================== */}
      {/* 2. TOP DEALS & BESTSELLERS (2 ROWS, 4 PRODUCTS ON SCREEN RESPONSIVE) */}
      {/* ==================================================================== */}
      {activeTab === "All" && activePill === "All" && !searchQuery && bestsellers.length > 0 && (
        <section className="bg-white rounded-l-2xl sm:rounded-3xl border-y border-l sm:border border-[#E8DFFF] -mr-3 sm:mr-0 rounded-r-none sm:rounded-r-3xl p-2.5 sm:p-3.5 pr-0 sm:pr-3.5 shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between mb-2 sm:mb-2.5 pb-2 border-b border-gray-100 pr-3 sm:pr-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center text-xs shadow-2xs">
                🔥
              </div>
              <div>
                <h2 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
                  Top Deals & Bestsellers
                </h2>
                <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
                  Top picks from this store
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                document.getElementById("all-products-anchor")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-[10.5px] sm:text-xs font-black text-[#6C2BD9] hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <span>See all</span>
              <span>→</span>
            </button>
          </div>

          {/* 2 Rows, 4 products visible on mobile (2 cols x 2 rows), responsive swipeable */}
          <div
            ref={bestsellersScrollRef}
            onScroll={handleBestsellersScroll}
            className="grid grid-rows-2 grid-flow-col auto-cols-[calc(50vw-22px)] sm:auto-cols-[calc(33.333vw-30px)] md:auto-cols-[210px] lg:auto-cols-[230px] overflow-x-auto gap-2 sm:gap-2.5 pt-2.5 -mt-2 pb-2.5 pr-3 sm:pr-0 -mx-0.5 px-0.5 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {bestsellers.map((p, idx) => {
              const qty = getQty(p.name);
              const isFav = favorites.includes(p.name);
              const theme = getProductTheme(p.name, p.category);

              return (
                <div
                  key={`${p.name}-${idx}`}
                  className={`${theme.cardBg} rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover-lift transition-all group`}
                >
                  {/* Top: Square Image Container with Badges */}
                  <div className={`relative w-full aspect-[4/3] rounded-xl ${theme.bg} flex-shrink-0 flex items-center justify-center border border-black/5 overflow-hidden mb-1.5`}>
                    {/* Discount Badge */}
                    {p.off && (
                      <span className="absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8.5px] font-black px-1.5 py-0.5 rounded leading-none shadow-2xs">
                        {p.off}
                      </span>
                    )}

                    {/* Wishlist Heart */}
                    <button
                      type="button"
                      onClick={(e) => toggleFav(p.name, e)}
                      className="absolute top-1 right-1 z-10 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-gray-400 hover:text-red-500 text-[10px] sm:text-xs transition-colors cursor-pointer"
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "♡"}
                    </button>

                    {/* Delivery Time Pill (Bottom) */}
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 bg-white/95 backdrop-blur-xs text-[7px] sm:text-[8px] font-bold text-[#171329] px-1.5 py-0.5 rounded-full shadow-2xs border border-gray-200/80 flex items-center gap-0.5 whitespace-nowrap">
                      <span>🕒</span>
                      <span>{shop.time || "10-20 min"}</span>
                    </div>

                    {/* Image */}
                    <img
                      src={p.img}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                  </div>

                  {/* Info: Title & Subtitle */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h3 className="font-display font-extrabold text-[#171329] text-[11px] sm:text-xs leading-snug truncate">
                        {p.name}
                      </h3>
                      <p className="text-[9px] sm:text-[10px] text-[#6B6580] mt-0.5 truncate">
                        {p.qty || "Fresh stock"}
                      </p>
                    </div>

                    {/* Price & Add Action Row */}
                    <div className="mt-1 pt-1 border-t border-gray-50 flex items-center justify-between gap-1">
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] sm:text-xs font-black text-[#171329] leading-tight">
                          ₹{p.price}
                        </span>
                        {p.old && (
                          <span className="text-[8px] sm:text-[9px] text-gray-400 line-through font-medium leading-none">
                            {p.old}
                          </span>
                        )}
                      </div>

                      {/* Add Button or Stepper */}
                      <div className="flex-shrink-0">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={(e) =>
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
                            className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg sm:rounded-xl bg-[#EDE9FE] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#D8C5FF] hover:border-[#6C2BD9] flex items-center justify-center gap-0.5 text-[10.5px] sm:text-[11px] font-black transition-all shadow-2xs cursor-pointer active:scale-95"
                            title="Add to cart"
                          >
                            <span className="text-xs font-bold leading-none">+</span>
                            <span className="leading-none">Add</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 bg-[#6C2BD9] text-white rounded-lg sm:rounded-xl px-1.5 py-0.5 shadow-2xs text-[10px] sm:text-[11px] font-bold">
                            <button
                              type="button"
                              onClick={() => onRemove(p.name)}
                              className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                            >
                              −
                            </button>
                            <span className="px-0.5 font-black leading-none">{qty}</span>
                            <button
                              type="button"
                              onClick={(e) =>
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
                              className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Horizontal Scroll Indicator Bar (Visual feedback matching 2nd image request & Blinkit) */}
          <div className="flex justify-center items-center pt-2 pb-0.5 pr-3 sm:pr-0">
            <div className="w-14 sm:w-16 h-1 bg-[#EDE5FF] rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] rounded-full transition-all duration-75"
                style={{
                  width: "35%",
                  marginLeft: `${bestsellersScrollProgress * 65}%`,
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* 3. ALL PRODUCTS SECTION (MATCHING USER SCREENSHOT ROW 3)             */}
      {/* ==================================================================== */}
      <section id="all-products-anchor" className="space-y-3 pt-1">
        {/* Section Header with Sort Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
              All Products
            </h2>
            <span className="text-[9px] sm:text-[10px] font-black text-[#6C2BD9] bg-[#E9DFFF] px-2 py-0.5 rounded-full">
              {allProductsList.length} items
            </span>
          </div>

          {/* Sort Button (Matching Screenshot "Sort ⇅") */}
          <button
            type="button"
            onClick={toggleSort}
            className="flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E8DFFF] hover:border-[#6C2BD9] text-[#171329] text-xs font-bold rounded-xl shadow-2xs transition-all cursor-pointer"
            title="Sort Products"
          >
            <span>{getSortLabel()}</span>
            <span className="text-[#6C2BD9]">⇅</span>
          </button>
        </div>

        {/* Category Filter Pills (Horizontal Scroll) */}
        <div
          className="flex gap-2 overflow-x-auto pt-1.5 -mt-1 pb-1.5 -mx-0.5 px-0.5 scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {filterPills.map((pill) => {
            const isSelected = activePill === pill;
            return (
              <button
                key={pill}
                type="button"
                onClick={() => {
                  setActivePill(pill);
                  setActiveTab("All");
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex-shrink-0 transition-all cursor-pointer shadow-2xs ${
                  isSelected
                    ? "bg-[#6C2BD9] text-white shadow-sm shadow-[#6C2BD9]/20"
                    : "bg-white border border-[#E8DFFF] text-[#6B6580] hover:text-[#171329] hover:border-[#6C2BD9]/40"
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        {/* Product Cards Grid: 3-column on mobile, responsive up-scrollable catalog */}
        {allProductsList.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3">
            {allProductsList.map((p, idx) => {
              const qty = getQty(p.name);
              const isFav = favorites.includes(p.name);
              const theme = getProductTheme(p.name, p.category);

              return (
                <div
                  key={`${p.name}-${idx}`}
                  className={`${theme.cardBg} rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover-lift transition-all relative group`}
                >
                  {/* Top: Product Image with Discount Badge & Wishlist */}
                  <div className={`relative w-full aspect-square rounded-xl overflow-hidden ${theme.bg} flex items-center justify-center border border-black/5 mb-1.5`}>
                    {p.off && (
                      <span className="absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8.5px] font-black px-1 py-0.5 rounded leading-none shadow-2xs">
                        {p.off}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => toggleFav(p.name, e)}
                      className="absolute top-1 right-1 z-10 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-gray-400 hover:text-red-500 text-[10px] sm:text-xs transition-colors cursor-pointer"
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "♡"}
                    </button>
                    <img
                      src={p.img}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                  </div>

                  {/* Info: Name & Quantity */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="font-display font-extrabold text-[#171329] text-[11px] sm:text-xs leading-snug line-clamp-2">
                        {p.name}
                      </h4>
                      <p className="text-[9px] sm:text-[10px] text-[#6B6580] mt-0.5 truncate">
                        {p.qty || "Fresh stock"}
                      </p>
                    </div>

                    {/* Price & Add Action Row */}
                    <div className="mt-1.5 pt-1 border-t border-gray-50 flex items-center justify-between gap-1">
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] sm:text-xs font-black text-[#171329] leading-tight">
                          ₹{p.price}
                        </span>
                        {p.old && (
                          <span className="text-[8px] sm:text-[9px] text-gray-400 line-through font-medium leading-none">
                            {p.old}
                          </span>
                        )}
                      </div>

                      {/* Action: Add Button or Stepper */}
                      <div className="flex-shrink-0">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={(e) =>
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
                            className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg sm:rounded-xl bg-[#EDE9FE] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#D8C5FF] hover:border-[#6C2BD9] flex items-center justify-center gap-0.5 text-[10.5px] sm:text-[11px] font-black transition-all shadow-2xs cursor-pointer active:scale-95"
                            title="Add to cart"
                          >
                            <span className="text-xs font-bold leading-none">+</span>
                            <span className="leading-none">Add</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 bg-[#6C2BD9] text-white rounded-lg sm:rounded-xl px-1.5 py-0.5 shadow-2xs text-[10px] sm:text-[11px] font-bold">
                            <button
                              type="button"
                              onClick={() => onRemove(p.name)}
                              className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                            >
                              −
                            </button>
                            <span className="px-0.5 font-black leading-none">{qty}</span>
                            <button
                              type="button"
                              onClick={(e) =>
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
                              className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E8DFFF] p-6">
            <div className="text-3xl mb-2">🔍</div>
            <p className="font-bold text-[#171329] text-sm">No products found</p>
            <p className="text-xs text-[#6B6580] mt-1">
              Try searching with different keywords or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setActivePill("All");
                setSearchQuery("");
              }}
              className="mt-3 px-4 py-1.5 bg-[#6C2BD9] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
