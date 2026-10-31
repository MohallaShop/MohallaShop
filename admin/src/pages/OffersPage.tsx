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
    <div className="admin-offers-page__section-a55dccf">
      <div className="admin-offers-page__layout-9bafd69">
        <div>
          <h2 className="admin-heading">Offers & Promotions</h2>
          <p className="admin-offers-page__body-text-83a99e7 admin-desc">
            Platform promotional coupons, discount rules, minimum order caps, and schedules.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-offers-page__action-d05ae15 admin-btn-action"
        >
          + Create New Promo Code
        </button>
      </div>

      <div className="admin-offers-page__section-1bbe72d admin-card">
        {loading ? (
          <div className="admin-offers-page__section-22b46a9">Loading offers...</div>
        ) : offers.length === 0 ? (
          <div className="admin-offers-page__section-9363b6c">
            No promotional campaigns active yet. Create one to get started.
          </div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-offers-page__section-5969af4">
              {offers.map((o) => (
                <div key={o.id} className="admin-offers-page__section-5050a3e">
                  <div className="admin-offers-page__layout-53f1ceb">
                    <div className="admin-offers-page__section-4ad4c54">
                      <div className="admin-offers-page__layout-942dfa8">
                        <span className="admin-offers-page__text-2b72935">
                          {o.code}
                        </span>
                        <span className="admin-offers-page__text-38588cf">{o.title}</span>
                      </div>
                      <div className="admin-offers-page__section-0390a43">
                        {o.discount_type === "percentage" ? `${o.discount_value}% OFF` : `₹${o.discount_value} FLAT OFF`}
                        {o.max_discount && ` (up to ₹${o.max_discount})`} · Min ₹{o.min_order}
                      </div>
                    </div>
                    <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                  </div>

                  <div className="admin-offers-page__layout-c517d2f">
                    <span className="admin-offers-page__text-c9088f5">{o.usage_count ?? 0} redeemed</span>
                    <div className="admin-offers-page__layout-942dfa8">
                      <button
                        onClick={() => handleToggleActive(o)}
                        className={`admin-offers-page__action-add03db ${
                          o.is_active === 1
                            ? "admin-offers-page__action-ab25197"
                            : "admin-offers-page__action-bf91f39"
                        }`}
                      >
                        {o.is_active === 1 ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(o)}
                        className="admin-offers-page__action-4e060a7"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="admin-offers-page__action-e919e65"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-offers-page__section-97c4884">
              <table className="admin-offers-page__table-0bf6b22">
                <thead>
                  <tr className="admin-offers-page__row-f3d569c">
                    <th className="admin-offers-page__column-heading-f49ede1">Code & Campaign</th>
                    <th className="admin-offers-page__column-heading-f49ede1">Discount Type</th>
                    <th className="admin-offers-page__column-heading-f49ede1">Value</th>
                    <th className="admin-offers-page__column-heading-f49ede1">Min Order</th>
                    <th className="admin-offers-page__column-heading-f49ede1">Usage Count</th>
                    <th className="admin-offers-page__column-heading-f49ede1">Status</th>
                    <th className="admin-offers-page__column-heading-9f9c370">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-offers-page__tbody-efa89d9">
                  {offers.map((o) => (
                    <tr key={o.id} className="admin-offers-page__row-321426a">
                      <td className="admin-offers-page__cell-fb30df0">
                        <div className="admin-offers-page__layout-30d82ad">
                          <span className="admin-offers-page__text-0c75aea">
                            {o.code}
                          </span>
                          <div className="admin-offers-page__section-e42dd78">{o.title}</div>
                        </div>
                      </td>
                      <td className="admin-offers-page__cell-68e90fc">{o.discount_type}</td>
                      <td className="admin-offers-page__cell-09cb1e0">
                        {o.discount_type === "percentage" ? `${o.discount_value}%` : `₹${o.discount_value}`}
                        {o.max_discount && <span className="admin-offers-page__text-cb024fa">(up to ₹{o.max_discount})</span>}
                      </td>
                      <td className="admin-offers-page__cell-06e5f00">₹{o.min_order}</td>
                      <td className="admin-offers-page__cell-30a647b">{o.usage_count ?? 0} redeemed</td>
                      <td className="admin-offers-page__cell-fb30df0">
                        <StatusBadge status={o.is_active === 1 ? "active" : "inactive"} size="sm" />
                      </td>
                      <td className="admin-offers-page__cell-b8a441f">
                        <div className="admin-offers-page__layout-39ec64f">
                          <button
                            onClick={() => handleToggleActive(o)}
                            className={`admin-offers-page__action-339d009 ${
                              o.is_active === 1
                                ? "admin-offers-page__action-ab25197"
                                : "admin-offers-page__action-bf91f39"
                            }`}
                          >
                            {o.is_active === 1 ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => handleOpenEdit(o)}
                            className="admin-offers-page__action-81784be"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(o.id)}
                            className="admin-offers-page__action-da4772f"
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
        <div className="admin-offers-page__layout-2d4a901">
          <div className="admin-offers-page__panel-63e6ab2">
            <div className="admin-offers-page__layout-98b2d8f">
              <h3 className="admin-offers-page__heading-e685a52">
                {editingOffer ? "Edit Promotional Code" : "Create Promotional Code"}
              </h3>
              <button onClick={() => setShowModal(false)} className="admin-offers-page__action-0fff2c2">
                ✕
              </button>
            </div>
            <form onSubmit={handleSave} className="admin-offers-page__form-3f28071">
              <div className="admin-offers-page__layout-6c21391">
                <div>
                  <label className="admin-offers-page__field-label-62e199a">Coupon Code *</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    required
                    placeholder="e.g. MOHALLA20"
                    className="admin-offers-page__field-b9dd02d"
                  />
                </div>
                <div>
                  <label className="admin-offers-page__field-label-62e199a">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e: any) => setDiscountType(e.target.value)}
                    className="admin-offers-page__field-d85e1b5"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="admin-offers-page__field-label-62e199a">Campaign Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. 20% Off on First Grocery Order"
                  className="admin-offers-page__field-09fe8c5"
                />
              </div>

              <div className="admin-offers-page__layout-354ee1f">
                <div>
                  <label className="admin-offers-page__field-label-62e199a">Value *</label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    required
                    className="admin-offers-page__field-d521fc3"
                  />
                </div>
                <div>
                  <label className="admin-offers-page__field-label-62e199a">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="admin-offers-page__field-09fe8c5"
                  />
                </div>
                <div>
                  <label className="admin-offers-page__field-label-62e199a">Max Cap (₹)</label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(Number(e.target.value))}
                    className="admin-offers-page__field-09fe8c5"
                  />
                </div>
              </div>

              <div className="admin-offers-page__layout-cfc9747">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-offers-page__action-b1a7776"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-offers-page__action-3694aec"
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
