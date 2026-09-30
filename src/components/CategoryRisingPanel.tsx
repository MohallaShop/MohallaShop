import React, { useState, useMemo } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS, matchesCategory } from "@/data/mockData";
import {
  MasterProductCarousel,
  MasterShopCarousel,
} from "./ShowcaseMasterComponents";

export type CategoryRisingPanelProps = {
  categoryId: string;
  categoryLabel: string;
  onClose: () => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectShop: (shop: Shop) => void;
  onViewAllShops: () => void;
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemoveFromCart: (name: string) => void;
  onOpenProducts: (params: {
    title?: string;
    subtitle?: string;
    category?: string;
    collection?: string;
  }) => void;
  shops?: Shop[];
};

type CategoryProductGroup = {
  id: string;
  title: string;
  items: Array<{
    name: string;
    weight: string;
    price: number;
    oldPrice: number;
    off: string;
    img: string;
    emoji: string;
  }>;
};

type CategoryMetadata = {
  iconEmoji: string;
  iconImage?: string;
  title: string;
  subtitle: string;
  shops: Array<{
    id: number;
    name: string;
    time: string;
    rating: string;
    reviews: number;
    dist: string;
    isOpen: boolean;
    freeDeliveryText?: string;
    img: string;
    tag: string;
  }>;
  subgroups: CategoryProductGroup[];
};

// 1:1 Pixel Match Configuration from Reference Specification
const CATEGORY_PANEL_DATA: Record<string, CategoryMetadata> = {
  "fruits-veg": {
    iconEmoji: "🍎",
    iconImage: "/categories/fruits-veg.jpg",
    title: "Fruits & Veg",
    subtitle: "Fresh fruits and vegetables from nearby shops",
    shops: [
      {
        id: 101,
        name: "Fresh Mart",
        time: "15-20 min",
        rating: "4.8",
        reviews: 220,
        dist: "0.6 km",
        isOpen: true,
        freeDeliveryText: "Free delivery",
        img: "/images/1542838132-92c53300491e.jpg",
        tag: "Fresh Produce",
      },
      {
        id: 102,
        name: "Nature Fresh",
        time: "20-30 min",
        rating: "4.6",
        reviews: 120,
        dist: "1.2 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1655522060985-6769176edff7.jpg",
        tag: "Organic & Fresh",
      },
      {
        id: 103,
        name: "Apna Sabzi",
        time: "25-35 min",
        rating: "4.5",
        reviews: 98,
        dist: "0.8 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1582284540020-8acbe03f4924.jpg",
        tag: "Sabzi Mandi",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.9",
        reviews: 150,
        dist: "0.5 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
    ],
    subgroups: [
      {
        id: "fresh-fruits",
        title: "Fresh Fruits",
        items: [
          {
            name: "Apple",
            weight: "1 kg",
            price: 120,
            oldPrice: 150,
            off: "20% OFF",
            img: "/images/1568584711075-3d021a7c3ca3.jpg",
            emoji: "🍎",
          },
          {
            name: "Banana",
            weight: "1 kg",
            price: 34,
            oldPrice: 40,
            off: "15% OFF",
            img: "/images/1570197788417-0e82375c9371.jpg",
            emoji: "🍌",
          },
          {
            name: "Orange",
            weight: "1 kg",
            price: 60,
            oldPrice: 80,
            off: "25% OFF",
            img: "/images/1582722872445-44dc5f7e3c8f.jpg",
            emoji: "🍊",
          },
          {
            name: "Pomegranate (Anar)",
            weight: "500 g",
            price: 90,
            oldPrice: 110,
            off: "18% OFF",
            img: "/images/1615485290382-441e4d049cb5.jpg",
            emoji: "🍇",
          },
          {
            name: "Fresh Papaya",
            weight: "1 pc",
            price: 45,
            oldPrice: 55,
            off: "18% OFF",
            img: "/images/1550159930-40066082a4fc.jpg",
            emoji: "🍈",
          },
        ],
      },
      {
        id: "fresh-vegetables",
        title: "Fresh Vegetables",
        items: [
          {
            name: "Tomato",
            weight: "1 kg",
            price: 28,
            oldPrice: 32,
            off: "10% OFF",
            img: "/images/1582284540020-8acbe03f4924.jpg",
            emoji: "🍅",
          },
          {
            name: "Potato",
            weight: "2 kg",
            price: 45,
            oldPrice: 55,
            off: "15% OFF",
            img: "/images/1590165482129-1b8b27698780.jpg",
            emoji: "🥔",
          },
          {
            name: "Spinach (Palak)",
            weight: "250 g",
            price: 18,
            oldPrice: 25,
            off: "25% OFF",
            img: "/images/1576045057995-568f588f82fb.jpg",
            emoji: "🥬",
          },
          {
            name: "Onion",
            weight: "1 kg",
            price: 30,
            oldPrice: 38,
            off: "20% OFF",
            img: "/images/1618512496248-a07fe83aa8cb.jpg",
            emoji: "🧅",
          },
          {
            name: "Green Capsicum",
            weight: "250 g",
            price: 24,
            oldPrice: 30,
            off: "15% OFF",
            img: "/images/1563565375-f3fdfdbefa83.jpg",
            emoji: "🫑",
          },
        ],
      },
    ],
  },

  dairy: {
    iconEmoji: "🥛",
    iconImage: "/categories/dairy-milk.jpg",
    title: "Dairy & Milk",
    subtitle: "Milk, curd, paneer, cheese & more",
    shops: [
      {
        id: 201,
        name: "Milky Way",
        time: "15-25 min",
        rating: "4.8",
        reviews: 210,
        dist: "1.3 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1550572017-4fcdbb59cc32.jpg",
        tag: "Fresh Dairy",
      },
      {
        id: 202,
        name: "Dairy Fresh",
        time: "20-30 min",
        rating: "4.6",
        reviews: 130,
        dist: "1.3 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1526318896980-cf78c088247c.jpg",
        tag: "Milk & Paneer",
      },
      {
        id: 203,
        name: "Sharma Dairy",
        time: "25-35 min",
        rating: "4.5",
        reviews: 95,
        dist: "0.6 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1568584711271-6c929fb49b60.jpg",
        tag: "Pure Dairy",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.9",
        reviews: 150,
        dist: "0.5 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
    ],
    subgroups: [
      {
        id: "milk-dairy-products",
        title: "Milk & Dairy Products",
        items: [
          {
            name: "Amul Taaza Milk",
            weight: "1 L",
            price: 27,
            oldPrice: 32,
            off: "15% OFF",
            img: "/images/1550572017-edd951b55104.jpg",
            emoji: "🥛",
          },
          {
            name: "Amul Paneer",
            weight: "200 g",
            price: 92,
            oldPrice: 110,
            off: "16% OFF",
            img: "/images/1628088062854-d1870b4553da.jpg",
            emoji: "🧀",
          },
          {
            name: "Mother Dairy Curd",
            weight: "400 g",
            price: 45,
            oldPrice: 52,
            off: "16% OFF",
            img: "/images/1550572017-4fcdbb59cc32.jpg",
            emoji: "🥣",
          },
          {
            name: "Amul Gold Milk",
            weight: "500 ml",
            price: 33,
            oldPrice: 36,
            off: "10% OFF",
            img: "/images/1550572017-edd951b55104.jpg",
            emoji: "🥛",
          },
        ],
      },
      {
        id: "cheese-butter",
        title: "Cheese & Butter",
        items: [
          {
            name: "Amul Butter",
            weight: "100 g",
            price: 52,
            oldPrice: 58,
            off: "15% OFF",
            img: "/images/1589985270826-4b7bb135bc9d.jpg",
            emoji: "🧈",
          },
          {
            name: "Amul Cheese Slices",
            weight: "200 g",
            price: 130,
            oldPrice: 150,
            off: "16% OFF",
            img: "/images/1526318896980-cf78c088247c.jpg",
            emoji: "🧀",
          },
          {
            name: "Britannia Cheese Block",
            weight: "200 g",
            price: 125,
            oldPrice: 145,
            off: "16% OFF",
            img: "/images/1628088062854-d1870b4553da.jpg",
            emoji: "🧀",
          },
          {
            name: "Nandini Pure Cow Ghee",
            weight: "500 ml",
            price: 315,
            oldPrice: 350,
            off: "10% OFF",
            img: "/images/1550572017-4fcdbb59cc32.jpg",
            emoji: "🫙",
          },
        ],
      },
    ],
  },

  snacks: {
    iconEmoji: "🍿",
    iconImage: "/categories/snacks-drinks.jpg",
    title: "Snacks",
    subtitle: "Chips, biscuits, namkeen & more",
    shops: [
      {
        id: 301,
        name: "Snack World",
        time: "15-25 min",
        rating: "4.7",
        reviews: 180,
        dist: "0.7 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1568584711271-6c929fb49b60.jpg",
        tag: "Snacks & Treats",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.6",
        reviews: 140,
        dist: "1.1 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
      {
        id: 303,
        name: "Apna Mart",
        time: "25-35 min",
        rating: "4.5",
        reviews: 100,
        dist: "0.9 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1604719312566-8912e9227c6a.jpg",
        tag: "Daily Store",
      },
      {
        id: 1,
        name: "Ramesh Kirana Store",
        time: "15-25 min",
        rating: "4.8",
        reviews: 175,
        dist: "0.3 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1655522060985-6769176edff7.jpg",
        tag: "Kirana",
      },
    ],
    subgroups: [
      {
        id: "popular-snacks",
        title: "Popular Snacks",
        items: [
          {
            name: "Lays Classic",
            weight: "52 g",
            price: 20,
            oldPrice: 25,
            off: "20% OFF",
            img: "/images/1566478989037-eec170784d0b.jpg",
            emoji: "🥔",
          },
          {
            name: "Kurkure Masala",
            weight: "80 g",
            price: 20,
            oldPrice: 25,
            off: "20% OFF",
            img: "/images/1599490659213-e2b9527bd087.jpg",
            emoji: "🍿",
          },
          {
            name: "Britannia Good Day",
            weight: "200 g",
            price: 40,
            oldPrice: 50,
            off: "20% OFF",
            img: "/images/1558961363-fa8fdf82db35.jpg",
            emoji: "🍪",
          },
          {
            name: "Haldiram Aloo Bhujia",
            weight: "200 g",
            price: 55,
            oldPrice: 65,
            off: "15% OFF",
            img: "/images/1601049541289-9b1b7bbbfe19.jpg",
            emoji: "🥨",
          },
        ],
      },
      {
        id: "cookies-biscuits",
        title: "Cookies & Biscuits",
        items: [
          {
            name: "Oreo Vanilla",
            weight: "120 g",
            price: 30,
            oldPrice: 35,
            off: "20% OFF",
            img: "/images/1558961363-fa8fdf82db35.jpg",
            emoji: "🍪",
          },
          {
            name: "Hide & Seek",
            weight: "100 g",
            price: 32,
            oldPrice: 40,
            off: "20% OFF",
            img: "/images/1598256989800-fe5f95da9787.jpg",
            emoji: "🍫",
          },
          {
            name: "Parle-G Gold",
            weight: "250 g",
            price: 25,
            oldPrice: 30,
            off: "15% OFF",
            img: "/images/1558961363-fa8fdf82db35.jpg",
            emoji: "🍪",
          },
          {
            name: "Bourbon Biscuits",
            weight: "150 g",
            price: 35,
            oldPrice: 42,
            off: "15% OFF",
            img: "/images/1598256989800-fe5f95da9787.jpg",
            emoji: "🍪",
          },
        ],
      },
    ],
  },

  grocery: {
    iconEmoji: "🧺",
    iconImage: "/categories/atta-rice-dal.jpg",
    title: "Grocery",
    subtitle: "Daily grocery essentials, staples & kitchen needs",
    shops: [
      {
        id: 1,
        name: "Ramesh Kirana Store",
        time: "15-25 min",
        rating: "4.8",
        reviews: 240,
        dist: "0.3 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1655522060985-6769176edff7.jpg",
        tag: "Kirana",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.9",
        reviews: 150,
        dist: "0.5 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
      {
        id: 6,
        name: "Bhanu Kirana Store",
        time: "15-25 min",
        rating: "4.9",
        reviews: 110,
        dist: "0.4 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹149",
        img: "/images/1604719312566-8912e9227c6a.jpg",
        tag: "Kirana",
      },
    ],
    subgroups: [
      {
        id: "daily-staples",
        title: "Daily Staples",
        items: [
          {
            name: "Tata Salt",
            weight: "1 kg",
            price: 26,
            oldPrice: 30,
            off: "13% OFF",
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🧂",
          },
          {
            name: "Fortune Sugar",
            weight: "1 kg",
            price: 48,
            oldPrice: 55,
            off: "12% OFF",
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🍬",
          },
          {
            name: "Maggi 2-Minute Noodles",
            weight: "70 g",
            price: 14,
            oldPrice: 18,
            off: "22% OFF",
            img: "/images/maggi.jpg",
            emoji: "🍜",
          },
          {
            name: "Taj Mahal Tea",
            weight: "250 g",
            price: 140,
            oldPrice: 160,
            off: "12% OFF",
            img: "/images/1556679343-c7306c1976bc.jpg",
            emoji: "☕",
          },
        ],
      },
      {
        id: "spices-masalas",
        title: "Spices & Masalas",
        items: [
          {
            name: "Catch Red Chilli Powder",
            weight: "100 g",
            price: 38,
            oldPrice: 46,
            off: "17% OFF",
            img: "/images/1596040033229-a9821ebd058d.jpg",
            emoji: "🌶️",
          },
          {
            name: "MDH Turmeric Powder",
            weight: "100 g",
            price: 34,
            oldPrice: 40,
            off: "15% OFF",
            img: "/images/1615485500704-8e990f9900f7.jpg",
            emoji: "🧂",
          },
          {
            name: "Everest Garam Masala",
            weight: "100 g",
            price: 65,
            oldPrice: 78,
            off: "16% OFF",
            img: "/images/1596040033229-a9821ebd058d.jpg",
            emoji: "🌿",
          },
        ],
      },
    ],
  },

  "atta-dal": {
    iconEmoji: "🌾",
    iconImage: "/categories/atta-rice-dal.jpg",
    title: "Atta, Rice & Dal",
    subtitle: "Premium quality atta, grains, pulses & rice",
    shops: [
      {
        id: 1,
        name: "Ramesh Kirana Store",
        time: "15-25 min",
        rating: "4.8",
        reviews: 240,
        dist: "0.3 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1655522060985-6769176edff7.jpg",
        tag: "Kirana",
      },
      {
        id: 401,
        name: "Kisan Anna Bhandar",
        time: "20-30 min",
        rating: "4.7",
        reviews: 88,
        dist: "0.7 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1604719312566-8912e9227c6a.jpg",
        tag: "Grains & Dal",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.9",
        reviews: 150,
        dist: "0.5 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
    ],
    subgroups: [
      {
        id: "flours-grains",
        title: "Flours & Grains",
        items: [
          {
            name: "Aashirvaad Shudh Chakki Atta",
            weight: "5 kg",
            price: 225,
            oldPrice: 265,
            off: "15% OFF",
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🌾",
          },
          {
            name: "Fortune Chakki Fresh Atta",
            weight: "5 kg",
            price: 215,
            oldPrice: 250,
            off: "14% OFF",
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🌾",
          },
          {
            name: "Sooji / Rawa",
            weight: "500 g",
            price: 32,
            oldPrice: 38,
            off: "15% OFF",
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🍚",
          },
          {
            name: "Besan Gram Flour",
            weight: "500 g",
            price: 48,
            oldPrice: 58,
            off: "17% OFF",
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🟡",
          },
        ],
      },
      {
        id: "rice-pulses",
        title: "Rice & Pulses",
        items: [
          {
            name: "India Gate Basmati Rice",
            weight: "1 kg",
            price: 115,
            oldPrice: 140,
            off: "18% OFF",
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🍚",
          },
          {
            name: "Tata Sampann Toor Dal",
            weight: "1 kg",
            price: 155,
            oldPrice: 185,
            off: "16% OFF",
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🥣",
          },
          {
            name: "Tata Sampann Moong Dal",
            weight: "1 kg",
            price: 135,
            oldPrice: 160,
            off: "15% OFF",
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🥣",
          },
          {
            name: "Chana Dal",
            weight: "1 kg",
            price: 95,
            oldPrice: 115,
            off: "17% OFF",
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🟡",
          },
        ],
      },
    ],
  },

  bakery: {
    iconEmoji: "🍞",
    iconImage: "/categories/bakery-bread.jpg",
    title: "Bakery",
    subtitle: "Fresh breads, buns, cakes & breakfast treats",
    shops: [
      {
        id: 501,
        name: "Baker's Treat",
        time: "15-25 min",
        rating: "4.8",
        reviews: 160,
        dist: "0.6 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹199",
        img: "/images/1509440159596-0249088772ff.jpg",
        tag: "Fresh Bakery",
      },
      {
        id: 3,
        name: "Daily Needs Store",
        time: "20-30 min",
        rating: "4.9",
        reviews: 150,
        dist: "0.5 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹249",
        img: "/images/1698466632366-09fa1d925de6.jpg",
        tag: "Grocery",
      },
      {
        id: 502,
        name: "Sweet Home Bakery",
        time: "20-30 min",
        rating: "4.6",
        reviews: 95,
        dist: "1.0 km",
        isOpen: true,
        freeDeliveryText: "Free delivery above ₹299",
        img: "/images/1517686469429-8bdb88b9f907.jpg",
        tag: "Bakery & Sweets",
      },
    ],
    subgroups: [
      {
        id: "fresh-breads",
        title: "Fresh Breads & Buns",
        items: [
          {
            name: "Britannia Whole Wheat Bread",
            weight: "400 g",
            price: 45,
            oldPrice: 55,
            off: "18% OFF",
            img: "/images/1509440159596-0249088772ff.jpg",
            emoji: "🍞",
          },
          {
            name: "Harvest Gold White Bread",
            weight: "400 g",
            price: 38,
            oldPrice: 45,
            off: "15% OFF",
            img: "/images/1509440159596-0249088772ff.jpg",
            emoji: "🍞",
          },
          {
            name: "Pav Buns",
            weight: "Pack of 6",
            price: 25,
            oldPrice: 30,
            off: "16% OFF",
            img: "/images/1517686469429-8bdb88b9f907.jpg",
            emoji: "🥯",
          },
          {
            name: "Burger Buns",
            weight: "Pack of 2",
            price: 30,
            oldPrice: 36,
            off: "16% OFF",
            img: "/images/1517686469429-8bdb88b9f907.jpg",
            emoji: "🍔",
          },
        ],
      },
      {
        id: "cakes-rusk",
        title: "Cakes & Rusk",
        items: [
          {
            name: "Britannia Fruit Cake",
            weight: "120 g",
            price: 28,
            oldPrice: 35,
            off: "20% OFF",
            img: "/images/1517686469429-8bdb88b9f907.jpg",
            emoji: "🍰",
          },
          {
            name: "Britannia Toastea Premium Rusk",
            weight: "200 g",
            price: 40,
            oldPrice: 48,
            off: "16% OFF",
            img: "/images/1509440159596-0249088772ff.jpg",
            emoji: "🥖",
          },
          {
            name: "Chocolate Cupcake",
            weight: "Pack of 2",
            price: 50,
            oldPrice: 65,
            off: "23% OFF",
            img: "/images/1517686469429-8bdb88b9f907.jpg",
            emoji: "🧁",
          },
        ],
      },
    ],
  },
};

export default function CategoryRisingPanel({
  categoryId,
  categoryLabel,
  onClose,
  onSelectCategory: _onSelectCategory,
  onSelectShop,
  onViewAllShops,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onOpenProducts,
  shops = [],
}: CategoryRisingPanelProps) {
  // Wishlist heart toggles
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  const toggleWishlist = (name: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Helper to get cart quantity for an item
  const getQty = (name: string) => {
    const item = cartItems.find(
      (c) => c.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    return item ? item.qty : 0;
  };

  // Find or generate fallback category data
  const meta: CategoryMetadata = useMemo(() => {
    if (CATEGORY_PANEL_DATA[categoryId]) {
      return CATEGORY_PANEL_DATA[categoryId];
    }

    // Dynamic fallback for any other category
    const matchedProducts = ALL_SEARCH_PRODUCTS.filter((p) =>
      matchesCategory(categoryLabel || categoryId, p)
    );

    const relevantShops = shops.filter(
      (s) =>
        s.tag?.toLowerCase().includes(categoryId.toLowerCase()) ||
        s.category?.toLowerCase().includes(categoryId.toLowerCase()) ||
        s.name.toLowerCase().includes(categoryId.toLowerCase())
    );

    const finalShops =
      relevantShops.length > 0
        ? relevantShops.slice(0, 4).map((s, idx) => ({
            id: Number(s.id) || 900 + idx,
            name: s.name,
            time: s.time || "20-30 min",
            rating: String(s.rating || "4.8"),
            reviews: s.reviews_count || 120,
            dist: s.dist || "0.8 km",
            isOpen: true,
            freeDeliveryText: "Free delivery above ₹249",
            img: s.img || "/images/1698466632366-09fa1d925de6.jpg",
            tag: s.tag || categoryLabel,
          }))
        : [
            {
              id: 991,
              name: `${categoryLabel} Express`,
              time: "15-25 min",
              rating: "4.8",
              reviews: 140,
              dist: "0.6 km",
              isOpen: true,
              freeDeliveryText: "Free delivery above ₹199",
              img: "/images/1655522060985-6769176edff7.jpg",
              tag: categoryLabel,
            },
            {
              id: 3,
              name: "Daily Needs Store",
              time: "20-30 min",
              rating: "4.9",
              reviews: 150,
              dist: "0.5 km",
              isOpen: true,
              freeDeliveryText: "Free delivery above ₹249",
              img: "/images/1698466632366-09fa1d925de6.jpg",
              tag: "Grocery",
            },
          ];

    const group1 = matchedProducts.slice(0, 4).map((p) => ({
      name: p.name,
      weight: p.qty || p.unit || "1 unit",
      price: p.price,
      oldPrice: p.old ? parseInt(p.old.replace(/\D/g, "")) : Math.round(p.price * 1.2),
      off: p.off || "15% OFF",
      img: p.img || "/images/1582284540020-8acbe03f4924.jpg",
      emoji: p.emoji || "🛍️",
    }));

    const group2 = matchedProducts.slice(4, 8).map((p) => ({
      name: p.name,
      weight: p.qty || p.unit || "1 unit",
      price: p.price,
      oldPrice: p.old ? parseInt(p.old.replace(/\D/g, "")) : Math.round(p.price * 1.2),
      off: p.off || "18% OFF",
      img: p.img || "/images/1582284540020-8acbe03f4924.jpg",
      emoji: p.emoji || "🛍️",
    }));

    return {
      iconEmoji: "🛍️",
      title: categoryLabel || "Category",
      subtitle: `Fresh essentials & best deals for ${categoryLabel}`,
      shops: finalShops,
      subgroups: [
        {
          id: "popular-items",
          title: `Popular ${categoryLabel}`,
          items: group1.length > 0 ? group1 : [],
        },
        {
          id: "essential-items",
          title: `${categoryLabel} Essentials`,
          items: group2.length > 0 ? group2 : [],
        },
      ],
    };
  }, [categoryId, categoryLabel, shops]);

  // Convert shop card data to standard Shop object for detail view
  const handleShopClick = (shopData: (typeof meta.shops)[0]) => {
    const existing = shops.find(
      (s) =>
        s.id === shopData.id ||
        s.name.trim().toLowerCase() === shopData.name.trim().toLowerCase()
    );
    if (existing) {
      onSelectShop(existing);
    } else {
      onSelectShop({
        id: shopData.id,
        name: shopData.name,
        tag: shopData.tag,
        dist: shopData.dist,
        time: shopData.time,
        rating: shopData.rating,
        img: shopData.img,
        reviews_count: shopData.reviews,
      });
    }
  };

  const favoritesList = Object.keys(wishlist).filter((k) => wishlist[k]);

  return (
    <div
      key={categoryId}
      className="w-full bg-[#FFFFFF] min-h-[calc(100vh-120px)] border-t border-[#E8DFFF] animate-category-panel-rise overflow-hidden pt-2"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-5 md:px-7 space-y-4 pb-12 sm:pb-16">
        {/* 2. Category Panel Header (Icon + Title + Description + Close Button) */}
        <div className="flex items-center justify-between pt-1 pb-1">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Category Icon */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#F8F5FF] border border-[#E9DFFF] flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
              {meta.iconImage ? (
                <img
                  src={meta.iconImage}
                  alt={meta.title}
                  className="w-full h-full object-cover p-1 rounded-xl"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-xl sm:text-2xl">{meta.iconEmoji}</span>
              )}
            </div>

            {/* Title & Subtitle */}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-[#171329] tracking-tight leading-tight truncate">
                {meta.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#6B6580] leading-snug mt-0.5 line-clamp-1">
                {meta.subtitle}
              </p>
            </div>
          </div>

          {/* Quick Close / Reset to All Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#F3EEFF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white flex items-center justify-center text-xs font-bold transition-colors cursor-pointer shrink-0 ml-2 shadow-2xs"
            title="Close category and return to All"
            aria-label="Close category"
          >
            ✕
          </button>
        </div>

        {/* 3. Nearby Shops Section (Master Shop Carousel matching All feed 1:1) */}
        {meta.shops && meta.shops.length > 0 && (
          <MasterShopCarousel
            title="Nearby Shops"
            icon={<span>🏪</span>}
            shops={meta.shops}
            onSelectShop={handleShopClick}
            onSeeAll={onViewAllShops}
            favorites={favoritesList}
            onToggleFav={(name, e) => toggleWishlist(name, e)}
          />
        )}

        {/* 4. Sub-category Product Carousels (Master Product Carousel matching All feed 1:1) */}
        {meta.subgroups &&
          meta.subgroups.map((group) => {
            const mappedItems = group.items.map((prod) => ({
              ...prod,
              shop: meta.shops[0]?.name || "Daily Needs Store",
              dist: meta.shops[0]?.dist || "0.4 km",
            }));

            return (
              <MasterProductCarousel
                key={group.id}
                title={group.title}
                icon={<span>{group.items[0]?.emoji || meta.iconEmoji || "🛍️"}</span>}
                items={mappedItems}
                cartItems={cartItems}
                onAdd={(item, e) => {
                  onAddToCart(
                    {
                      name: item.name,
                      price: item.price,
                      shop: item.shop || meta.shops[0]?.name || "Daily Needs Store",
                      emoji: item.emoji || "🛍️",
                      img: item.img,
                      unit: item.weight || item.unit,
                    },
                    e
                  );
                }}
                onRemove={onRemoveFromCart}
                onSeeAll={() =>
                  onOpenProducts({
                    title: group.title,
                    category: categoryId,
                    collection: group.id,
                  })
                }
                favorites={favoritesList}
                onToggleFav={(name, e) => toggleWishlist(name, e)}
              />
            );
          })}

        {/* 5. View Full Category Catalog CTA Button */}
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={() =>
              onOpenProducts({
                title: `All ${meta.title} Products`,
                category: categoryId,
              })
            }
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white hover:bg-[#F3EEFF] border border-[#E9DFFF] text-[#6C2BD9] font-bold text-xs sm:text-sm transition-all shadow-2xs hover:shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
          >
            <span>Explore all {meta.title} products</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
