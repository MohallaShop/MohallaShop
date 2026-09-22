import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";

export const InventoryPage: React.FC = () => {
  const { toast } = useToast();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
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
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Central Inventory Monitor</h2>
        <p className="text-xs text-slate-500 mt-0.5">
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

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading stock monitors...</div>
        ) : inventory.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No inventory records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3">Merchant Store</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Adjustment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{item.shop_name}</td>
                    <td className="px-4 py-3 text-slate-500">{item.category}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">₹{item.price}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-xs inline-block ${
                          item.stock === 0
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : item.stock <= 10
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "text-slate-900"
                        }`}
                      >
                        {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-medium capitalize text-slate-600">
                        {item.status || "published"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleOpenAdjust(item)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded text-xs transition-colors cursor-pointer"
                      >
                        Adjust ±
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Modal */}
      {adjustItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Adjust Stock Level</h3>
                <p className="text-xs text-slate-500 mt-0.5">{adjustItem.name} ({adjustItem.shop_name})</p>
              </div>
              <button onClick={() => setAdjustItem(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdjust} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between">
                <span className="text-slate-600">Current Stock:</span>
                <span className="text-base font-bold text-slate-900">{adjustItem.stock}</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Adjustment Units (+ to add, - to deduct) *
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Number(e.target.value))}
                  required
                  placeholder="+5 or -2"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-bold text-slate-900"
                />
                <div className="mt-1 text-[11px] text-slate-500">
                  New Resulting Stock: <strong>{Math.max(0, adjustItem.stock + adjustAmount)}</strong>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Reason for Adjustment *
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  required
                  placeholder="e.g. Physical inventory count correction, damaged stock"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustItem(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-xs"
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
