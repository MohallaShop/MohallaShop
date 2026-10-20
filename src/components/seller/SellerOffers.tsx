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
      const stored = localStorage.getItem("mohallamart_seller_offers");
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
      localStorage.setItem("mohallamart_seller_offers", JSON.stringify(updated));
    } catch {}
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
    <div className="space-y-5 w-full max-w-[1560px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Promotions & Customer Offers ({offers.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Create store discounts, category coupons and combos to increase daily order volume.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>＋</span> Create New Offer
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(["all", "active", "scheduled", "expired", "disabled"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === tab
                ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
                : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            {tab === "all" ? "All Offers" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Offers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((offer) => {
          const isActive = offer.status === "active";
          return (
            <div
              key={offer.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs flex flex-col justify-between transition-all ${
                isActive ? "border-[#E2E8F0] hover:border-[#5B21F5]/50" : "border-gray-200 opacity-70"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] text-xl flex items-center justify-center shrink-0">
                    🎉
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      offer.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : offer.status === "disabled"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {offer.status.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-[#1E1B4B] mt-3">{offer.name}</h3>

                {offer.code && (
                  <div className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#5B21F5] font-mono font-bold text-xs">
                    {offer.code}
                  </div>
                )}

                <div className="mt-3 space-y-1 text-xs text-[#64748B]">
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <strong className="text-[#5B21F5]">
                      {offer.type === "percentage" ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Applicable to:</span>
                    <span className="font-medium text-[#1E1B4B]">{offer.applicable_to}</span>
                  </div>
                  {offer.min_order && offer.min_order > 0 ? (
                    <div className="flex justify-between">
                      <span>Min Order:</span>
                      <span>₹{offer.min_order}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[11px] pt-1 border-t border-[#F1F5F9]">
                    <span>Valid:</span>
                    <span>{offer.start_date} to {offer.end_date}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(offer.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      : "bg-[#EDE9FE] hover:bg-[#BBF7D0] text-[#4C1D95]"
                  }`}
                >
                  {isActive ? "Pause" : "Activate"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(offer.id)}
                  className="p-1 rounded-lg text-red-500 hover:bg-red-50 text-xs cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E2E8F0] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎉</span>
                <h3 className="font-bold text-base text-[#1E1B4B]">Create Store Offer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Offer Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Weekend Rice Festival 10% Off"
                  required
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Coupon Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. RICE10"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] uppercase"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Offer Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as OfferType)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                    <option value="category">Category Discount</option>
                    <option value="combo">Combo Offer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="10"
                    min="1"
                    required
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-bold text-[#5B21F5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                    placeholder="199"
                    min="0"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Applicable Products / Category
                </label>
                <select
                  value={applicableTo}
                  onChange={(e) => setApplicableTo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                >
                  <option value="All Products">All Store Products</option>
                  <option value="Grocery & Staples">Grocery & Staples</option>
                  <option value="Atta & Flours">Atta & Flours</option>
                  <option value="Cooking Oil & Ghee">Cooking Oil & Ghee</option>
                  <option value="Dairy & Bread">Dairy & Bread</option>
                  <option value="Snacks & Packaged Food">Snacks & Packaged Food</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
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
