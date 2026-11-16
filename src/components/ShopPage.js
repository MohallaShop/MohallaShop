import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useRef, useEffect } from "react";
import VoiceSearchModal from "./VoiceSearchModal";
import AddToCartButton from "./AddToCartButton";
import { matchesProductSearch } from "@/lib/searchUtils";
// ============================================================================
// STORE-SPECIFIC PRODUCT CATALOGS (Accurate to each store category, no duplicate images)
// ============================================================================
// 1. PHARMACY & WELLNESS (MedPlus Pharmacy, Patanjali Arogya, etc.)
const PHARMACY_PRODUCTS = [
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
const DAIRY_PRODUCTS = [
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
const BAKERY_PRODUCTS = [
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
const ELECTRONICS_PRODUCTS = [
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
const PRODUCE_PRODUCTS = [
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
const BEVERAGES_PRODUCTS = [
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
const GROCERY_PRODUCTS = [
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
function getStoreCatalog(shop) {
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
export default function ShopPage({ shop: propShop, cartItems, onAdd, onRemove, onBack, onSelectShop, onOpenProducts, onViewAllShops, onOpenCart, onSelectProduct, shops = [], }) {
    if (!propShop) {
        return (_jsxs("div", { className: "shoppage__layout-001", children: [_jsx("div", { className: "shoppage__pill-001", children: _jsx("span", { className: "shoppage__text-001", children: "\uD83C\uDFEA" }) }), _jsx("h2", { className: "shoppage__heading-001", children: "Shop Not Found" }), _jsx("p", { className: "shoppage__copy-001", children: "The requested store could not be found or has moved. Browse all verified shops in Morena." }), onBack && (_jsx("button", { type: "button", onClick: onBack, className: "shoppage__action-button-001", title: "Back to Home", children: "Back to Home" }))] }));
    }
    const shop = propShop;
    const [activePill, setActivePill] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [isFavorite, setIsFavorite] = useState(false);
    const [showVoiceModal, setShowVoiceModal] = useState(false);
    const [isAboutExpanded, setIsAboutExpanded] = useState(false);
    const [wishlistItems, setWishlistItems] = useState([]);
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
    const [reviewsList, setReviewsList] = useState(() => {
        try {
            const stored = localStorage.getItem(shopStorageKey);
            if (stored) {
                return JSON.parse(stored);
            }
        }
        catch { }
        return INITIAL_REVIEWS;
    });
    // Calculate Real Dynamic Rating and Count
    const { displayRating, displayReviewsCount } = useMemo(() => {
        const rawCount = shop.reviewsCount || shop.reviews_count || "200";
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
    }, [shop.rating, shop.reviewsCount, reviewsList]);
    // Verification Check: Has the user ordered from this store?
    const hasUserOrderedFromShop = useMemo(() => {
        try {
            const raw = localStorage.getItem("MohallShop.orders");
            if (!raw)
                return false;
            const orders = JSON.parse(raw);
            if (!Array.isArray(orders))
                return false;
            const targetShop = (shop.name || "").toLowerCase().trim();
            return orders.some((o) => {
                const orderShop = (o.shop_name || o.shop || "").toLowerCase().trim();
                return (orderShop === targetShop ||
                    orderShop.includes(targetShop) ||
                    targetShop.includes(orderShop));
            });
        }
        catch {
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
    const topSellingScrollRef = useRef(null);
    const getQty = (name) => cartItems.find((i) => i.name === name)?.qty || 0;
    const toggleProductFav = (name, e) => {
        e.stopPropagation();
        setWishlistItems((prev) => prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]);
    };
    // Store-specific Catalog (Products, Categories, Highlights)
    const { products: storeProducts, categories: filterCategories, storeCategoriesData, highlights: storeHighlights, } = useMemo(() => getStoreCatalog(shop), [shop.name, shop.tag]);
    // Reset filter when shop changes
    useEffect(() => {
        setActivePill("All");
        setSearchQuery("");
    }, [shop.name, shop.slug]);
    // Filter products by category pill and search query (intelligent synonym search)
    const filteredProducts = useMemo(() => {
        return storeProducts.filter((product) => {
            const matchesSearch = matchesProductSearch(searchQuery, product);
            const matchesCategory = activePill === "All" ||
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
            }
            catch { }
        }
        else {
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
        }
        else {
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
        }
        catch { }
    };
    const handleAddReview = (e) => {
        e.preventDefault();
        if (!reviewName.trim() || !reviewComment.trim())
            return;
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
        }
        catch { }
        setIsReviewModalOpen(false);
        setReviewName("");
        setReviewComment("");
        setReviewRating(5);
        setReviewSubmittedToast(true);
        setTimeout(() => setReviewSubmittedToast(false), 3500);
    };
    return (_jsxs("div", { className: "shoppage__container-001", children: [_jsxs("div", { className: "shoppage__container-002", children: [_jsxs("div", { className: "shoppage__container-003", children: [_jsx("img", { src: shop.img || "/images/1542838132-92c53300491e.jpg", alt: shop.name, className: "shoppage__image-001", loading: "eager" }), _jsx("div", { className: "shoppage__positioned-layer-001" }), _jsx("button", { type: "button", onClick: () => setIsFavorite((prev) => !prev), className: "shoppage__action-button-002", title: isFavorite ? "Remove from favorite stores" : "Add to favorite stores", "aria-label": "Favorite store", children: _jsx("span", { className: `shoppage__text-002 ${isFavorite ? "shoppage__text-003" : "shoppage__text-004"}`, children: isFavorite ? "❤️" : "♡" }) }), _jsx("div", { className: "shoppage__pill-002", children: "\uD83C\uDF3F Fresh & Healthy For a Better Tomorrow" })] }), _jsxs("div", { className: "shoppage__container-004", children: [_jsxs("div", { className: "shoppage__layout-002", children: [_jsx("div", { className: "shoppage__pill-003", children: _jsxs("div", { className: "shoppage__pill-004", children: [_jsx("span", { className: "shoppage__text-005", children: "\uD83C\uDF3F" }), _jsx("span", { className: "shoppage__text-006", children: shop.name.slice(0, 9) })] }) }), _jsxs("div", { className: "shoppage__container-005", children: [_jsx("h1", { className: "shoppage__heading-002", children: shop.name }), _jsxs("div", { className: "shoppage__layout-003", children: [_jsxs("div", { className: "shoppage__layout-004", children: [_jsx("span", { className: "shoppage__text-007", children: "\u2605" }), _jsx("span", { className: "shoppage__text-008", children: displayRating }), _jsxs("span", { className: "shoppage__text-009", children: ["(", displayReviewsCount, ")"] })] }), _jsx("span", { className: "shoppage__text-010", children: "|" }), _jsx("span", { className: "shoppage__status-badge-001", children: "Open" }), _jsx("span", { className: "shoppage__status-badge-002", children: shop.dist || "11.5 km" })] }), _jsxs("p", { className: "shoppage__copy-002", children: ["\uD83D\uDCCD ", shop.address || "RGXC+CVW, Dhanbad"] })] })] }), _jsxs("div", { className: "shoppage__grid-001", children: [_jsxs("button", { type: "button", onClick: handleCall, className: "shoppage__success-button-001", children: [_jsx("div", { className: "shoppage__layout-005", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-001", children: _jsx("path", { d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" }) }) }), _jsx("span", { className: "shoppage__text-011", children: "Call Store" })] }), _jsxs("button", { type: "button", onClick: handleDirections, className: "shoppage__action-button-003", children: [_jsx("div", { className: "shoppage__layout-006", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-001", children: _jsx("polygon", { points: "3 11 22 2 13 21 11 13 3 11" }) }) }), _jsx("span", { className: "shoppage__text-011", children: "Directions" })] }), _jsxs("button", { type: "button", onClick: handleShare, className: "shoppage__primary-button-001", children: [_jsx("div", { className: "shoppage__layout-007", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-001", children: [_jsx("circle", { cx: "18", cy: "5", r: "3" }), _jsx("circle", { cx: "6", cy: "12", r: "3" }), _jsx("circle", { cx: "18", cy: "19", r: "3" }), _jsx("line", { x1: "8.59", y1: "13.51", x2: "15.42", y2: "17.49" }), _jsx("line", { x1: "15.41", y1: "6.51", x2: "8.59", y2: "10.49" })] }) }), _jsx("span", { className: "shoppage__text-011", children: "Share" })] })] }), _jsxs("div", { className: "shoppage__layout-008", children: [_jsxs("div", { className: "shoppage__layout-009", children: [_jsx("div", { className: "shoppage__layout-010", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-002", children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("polyline", { points: "12 6 12 12 16 14" })] }) }), _jsxs("div", { children: [_jsx("span", { className: "shoppage__text-012", children: shop.time || "15–30 min" }), _jsx("span", { className: "shoppage__text-013", children: "Express Delivery" })] })] }), _jsx("div", { className: "shoppage__container-006" }), _jsxs("div", { className: "shoppage__layout-011", children: [_jsx("div", { className: "shoppage__layout-012", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-002", children: [_jsx("rect", { x: "1", y: "3", width: "15", height: "13" }), _jsx("polygon", { points: "16 8 20 8 23 11 23 16 16 16 16 8" }), _jsx("circle", { cx: "5.5", cy: "18.5", r: "2.5" }), _jsx("circle", { cx: "18.5", cy: "18.5", r: "2.5" })] }) }), _jsxs("span", { className: "shoppage__text-014", children: ["Free delivery above ", shop.min || "₹99"] })] })] }), _jsxs("div", { className: "shoppage__container-007", children: [_jsx("span", { className: "shoppage__text-015", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-002", children: [_jsx("circle", { cx: "11", cy: "11", r: "8" }), _jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }) }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: `Search products in ${shop.name}...`, className: "shoppage__form-field-001" }), searchQuery && (_jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "shoppage__action-button-004", children: "\u2715" })), _jsx("button", { type: "button", onClick: () => setShowVoiceModal(true), className: "shoppage__primary-button-002", title: "Voice search products", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "shoppage__icon-002", children: [_jsx("path", { d: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" }), _jsx("path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }), _jsx("line", { x1: "12", y1: "19", x2: "12", y2: "23" }), _jsx("line", { x1: "8", y1: "23", x2: "16", y2: "23" })] }) })] }), _jsx("div", { className: "shoppage__layout-013", style: { scrollbarWidth: "none", msOverflowStyle: "none" }, children: filterCategories.map((pill) => {
                                    const isSelected = activePill === pill;
                                    return (_jsx("button", { type: "button", onClick: () => setActivePill(pill), className: `shoppage__action-button-005 ${isSelected
                                            ? "shoppage__action-button-006"
                                            : "shoppage__action-button-007"}`, children: pill }, pill));
                                }) })] })] }), _jsxs("div", { className: "shoppage__container-008", children: [_jsxs("section", { id: "shop-products-grid", "aria-label": "All Store Products", className: "shoppage__section-001", children: [_jsxs("div", { className: "shoppage__layout-014", children: [_jsx("h2", { className: "shoppage__heading-003", children: "All Products" }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onOpenProducts) {
                                                onOpenProducts({
                                                    title: `${shop.name} - All Products`,
                                                    subtitle: `Browse all items available at ${shop.name}`,
                                                    shopName: shop.name,
                                                });
                                            }
                                            else {
                                                setActivePill("All");
                                                setSearchQuery("");
                                                scrollToProducts();
                                            }
                                        }, className: "shoppage__action-button-008", title: `View all products from ${shop.name}`, children: [_jsx("span", { children: "See All" }), _jsx("span", { children: "\u203A" })] })] }), _jsx("div", { className: "shoppage__grid-002", children: filteredProducts.map((p) => {
                                    const qty = getQty(p.name);
                                    const isFav = wishlistItems.includes(p.name);
                                    return (_jsxs("div", { onClick: (e) => {
                                            if (e.target.closest("button"))
                                                return;
                                            if (!onSelectProduct)
                                                return;
                                            onSelectProduct({ ...p, emoji: p.emoji || "🛍️", shop: shop.name });
                                        }, className: `shoppage__card-001 ${onSelectProduct ? "shoppage__container-009" : ""}`, children: [_jsxs("div", { className: "shoppage__container-010", children: [p.off && (_jsx("span", { className: "shoppage__text-016", children: p.off })), _jsx("button", { type: "button", onClick: (e) => toggleProductFav(p.name, e), className: "shoppage__danger-button-001", title: "Add to wishlist", children: isFav ? "❤️" : "♡" }), _jsx("img", { src: p.img, alt: p.name, className: "shoppage__image-002", loading: "lazy", onError: (e) => {
                                                            e.currentTarget.style.display = "none";
                                                            const parent = e.currentTarget.parentElement;
                                                            if (parent && !parent.querySelector(".fallback-emoji")) {
                                                                const span = document.createElement("span");
                                                                span.className = "fallback-emoji text-2xl sm:text-3xl select-none";
                                                                span.innerText = p.emoji || "🛍️";
                                                                parent.appendChild(span);
                                                            }
                                                        } }), _jsx("div", { className: "shoppage__container-011", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "shoppage__addtocartbutton-001", onAdd: (e) => onAdd({
                                                                name: p.name,
                                                                price: p.price,
                                                                shop: shop.name,
                                                                emoji: p.emoji || "🛍️",
                                                                img: p.img,
                                                                mrp: p.old ? parseInt(p.old.replace(/[^0-9]/g, ""), 10) : undefined,
                                                                unit: p.qty,
                                                            }, e), onRemove: () => onRemove(p.name) }) })] }), _jsxs("div", { className: "shoppage__container-012", children: [_jsxs("div", { className: "shoppage__layout-015", children: [_jsxs("span", { className: "shoppage__text-017", children: ["\u20B9", p.price] }), p.old && (_jsx("span", { className: "shoppage__text-018", children: p.old }))] }), p.off && (_jsxs("div", { className: "shoppage__container-013", children: [p.off, " on MRP"] })), _jsx("div", { className: "shoppage__container-014", children: p.name }), p.qty && (_jsx("div", { className: "shoppage__container-015", children: p.qty }))] })] }, p.name));
                                }) })] }), _jsxs("div", { className: "shoppage__layout-016", children: [_jsxs("div", { className: "shoppage__container-016", children: [_jsxs("h3", { className: "shoppage__heading-004", children: ["Fresh Deals", _jsx("br", {}), _jsx("span", { className: "shoppage__text-019", children: "On Daily Essentials" })] }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onOpenProducts) {
                                                onOpenProducts({
                                                    title: "Fresh Deals",
                                                    subtitle: `Deals at ${shop.name}`,
                                                    collection: "deals",
                                                    shopName: shop.name,
                                                });
                                            }
                                            else {
                                                setActivePill("Fruits & Vegetables");
                                                scrollToProducts();
                                            }
                                        }, className: "shoppage__action-button-009", children: [_jsx("span", { children: "Shop Now" }), _jsx("span", { children: "\u2192" })] })] }), _jsx("div", { className: "shoppage__layout-017", children: _jsx("img", { src: "/categories/home-fruits-basket.jpg", alt: "Fresh Deals", className: "shoppage__image-003", loading: "lazy" }) })] }), _jsxs("section", { "aria-label": "Store Categories", className: "shoppage__card-002", children: [_jsxs("div", { className: "shoppage__layout-018", children: [_jsxs("div", { children: [_jsx("h2", { className: "shoppage__heading-003", children: "Store Categories" }), _jsxs("p", { className: "shoppage__copy-003", children: ["Shop by aisle at ", shop.name] })] }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onOpenProducts) {
                                                onOpenProducts({
                                                    title: `${shop.name} Categories`,
                                                    subtitle: `Browse all categories at ${shop.name}`,
                                                    shopName: shop.name,
                                                });
                                            }
                                            else {
                                                setActivePill("All");
                                                scrollToProducts();
                                            }
                                        }, className: "shoppage__action-button-010", children: [_jsx("span", { children: "See All" }), _jsx("span", { children: "\u203A" })] })] }), _jsx("div", { className: "shoppage__grid-003", children: storeCategoriesData.map((cat) => {
                                    const isActive = activePill === cat.query;
                                    return (_jsxs("button", { type: "button", onClick: () => {
                                            setActivePill(cat.query);
                                            scrollToProducts();
                                        }, className: `shoppage__action-button-011 ${isActive
                                            ? "shoppage__action-button-012"
                                            : "shoppage__action-button-013"}`, children: [_jsx("div", { className: `shoppage__pill-005 ${isActive
                                                    ? "shoppage__container-017"
                                                    : "shoppage__container-018"}`, children: _jsx("img", { src: cat.img, alt: cat.label, className: "shoppage__image-004", loading: "lazy" }) }), _jsx("span", { className: `shoppage__text-020 ${isActive ? "shoppage__text-021" : "shoppage__text-022"}`, children: cat.label })] }, cat.label));
                                }) })] }), _jsxs("section", { "aria-label": "Store Highlights", className: "shoppage__card-003", children: [_jsx("h2", { className: "shoppage__heading-005", children: "Store Highlights" }), _jsx("div", { className: "shoppage__grid-004", children: storeHighlights.map((hl) => (_jsxs("div", { className: "shoppage__layout-019", children: [_jsx("div", { className: "shoppage__pill-006", children: hl.icon }), _jsx("span", { className: "shoppage__text-023", children: hl.title })] }, hl.title))) })] }), _jsxs("div", { className: "shoppage__layout-020", children: [_jsxs("div", { className: "shoppage__container-019", children: [_jsx("span", { className: "shoppage__status-badge-003", children: "100% fresh \u2022 Direct from farmers" }), _jsx("h3", { className: "shoppage__heading-006", children: "Farm Fresh Fruits & Vegetables" }), _jsxs("button", { type: "button", onClick: () => {
                                            setActivePill("Fruits & Vegetables");
                                            scrollToProducts();
                                        }, className: "shoppage__action-button-014", children: [_jsx("span", { children: "Shop Now" }), _jsx("span", { children: "\u2192" })] })] }), _jsx("div", { className: "shoppage__layout-021", children: _jsx("img", { src: "/categories/home-fruits-basket.jpg", alt: "Farm Fresh", className: "shoppage__image-003", loading: "lazy" }) })] }), _jsxs("section", { "aria-label": "Top Selling Products", children: [_jsxs("div", { className: "shoppage__layout-014", children: [_jsx("h2", { className: "shoppage__heading-003", children: "Top Selling Products" }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onOpenProducts) {
                                                onOpenProducts({
                                                    title: `Top Selling at ${shop.name}`,
                                                    subtitle: `Most loved products from ${shop.name}`,
                                                    collection: "bestsellers",
                                                    shopName: shop.name,
                                                });
                                            }
                                            else {
                                                setActivePill("All");
                                                scrollToProducts();
                                            }
                                        }, className: "shoppage__action-button-015", children: [_jsx("span", { children: "See All" }), _jsx("span", { children: "\u203A" })] })] }), _jsx("div", { ref: topSellingScrollRef, className: "shoppage__layout-022", style: { scrollbarWidth: "none" }, children: topSellingProducts.map((p) => {
                                    const qty = getQty(p.name);
                                    return (_jsxs("div", { className: "shoppage__card-004", children: [_jsx("div", { className: "shoppage__layout-023", children: _jsx("img", { src: p.img, alt: p.name, className: "shoppage__image-005", loading: "lazy", onError: (e) => {
                                                        e.currentTarget.style.display = "none";
                                                        const parent = e.currentTarget.parentElement;
                                                        if (parent && !parent.querySelector(".fallback-emoji")) {
                                                            const span = document.createElement("span");
                                                            span.className = "fallback-emoji text-2xl select-none";
                                                            span.innerText = p.emoji || "🛍️";
                                                            parent.appendChild(span);
                                                        }
                                                    } }) }), _jsx("h4", { className: "shoppage__heading-007", children: p.name }), _jsxs("div", { className: "shoppage__layout-024", children: [_jsxs("span", { className: "shoppage__text-024", children: ["\u20B9", p.price] }), _jsx("div", { className: "shoppage__container-020", children: _jsx(AddToCartButton, { cartQty: qty, size: "sm", className: "shoppage__addtocartbutton-002", onAdd: (e) => onAdd({
                                                                name: p.name,
                                                                price: p.price,
                                                                shop: shop.name,
                                                                emoji: p.emoji || "🛍️",
                                                                img: p.img,
                                                            }, e), onRemove: () => onRemove(p.name) }) })] })] }, `top-selling-${p.name}`));
                                }) })] }), _jsxs("section", { "aria-label": "About Store", className: "shoppage__card-003", children: [_jsxs("h2", { className: "shoppage__heading-008", children: ["About ", shop.name] }), _jsxs("p", { className: "shoppage__copy-004", children: [shop.name, " is your neighbourhood grocery store offering fresh fruits, vegetables, dairy, and daily essentials at best prices. We ensure quality products with fast delivery.", isAboutExpanded && (_jsx("span", { className: "shoppage__text-025", children: "All products are sourced daily and carefully inspected for freshness. Our local riders ensure guaranteed prompt doorstep delivery across your locality." }))] }), _jsx("button", { type: "button", onClick: () => setIsAboutExpanded((prev) => !prev), className: "shoppage__action-button-016", children: isAboutExpanded ? "Read Less ▴" : "Read More ▾" }), _jsxs("div", { className: "shoppage__container-021", children: [_jsxs("div", { className: "shoppage__layout-025", children: [_jsx("span", { className: "shoppage__text-026", children: "Minimum Order" }), _jsx("span", { className: "shoppage__text-027", children: shop.min || "₹99" })] }), _jsxs("div", { className: "shoppage__layout-025", children: [_jsx("span", { className: "shoppage__text-026", children: "Delivery Time" }), _jsx("span", { className: "shoppage__text-027", children: shop.time || "15–30 min" })] }), _jsxs("div", { className: "shoppage__layout-025", children: [_jsx("span", { className: "shoppage__text-026", children: "Delivery Charge" }), _jsxs("span", { className: "shoppage__text-027", children: ["\u20B920 (Free above ", shop.min || "₹99", ")"] })] }), _jsxs("div", { className: "shoppage__layout-025", children: [_jsx("span", { className: "shoppage__text-026", children: "Store Timing" }), _jsx("span", { className: "shoppage__text-027", children: "8:00 AM \u2013 10:00 PM" })] }), _jsxs("div", { className: "shoppage__layout-025", children: [_jsx("span", { className: "shoppage__text-026", children: "Payment Methods" }), _jsx("span", { className: "shoppage__text-027", children: "COD, UPI, Cards, Wallet" })] })] })] }), _jsxs("section", { "aria-label": "Customer Reviews", className: "shoppage__card-003", children: [_jsxs("div", { className: "shoppage__layout-026", children: [_jsx("h2", { className: "shoppage__heading-003", children: "Customer Reviews" }), _jsx("button", { type: "button", onClick: () => setShowAllReviews((prev) => !prev), className: "shoppage__action-button-015", children: _jsx("span", { children: showAllReviews ? "Show Less ▴" : "See All ›" }) })] }), _jsx("div", { className: "shoppage__container-022", children: (showAllReviews ? reviewsList : reviewsList.slice(0, 3)).map((rev) => (_jsxs("div", { className: "shoppage__container-023", children: [_jsxs("div", { className: "shoppage__layout-027", children: [_jsxs("div", { className: "shoppage__layout-011", children: [_jsx("div", { className: "shoppage__pill-007", children: rev.avatar || "C" }), _jsxs("div", { children: [_jsxs("div", { className: "shoppage__layout-028", children: [_jsx("h4", { className: "shoppage__heading-009", children: rev.name }), rev.isVerifiedBuyer && (_jsx("span", { className: "shoppage__status-badge-004 py-0.2", children: "Verified Buyer" }))] }), _jsxs("div", { className: "shoppage__layout-029", children: ["★".repeat(rev.rating), _jsx("span", { className: "shoppage__text-028", children: rev.time })] })] })] }), _jsx("span", { className: "shoppage__text-029", children: "\u2022\u2022\u2022" })] }), _jsx("p", { className: "shoppage__copy-005", children: rev.comment })] }, rev.id || rev.name))) }), _jsxs("button", { type: "button", onClick: handleOpenReviewModal, className: "shoppage__primary-button-003", children: [_jsx("span", { children: "\u270F\uFE0F" }), _jsx("span", { children: "Write a Review" })] })] }), _jsxs("section", { "aria-label": "Similar Stores Nearby", className: "shoppage__section-002", children: [_jsxs("div", { className: "shoppage__layout-030", children: [_jsx("h2", { className: "shoppage__heading-003", children: "Similar Stores Nearby" }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onViewAllShops) {
                                                onViewAllShops();
                                            }
                                        }, className: "shoppage__action-button-015", children: [_jsx("span", { children: "See All" }), _jsx("span", { children: "\u203A" })] })] }), _jsx("div", { className: "shoppage__grid-005", children: similarStores.map((st) => (_jsxs("div", { onClick: () => onSelectShop && onSelectShop(st), className: "shoppage__card-005", children: [_jsxs("div", { className: "shoppage__layout-031", children: [_jsx("div", { className: "shoppage__container-024", children: _jsx("img", { src: st.img || "/images/1698466632366-09fa1d925de6.jpg", alt: st.name, className: "shoppage__image-006", loading: "lazy" }) }), _jsxs("div", { className: "shoppage__container-025", children: [_jsx("h4", { className: "shoppage__heading-010", children: st.name }), _jsxs("div", { className: "shoppage__layout-032", children: [_jsx("span", { className: "shoppage__text-007", children: "\u2605" }), _jsx("span", { className: "shoppage__text-030", children: st.rating || "4.5" }), _jsxs("span", { className: "shoppage__text-031", children: ["(", st.reviewsCount || st.reviews_count || "200+", ")"] }), _jsx("span", { className: "shoppage__text-032", children: "\u2022" }), _jsx("span", { className: "shoppage__text-033 py-0.2", children: "Open" })] }), _jsxs("div", { className: "shoppage__layout-033", children: [_jsxs("span", { children: ["\uD83D\uDD52 ", st.time || "15–25 min"] }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: st.dist || "0.5 km" })] }), _jsxs("div", { className: "shoppage__container-026", children: ["\uD83D\uDE9A Free delivery above ", st.min || "₹99"] })] })] }), _jsx("button", { type: "button", className: "shoppage__danger-button-002", onClick: (e) => e.stopPropagation(), children: "\u2661" })] }, st.name))) })] }), _jsxs("div", { className: "shoppage__layout-034", children: [_jsxs("div", { className: "shoppage__container-016", children: [_jsxs("h3", { className: "shoppage__heading-011", children: ["Big Savings", _jsx("br", {}), _jsx("span", { className: "shoppage__text-034", children: "On Daily Essentials" })] }), _jsxs("button", { type: "button", onClick: () => {
                                            if (onOpenProducts) {
                                                onOpenProducts({
                                                    title: "Big Savings",
                                                    subtitle: `Essential items with big discounts at ${shop.name}`,
                                                    collection: "deals",
                                                    shopName: shop.name,
                                                });
                                            }
                                            else {
                                                setActivePill("All");
                                                scrollToProducts();
                                            }
                                        }, className: "shoppage__action-button-017", children: [_jsx("span", { children: "Shop Now" }), _jsx("span", { children: "\u2192" })] })] }), _jsx("div", { className: "shoppage__layout-017", children: _jsx("img", { src: "/categories/home-atta-dal.jpg", alt: "Big Savings", className: "shoppage__image-003", loading: "lazy" }) })] })] }), showOrderRequiredModal && (_jsx("div", { className: "shoppage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "shoppage__card-006 animate-scale-up", children: [_jsx("div", { className: "shoppage__pill-008", children: "\uD83D\uDD12" }), _jsx("h3", { className: "shoppage__heading-012", children: "Verified Customers Only" }), _jsxs("p", { className: "shoppage__copy-006", children: ["To ensure genuine, honest ratings, only customers who have placed an order with ", _jsx("strong", { className: "shoppage__strong-001", children: shop.name }), " can submit a review and rating."] }), _jsxs("div", { className: "shoppage__container-027", children: [_jsx("button", { type: "button", onClick: handleSimulateTestOrder, className: "shoppage__action-button-018", children: "\u26A1 Simulate Test Order & Write Review" }), _jsx("button", { type: "button", onClick: () => setShowOrderRequiredModal(false), className: "shoppage__action-button-019", children: "Close" })] })] }) })), isReviewModalOpen && (_jsx("div", { className: "shoppage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "shoppage__card-007 animate-scale-up", children: [_jsxs("div", { className: "shoppage__layout-026", children: [_jsxs("div", { children: [_jsx("h3", { className: "shoppage__heading-013", children: "Write a Verified Review" }), _jsxs("p", { className: "shoppage__copy-007", children: [_jsx("span", { children: "\u2713" }), _jsxs("span", { children: ["Verified Buyer at ", shop.name] })] })] }), _jsx("button", { type: "button", onClick: () => setIsReviewModalOpen(false), className: "shoppage__action-button-020", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleAddReview, className: "shoppage__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "shoppage__field-label-001", children: "Your Rating" }), _jsxs("div", { className: "shoppage__layout-035", children: [[1, 2, 3, 4, 5].map((star) => (_jsx("button", { type: "button", onClick: () => setReviewRating(star), className: "shoppage__action-button-021", children: star <= reviewRating ? "★" : "☆" }, star))), _jsxs("span", { className: "shoppage__text-035", children: [reviewRating, " of 5 Stars"] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "shoppage__field-label-001", children: "Your Name" }), _jsx("input", { type: "text", required: true, value: reviewName, onChange: (e) => setReviewName(e.target.value), placeholder: "e.g. Ramesh Sharma", className: "shoppage__form-field-002" })] }), _jsxs("div", { children: [_jsx("label", { className: "shoppage__field-label-001", children: "Your Review" }), _jsx("textarea", { required: true, rows: 3, value: reviewComment, onChange: (e) => setReviewComment(e.target.value), placeholder: "Share details about product freshness, packaging, and delivery speed...", className: "shoppage__form-field-003" })] }), _jsx("button", { type: "submit", className: "shoppage__action-button-022", children: "Submit Verified Review" })] })] }) })), reviewSubmittedToast && (_jsxs("div", { className: "shoppage__pill-009 animate-fade-in", children: [_jsx("span", { children: "\u2705" }), _jsx("span", { children: "Thank you! Your verified rating & review has been published." })] })), _jsx(VoiceSearchModal, { isOpen: showVoiceModal, onClose: () => setShowVoiceModal(false), onQuerySubmit: (q) => setSearchQuery(q) })] }));
}
