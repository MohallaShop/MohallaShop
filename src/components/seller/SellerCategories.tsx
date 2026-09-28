import React, { useState } from "react";
import type { SellerProduct } from "@/types/seller";

interface SellerCategoriesProps {
  products?: SellerProduct[];
  onSelectCategory?: (category: string) => void;
  onNavigateTab?: (tab: string) => void;
}

const GLOBAL_CATEGORIES = [
  {
    id: "grocery",
    name: "Grocery & Staples",
    icon: "🌾",
    description: "Rice, pulses, grains, salt, sugar and everyday kitchen basics",
    subcategories: ["Basmati & Daily Rice", "Pulses & Dal", "Sugar & Jaggery", "Poha & Daliya", "Salt & Spices"],
  },
  {
    id: "atta",
    name: "Atta & Flours",
    icon: "🍞",
    description: "Chakki fresh wheat flour, maida, sooji, besan and millet flours",
    subcategories: ["Chakki Fresh Atta", "Besan & Gram Flour", "Maida & Sooji", "Multigrain Atta"],
  },
  {
    id: "oil",
    name: "Cooking Oil & Ghee",
    icon: "🫒",
    description: "Mustard oil, refined sunflower oil, desi cow ghee and butter",
    subcategories: ["Mustard Oil", "Refined Sunflower Oil", "Desi Cow Ghee", "Soybean Oil"],
  },
  {
    id: "dairy",
    name: "Dairy & Bread",
    icon: "🥛",
    description: "Fresh milk, curd, paneer, butter, sandwich bread and eggs",
    subcategories: ["Fresh Milk & Curd", "Paneer & Butter", "White & Brown Bread", "Eggs"],
  },
  {
    id: "packaged",
    name: "Snacks & Packaged Food",
    icon: "🍪",
    description: "Biscuits, namkeen, chips, noodles, pasta and breakfast cereals",
    subcategories: ["Namkeen & Bhujia", "Biscuits & Cookies", "Instant Noodles & Maggi", "Chips & Crisps"],
  },
  {
    id: "beverages",
    name: "Beverages & Tea",
    icon: "☕",
    description: "Tea leaves, coffee, fruit juices, cold drinks and mineral water",
    subcategories: ["Patti & Green Tea", "Coffee", "Soft Drinks & Soda", "Juices & Squashes"],
  },
  {
    id: "personal",
    name: "Personal Care",
    icon: "🧼",
    description: "Soaps, shampoos, toothpaste, body lotion and skincare",
    subcategories: ["Soaps & Handwash", "Toothpaste & Brushes", "Shampoo & Hair Oil", "Deodorants"],
  },
  {
    id: "household",
    name: "Household & Cleaning",
    icon: "🧹",
    description: "Detergent powder, dishwash bars, floor cleaners and mosquito repellents",
    subcategories: ["Washing Powder & Liquid", "Dishwash Bars & Gels", "Floor Cleaners & Phenyl", "Repellents"],
  },
  {
    id: "fruits_veg",
    name: "Fruits & Vegetables",
    icon: "🥦",
    description: "Daily fresh neighborhood seasonal veggies, potatoes, onions and fruits",
    subcategories: ["Daily Vegetables", "Fresh Fruits", "Green Leaves & Herbs", "Potatoes & Onions"],
  },
  {
    id: "pharmacy",
    name: "Pharmacy & Wellness",
    icon: "💊",
    description: "Over-the-counter pain relief, balm, first aid bandages and vitamins",
    subcategories: ["First Aid & Antiseptic", "Balms & Pain Sprays", "Digestive Health", "Ayurvedic Care"],
  },
];

export const SellerCategories: React.FC<SellerCategoriesProps> = ({
  products = [],
  onSelectCategory,
  onNavigateTab = () => {},
}) => {
  const safeProducts = Array.isArray(products) ? products : [];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMainCat, setSelectedMainCat] = useState<string | null>(null);

  // Calculate live product count for each global category
  const categoriesWithCounts = GLOBAL_CATEGORIES.map((cat) => {
    const matchingProducts = safeProducts.filter(
      (p) =>
        p.category?.toLowerCase() === cat.name.toLowerCase() ||
        p.category?.toLowerCase().includes(cat.id.toLowerCase()) ||
        cat.name.toLowerCase().includes((p.category || "").toLowerCase())
    );
    return {
      ...cat,
      productCount: matchingProducts.length,
      matchingProducts,
    };
  });

  const filtered = categoriesWithCounts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subcategories.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Categories Management ({GLOBAL_CATEGORIES.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Standard MohallaShop category taxonomy. Map your inventory to verified categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("products")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>🏷️</span> View All Products ({safeProducts.length})
        </button>
      </div>

      {/* Info notice about Global Taxonomy */}
      <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E40AF] flex items-center gap-2.5">
        <span className="text-base shrink-0">ℹ️</span>
        <div>
          <span className="font-bold">Standardized Mohalla Catalog:</span> Categories are maintained centrally so buyers find items in 15 seconds. Choose appropriate subcategories when adding products.
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div className="relative w-full sm:w-96">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories or subcategories..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs hover:border-[#5B21F5]/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-2xl shrink-0">
                    {cat.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1E1B4B]">{cat.name}</h3>
                    <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-1">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                    cat.productCount > 0
                      ? "bg-[#EDE9FE] text-[#4C1D95]"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {cat.productCount} Items Live
                </span>
              </div>

              {/* Subcategories list */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9]">
                <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                  Recognized Subcategories
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="px-2 py-0.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] font-medium"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
              <span className="text-[#64748B] text-[11px]">
                {cat.productCount > 0 ? "Mapped to your inventory" : "No items listed yet"}
              </span>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory?.(cat.name);
                  onNavigateTab("products");
                }}
                className="text-[#5B21F5] font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>View Products</span>
                <span>→</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
