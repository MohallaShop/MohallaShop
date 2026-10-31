import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";

export interface InventoryPageProps {
  initialFilter?: string;
}

export const InventoryPage: React.FC<InventoryPageProps> = ({ initialFilter }) => {
  const { toast } = useToast();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState(initialFilter || "all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Stock Adjustment Modal
  const [adjustItem, setAdjustItem] = useState<any | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState("");

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getInventory({
        search,
        stock: stockFilter,
        category: categoryFilter,
      });
      if (res && res.inventory) {
        setInventory(res.inventory);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [search, stockFilter, categoryFilter]);

  const handleOpenAdjust = (item: any) => {
    setAdjustItem(item);
    setAdjustAmount(0);
    setAdjustReason("");
  };

  const handleSaveAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem || adjustAmount === 0) {
      toast.error("Please provide a non-zero stock adjustment amount.");
      return;
    }

    try {
      const res = await adminApi.adjustInventory(adjustItem.id, adjustAmount, adjustReason.trim() || "Manual adjustment");
      toast.success(res.message || "Inventory adjusted");
      setAdjustItem(null);
      fetchInventory();
    } catch (err: any) {
      toast.error(err.message || "Failed to adjust stock");
    }
  };

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Central Inventory Monitor</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Real-time stock levels, depletion warnings, and operational stock adjustments across all merchants.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search inventory by product or store..."
        totalCount={inventory.length}
        itemLabel="items"
        hasActiveFilters={search !== "" || stockFilter !== "all" || categoryFilter !== "all"}
        onClearFilters={() => {
          setSearch("");
          setStockFilter("all");
          setCategoryFilter("all");
        }}
        filters={[
          {
            key: "stock",
            label: "Stock Status",
            value: stockFilter,
            onChange: setStockFilter,
            options: [
              { label: "All Stock Levels", value: "all" },
              { label: "Low Stock (≤10)", value: "low" },
              { label: "Out of Stock (0)", value: "out_of_stock" },
            ],
          },
          {
            key: "category",
            label: "Category",
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { label: "All Categories", value: "all" },
              { label: "Grocery & Staples", value: "Grocery" },
              { label: "Snacks & Packaged Food", value: "Snacks & Packaged Food" },
              { label: "Pharmacy & Wellness", value: "Pharmacy" },
              { label: "Electronics", value: "Electronics" },
            ],
          },
        ]}
      />

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading stock monitors...</div>
        ) : inventory.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No inventory records found.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {inventory.map((item) => (
                <div key={item.id} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-11-5px-4563c admin-leading-tight-e9fad admin-truncate-f283e">
                        {item.name}
                      </div>
                      <div className="admin-font-size-9px-e0988 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b admin-leading-tight-e9fad">
                        {item.shop_name} · {item.category}
                      </div>
                    </div>
                    <span
                      className={`admin-font-bold-69450 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-size-9px-e0988 admin-shrink-0-012fb ${
                        item.stock === 0
                          ? "admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6"
                          : item.stock <= 10
                          ? "admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502"
                          : "admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e"
                      }`}
                    >
                      {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                    </span>
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                      Price: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41 admin-font-bold-69450">₹{item.price}</strong>
                    </div>
                    <button
                      onClick={() => handleOpenAdjust(item)}
                      className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-semibold-e83a7 admin-border-radius-07389 admin-font-size-9-5px-0a1f8 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7"
                    >
                      Adjust ±
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Product Name</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Merchant Store</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Category</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Price</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Current Stock</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {inventory.map((item) => (
                    <tr key={item.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{item.name}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">{item.shop_name}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{item.category}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41">₹{item.price}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <span
                          className={`admin-font-bold-69450 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-size-xs-35909 admin-display-inline-block-bb0c4 ${
                            item.stock === 0
                              ? "admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6"
                              : item.stock <= 10
                              ? "admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502"
                              : "admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41"
                          }`}
                        >
                          {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                        </span>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <span className="admin-font-size-11px-d058c admin-font-medium-2689f admin-capitalize-d01a3 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">
                          {item.status || "published"}
                        </span>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <button
                          onClick={() => handleOpenAdjust(item)}
                          className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-semibold-e83a7 admin-border-radius-07389 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7"
                        >
                          Adjust ±
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Adjust Modal */}
      {adjustItem && (
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a">
          <div className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-box-shadow-2xl-14e46 admin-padding-5-c07e5 admin-vertical-space-4-3e7ce">
            <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-slate-100-e4888 admin-padding-bottom-3-7fcf9">
              <div>
                <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-font-size-sm-fc747">Adjust Stock Level</h3>
                <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">{adjustItem.name} ({adjustItem.shop_name})</p>
              </div>
              <button onClick={() => setAdjustItem(null)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdjust} className="admin-vertical-space-3-6ed54 admin-font-size-xs-35909">
              <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                <span className="admin-text-color-slate-600-2d6fb">Current Stock:</span>
                <span className="admin-font-size-base-4ee73 admin-font-bold-69450 admin-text-color-slate-900-f5f13">{adjustItem.stock}</span>
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">
                  Adjustment Units (+ to add, - to deduct) *
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Number(e.target.value))}
                  required
                  placeholder="+5 or -2"
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-font-bold-69450 admin-text-color-slate-900-f5f13"
                />
                <div className="admin-margin-top-1-b6b02 admin-font-size-11px-d058c admin-text-color-slate-500-30426">
                  New Resulting Stock: <strong>{Math.max(0, adjustItem.stock + adjustAmount)}</strong>
                </div>
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">
                  Reason for Adjustment *
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  required
                  placeholder="e.g. Physical inventory count correction, damaged stock"
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                />
              </div>

              <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-display-flex-60fbb admin-justify-content-end-77c08 admin-gap-2-77a2a">
                <button
                  type="button"
                  onClick={() => setAdjustItem(null)}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-text-color-slate-700-bcbca admin-border-radius-07389 admin-font-medium-2689f"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-bold-69450 admin-hover-bg-emerald-700-5e6d7 admin-box-shadow-xs-cef5b"
                >
                  Save Stock Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
