import React, { useState } from "react";
import type { SellerOffer, OfferType, OfferStatus } from "@/types/seller";

const INITIAL_OFFERS: SellerOffer[] = [
  {
    id: "OFF-1",
    name: "Mohalla First Order Welcome",
    code: "MOHALLA50",
    type: "flat",
    discount_value: 50,
    applicable_to: "All Products",
    min_order: 299,
    start_date: "2026-09-01",
    end_date: "2026-10-31",
    status: "active",
  },
  {
    id: "OFF-2",
    name: "Weekly Dal & Staples 10% Off",
    code: "DAL10",
    type: "percentage",
    discount_value: 10,
    applicable_to: "Grocery & Staples",
    min_order: 199,
    start_date: "2026-09-15",
    end_date: "2026-09-30",
    status: "active",
  },
  {
    id: "OFF-3",
    name: "Tea Time Biscuit Combo",
    code: "CHAI20",
    type: "combo",
    discount_value: 20,
    applicable_to: "Snacks & Packaged Food",
    min_order: 149,
    start_date: "2026-09-20",
    end_date: "2026-10-15",
    status: "active",
  },
];

export const SellerOffers: React.FC = () => {
  const [offers, setOffers] = useState<SellerOffer[]>(() => {
    try {
      const stored = localStorage.getItem("MohallShop_seller_offers");
      return stored ? JSON.parse(stored) : INITIAL_OFFERS;
    } catch {
      return INITIAL_OFFERS;
    }
  });

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<OfferType>("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [applicableTo, setApplicableTo] = useState("All Products");
  const [minOrder, setMinOrder] = useState("199");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]
  );

  const saveOffers = (updated: SellerOffer[]) => {
    setOffers(updated);
    try {
      localStorage.setItem("MohallShop_seller_offers", JSON.stringify(updated));
    } catch { }
  };

  const handleToggleStatus = (id: string) => {
    const updated = offers.map((o) => {
      if (o.id === id) {
        return {
          ...o,
          status: (o.status === "active" ? "disabled" : "active") as OfferStatus,
        };
      }
      return o;
    });
    saveOffers(updated);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      const updated = offers.filter((o) => o.id !== id);
      saveOffers(updated);
    }
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newOffer: SellerOffer = {
      id: `OFF-${Date.now()}`,
      name: name.trim(),
      code: code.trim().toUpperCase() || undefined,
      type,
      discount_value: Number(discountValue) || 10,
      applicable_to: applicableTo,
      min_order: Number(minOrder) || 0,
      start_date: startDate,
      end_date: endDate,
      status: "active",
    };

    saveOffers([newOffer, ...offers]);
    setIsCreateModalOpen(false);
    setName("");
    setCode("");
  };

  const filtered = offers.filter((o) => {
    if (activeFilter === "all") return true;
    return o.status === activeFilter;
  });

  return (
    <div className="seller-spacing-space-y-5 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
            Promotions & Customer Offers ({offers.length})
          </h2>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            Create store discounts, category coupons and combos to increase daily order volume.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-px-4 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-type-text-xs seller-surface-shadow-md seller-interaction-transition-colors seller-interaction-cursor-pointer seller-layout-self-start seller-sm-layout-self-auto"
        >
          <span>＋</span> Create New Offer
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-overflow-x-auto seller-spacing-pb-1 seller-utility-scrollbar-none">
        {(["all", "active", "scheduled", "expired", "disabled"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveFilter(tab)}
            className={`seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-semibold seller-type-whitespace-nowrap seller-interaction-transition-all seller-interaction-cursor-pointer ${activeFilter === tab
                ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-2xs seller-type-font-bold"
                : "seller-type-bg-white seller-color-text-475569 seller-surface-border seller-color-border-e2e8f0 seller-hover-type-bg-f8fafc"
              }`}
          >
            {tab === "all" ? "All Offers" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Offers List */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-md-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-4">
        {filtered.map((offer) => {
          const isActive = offer.status === "active";
          return (
            <div
              key={offer.id}
              className={`seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-shadow-xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-transition-all ${isActive ? "seller-color-border-e2e8f0 seller-hover-color-border-5b21f5-50" : "seller-color-border-gray-200 seller-effect-opacity-70"
                }`}
            >
              <div>
                <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-gap-2">
                  <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-5b21f5 seller-color-text-xl seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
                    🎉
                  </div>
                  <span
                    className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${offer.status === "active"
                        ? "seller-type-bg-emerald-50 seller-color-text-emerald-700"
                        : offer.status === "disabled"
                          ? "seller-type-bg-gray-100 seller-color-text-gray-600"
                          : "seller-type-bg-amber-50 seller-color-text-amber-700"
                      }`}
                  >
                    {offer.status.toUpperCase()}
                  </span>
                </div>

                <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b seller-spacing-mt-3">{offer.name}</h3>

                {offer.code && (
                  <div className="seller-layout-inline-block seller-spacing-mt-1 seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-lg seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-mono seller-type-font-bold seller-type-text-xs">
                    {offer.code}
                  </div>
                )}

                <div className="seller-spacing-mt-3 seller-spacing-space-y-1 seller-type-text-xs seller-color-text-64748b">
                  <div className="seller-layout-flex seller-layout-justify-between">
                    <span>Discount:</span>
                    <strong className="seller-color-text-5b21f5">
                      {offer.type === "percentage" ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                    </strong>
                  </div>
                  <div className="seller-layout-flex seller-layout-justify-between">
                    <span>Applicable to:</span>
                    <span className="seller-type-font-medium seller-color-text-1e1b4b">{offer.applicable_to}</span>
                  </div>
                  {offer.min_order && offer.min_order > 0 ? (
                    <div className="seller-layout-flex seller-layout-justify-between">
                      <span>Min Order:</span>
                      <span>₹{offer.min_order}</span>
                    </div>
                  ) : null}
                  <div className="seller-layout-flex seller-layout-justify-between seller-color-text-11px seller-spacing-pt-1 seller-color-border-t seller-color-border-f1f5f9">
                    <span>Valid:</span>
                    <span>{offer.start_date} to {offer.end_date}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="seller-spacing-mt-4 seller-spacing-pt-3 seller-color-border-t seller-color-border-f1f5f9 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(offer.id)}
                  className={`seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-lg seller-type-text-xs seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer ${isActive
                      ? "seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-color-text-gray-700"
                      : "seller-type-bg-ede9fe seller-hover-type-bg-bbf7d0 seller-color-text-4c1d95"
                    }`}
                >
                  {isActive ? "Pause" : "Activate"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(offer.id)}
                  className="seller-spacing-p-1 seller-surface-rounded-lg seller-color-text-red-500 seller-hover-type-bg-red-50 seller-type-text-xs seller-interaction-cursor-pointer"
                  title="Delete Offer"
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Offer Modal */}
      {isCreateModalOpen && (
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c">
          <div className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-md seller-surface-shadow-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-6 seller-spacing-space-y-4 seller-sizing-max-h-90vh seller-layout-overflow-y-auto">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-e2e8f0">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-color-text-xl">🎉</span>
                <h3 className="seller-type-font-bold seller-type-text-base seller-color-text-1e1b4b">Create Store Offer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="seller-spacing-space-y-3-5">
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Offer Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Weekend Rice Festival 10% Off"
                  required
                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
              </div>

              <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-3">
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Coupon Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. RICE10"
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-uppercase"
                  />
                </div>

                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Offer Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as OfferType)}
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                    <option value="category">Category Discount</option>
                    <option value="combo">Combo Offer</option>
                  </select>
                </div>
              </div>

              <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-3">
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="10"
                    min="1"
                    required
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-bold seller-color-text-5b21f5"
                  />
                </div>

                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                    placeholder="199"
                    min="0"
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
              </div>

              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Applicable Products / Category
                </label>
                <select
                  value={applicableTo}
                  onChange={(e) => setApplicableTo(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                >
                  <option value="All Products">All Store Products</option>
                  <option value="Grocery & Staples">Grocery & Staples</option>
                  <option value="Atta & Flours">Atta & Flours</option>
                  <option value="Cooking Oil & Ghee">Cooking Oil & Ghee</option>
                  <option value="Dairy & Bread">Dairy & Bread</option>
                  <option value="Snacks & Packaged Food">Snacks & Packaged Food</option>
                </select>
              </div>

              <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-3">
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-1-5 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-1-5 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
              </div>

              <div className="seller-spacing-pt-3 seller-color-border-t seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-end seller-spacing-gap-2-5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="seller-spacing-px-4 seller-spacing-py-2 seller-type-text-xs seller-type-font-semibold seller-color-text-64748b seller-hover-color-text-1e1b4b seller-interaction-cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="seller-spacing-px-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-type-text-xs seller-surface-shadow-md seller-interaction-transition-all seller-interaction-cursor-pointer"
                >
                  Launch Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
