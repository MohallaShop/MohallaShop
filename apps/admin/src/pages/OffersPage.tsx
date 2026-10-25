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
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Offers & Promotions</h2>
          <p className="admin-desc mt-0.5">
            Platform promotional coupons, discount rules, minimum order caps, and schedules.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-btn-action bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          + Create New Promo Code
        </button>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading offers...</div>
        ) : offers.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No promotional campaigns active yet. Create one to get started.
          </div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {offers.map((o) => (
                <div key={o.id} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900 dark:text-white px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
                          {o.code}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 text-[11.5px] truncate">{o.title}</span>
                      </div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-1">
                        {o.discount_type === "percentage" ? `${o.discount_value}% OFF` : `₹${o.discount_value} FLAT OFF`}
                        {o.max_discount && ` (up to ₹${o.max_discount})`} · Min ₹{o.min_order}
                      </div>
                    </div>
                    <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-500 dark:text-slate-400">{o.usage_count ?? 0} redeemed</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleActive(o)}
                        className={`px-2 py-0.5 text-[9.5px] font-semibold rounded border cursor-pointer ${
                          o.is_active === 1
                            ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60"
                            : "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60"
                        }`}
                      >
                        {o.is_active === 1 ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(o)}
                        className="px-2 py-0.5 text-[9.5px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="px-2 py-0.5 text-[9.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Code & Campaign</th>
                    <th className="px-3.5 py-2.5">Discount Type</th>
                    <th className="px-3.5 py-2.5">Value</th>
                    <th className="px-3.5 py-2.5">Min Order</th>
                    <th className="px-3.5 py-2.5">Usage Count</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {offers.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            {o.code}
                          </span>
                          <div className="font-medium text-slate-700 dark:text-slate-300">{o.title}</div>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 capitalize text-slate-600 dark:text-slate-400 font-medium">{o.discount_type}</td>
                      <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">
                        {o.discount_type === "percentage" ? `${o.discount_value}%` : `₹${o.discount_value}`}
                        {o.max_discount && <span className="ml-1 text-[11px] text-slate-400 font-normal">(up to ₹{o.max_discount})</span>}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">₹{o.min_order}</td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400 font-medium">{o.usage_count ?? 0} redeemed</td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleActive(o)}
                            className={`px-2 py-1 text-xs font-semibold rounded border cursor-pointer ${
                              o.is_active === 1
                                ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60"
                                : "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60"
                            }`}
                          >
                            {o.is_active === 1 ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => handleOpenEdit(o)}
                            className="px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(o.id)}
                            className="px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingOffer ? "Edit Promotional Code" : "Create Promotional Code"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    required
                    placeholder="e.g. MOHALLA20"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-slate-900 uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e: any) => setDiscountType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-medium text-slate-800"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Campaign Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. 20% Off on First Grocery Order"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Value *</label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    required
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Max Cap (₹)</label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded font-bold shadow-xs hover:bg-emerald-700"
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
