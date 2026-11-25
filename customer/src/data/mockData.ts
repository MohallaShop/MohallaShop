import type { CategoryItem, ProductItem, Shop } from "@/types";

export type DealItem = ProductItem & {
  old?: string;
};

export const CATEGORIES: CategoryItem[] = [
  { emoji: "🏪", label: "All\nCategories" },
  { emoji: "🍎", label: "Fruits &\nVegetables" },
  { emoji: "🥛", label: "Dairy &\nMilk" },
  { emoji: "🧅", label: "Grocery &\nStaples" },
  { emoji: "🥤", label: "Snacks &\nDrinks" },
  { emoji: "🧴", label: "Personal\nCare" },
  { emoji: "💊", label: "Pharmacy" },
  { emoji: "📱", label: "Electronics" },
  { emoji: "•••", label: "More" },
];

export const SHOPS: Shop[] = [
  {
    id: 1,
    slug: "daily-needs-store",
    name: "Daily Needs Store",
    tag: "Grocery",
    dist: "0.5 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.9",
    img: "/images/1698466632366-09fa1d925de6.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 2,
    slug: "medplus-pharmacy",
    name: "MedPlus Pharmacy",
    tag: "Pharmacy",
    dist: "0.7 km · Civil Lines",
    time: "15–20 min",
    min: "₹199",
    rating: "4.9",
    img: "/images/1642055514517-7b52288890ec.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 3,
    slug: "ramesh-kirana-store",
    name: "Ramesh Kirana Store",
    tag: "Grocery",
    dist: "0.3 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1655522060985-6769176edff7.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 4,
    slug: "gadget-hub",
    name: "Gadget Hub – Mobile & Electronics Store",
    tag: "Electronics",
    dist: "1.0 km · Civil Lines",
    time: "25–35 min",
    min: "₹299",
    rating: "4.6",
    img: "/images/1606824722920-4c652a70f348.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 5,
    slug: "apna-sabzi-bhandar",
    name: "Apna Sabzi Bhandar Fresh & Vegetables",
    tag: "Fruits & Veg",
    dist: "0.6 km · Civil Lines",
    time: "15–20 min",
    min: "₹99",
    rating: "4.7",
    img: "/images/1542838132-92c53300491e.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 6,
    slug: "bhanu-kirana-daily-needs",
    name: "Bhanu Kirana & Daily Needs",
    tag: "Grocery",
    dist: "0.4 km · Morena",
    time: "15–25 min",
    min: "₹99",
    rating: "4.9",
    img: "/images/1698466632366-09fa1d925de6.jpg",
    area: "Morena",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 7,
    slug: "krishna-dairy-milk",
    name: "Krishna Dairy & Sweets",
    tag: "Dairy & Milk",
    dist: "0.4 km · Civil Lines",
    time: "10–20 min",
    min: "₹79",
    rating: "4.9",
    img: "/images/1634141510639-d691d86f47be.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 8,
    slug: "bake-fresh-bakery",
    name: "Bake Fresh Bakery & Confectionery",
    tag: "Bakery",
    dist: "0.8 km · Civil Lines",
    time: "15–25 min",
    min: "₹120",
    rating: "4.8",
    img: "/images/1509440159596-0249088772ff.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 9,
    slug: "agarwal-sweets-snacks",
    name: "Agarwal Sweets & Namkeen Hub",
    tag: "Snacks",
    dist: "0.5 km · Civil Lines",
    time: "15–20 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 10,
    slug: "kisan-atta-chakkhi",
    name: "Kisan Atta Chakkhi & Foodgrains",
    tag: "Atta, Rice & Dal",
    dist: "0.9 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.7",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 11,
    slug: "shree-pharmacy",
    name: "Shree Pharmacy & Medical Store",
    tag: "Pharmacy",
    dist: "0.6 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 12,
    slug: "city-electronics",
    name: "City Electronics & Mobile Hub",
    tag: "Electronics",
    dist: "0.9 km · Civil Lines",
    time: "25–35 min",
    min: "₹299",
    rating: "4.7",
    img: "/images/1593642632559-0c6d3fc62b89.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 13,
    slug: "beauty-care-store",
    name: "Beauty & Personal Care Store",
    tag: "Personal Care",
    dist: "0.7 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.8",
    img: "/images/1569718212165-3a8278d5f624.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 14,
    slug: "home-care-supplies",
    name: "Home Care & Cleaning Supplies",
    tag: "Household",
    dist: "0.8 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.7",
    img: "/images/1584464491033-06628f3a6b7b.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 15,
    slug: "sweet-treats-bakery",
    name: "Sweet Treats Bakery & sweets",
    tag: "Bakery",
    dist: "0.5 km · Civil Lines",
    time: "15–20 min",
    min: "₹99",
    rating: "4.9",
    img: "/images/1509440159596-0249088772ff.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
  {
    id: 16,
    slug: "organic-fruits-corner",
    name: "Organic Fruits & Vegetables Corner",
    tag: "Fruits & Veg",
    dist: "0.8 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1553279768-865429fa0078.jpg",
    area: "Civil Lines",
    isOpen: true,
    instantDelivery: true,
  },
];

export function slugifyShop(name: string): string {
  return (name || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findShopByIdOrSlug(idOrSlug: string, shops: Shop[]): Shop | undefined {
  if (!idOrSlug) return undefined;
  const decoded = decodeURIComponent(idOrSlug).trim().toLowerCase();
  return (
    shops.find((s) => s.id !== undefined && s.id.toString() === decoded) ||
    shops.find((s) => s.slug && s.slug.toLowerCase() === decoded) ||
    shops.find((s) => slugifyShop(s.name) === decoded) ||
    shops.find((s) => s.name.toLowerCase() === decoded) ||
    shops.find((s) => s.name.toLowerCase().includes(decoded) || decoded.includes(s.name.toLowerCase()))
  );
}

export const DEALS_DATA: DealItem[] = [
  {
    name: "Maggi 70g",
    price: 14,
    old: "₹18",
    off: "22% OFF",
    emoji: "🍜",
    shop: "Ramesh Kirana Store",
    img: "/images/maggi.jpg",
  },
  {
    name: "Tomato 1kg",
    price: 25,
    old: "₹35",
    off: "28% OFF",
    emoji: "🍅",
    shop: "Fresh Bazaar",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    sizes: [
      { name: "500 g", price: 14, mrp: 20 },
      { name: "1 kg", price: 25, mrp: 35 },
      { name: "2 kg", price: 48, mrp: 70 },
    ],
  },
  {
    name: "Potato 1kg",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    emoji: "🥔",
    shop: "Ramesh Kirana Store",
    img: "/images/1590165482129-1b8b27698780.jpg",
    sizes: [
      { name: "1 kg", price: 22, mrp: 30 },
      { name: "2 kg", price: 42, mrp: 60 },
      { name: "5 kg", price: 99, mrp: 150 },
    ],
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹36",
    off: "22% OFF",
    emoji: "🧅",
    shop: "Ramesh Kirana Store",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
    sizes: [
      { name: "1 kg", price: 28, mrp: 36 },
      { name: "2 kg", price: 54, mrp: 75 },
      { name: "5 kg", price: 130, mrp: 190 },
    ],
  },
  {
    name: "Fresh Bread 400g",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    emoji: "🍞",
    shop: "Daily Needs Store",
    img: "/categories/bakery-bread.jpg",
  },
  {
    name: "Farm Eggs (6 pcs)",
    price: 36,
    old: "₹46",
    off: "22% OFF",
    emoji: "🥚",
    shop: "Fresh Bazaar",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
  },
  {
    name: "Banana (1 Dozen)",
    price: 64,
    old: "₹85",
    off: "25% OFF",
    emoji: "🍌",
    shop: "Fresh Bazaar",
    img: "/images/1587132137056-bfbf0166836e.jpg",
  },
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    emoji: "🥛",
    shop: "Ramesh Kirana Store",
    img: "/images/1634141510639-d691d86f47be.jpg",
    sizes: [
      { name: "500 ml", price: 32, mrp: 35 },
      { name: "1 Litre", price: 64, mrp: 70 },
      { name: "2 Litre", price: 125, mrp: 140 },
    ],
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "16% OFF",
    emoji: "🌾",
    shop: "Daily Needs Store",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    sizes: [
      { name: "1 kg", price: 65, mrp: 75 },
      { name: "5 kg", price: 285, mrp: 340 },
      { name: "10 kg", price: 540, mrp: 650 },
    ],
  },
  {
    name: "Red Apple 1kg",
    price: 120,
    old: "₹160",
    off: "25% OFF",
    emoji: "🍎",
    shop: "Ramesh Kirana Store",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
    sizes: [
      { name: "500 g", price: 65, mrp: 85 },
      { name: "1 kg", price: 120, mrp: 160 },
      { name: "2 kg", price: 230, mrp: 310 },
    ],
  },
  {
    name: "Surf Excel 1kg",
    price: 199,
    old: "₹250",
    off: "20% OFF",
    emoji: "🧺",
    shop: "Daily Needs Store",
    img: "/images/1593095948071-474c5cc2989d.jpg",
    sizes: [
      { name: "500 g", price: 99, mrp: 125 },
      { name: "1 kg", price: 199, mrp: 250 },
      { name: "3 kg", price: 549, mrp: 750 },
    ],
  },
  {
    name: "Basmati Rice 5kg",
    price: 349,
    old: "₹420",
    off: "17% OFF",
    emoji: "🍚",
    shop: "Daily Needs Store",
    img: "/images/1586201375761-83865001e31c.jpg",
    sizes: [
      { name: "1 kg", price: 75, mrp: 95 },
      { name: "5 kg", price: 349, mrp: 420 },
      { name: "10 kg", price: 680, mrp: 840 },
    ],
  },
  {
    name: "Tomato 1kg",
    price: 25,
    old: "₹35",
    off: "28% OFF",
    emoji: "🍅",
    shop: "Ramesh Kirana Store",
    img: "/images/1582284540020-8acbe03f4924.jpg",
  },
  {
    name: "Potato 1kg",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    emoji: "🥔",
    shop: "Ramesh Kirana Store",
    img: "/images/1590165482129-1b8b27698780.jpg",
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹40",
    off: "30% OFF",
    emoji: "🧅",
    shop: "Ramesh Kirana Store",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
  },
  {
    name: "Toor Dal 1kg",
    price: 128,
    old: "₹155",
    off: "17% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1515543237350-b3eea1ec8082.jpg",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    emoji: "🫙",
    shop: "Daily Needs Store",
    img: "/images/1474979266404-7eaacbcd87c5.jpg",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    emoji: "🥣",
    shop: "Ramesh Kirana Store",
    img: "/images/1559598467-f8b76c8155d0.jpg",
  },
  {
    name: "Spinach 500g",
    price: 24,
    old: "₹35",
    off: "31% OFF",
    emoji: "🥬",
    shop: "Fresh Bazaar",
    img: "/images/1576045057995-568f588f82fb.jpg",
  },
  {
    name: "Carrot 1kg",
    price: 38,
    old: "₹50",
    off: "24% OFF",
    emoji: "🥕",
    shop: "Fresh Bazaar",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
  },
  {
    name: "Mango 1kg",
    price: 110,
    old: "₹145",
    off: "24% OFF",
    emoji: "🥭",
    shop: "Fresh Bazaar",
    img: "/images/1553279768-865429fa0078.jpg",
  },
  {
    name: "Eggs (12 pcs)",
    price: 84,
    old: "₹100",
    off: "16% OFF",
    emoji: "🥚",
    shop: "Fresh Bazaar",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
  },
  {
    name: "Fresh Paneer 200g",
    price: 78,
    old: "₹95",
    off: "17% OFF",
    emoji: "🧀",
    shop: "Fresh Bazaar",
    img: "/images/1631452180519-c014fe946bc7.jpg",
  },
  {
    name: "Salt 1kg",
    price: 20,
    old: "₹24",
    off: "15% OFF",
    emoji: "🧂",
    shop: "Daily Needs Store",
    img: "/images/1585751119414-ef2636f8aede.jpg",
  },
  {
    name: "Sugar 1kg",
    price: 48,
    old: "₹62",
    off: "20% OFF",
    emoji: "🍬",
    shop: "Ramesh Kirana Store",
    img: "/categories/atta-rice-dal.jpg",
  },
  {
    name: "Potato Chips 50g",
    price: 20,
    old: "₹25",
    off: "20% OFF",
    emoji: "🍟",
    shop: "Ramesh Kirana Store",
    img: "/categories/snacks-drinks.jpg",
  },
  {
    name: "Cold Drink 750ml",
    price: 40,
    old: "₹45",
    off: "11% OFF",
    emoji: "🥤",
    shop: "Daily Needs Store",
    img: "/images/1622483767028-3f66f32aef97.jpg",
  },
  {
    name: "Capsicum 500g",
    price: 40,
    old: "₹50",
    off: "18% OFF",
    emoji: "🫑",
    shop: "Fresh Bazaar",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
  },
  {
    name: "Sweet Corn 2 pcs",
    price: 36,
    old: "₹45",
    off: "20% OFF",
    emoji: "🌽",
    shop: "Fresh Bazaar",
    img: "/images/1551754655-cd27e38d2076.jpg",
  },
  {
    name: "Chicken Breast 500g",
    price: 179,
    old: "₹220",
    off: "18% OFF",
    emoji: "🍗",
    shop: "Fresh Bazaar",
    img: "/images/1604503468506-a8da13d82791.jpg",
  },
  {
    name: "Paracetamol 10 tabs",
    price: 18,
    old: "₹25",
    off: "28% OFF",
    emoji: "💊",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
  {
    name: "Hand Sanitizer 300ml",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    emoji: "🧴",
    shop: "MedPlus Pharmacy",
    img: "/images/1584744982491-665216d95f8b.jpg",
  },
  {
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    emoji: "🍊",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
  },
  {
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    emoji: "😷",
    shop: "MedPlus Pharmacy",
    img: "/images/1609501676725-7186f017a4b7.jpg",
  },
  {
    name: "USB-C Charger 65W",
    price: 699,
    old: "₹899",
    off: "22% OFF",
    emoji: "🔌",
    shop: "Gadget Hub",
    img: "/images/1593642632559-0c6d3fc62b89.jpg",
  },
  {
    name: "Wireless Earbuds",
    price: 1299,
    old: "₹1799",
    off: "27% OFF",
    emoji: "🎧",
    shop: "Gadget Hub",
    img: "/images/1590658268037-6bf12165a8df.jpg",
    colors: [
      { name: "Midnight Black", colorCode: "#0F172A" },
      { name: "Pearl White", colorCode: "#F8FAFC" },
      { name: "Ocean Blue", colorCode: "#2563EB" },
    ],
    sizes: [
      { name: "Standard Case", price: 1299, mrp: 1799 },
      { name: "Pro ANC Case", price: 1699, mrp: 2299 },
    ],
  },
  {
    name: "Power Bank 20000mAh",
    price: 1799,
    old: "₹2499",
    off: "28% OFF",
    emoji: "🔋",
    shop: "Gadget Hub",
    img: "/images/1609091839311-d5365f9ff1c5.jpg",
    colors: [
      { name: "Matte Black", colorCode: "#171717" },
      { name: "Ocean Blue", colorCode: "#1E40AF" },
      { name: "Silver", colorCode: "#CBD5E1" },
    ],
  },
  {
    name: "Phone Stand",
    price: 249,
    old: "₹349",
    off: "28% OFF",
    emoji: "📱",
    shop: "Gadget Hub",
    img: "/images/1586953208448-b95a79798f07.jpg",
    colors: [
      { name: "Silver Metal", colorCode: "#94A3B8" },
      { name: "Space Gray", colorCode: "#334155" },
      { name: "Rose Gold", colorCode: "#FB7185" },
    ],
  },
  {
    name: "Men's Cotton Regular Fit T-Shirt",
    price: 299,
    old: "₹599",
    off: "50% OFF",
    emoji: "👕",
    shop: "Daily Needs Store",
    img: "/images/1555664424-778a1e5e1b48.jpg",
    category: "Clothing & Apparel",
    colors: [
      { name: "Navy Blue", colorCode: "#1E3A8A" },
      { name: "Jet Black", colorCode: "#09090B" },
      { name: "Crimson Red", colorCode: "#DC2626" },
      { name: "Olive Green", colorCode: "#15803D" },
    ],
    sizes: [
      { name: "S (38)", price: 299, mrp: 599 },
      { name: "M (40)", price: 299, mrp: 599 },
      { name: "L (42)", price: 299, mrp: 599 },
      { name: "XL (44)", price: 349, mrp: 699 },
    ],
  },
  {
    name: "Stainless Steel Water Bottle",
    price: 249,
    old: "₹499",
    off: "50% OFF",
    emoji: "🍶",
    shop: "Daily Needs Store",
    img: "/images/1563453392212-326f5e854473.jpg",
    category: "Home & Kitchen",
    colors: [
      { name: "Matte Black", colorCode: "#171717" },
      { name: "Steel Silver", colorCode: "#CBD5E1" },
      { name: "Teal Green", colorCode: "#0D9488" },
    ],
    sizes: [
      { name: "500 ml", price: 249, mrp: 499 },
      { name: "750 ml", price: 299, mrp: 599 },
      { name: "1000 ml", price: 349, mrp: 699 },
    ],
  },
  {
    name: "Moong Dal 1kg",
    price: 118,
    old: "₹145",
    off: "18% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1543339308-43e59d6b73a6.jpg",
  },
  {
    name: "Chana Dal 1kg",
    price: 99,
    old: "₹125",
    off: "20% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1586201375761-83865001e31c.jpg",
  },
  {
    name: "Sunflower Oil 1L",
    price: 135,
    old: "₹165",
    off: "18% OFF",
    emoji: "🌻",
    shop: "Daily Needs Store",
    img: "/images/1558618666-fcd25c85cd64.jpg",
  },
  {
    name: "Maggi Noodles 4pk",
    price: 68,
    old: "₹85",
    off: "20% OFF",
    emoji: "🍜",
    shop: "Ramesh Kirana Store",
    img: "/images/1569718212165-3a8278d5f624.jpg",
  },
  {
    name: "Biscuits Pack",
    price: 30,
    old: "₹40",
    off: "25% OFF",
    emoji: "🍪",
    shop: "Ramesh Kirana Store",
    img: "/images/1558961363-fa8fdf82db35.jpg",
  },
  {
    name: "Tea Powder 500g",
    price: 149,
    old: "₹185",
    off: "19% OFF",
    emoji: "🍵",
    shop: "Ramesh Kirana Store",
    img: "/images/1544787219-7f47ccb76574.jpg",
  },
  {
    name: "Coffee 200g",
    price: 229,
    old: "₹285",
    off: "19% OFF",
    emoji: "☕",
    shop: "Ramesh Kirana Store",
    img: "/images/1559056199-641a0ac8b55e.jpg",
  },
  {
    name: "Salt 1kg",
    price: 18,
    old: "₹25",
    off: "28% OFF",
    emoji: "🧂",
    shop: "Daily Needs Store",
    img: "/images/1518110925495-5fe2fda0442c.jpg",
  },
  {
    name: "Sugar 1kg",
    price: 45,
    old: "₹58",
    off: "22% OFF",
    emoji: "🍬",
    shop: "Daily Needs Store",
    img: "/images/1550159930-40066082a4fc.jpg",
  },
  {
    name: "Dettol Soap 3pk",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    emoji: "🧼",
    shop: "Daily Needs Store",
    img: "/images/1584464491033-06628f3a6b7b.jpg",
  },
  {
    name: "Colgate 200g",
    price: 89,
    old: "₹110",
    off: "19% OFF",
    emoji: "🪥",
    shop: "Daily Needs Store",
    img: "/images/1598256989800-fe5f95da9787.jpg",
  },
  {
    name: "Amla Hair Oil 200ml",
    price: 65,
    old: "₹85",
    off: "23% OFF",
    emoji: "💆",
    shop: "Daily Needs Store",
    img: "/images/1526045612212-70caf35c14df.jpg",
  },
  {
    name: "Lemon 500g",
    price: 35,
    old: "₹48",
    off: "27% OFF",
    emoji: "🍋",
    shop: "Fresh Bazaar",
    img: "/images/1533038590840-1cde6e668a91.jpg",
  },
  {
    name: "Brinjal 500g",
    price: 22,
    old: "₹32",
    off: "31% OFF",
    emoji: "🍆",
    shop: "Fresh Bazaar",
    img: "/images/1659261200833-ec8761558af7.jpg",
  },
  {
    name: "Capsicum 3 pcs",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    emoji: "🫑",
    shop: "Fresh Bazaar",
    img: "/images/1563565375-f3fdfdbefa83.jpg",
  },
  {
    name: "Cucumber 4 pcs",
    price: 28,
    old: "₹38",
    off: "26% OFF",
    emoji: "🥒",
    shop: "Fresh Bazaar",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
  },
  {
    name: "Watermelon 1pc",
    price: 79,
    old: "₹110",
    off: "28% OFF",
    emoji: "🍉",
    shop: "Fresh Bazaar",
    img: "/images/1563114773-84221bd62daa.jpg",
  },
  {
    name: "BP Monitor",
    price: 1199,
    old: "₹1599",
    off: "25% OFF",
    emoji: "🩺",
    shop: "MedPlus Pharmacy",
    img: "/images/1615461066841-6116e61058f4.jpg",
  },
  {
    name: "Glucose D 500g",
    price: 89,
    old: "₹115",
    off: "22% OFF",
    emoji: "⚡",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-edd951b55104.jpg",
  },
  {
    name: "Eye Drops 10ml",
    price: 55,
    old: "₹75",
    off: "26% OFF",
    emoji: "👁️",
    shop: "MedPlus Pharmacy",
    img: "/images/1559757148-5c350d0d3c56.jpg",
  },
  {
    name: "Screen Protector",
    price: 169,
    old: "₹249",
    off: "32% OFF",
    emoji: "🛡️",
    shop: "Gadget Hub",
    img: "/images/1601784551446-20c9e07cdbdb.jpg",
  },
  {
    name: "Bluetooth Speaker",
    price: 999,
    old: "₹1499",
    off: "33% OFF",
    emoji: "🔊",
    shop: "Gadget Hub",
    img: "/images/1608043152269-423dbba4e7e1.jpg",
  },
  {
    name: "Selfie Stick",
    price: 299,
    old: "₹449",
    off: "33% OFF",
    emoji: "🤳",
    shop: "Gadget Hub",
    img: "/images/1585565804112-f201f68c48b4.jpg",
  },
  {
    name: "Wheat Biscuits",
    price: 40,
    old: "₹55",
    off: "27% OFF",
    emoji: "🌾",
    shop: "Ramesh Kirana Store",
    img: "/images/1534432182912-63863115e106.jpg",
  },
  {
    name: "Peanut Butter 400g",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    emoji: "🥜",
    shop: "Daily Needs Store",
    img: "/images/1590080875515-8a3a8dc5735e.jpg",
  },
  {
    name: "Honey 500g",
    price: 249,
    old: "₹320",
    off: "22% OFF",
    emoji: "🍯",
    shop: "Daily Needs Store",
    img: "/images/1587049352846-4a222e784d38.jpg",
  },
  {
    name: "Green Tea 25 bags",
    price: 119,
    old: "₹160",
    off: "25% OFF",
    emoji: "🍵",
    shop: "Daily Needs Store",
    img: "/images/1556679343-c7306c1976bc.jpg",
  },
  {
    name: "Chips Lays 3pk",
    price: 60,
    old: "₹80",
    off: "25% OFF",
    emoji: "🥔",
    shop: "Ramesh Kirana Store",
    img: "/images/1566478989037-eec170784d0b.jpg",
  },
  {
    name: "Namkeen Mix 400g",
    price: 75,
    old: "₹100",
    off: "25% OFF",
    emoji: "🥨",
    shop: "Ramesh Kirana Store",
    img: "/images/1599490659213-e2b9527bd087.jpg",
  },
  {
    name: "Ghee 500ml",
    price: 299,
    old: "₹380",
    off: "21% OFF",
    emoji: "🫙",
    shop: "Ramesh Kirana Store",
    img: "/images/1628088062854-d1870b4553da.jpg",
  },
  {
    name: "Masala Chai 250g",
    price: 99,
    old: "₹130",
    off: "23% OFF",
    emoji: "☕",
    shop: "Ramesh Kirana Store",
    img: "/images/1576092768241-dec231879fc3.jpg",
  },
  {
    name: "Shampoo 200ml",
    price: 129,
    old: "₹170",
    off: "24% OFF",
    emoji: "🧴",
    shop: "Daily Needs Store",
    img: "/images/1585751119414-ef2636f8aede.jpg",
  },
  {
    name: "Face Wash 100ml",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🧖",
    shop: "Daily Needs Store",
    img: "/images/1556228720-195a672e8a03.jpg",
  },
  {
    name: "Body Lotion 200ml",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🧴",
    shop: "Daily Needs Store",
    img: "/images/1601049541289-9b1b7bbbfe19.jpg",
  },
  {
    name: "Strawberry 250g",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🍓",
    shop: "Fresh Bazaar",
    img: "/images/1464965911861-746a04b4bca6.jpg",
  },
  {
    name: "Grapes 500g",
    price: 75,
    old: "₹100",
    off: "25% OFF",
    emoji: "🍇",
    shop: "Fresh Bazaar",
    img: "/images/1537640538966-79f369143f8f.jpg",
  },
  {
    name: "Papaya 1kg",
    price: 55,
    old: "₹75",
    off: "26% OFF",
    emoji: "🍈",
    shop: "Fresh Bazaar",
    img: "/images/1526318896980-cf78c088247c.jpg",
  },
  {
    name: "Cauliflower 1pc",
    price: 30,
    old: "₹45",
    off: "33% OFF",
    emoji: "🥦",
    shop: "Fresh Bazaar",
    img: "/images/1568584711271-6c929fb49b60.jpg",
  },
  {
    name: "Peas 500g",
    price: 35,
    old: "₹50",
    off: "30% OFF",
    emoji: "🫛",
    shop: "Fresh Bazaar",
    img: "/images/1587486913049-53fc88980cfc.jpg",
  },
  {
    name: "Corn 4 pcs",
    price: 40,
    old: "₹55",
    off: "27% OFF",
    emoji: "🌽",
    shop: "Fresh Bazaar",
    img: "/images/1551754655-cd27e38d2076.jpg",
  },
  {
    name: "Coriander 100g",
    price: 12,
    old: "₹18",
    off: "33% OFF",
    emoji: "🌿",
    shop: "Fresh Bazaar",
    img: "/images/1585032226651-759b368d7246.jpg",
  },
  {
    name: "Ginger 200g",
    price: 22,
    old: "₹32",
    off: "31% OFF",
    emoji: "🫚",
    shop: "Fresh Bazaar",
    img: "/images/1615485500704-8e990f9900f7.jpg",
  },
  {
    name: "Garlic 200g",
    price: 28,
    old: "₹40",
    off: "30% OFF",
    emoji: "🧄",
    shop: "Fresh Bazaar",
    img: "/images/1615485290382-441e4d049cb5.jpg",
  },
  {
    name: "Phenyl 500ml",
    price: 49,
    old: "₹65",
    off: "24% OFF",
    emoji: "🧹",
    shop: "Daily Needs Store",
    img: "/images/1583947581924-860bda6a26df.jpg",
  },
  {
    name: "Detergent Powder 2kg",
    price: 179,
    old: "₹230",
    off: "22% OFF",
    emoji: "🫧",
    shop: "Daily Needs Store",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "Bathroom Cleaner",
    price: 69,
    old: "₹90",
    off: "23% OFF",
    emoji: "🚽",
    shop: "Daily Needs Store",
    img: "/images/1563453392212-326f5e854473.jpg",
  },
  {
    name: "Dish Wash Gel 500ml",
    price: 79,
    old: "₹105",
    off: "24% OFF",
    emoji: "🍽️",
    shop: "Daily Needs Store",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "Ceiling Fan",
    price: 1299,
    old: "₹1799",
    off: "27% OFF",
    emoji: "🌀",
    shop: "Gadget Hub",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "LED Bulb 9W 4pk",
    price: 189,
    old: "₹260",
    off: "27% OFF",
    emoji: "💡",
    shop: "Gadget Hub",
    img: "/images/1555664424-778a1e5e1b48.jpg",
  },
  {
    name: "Extension Cord 6m",
    price: 349,
    old: "₹480",
    off: "27% OFF",
    emoji: "🔌",
    shop: "Gadget Hub",
    img: "/images/1558618666-fcd25c85cd64.jpg",
  },
  {
    name: "Notebook A4 3pk",
    price: 79,
    old: "₹110",
    off: "28% OFF",
    emoji: "📓",
    shop: "Daily Needs Store",
    img: "/images/1531346878377-a5be20888e57.jpg",
  },
  {
    name: "Pen Set 10 pcs",
    price: 45,
    old: "₹65",
    off: "30% OFF",
    emoji: "🖊️",
    shop: "Daily Needs Store",
    img: "/images/1583485088034-697b5bc54ccd.jpg",
  },
  {
    name: "Butter 500g",
    price: 225,
    old: "₹270",
    off: "16% OFF",
    emoji: "🧈",
    shop: "Ramesh Kirana Store",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
  },
  {
    name: "Bread Loaf",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    emoji: "🍞",
    shop: "Ramesh Kirana Store",
    img: "/images/1509440159596-0249088772ff.jpg",
  },
  {
    name: "Jam Strawberry 500g",
    price: 119,
    old: "₹155",
    off: "23% OFF",
    emoji: "🍓",
    shop: "Ramesh Kirana Store",
    img: "/images/1564501049412-61c2a3083791.jpg",
  },
  {
    name: "Cornflakes 500g",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🌽",
    shop: "Daily Needs Store",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
  },
  {
    name: "Oats 1kg",
    price: 169,
    old: "₹220",
    off: "23% OFF",
    emoji: "🥣",
    shop: "Daily Needs Store",
    img: "/images/1584285405429-136bf988919c.jpg",
  },
  {
    name: "Juice Orange 1L",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🍊",
    shop: "Ramesh Kirana Store",
    img: "/images/1621506289937-a8e4df240d0b.jpg",
  },
  {
    name: "Soft Drink 2L",
    price: 65,
    old: "₹85",
    off: "23% OFF",
    emoji: "🥤",
    shop: "Ramesh Kirana Store",
    img: "/images/1622483767028-3f66f32aef97.jpg",
  },
  {
    name: "Coconut Water 500ml",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    emoji: "🥥",
    shop: "Fresh Bazaar",
    img: "/images/1546173159-315724a31696.jpg",
  },
  {
    name: "Aloe Vera Gel 200ml",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🌿",
    shop: "MedPlus Pharmacy",
    img: "/images/1570197788417-0e82375c9371.jpg",
  },
  {
    name: "Multivitamin 30 tabs",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    emoji: "💊",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
  {
    name: "Bandage Roll 5m",
    price: 35,
    old: "₹50",
    off: "30% OFF",
    emoji: "🩹",
    shop: "MedPlus Pharmacy",
    img: "/images/1603398938378-e54eab446dde.jpg",
  },
  {
    name: "Thermometer Digital",
    price: 299,
    old: "₹420",
    off: "28% OFF",
    emoji: "🌡️",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
];

export const SHOP_PRODUCTS: ProductItem[] = [
  // ─── 1. Fruits & Vegetables (Fresh Bazaar) ───
  { name: "Fresh Tomato", qty: "1 kg", price: 25, emoji: "🍅", off: "11% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1582284540020-8acbe03f4924.jpg" },
  { name: "Potato (Aloo)", qty: "1 kg", price: 22, emoji: "🥔", off: "8% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1590165482129-1b8b27698780.jpg" },
  { name: "Red Onion (Pyaaz)", qty: "1 kg", price: 30, emoji: "🧅", off: "6% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1618512496248-a07fe83aa8cb.jpg" },
  { name: "Fresh Green Spinach (Palak)", qty: "500 g", price: 28, emoji: "🥬", off: "15% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1576045057995-568f588f82fb.jpg" },
  { name: "Crunchy Carrots (Gajar)", qty: "1 kg", price: 42, emoji: "🥕", off: "10% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1598170845058-32b9d6a5da37.jpg" },
  { name: "Fresh Cauliflower (Gobhi)", qty: "1 pc", price: 35, emoji: "🥦", off: "12% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1568584711075-3d021a7c3ca3.jpg" },
  { name: "Juicy Mango", qty: "1 kg", price: 130, emoji: "🥭", off: "18% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1553279768-865429fa0078.jpg" },
  { name: "Royal Delicious Red Apple", qty: "1 kg", price: 120, emoji: "🍎", off: "8% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1630563451961-ac2ff27616ab.jpg" },
  { name: "Fresh Robusta Banana", qty: "1 Dozen", price: 36, emoji: "🍌", off: "13% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1587132137056-bfbf0166836e.jpg" },
  { name: "Fresh Juicy Lemon (Nimbu)", qty: "250 g", price: 20, emoji: "🍋", off: "10% OFF", shop: "Fresh Bazaar", category: "fruits-veg", img: "/images/1534432182912-63863115e106.jpg" },

  // ─── 2. Dairy & Milk (Krishna Dairy & Ramesh Kirana) ───
  { name: "Amul Taaza Milk", qty: "500 ml", price: 28, emoji: "🥛", off: "5% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1634141510639-d691d86f47be.jpg" },
  { name: "Amul Gold Full Cream Milk", qty: "1 L", price: 66, emoji: "🥛", off: "4% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/categories/dairy.webp" },
  { name: "Fresh Malai Paneer", qty: "200 g", price: 85, emoji: "🧀", off: "8% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1631452180519-c014fe946bc7.jpg" },
  { name: "Amul Pasteurised Butter", qty: "100 g", price: 58, emoji: "🧈", off: "5% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1589985270826-4b7bb135bc9d.jpg" },
  { name: "Fresh Thick Curd (Dahi)", qty: "400 g", price: 45, emoji: "🥣", off: "5% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1488477181946-6428a0291777.jpg" },
  { name: "Farm Fresh Eggs", qty: "12 pcs", price: 90, emoji: "🥚", off: "5% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1582722872445-44dc5f7e3c8f.jpg" },
  { name: "Amul Processed Cheese Slices", qty: "200 g", price: 140, emoji: "🧀", off: "8% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/categories/dairy-milk.jpg" },
  { name: "Pure Desi Cow Ghee", qty: "500 ml", price: 340, emoji: "🫙", off: "10% OFF", shop: "Krishna Dairy & Sweets", category: "dairy", img: "/images/1526318896980-cf78c088247c.jpg" },

  // ─── 3. Atta, Rice & Dal (Ramesh Kirana Store) ───
  { name: "Aashirvaad Shudh Chakki Atta", qty: "5 kg", price: 265, emoji: "🌾", off: "10% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1610725664285-7c57e6eeac3f.jpg" },
  { name: "Daawat Rozana Basmati Rice", qty: "5 kg", price: 349, emoji: "🍚", off: "12% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1586201375761-83865001e31c.jpg" },
  { name: "Tata Sampann Toor Dal", qty: "1 kg", price: 140, emoji: "🫘", off: "9% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1786994060314-eccbdd13066d.jpg" },
  { name: "Tata Sampann Moong Dal", qty: "1 kg", price: 135, emoji: "🫘", off: "7% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1515543237350-b3eea1ec8082.jpg" },
  { name: "Unpolished Chana Dal", qty: "1 kg", price: 95, emoji: "🫘", off: "8% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1551754655-cd27e38d2076.jpg" },
  { name: "Chitra Rajma Special", qty: "1 kg", price: 145, emoji: "🫘", off: "10% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1546173159-315724a31696.jpg" },
  { name: "Tata Salt Vacuum Evaporated", qty: "1 kg", price: 28, emoji: "🧂", off: "7% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1518110925495-5fe2fda0442c.jpg" },
  { name: "Madhur Pure Crystal Sugar", qty: "1 kg", price: 46, emoji: "🍬", off: "6% OFF", shop: "Ramesh Kirana Store", category: "atta-dal", img: "/images/1587486913049-53fc88980cfc.jpg" },

  // ─── 4. Oil & Masala (Ramesh Kirana Store) ───
  { name: "Fortune Kachi Ghani Mustard Oil", qty: "1 L", price: 175, emoji: "🫙", off: "7% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/images/1654245201134-49f7e8115817.jpg" },
  { name: "Fortune Sunlite Refined Sunflower Oil", qty: "1 L", price: 145, emoji: "🫙", off: "12% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/images/1578916171728-46686eac8d58.jpg" },
  { name: "MDH Special Garam Masala", qty: "100 g", price: 92, emoji: "🌶️", off: "10% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/categories/oil-masala.jpg" },
  { name: "Catch Turmeric Powder (Haldi)", qty: "200 g", price: 54, emoji: "🟡", off: "8% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/images/1526045612212-70caf35c14df.jpg" },
  { name: "Everest Tikhalal Chilli Powder", qty: "200 g", price: 78, emoji: "🌶️", off: "10% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/images/1543339308-43e59d6b73a6.jpg" },
  { name: "Catch Coriander Powder (Dhaniya)", qty: "200 g", price: 52, emoji: "🌿", off: "7% OFF", shop: "Ramesh Kirana Store", category: "oil-masala", img: "/images/1531346878377-a5be20888e57.jpg" },

  // ─── 5. Bakery & Bread (Daily Needs Store) ───
  { name: "Harvest Gold White Bread", qty: "400 g", price: 35, emoji: "🍞", off: "5% OFF", shop: "Daily Needs Store", category: "bakery", img: "/images/1509440159596-0249088772ff.jpg" },
  { name: "Britannia 100% Whole Wheat Bread", qty: "400 g", price: 48, emoji: "🍞", off: "6% OFF", shop: "Daily Needs Store", category: "bakery", img: "/categories/bakery-bread.jpg" },
  { name: "Parle-G Gold Biscuits", qty: "1 kg", price: 115, emoji: "🍪", off: "12% OFF", shop: "Daily Needs Store", category: "bakery", img: "/images/1558961363-fa8fdf82db35.jpg" },
  { name: "Britannia Good Day Butter Cookies", qty: "200 g", price: 40, emoji: "🍪", off: "10% OFF", shop: "Daily Needs Store", category: "bakery", img: "/images/1558618666-fcd25c85cd64.jpg" },
  { name: "Parle Hide & Seek Chocolate Cookies", qty: "120 g", price: 35, emoji: "🍫", off: "8% OFF", shop: "Daily Needs Store", category: "bakery", img: "/categories/sweets-chocolates.webp" },
  { name: "Fresh Rich Fruit Cake", qty: "250 g", price: 85, emoji: "🍰", off: "10% OFF", shop: "Daily Needs Store", category: "bakery", img: "/images/1570197788417-0e82375c9371.jpg" },

  // ─── 6. Snacks & Munchies (Daily Needs Store) ───
  { name: "Maggi 2-Minute Masala Noodles", qty: "280 g", price: 56, emoji: "🍜", off: "7% OFF", shop: "Daily Needs Store", category: "snacks", img: "/images/maggi.jpg" },
  { name: "Lay's Classic Salted Potato Chips", qty: "50 g", price: 20, emoji: "🥔", off: "5% OFF", shop: "Daily Needs Store", category: "snacks", img: "/images/1566478989037-eec170784d0b.jpg" },
  { name: "Haldiram Nagpur Aloo Bhujia", qty: "400 g", price: 110, emoji: "🥨", off: "15% OFF", shop: "Daily Needs Store", category: "snacks", img: "/images/1599490659213-e2b9527bd087.jpg" },
  { name: "Kurkure Masala Munch Crunchy", qty: "85 g", price: 20, emoji: "🍟", off: "5% OFF", shop: "Daily Needs Store", category: "snacks", img: "/categories/snacks.webp" },
  { name: "Brooke Bond Taj Mahal Tea", qty: "500 g", price: 310, emoji: "☕", off: "11% OFF", shop: "Daily Needs Store", category: "snacks", img: "/images/1544787219-7f47ccb76574.jpg" },
  { name: "Coca-Cola Refreshing Soft Drink", qty: "750 ml", price: 40, emoji: "🥤", off: "5% OFF", shop: "Daily Needs Store", category: "snacks", img: "/categories/beverages.webp" },

  // ─── 7. Personal Care (MedPlus Pharmacy & Daily Needs) ───
  { name: "Dettol Original Bathing Soap", qty: "375 g", price: 148, emoji: "🧼", off: "10% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/images/1584464491033-06628f3a6b7b.jpg" },
  { name: "Dove Cream Beauty Bathing Bar", qty: "100 g", price: 65, emoji: "🧼", off: "8% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/categories/beauty-cosmetics.webp" },
  { name: "Colgate Strong Teeth Dental Paste", qty: "150 g", price: 82, emoji: "🪥", off: "10% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/images/1559598467-f8b76c8155d0.jpg" },
  { name: "Lifebuoy Total Germ Protection Handwash", qty: "200 ml", price: 79, emoji: "🧴", off: "12% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/images/1584744982491-665216d95f8b.jpg" },
  { name: "Head & Shoulders Anti-Dandruff Shampoo", qty: "180 ml", price: 175, emoji: "🧴", off: "10% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/categories/hair-care.webp" },
  { name: "Parachute 100% Pure Coconut Oil", qty: "200 ml", price: 88, emoji: "🥥", off: "8% OFF", shop: "Daily Needs Store", category: "personal-care", img: "/categories/skin-face.webp" },

  // ─── 8. Household Essentials (Daily Needs Store) ───
  { name: "Surf Excel Easy Wash Detergent", qty: "1 kg", price: 135, emoji: "🧺", off: "10% OFF", shop: "Daily Needs Store", category: "household", img: "/images/1593095948071-474c5cc2989d.jpg" },
  { name: "Vim Lemon Dishwash Gel Bottle", qty: "500 ml", price: 105, emoji: "🍋", off: "12% OFF", shop: "Daily Needs Store", category: "household", img: "/categories/home-care.webp" },
  { name: "Harpic Power Plus Toilet Cleaner", qty: "500 ml", price: 92, emoji: "🚽", off: "8% OFF", shop: "Daily Needs Store", category: "household", img: "/categories/household.webp" },
  { name: "Colin Glass and Multi-Surface Cleaner", qty: "500 ml", price: 98, emoji: "✨", off: "7% OFF", shop: "Daily Needs Store", category: "household", img: "/images/1585435557343-3b092031a831.jpg" },
  { name: "Mangaldeep Sandalwood Agarbatti", qty: "1 pack", price: 40, emoji: "🪔", off: "5% OFF", shop: "Daily Needs Store", category: "household", img: "/images/1533038590840-1cde6e668a91.jpg" },

  // ─── 9. Pharmacy & Medicines (MedPlus Pharmacy) ───
  { name: "Paracetamol 500mg Antipyretic", qty: "10 tabs", price: 22, emoji: "💊", off: "5% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1584308666744-24d5c474f2ae.jpg" },
  { name: "Limcee Vitamin C 500mg Chewable", qty: "15 tabs", price: 28, emoji: "🍊", off: "10% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1550572017-4fcdbb59cc32.jpg" },
  { name: "Omron Digital Blood Pressure Monitor", qty: "1 pc", price: 1299, emoji: "🩺", off: "15% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1615461066841-6116e61058f4.jpg" },
  { name: "3-Ply Protective Face Mask Pack", qty: "50 pcs", price: 149, emoji: "😷", off: "8% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1609501676725-7186f017a4b7.jpg" },
  { name: "Digene Acidity Relief Liquid Mint", qty: "200 ml", price: 130, emoji: "🍃", off: "8% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1584285405429-136bf988919c.jpg" },
  { name: "Band-Aid Washproof Medicated Strips", qty: "20 pcs", price: 45, emoji: "🩹", off: "10% OFF", shop: "MedPlus Pharmacy", category: "medicines", img: "/images/1583485088034-697b5bc54ccd.jpg" },

  // ─── 10. Mobile & Electronics (Gadget Hub) ───
  { name: "USB-C Braided Fast Charging Cable 65W", qty: "1 pc", price: 299, emoji: "🔌", off: "25% OFF", shop: "Gadget Hub", category: "electronics", img: "/images/1593642632559-0c6d3fc62b89.jpg" },
  { name: "TWS True Wireless Stereo Earbuds", qty: "1 pair", price: 1299, emoji: "🎧", off: "30% OFF", shop: "Gadget Hub", category: "electronics", img: "/images/1590658268037-6bf12165a8df.jpg" },
  { name: "Adjustable Metal Phone Desk Stand", qty: "1 pc", price: 249, emoji: "📱", off: "15% OFF", shop: "Gadget Hub", category: "electronics", img: "/images/1586953208448-b95a79798f07.jpg" },
  { name: "Edge-to-Edge 9H Tempered Glass", qty: "1 pc", price: 149, emoji: "🛡️", off: "20% OFF", shop: "Gadget Hub", category: "electronics", img: "/images/1601784551446-20c9e07cdbdb.jpg" },
  { name: "High Capacity 20000mAh Power Bank", qty: "1 pc", price: 1899, emoji: "🔋", off: "18% OFF", shop: "Gadget Hub", category: "electronics", img: "/images/1609091839311-d5365f9ff1c5.jpg" },

  // ─── Value Combos & Fresh Meat ───
  { name: "Fresh Chicken Breast (Tender)", qty: "500 g", price: 199, emoji: "🍗", off: "12% OFF", shop: "Fresh Bazaar", category: "fresh-meat", img: "/images/1604503468506-a8da13d82791.jpg" },
  { name: "Monthly Kitchen Staples Combo", qty: "1 kit", price: 899, emoji: "🧺", off: "20% OFF", shop: "Ramesh Kirana Store", category: "combos", img: "/images/combo-basket.webp" },
];

export const ALL_SEARCH_PRODUCTS: ProductItem[] = [
  ...SHOP_PRODUCTS,
  ...DEALS_DATA.filter((d) => !SHOP_PRODUCTS.some((p) => p.name === d.name)).map((d) => ({
    name: d.name,
    qty: "1 pack",
    price: d.price,
    emoji: d.emoji,
    off: d.off,
    shop: d.shop,
    img: d.img,
    sizes: d.sizes,
    colors: d.colors,
  })),
];

export function findCatalogProduct(name: string): ProductItem | undefined {
  if (!name) return undefined;
  const clean = name.trim().toLowerCase();
  const exact = ALL_SEARCH_PRODUCTS.find((p) => p.name.trim().toLowerCase() === clean);
  if (exact) return exact;

  const baseName = clean
    .replace(/\s*\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pcs|pc|dozen))\b.*$/i, "")
    .trim();
  if (baseName.length > 2) {
    const matched = ALL_SEARCH_PRODUCTS.find((p) => {
      const pClean = p.name.trim().toLowerCase();
      const pBase = pClean
        .replace(/\s*\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pcs|pc|dozen))\b.*$/i, "")
        .trim();
      return pBase === baseName || pClean.startsWith(baseName) || baseName.startsWith(pBase);
    });
    if (matched) return matched;
  }
  return undefined;
}

export function matchesCategory(
  categoryLabel: string,
  item: { name: string; shop?: string; category?: string },
): boolean {
  const cleanCat = categoryLabel.replace(/\n/g, " ").trim().toLowerCase();
  if (!cleanCat || cleanCat.includes("all")) return true;

  const itemCat = (item as any).category ? String((item as any).category).toLowerCase() : "";
  const text = `${item.name} ${item.shop || ""} ${itemCat}`.toLowerCase();

  if (cleanCat.includes("fruit") || cleanCat.includes("vegetable") || cleanCat.includes("produce")) {
    return (
      itemCat.includes("fruit") ||
      itemCat.includes("veg") ||
      text.includes("tomato") ||
      text.includes("potato") ||
      text.includes("onion") ||
      text.includes("apple") ||
      text.includes("banana") ||
      text.includes("mango") ||
      text.includes("spinach") ||
      text.includes("carrot") ||
      text.includes("cauliflower") ||
      text.includes("peas") ||
      text.includes("corn") ||
      text.includes("coriander") ||
      text.includes("ginger") ||
      text.includes("garlic") ||
      text.includes("papaya") ||
      text.includes("grapes") ||
      text.includes("strawberry") ||
      text.includes("watermelon") ||
      text.includes("capsicum") ||
      text.includes("fresh bazaar")
    );
  }

  if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
    return (
      itemCat.includes("dairy") ||
      itemCat.includes("milk") ||
      text.includes("milk") ||
      text.includes("curd") ||
      text.includes("paneer") ||
      text.includes("ghee") ||
      text.includes("butter") ||
      text.includes("egg") ||
      text.includes("cheese") ||
      text.includes("bread") ||
      text.includes("rusk")
    );
  }

  if (cleanCat.includes("grocery") || cleanCat.includes("staples")) {
    return (
      itemCat.includes("grocery") ||
      itemCat.includes("staple") ||
      text.includes("atta") ||
      text.includes("dal") ||
      text.includes("rice") ||
      text.includes("oil") ||
      text.includes("sugar") ||
      text.includes("salt") ||
      text.includes("flour") ||
      text.includes("wheat") ||
      text.includes("maida") ||
      text.includes("suji") ||
      text.includes("besan") ||
      text.includes("masala") ||
      text.includes("spice") ||
      text.includes("kirana") ||
      text.includes("daily needs")
    );
  }

  if (cleanCat.includes("snack") || cleanCat.includes("drink") || cleanCat.includes("munchies")) {
    return (
      itemCat.includes("snack") ||
      itemCat.includes("drink") ||
      itemCat.includes("beverage") ||
      text.includes("biscuit") ||
      text.includes("maggi") ||
      text.includes("noodle") ||
      text.includes("tea") ||
      text.includes("coffee") ||
      text.includes("chips") ||
      text.includes("namkeen") ||
      text.includes("drink") ||
      text.includes("juice") ||
      text.includes("coke") ||
      text.includes("water") ||
      text.includes("rusk") ||
      text.includes("cookie")
    );
  }

  if (cleanCat.includes("personal") || cleanCat.includes("care")) {
    return (
      itemCat.includes("personal") ||
      itemCat.includes("care") ||
      text.includes("soap") ||
      text.includes("shampoo") ||
      text.includes("paste") ||
      text.includes("oil") ||
      text.includes("lotion") ||
      text.includes("wash") ||
      text.includes("cream") ||
      text.includes("sanitizer") ||
      text.includes("brush")
    );
  }

  if (
    cleanCat.includes("pharmacy") ||
    cleanCat.includes("medicine") ||
    cleanCat.includes("medicines") ||
    cleanCat.includes("med")
  ) {
    return (
      itemCat.includes("pharmacy") ||
      itemCat.includes("medicine") ||
      text.includes("paracetamol") ||
      text.includes("vitamin") ||
      text.includes("mask") ||
      text.includes("bandage") ||
      text.includes("monitor") ||
      text.includes("drops") ||
      text.includes("glucose") ||
      text.includes("thermometer") ||
      text.includes("medplus") ||
      text.includes("pharmacy") ||
      text.includes("medicine") ||
      text.includes("tablet") ||
      text.includes("syrup") ||
      text.includes("dettol") ||
      text.includes("sanitizer") ||
      text.includes("aloe vera")
    );
  }

  if (cleanCat.includes("bakery") || cleanCat.includes("bread") || cleanCat.includes("pav")) {
    return (
      itemCat.includes("bakery") ||
      itemCat.includes("bread") ||
      text.includes("bread") ||
      text.includes("pav") ||
      text.includes("bun") ||
      text.includes("rusk") ||
      text.includes("toast") ||
      text.includes("cake") ||
      text.includes("biscuit") ||
      text.includes("cookie") ||
      text.includes("croissant")
    );
  }

  if (cleanCat.includes("atta") || cleanCat.includes("rice") || cleanCat.includes("dal")) {
    return (
      itemCat.includes("staple") ||
      itemCat.includes("grocery") ||
      text.includes("atta") ||
      text.includes("rice") ||
      text.includes("dal") ||
      text.includes("flour") ||
      text.includes("wheat") ||
      text.includes("suji") ||
      text.includes("maida") ||
      text.includes("besan") ||
      text.includes("chana") ||
      text.includes("rajma") ||
      text.includes("poha")
    );
  }

  if (
    cleanCat.includes("oil") ||
    cleanCat.includes("masala") ||
    cleanCat.includes("masale") ||
    cleanCat.includes("ghee") ||
    cleanCat.includes("spice")
  ) {
    return (
      itemCat.includes("grocery") ||
      itemCat.includes("spice") ||
      text.includes("oil") ||
      text.includes("ghee") ||
      text.includes("masala") ||
      text.includes("spice") ||
      text.includes("mirch") ||
      text.includes("haldi") ||
      text.includes("jeera") ||
      text.includes("salt") ||
      text.includes("sugar") ||
      text.includes("mustard") ||
      text.includes("hing")
    );
  }

  if (
    cleanCat.includes("household") ||
    cleanCat.includes("cleaning") ||
    cleanCat.includes("pooja") ||
    cleanCat.includes("hawan")
  ) {
    return (
      itemCat.includes("household") ||
      text.includes("detergent") ||
      text.includes("dishwash") ||
      text.includes("soap") ||
      text.includes("cleaner") ||
      text.includes("agarbatti") ||
      text.includes("dhoop") ||
      text.includes("pooja") ||
      text.includes("kapoor") ||
      text.includes("matchbox") ||
      text.includes("surf") ||
      text.includes("harpic") ||
      text.includes("vim")
    );
  }

  if (
    cleanCat.includes("meat") ||
    cleanCat.includes("fish") ||
    cleanCat.includes("egg") ||
    cleanCat.includes("chicken")
  ) {
    return (
      itemCat.includes("meat") ||
      text.includes("egg") ||
      text.includes("chicken") ||
      text.includes("fish") ||
      text.includes("meat") ||
      text.includes("mutton")
    );
  }

  if (cleanCat.includes("pet")) {
    return (
      itemCat.includes("pet") ||
      text.includes("pet") ||
      text.includes("dog") ||
      text.includes("cat") ||
      text.includes("pedigree")
    );
  }

  if (cleanCat.includes("electronic")) {
    return (
      itemCat.includes("electronic") ||
      text.includes("charger") ||
      text.includes("cable") ||
      text.includes("earbuds") ||
      text.includes("headphones") ||
      text.includes("power bank") ||
      text.includes("stand") ||
      text.includes("bulb") ||
      text.includes("gadget") ||
      text.includes("speaker") ||
      text.includes("protector")
    );
  }

  return true;
}
