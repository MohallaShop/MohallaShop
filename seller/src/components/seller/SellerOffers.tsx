import React, { useState } from "react";
import type { SellerOffer, OfferType, OfferStatus } from "@seller/types/seller";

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
    <div className="sellerselleroffers__container-001">
      {/* Header */}
      <div className="sellerselleroffers__layout-001">
        <div>
          <h2 className="sellerselleroffers__heading-001">
            Promotions & Customer Offers ({offers.length})
          </h2>
          <p className="sellerselleroffers__copy-001">
            Create store discounts, category coupons and combos to increase daily order volume.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="sellerselleroffers__action-button-001"
        >
          <span>＋</span> Create New Offer
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="sellerselleroffers__layout-002">
        {(["all", "active", "scheduled", "expired", "disabled"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveFilter(tab)}
            className={`sellerselleroffers__action-button-002 ${activeFilter === tab
                ? "sellerselleroffers__action-button-003"
                : "sellerselleroffers__action-button-004"
              }`}
          >
            {tab === "all" ? "All Offers" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Offers List */}
      <div className="sellerselleroffers__grid-001">
        {filtered.map((offer) => {
          const isActive = offer.status === "active";
          return (
            <div
              key={offer.id}
              className={`sellerselleroffers__card-001 ${isActive ? "sellerselleroffers__container-002" : "sellerselleroffers__container-003"
                }`}
            >
              <div>
                <div className="sellerselleroffers__layout-003">
                  <div className="sellerselleroffers__layout-004">
                    🎉
                  </div>
                  <span
                    className={`sellerselleroffers__status-badge-001 ${offer.status === "active"
                        ? "sellerselleroffers__text-001"
                        : offer.status === "disabled"
                          ? "sellerselleroffers__text-002"
                          : "sellerselleroffers__text-003"
                      }`}
                  >
                    {offer.status.toUpperCase()}
                  </span>
                </div>

                <h3 className="sellerselleroffers__heading-002">{offer.name}</h3>

                {offer.code && (
                  <div className="sellerselleroffers__container-004">
                    {offer.code}
                  </div>
                )}

                <div className="sellerselleroffers__container-005">
                  <div className="sellerselleroffers__layout-005">
                    <span>Discount:</span>
                    <strong className="sellerselleroffers__strong-001">
                      {offer.type === "percentage" ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                    </strong>
                  </div>
                  <div className="sellerselleroffers__layout-005">
                    <span>Applicable to:</span>
                    <span className="sellerselleroffers__text-004">{offer.applicable_to}</span>
                  </div>
                  {offer.min_order && offer.min_order > 0 ? (
                    <div className="sellerselleroffers__layout-005">
                      <span>Min Order:</span>
                      <span>₹{offer.min_order}</span>
                    </div>
                  ) : null}
                  <div className="sellerselleroffers__layout-006">
                    <span>Valid:</span>
                    <span>{offer.start_date} to {offer.end_date}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="sellerselleroffers__layout-007">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(offer.id)}
                  className={`sellerselleroffers__action-button-005 ${isActive
                      ? "sellerselleroffers__action-button-006"
                      : "sellerselleroffers__action-button-007"
                    }`}
                >
                  {isActive ? "Pause" : "Activate"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(offer.id)}
                  className="sellerselleroffers__danger-button-001"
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
        <div className="sellerselleroffers__overlay-001 animate-fadeIn">
          <div className="sellerselleroffers__card-002">
            <div className="sellerselleroffers__layout-008">
              <div className="sellerselleroffers__layout-009">
                <span className="sellerselleroffers__text-005">🎉</span>
                <h3 className="sellerselleroffers__heading-003">Create Store Offer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="sellerselleroffers__action-button-008"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="sellerselleroffers__form-001">
              <div>
                <label className="sellerselleroffers__field-label-001">
                  Offer Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Weekend Rice Festival 10% Off"
                  required
                  className="sellerselleroffers__form-field-001"
                />
              </div>

              <div className="sellerselleroffers__grid-002">
                <div>
                  <label className="sellerselleroffers__field-label-001">
                    Coupon Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. RICE10"
                    className="sellerselleroffers__form-field-002"
                  />
                </div>

                <div>
                  <label className="sellerselleroffers__field-label-001">
                    Offer Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as OfferType)}
                    className="sellerselleroffers__form-field-003"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                    <option value="category">Category Discount</option>
                    <option value="combo">Combo Offer</option>
                  </select>
                </div>
              </div>

              <div className="sellerselleroffers__grid-002">
                <div>
                  <label className="sellerselleroffers__field-label-001">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="10"
                    min="1"
                    required
                    className="sellerselleroffers__form-field-004"
                  />
                </div>

                <div>
                  <label className="sellerselleroffers__field-label-001">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                    placeholder="199"
                    min="0"
                    className="sellerselleroffers__form-field-001"
                  />
                </div>
              </div>

              <div>
                <label className="sellerselleroffers__field-label-001">
                  Applicable Products / Category
                </label>
                <select
                  value={applicableTo}
                  onChange={(e) => setApplicableTo(e.target.value)}
                  className="sellerselleroffers__form-field-003"
                >
                  <option value="All Products">All Store Products</option>
                  <option value="Grocery & Staples">Grocery & Staples</option>
                  <option value="Atta & Flours">Atta & Flours</option>
                  <option value="Cooking Oil & Ghee">Cooking Oil & Ghee</option>
                  <option value="Dairy & Bread">Dairy & Bread</option>
                  <option value="Snacks & Packaged Food">Snacks & Packaged Food</option>
                </select>
              </div>

              <div className="sellerselleroffers__grid-002">
                <div>
                  <label className="sellerselleroffers__field-label-001">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="sellerselleroffers__form-field-005"
                  />
                </div>
                <div>
                  <label className="sellerselleroffers__field-label-001">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="sellerselleroffers__form-field-005"
                  />
                </div>
              </div>

              <div className="sellerselleroffers__layout-010">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="sellerselleroffers__action-button-009"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="sellerselleroffers__action-button-010"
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
