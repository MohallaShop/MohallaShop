import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminOffer } from "../types/admin";

export interface OffersPageProps {
  initialType?: string;
  initialStatus?: string;
  initialAction?: string;
}

export const OffersPage: React.FC<OffersPageProps> = ({ initialAction }) => {
  const { toast } = useToast();
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(initialAction === "create");
  const [editingOffer, setEditingOffer] = useState<AdminOffer | null>(null);

  // Form states
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minOrder, setMinOrder] = useState<number>(99);
  const [maxDiscount, setMaxDiscount] = useState<number>(100);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getOffers();
      if (res && res.offers) {
        setOffers(res.offers);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load offers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleOpenCreate = () => {
    setEditingOffer(null);
    setCode("");
    setTitle("");
    setDescription("");
    setDiscountType("percentage");
    setDiscountValue(10);
    setMinOrder(99);
    setMaxDiscount(100);
    setShowModal(true);
  };

  const handleOpenEdit = (o: AdminOffer) => {
    setEditingOffer(o);
    setCode(o.code);
    setTitle(o.title);
    setDescription(o.description || "");
    setDiscountType(o.discount_type);
    setDiscountValue(o.discount_value);
    setMinOrder(o.min_order);
    setMaxDiscount(o.max_discount || 100);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim() || discountValue <= 0) return;

    try {
      if (editingOffer) {
        await adminApi.updateOffer(editingOffer.id, {
          code: code.trim().toUpperCase(),
          title: title.trim(),
          description: description.trim(),
          discount_type: discountType,
          discount_value: discountValue,
          min_order: minOrder,
          max_discount: maxDiscount,
        });
        toast.success("Offer updated successfully");
      } else {
        await adminApi.createOffer({
          code: code.trim().toUpperCase(),
          title: title.trim(),
          description: description.trim(),
          discount_type: discountType,
          discount_value: discountValue,
          min_order: minOrder,
          max_discount: maxDiscount,
        });
        toast.success("Promotional offer launched");
      }
      setShowModal(false);
      fetchOffers();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleToggleActive = async (o: AdminOffer) => {
    try {
      await adminApi.updateOffer(o.id, { is_active: o.is_active === 1 ? 0 : 1 });
      toast.success(`Offer ${o.is_active === 1 ? "deactivated" : "activated"}`);
      fetchOffers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update offer state");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this offer?")) return;
    try {
      await adminApi.deleteOffer(id);
      toast.success("Offer deleted");
      fetchOffers();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete offer");
    }
  };

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Offers & Promotions</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Platform promotional coupons, discount rules, minimum order caps, and schedules.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-btn-action admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-self-start-5aae0 admin-sm-self-auto-ad5c9 admin-box-shadow-xs-cef5b"
        >
          + Create New Promo Code
        </button>
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading offers...</div>
        ) : offers.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
            No promotional campaigns active yet. Create one to get started.
          </div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {offers.map((o) => (
                <div key={o.id} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                        <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-padding-inline-1-5-45d82 admin-border-radius-07389 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-font-size-11px-d058c">
                          {o.code}
                        </span>
                        <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-font-size-11-5px-4563c admin-truncate-f283e">{o.title}</span>
                      </div>
                      <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-1-b6b02">
                        {o.discount_type === "percentage" ? `${o.discount_value}% OFF` : `₹${o.discount_value} FLAT OFF`}
                        {o.max_discount && ` (up to ₹${o.max_discount})`} · Min ₹{o.min_order}
                      </div>
                    </div>
                    <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <span className="admin-font-size-9px-e0988 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{o.usage_count ?? 0} redeemed</span>
                    <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                      <button
                        onClick={() => handleToggleActive(o)}
                        className={`admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-border-radius-07389 admin-border-ca6bc admin-cursor-pointer-34516 ${
                          o.is_active === 1
                            ? "admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502"
                            : "admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e"
                        }`}
                      >
                        {o.is_active === 1 ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(o)}
                        className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-cursor-pointer-34516"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-40-f5e6f admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Code & Campaign</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Discount Type</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Value</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Min Order</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Usage Count</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {offers.map((o) => (
                    <tr key={o.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                          <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                            {o.code}
                          </span>
                          <div className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">{o.title}</div>
                        </div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-capitalize-d01a3 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-font-medium-2689f">{o.discount_type}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                        {o.discount_type === "percentage" ? `${o.discount_value}%` : `₹${o.discount_value}`}
                        {o.max_discount && <span className="admin-margin-left-1-f58b0 admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-normal-8eceb">(up to ₹{o.max_discount})</span>}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">₹{o.min_order}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-font-medium-2689f">{o.usage_count ?? 0} redeemed</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
                          <button
                            onClick={() => handleToggleActive(o)}
                            className={`admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-radius-07389 admin-border-ca6bc admin-cursor-pointer-34516 ${
                              o.is_active === 1
                                ? "admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502"
                                : "admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e"
                            }`}
                          >
                            {o.is_active === 1 ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => handleOpenEdit(o)}
                            className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-cursor-pointer-34516"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(o.id)}
                            className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-40-f5e6f admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a">
          <div className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02">
            <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-font-size-sm-fc747">
                {editingOffer ? "Edit Promotional Code" : "Create Promotional Code"}
              </h3>
              <button onClick={() => setShowModal(false)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>
            <form onSubmit={handleSave} className="admin-padding-4-8e634 admin-vertical-space-3-6ed54 admin-font-size-xs-35909">
              <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-77a2a">
                <div>
                  <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Coupon Code *</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    required
                    placeholder="e.g. MOHALLA20"
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-uppercase-117ec"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e: any) => setDiscountType(e.target.value)}
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-font-medium-2689f admin-text-color-slate-800-c6979"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Campaign Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. 20% Off on First Grocery Order"
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                />
              </div>

              <div className="admin-display-grid-f3c54 admin-grid-cols-3-be2e8 admin-gap-2-77a2a">
                <div>
                  <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Value *</label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    required
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-font-bold-69450 admin-text-color-slate-900-f5f13"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Max Cap (₹)</label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(Number(e.target.value))}
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                  />
                </div>
              </div>

              <div className="admin-padding-top-2-f46b6 admin-display-flex-60fbb admin-justify-content-end-77c08 admin-gap-2-77a2a admin-border-t-b950d admin-border-slate-100-e4888">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-text-color-slate-600-2d6fb admin-border-radius-07389 admin-font-medium-2689f"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-bold-69450 admin-box-shadow-xs-cef5b admin-hover-bg-emerald-700-5e6d7"
                >
                  {editingOffer ? "Save Changes" : "Create Code"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
