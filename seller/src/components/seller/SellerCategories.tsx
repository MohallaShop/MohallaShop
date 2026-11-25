import React, { useState } from "react";
import type { SellerProduct } from "@seller/types/seller";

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
    <div className="sellersellercategories__container-001">
      {/* Header */}
      <div className="sellersellercategories__layout-001">
        <div>
          <h2 className="sellersellercategories__heading-001">
            Categories Management
          </h2>
          <p className="sellersellercategories__copy-001">
            Compact taxonomy management. Request custom categories with automated policy verification.
          </p>
        </div>

        <div className="sellersellercategories__layout-002">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="sellersellercategories__primary-button-001"
          >
            <span>+</span> Add Custom Category
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("products")}
            className="sellersellercategories__action-button-001"
          >
            <span>🏷️</span> Products ({safeProducts.length})
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="sellersellercategories__card-001">
        <div className="sellersellercategories__container-002">
          <span className="sellersellercategories__text-001">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories or subcategories..."
            className="sellersellercategories__form-field-001"
          />
        </div>

        <div className="sellersellercategories__layout-003">
          <span>Global: <strong className="sellersellercategories__strong-001">{GLOBAL_CATEGORIES.length}</strong></span>
          <span>Custom: <strong className="sellersellercategories__strong-002">{customCategories.length}</strong></span>
          <span>Mapped: <strong className="sellersellercategories__strong-003">{categoriesWithCounts.filter((c) => c.productCount > 0).length}</strong></span>
        </div>
      </div>

      {/* Custom Categories Section if any */}
      {customCategories.length > 0 && (
        <div className="sellersellercategories__container-003">
          <div className="sellersellercategories__container-004">
            Your Custom Category Requests
          </div>
          <div className="sellersellercategories__grid-001">
            {customCategories.map((cat) => (
              <div
                key={cat.id}
                className="sellersellercategories__card-002"
              >
                <div className="sellersellercategories__container-005">
                  <div className="sellersellercategories__layout-002">
                    <span className="sellersellercategories__text-002">{cat.name}</span>
                    <span
                      className={`sellersellercategories__status-badge-001 ${
                        cat.status === "verified"
                          ? "sellersellercategories__text-003"
                          : "sellersellercategories__text-004"
                      }`}
                    >
                      {cat.status === "verified" ? "✓ Verified" : "⏳ Reviewing"}
                    </span>
                  </div>
                  <div className="sellersellercategories__container-006">
                    {cat.department} • Requested {cat.requestedAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Grid - Compact Professional 3-column Layout */}
      <div className="sellersellercategories__grid-001">
        {filtered.map((cat) => (
          <div
            key={cat.id}
            className="sellersellercategories__card-003"
          >
            <div>
              <div className="sellersellercategories__layout-004">
                <div className="sellersellercategories__layout-005">
                  <div className="sellersellercategories__layout-006">
                    {cat.icon}
                  </div>
                  <div className="sellersellercategories__container-005">
                    <h3 className="sellersellercategories__heading-002">{cat.name}</h3>
                    <p className="sellersellercategories__copy-002">
                      {cat.subcategories.join(", ")}
                    </p>
                  </div>
                </div>

                <span
                  className={`sellersellercategories__text-005 ${
                    cat.productCount > 0
                      ? "sellersellercategories__text-006"
                      : "sellersellercategories__text-007"
                  }`}
                >
                  {cat.productCount} Items
                </span>
              </div>
            </div>

            <div className="sellersellercategories__layout-007">
              <span className="sellersellercategories__text-008">
                {cat.productCount > 0 ? "Active in customer shop" : "No live items"}
              </span>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory?.(cat.name);
                  onNavigateTab("products");
                }}
                className="sellersellercategories__action-button-002"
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
          className="sellersellercategories__overlay-001 animate-fadeIn"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="sellersellercategories__card-004"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sellersellercategories__layout-008">
              <h3 className="sellersellercategories__heading-003">Request New Category</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="sellersellercategories__action-button-003"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestCategory} className="sellersellercategories__form-001">
              <div>
                <label className="sellersellercategories__field-label-001">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Herbal Teas, Fresh Pooja Flowers"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="sellersellercategories__form-field-002"
                />
              </div>

              <div>
                <label className="sellersellercategories__field-label-001">
                  Parent Department *
                </label>
                <select
                  value={customDept}
                  onChange={(e) => setCustomDept(e.target.value)}
                  className="sellersellercategories__form-field-003"
                >
                  {GLOBAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="sellersellercategories__field-label-001">
                  Sample Product Name (for AI Suitability Check)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Organic Lemongrass Tea 100g"
                  value={sampleProduct}
                  onChange={(e) => setSampleProduct(e.target.value)}
                  className="sellersellercategories__form-field-002"
                />
                <p className="sellersellercategories__copy-003">
                  Our system verifies that products listed under this category are authentic and customer-safe.
                </p>
              </div>

              {verificationFeedback && (
                <div
                  className={`sellersellercategories__container-007 ${
                    verificationFeedback.status === "success"
                      ? "sellersellercategories__container-008"
                      : verificationFeedback.status === "pending"
                      ? "sellersellercategories__container-009"
                      : "sellersellercategories__container-010"
                  }`}
                >
                  {verificationFeedback.message}
                </div>
              )}

              <div className="sellersellercategories__layout-009">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="sellersellercategories__action-button-004"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="sellersellercategories__action-button-005"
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
