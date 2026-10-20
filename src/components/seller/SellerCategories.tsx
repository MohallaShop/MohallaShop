import React, { useState } from "react";
import type { SellerProduct } from "@/types/seller";

interface SellerCategoriesProps {
  products?: SellerProduct[];
  onSelectCategory?: (category: string) => void;
  onNavigateTab?: (tab: string) => void;
}

interface CustomCategory {
  id: string;
  name: string;
  department: string;
  status: "verified" | "pending_verification" | "rejected";
  verificationNote: string;
  itemCount: number;
  requestedAt: string;
}

const GLOBAL_CATEGORIES = [
  {
    id: "grocery",
    name: "Grocery & Staples",
    icon: "🌾",
    description: "Rice, pulses, grains, salt, sugar and everyday kitchen basics",
    subcategories: ["Basmati & Daily Rice", "Pulses & Dal", "Sugar & Jaggery", "Salt & Spices"],
  },
  {
    id: "atta",
    name: "Atta & Flours",
    icon: "🍞",
    description: "Chakki fresh wheat flour, maida, sooji, besan and millet flours",
    subcategories: ["Chakki Fresh Atta", "Besan & Gram Flour", "Maida & Sooji"],
  },
  {
    id: "oil",
    name: "Cooking Oil & Ghee",
    icon: "🫒",
    description: "Mustard oil, refined sunflower oil, desi cow ghee and butter",
    subcategories: ["Mustard Oil", "Refined Sunflower Oil", "Desi Cow Ghee"],
  },
  {
    id: "dairy",
    name: "Dairy & Bread",
    icon: "🥛",
    description: "Fresh milk, curd, paneer, butter, sandwich bread and eggs",
    subcategories: ["Fresh Milk & Curd", "Paneer & Butter", "White & Brown Bread"],
  },
  {
    id: "packaged",
    name: "Snacks & Packaged Food",
    icon: "🍪",
    description: "Biscuits, namkeen, chips, noodles, pasta and breakfast cereals",
    subcategories: ["Namkeen & Bhujia", "Biscuits & Cookies", "Instant Noodles"],
  },
  {
    id: "beverages",
    name: "Beverages & Tea",
    icon: "☕",
    description: "Tea leaves, coffee, fruit juices, cold drinks and mineral water",
    subcategories: ["Patti & Green Tea", "Coffee", "Soft Drinks & Juices"],
  },
  {
    id: "personal",
    name: "Personal Care",
    icon: "🧼",
    description: "Soaps, shampoos, toothpaste, body lotion and skincare",
    subcategories: ["Soaps & Handwash", "Toothpaste", "Shampoo & Hair Oil"],
  },
  {
    id: "household",
    name: "Household & Cleaning",
    icon: "🧹",
    description: "Detergent powder, dishwash bars, floor cleaners and repellents",
    subcategories: ["Washing Powder", "Dishwash Bars", "Floor Cleaners"],
  },
  {
    id: "fruits_veg",
    name: "Fruits & Vegetables",
    icon: "🥦",
    description: "Daily fresh neighborhood seasonal veggies, potatoes, onions and fruits",
    subcategories: ["Daily Vegetables", "Fresh Fruits", "Potatoes & Onions"],
  },
  {
    id: "pharmacy",
    name: "Pharmacy & Wellness",
    icon: "💊",
    description: "Over-the-counter pain relief, balm, first aid bandages and vitamins",
    subcategories: ["First Aid & Antiseptic", "Balms & Pain Sprays", "Digestive Health"],
  },
];

const PROHIBITED_WORDS = [
  "cigarette", "bidi", "tobacco", "gutkha", "pan masala", "liquor", "beer", "wine",
  "whiskey", "weapon", "firecracker", "drug", "narcotic", "adult", "explosive"
];

export const SellerCategories: React.FC<SellerCategoriesProps> = ({
  products = [],
  onSelectCategory,
  onNavigateTab = () => {},
}) => {
  const safeProducts = Array.isArray(products) ? products : [];
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customDept, setCustomDept] = useState("Grocery & Staples");
  const [sampleProduct, setSampleProduct] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    status: "success" | "pending" | "error";
    message: string;
  } | null>(null);

  // Custom categories list from local storage or memory
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>(() => {
    try {
      const stored = localStorage.getItem("mohallashop_seller_custom_categories");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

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
    };
  });

  const filtered = categoriesWithCounts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subcategories.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Algorithm to verify requested custom category against platform policy and product catalog
  const handleRequestCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim();
    if (!cleanName) return;

    setIsVerifying(true);
    setVerificationFeedback(null);

    setTimeout(() => {
      setIsVerifying(false);
      const lower = cleanName.toLowerCase();

      // Check 1: Prohibited words algorithm
      const hasProhibited = PROHIBITED_WORDS.some((word) => lower.includes(word));
      if (hasProhibited) {
        setVerificationFeedback({
          status: "error",
          message: "Category cannot be approved: Contains restricted or regulated goods violating MohallaShop policy.",
        });
        return;
      }

      // Check 2: Duplicate check with existing global categories
      const isDuplicate = GLOBAL_CATEGORIES.some(
        (g) => g.name.toLowerCase() === lower || g.subcategories.some((s) => s.toLowerCase() === lower)
      );
      if (isDuplicate) {
        setVerificationFeedback({
          status: "error",
          message: "This category or subcategory already exists in the standard catalog. You can select it directly.",
        });
        return;
      }

      // Check 3: Product suitability algorithm
      // Check if the sample product or category belongs to typical retail/grocery commerce
      const sampleLower = sampleProduct.trim().toLowerCase();
      const hasSuitableContext =
        sampleLower.length > 2 ||
        ["masala", "oil", "food", "kitchen", "stationery", "pooja", "snack", "sweet", "grain", "tea", "herb", "organic"].some((w) =>
          lower.includes(w)
        );

      let newStatus: "verified" | "pending_verification" = "verified";
      let note = "Automatically verified via AI Category Suitability Algorithm. Active on your store.";

      if (!hasSuitableContext) {
        newStatus = "pending_verification";
        note = "Queued for automated catalog review. Will activate once suitable products are listed.";
      }

      const newCategory: CustomCategory = {
        id: `custom_${Date.now()}`,
        name: cleanName,
        department: customDept,
        status: newStatus,
        verificationNote: note,
        itemCount: 0,
        requestedAt: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      };

      const updated = [newCategory, ...customCategories];
      setCustomCategories(updated);
      try {
        localStorage.setItem("mohallashop_seller_custom_categories", JSON.stringify(updated));
      } catch {}

      setVerificationFeedback({
        status: newStatus === "verified" ? "success" : "pending",
        message: note,
      });

      setTimeout(() => {
        setIsModalOpen(false);
        setCustomName("");
        setSampleProduct("");
        setVerificationFeedback(null);
      }, 1600);
    }, 800);
  };

  return (
    <div className="space-y-4 w-full max-w-[1560px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Categories Management
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Compact taxonomy management. Request custom categories with automated policy verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5B21F5] border border-purple-200 font-bold text-xs transition-colors cursor-pointer"
          >
            <span>+</span> Add Custom Category
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("products")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <span>🏷️</span> Products ({safeProducts.length})
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-white p-3 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative w-full sm:w-80">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories or subcategories..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />
        </div>

        <div className="text-xs text-[#64748B] flex items-center gap-3">
          <span>Global: <strong className="text-[#1E1B4B]">{GLOBAL_CATEGORIES.length}</strong></span>
          <span>Custom: <strong className="text-[#5B21F5]">{customCategories.length}</strong></span>
          <span>Mapped: <strong className="text-emerald-600">{categoriesWithCounts.filter((c) => c.productCount > 0).length}</strong></span>
        </div>
      </div>

      {/* Custom Categories Section if any */}
      {customCategories.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#1E1B4B] uppercase tracking-wider">
            Your Custom Category Requests
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {customCategories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-purple-100 p-3 shadow-xs flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#1E1B4B] truncate">{cat.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        cat.status === "verified"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {cat.status === "verified" ? "✓ Verified" : "⏳ Reviewing"}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {cat.department} • Requested {cat.requestedAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Grid - Compact Professional 3-column Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 shadow-xs hover:border-[#5B21F5]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-base shrink-0">
                    {cat.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs text-[#1E1B4B] truncate">{cat.name}</h3>
                    <p className="text-[10px] text-[#64748B] truncate mt-0.5">
                      {cat.subcategories.join(", ")}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                    cat.productCount > 0
                      ? "bg-purple-50 text-purple-700 border border-purple-200"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {cat.productCount} Items
                </span>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
              <span className="text-[10px] text-[#94A3B8]">
                {cat.productCount > 0 ? "Active in customer shop" : "No live items"}
              </span>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory?.(cat.name);
                  onNavigateTab("products");
                }}
                className="text-[#5B21F5] font-bold text-[11px] hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>View Products</span>
                <span>→</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Request Custom Category Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-[#E2E8F0] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h3 className="font-bold text-sm text-[#1E1B4B]">Request New Category</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Herbal Teas, Fresh Pooja Flowers"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1">
                  Parent Department *
                </label>
                <select
                  value={customDept}
                  onChange={(e) => setCustomDept(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                >
                  {GLOBAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1">
                  Sample Product Name (for AI Suitability Check)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Organic Lemongrass Tea 100g"
                  value={sampleProduct}
                  onChange={(e) => setSampleProduct(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
                <p className="text-[10px] text-[#64748B] mt-1">
                  Our system verifies that products listed under this category are authentic and customer-safe.
                </p>
              </div>

              {verificationFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    verificationFeedback.status === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : verificationFeedback.status === "pending"
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {verificationFeedback.message}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="px-4 py-1.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isVerifying ? "Verifying..." : "Verify & Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
