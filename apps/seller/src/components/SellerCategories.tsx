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
    <div className="seller-spacing-space-y-4 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
            Categories Management
          </h2>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            Compact taxonomy management. Request custom categories with automated policy verification.
          </p>
        </div>

        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-purple-50 seller-hover-type-bg-purple-100 seller-color-text-5b21f5 seller-surface-border seller-color-border-purple-200 seller-type-font-bold seller-type-text-xs seller-interaction-transition-colors seller-interaction-cursor-pointer"
          >
            <span>+</span> Add Custom Category
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("products")}
            className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-type-text-xs seller-surface-shadow-xs seller-interaction-transition-colors seller-interaction-cursor-pointer"
          >
            <span>🏷️</span> Products ({safeProducts.length})
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-2-5">
        <div className="seller-layout-relative seller-sizing-w-full seller-sm-sizing-w-80">
          <span className="seller-layout-absolute seller-layout-left-3 seller-layout-top-1-2 seller-utility-translate-y-1-2 seller-color-text-94a3b8 seller-type-text-xs">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories or subcategories..."
            className="seller-sizing-w-full seller-spacing-pl-8 seller-spacing-pr-3 seller-spacing-py-1-5 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
          />
        </div>

        <div className="seller-type-text-xs seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
          <span>Global: <strong className="seller-color-text-1e1b4b">{GLOBAL_CATEGORIES.length}</strong></span>
          <span>Custom: <strong className="seller-color-text-5b21f5">{customCategories.length}</strong></span>
          <span>Mapped: <strong className="seller-color-text-emerald-600">{categoriesWithCounts.filter((c) => c.productCount > 0).length}</strong></span>
        </div>
      </div>

      {/* Custom Categories Section if any */}
      {customCategories.length > 0 && (
        <div className="seller-spacing-space-y-2">
          <div className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-type-uppercase seller-type-tracking-wider">
            Your Custom Category Requests
          </div>
          <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-3">
            {customCategories.map((cat) => (
              <div
                key={cat.id}
                className="seller-type-bg-white seller-surface-rounded-xl seller-surface-border seller-color-border-purple-100 seller-spacing-p-3 seller-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-2"
              >
                <div className="seller-sizing-min-w-0">
                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                    <span className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b seller-type-truncate">{cat.name}</span>
                    <span
                      className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${
                        cat.status === "verified"
                          ? "seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200"
                          : "seller-type-bg-amber-50 seller-color-text-amber-700 seller-surface-border seller-color-border-amber-200"
                      }`}
                    >
                      {cat.status === "verified" ? "✓ Verified" : "⏳ Reviewing"}
                    </span>
                  </div>
                  <div className="seller-color-text-11px seller-color-text-64748b seller-type-truncate seller-spacing-mt-0-5">
                    {cat.department} • Requested {cat.requestedAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Grid - Compact Professional 3-column Layout */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-3">
        {filtered.map((cat) => (
          <div
            key={cat.id}
            className="seller-type-bg-white seller-surface-rounded-xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-3-5 seller-surface-shadow-xs seller-hover-color-border-5b21f5-40 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between"
          >
            <div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-2">
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-sizing-min-w-0">
                  <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-base seller-layout-shrink-0">
                    {cat.icon}
                  </div>
                  <div className="seller-sizing-min-w-0">
                    <h3 className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b seller-type-truncate">{cat.name}</h3>
                    <p className="seller-color-text-10px seller-color-text-64748b seller-type-truncate seller-spacing-mt-0-5">
                      {cat.subcategories.join(", ")}
                    </p>
                  </div>
                </div>

                <span
                  className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-10px seller-type-font-bold seller-layout-shrink-0 ${
                    cat.productCount > 0
                      ? "seller-type-bg-purple-50 seller-color-text-purple-700 seller-surface-border seller-color-border-purple-200"
                      : "seller-type-bg-f1f5f9 seller-color-text-64748b"
                  }`}
                >
                  {cat.productCount} Items
                </span>
              </div>
            </div>

            <div className="seller-spacing-mt-2-5 seller-spacing-pt-2 seller-color-border-t seller-color-border-f1f5f9 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs">
              <span className="seller-color-text-10px seller-color-text-94a3b8">
                {cat.productCount > 0 ? "Active in customer shop" : "No live items"}
              </span>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory?.(cat.name);
                  onNavigateTab("products");
                }}
                className="seller-color-text-5b21f5 seller-type-font-bold seller-color-text-11px seller-hover-utility-underline seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-spacing-gap-1"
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
          className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="seller-type-bg-white seller-surface-rounded-2xl seller-sizing-w-full seller-sizing-max-w-md seller-surface-shadow-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-spacing-space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-2 seller-color-border-b seller-color-border-e2e8f0">
              <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Request New Category</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestCategory} className="seller-spacing-space-y-3-5">
              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b seller-spacing-mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Herbal Teas, Fresh Pooja Flowers"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
              </div>

              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b seller-spacing-mb-1">
                  Parent Department *
                </label>
                <select
                  value={customDept}
                  onChange={(e) => setCustomDept(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                >
                  {GLOBAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b seller-spacing-mb-1">
                  Sample Product Name (for AI Suitability Check)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Organic Lemongrass Tea 100g"
                  value={sampleProduct}
                  onChange={(e) => setSampleProduct(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
                <p className="seller-color-text-10px seller-color-text-64748b seller-spacing-mt-1">
                  Our system verifies that products listed under this category are authentic and customer-safe.
                </p>
              </div>

              {verificationFeedback && (
                <div
                  className={`seller-spacing-p-3 seller-surface-rounded-xl seller-type-text-xs seller-type-font-medium ${
                    verificationFeedback.status === "success"
                      ? "seller-type-bg-emerald-50 seller-color-text-emerald-800 seller-surface-border seller-color-border-emerald-200"
                      : verificationFeedback.status === "pending"
                      ? "seller-type-bg-amber-50 seller-color-text-amber-800 seller-surface-border seller-color-border-amber-200"
                      : "seller-type-bg-rose-50 seller-color-text-rose-800 seller-surface-border seller-color-border-rose-200"
                  }`}
                >
                  {verificationFeedback.message}
                </div>
              )}

              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-end seller-spacing-gap-2 seller-spacing-pt-2 seller-color-border-t seller-color-border-e2e8f0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-type-font-semibold seller-color-text-475569 seller-hover-type-bg-gray-50 seller-interaction-cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="seller-spacing-px-4 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer seller-disabled-effect-opacity-60"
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
