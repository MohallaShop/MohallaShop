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
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Central Inventory Monitor</h2>
        <p className="admin-desc mt-0.5">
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
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {inventory.map((item) => (
                <div key={item.id} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white text-[11.5px] leading-tight truncate">
                        {item.name}
                      </div>
                      <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-tight">
                        {item.shop_name} · {item.category}
                      </div>
                    </div>
                    <span
                      className={`font-bold px-1.5 py-0.5 rounded text-[9px] shrink-0 ${
                        item.stock === 0
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60"
                          : item.stock <= 10
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60"
                          : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60"
                      }`}
                    >
                      {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-slate-600 dark:text-slate-300">
                      Price: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{item.price}</strong>
                    </div>
                    <button
                      onClick={() => handleOpenAdjust(item)}
                      className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded text-[9.5px] transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                    >
                      Adjust ±
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Product Name</th>
                    <th className="px-3.5 py-2.5">Merchant Store</th>
                    <th className="px-3.5 py-2.5">Category</th>
                    <th className="px-3.5 py-2.5">Price</th>
                    <th className="px-3.5 py-2.5">Current Stock</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {inventory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-700 dark:text-slate-300">{item.shop_name}</td>
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400">{item.category}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">₹{item.price}</td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-xs inline-block ${
                            item.stock === 0
                              ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60"
                              : item.stock <= 10
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60"
                              : "text-slate-900 dark:text-slate-100"
                          }`}
                        >
                          {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="text-[11px] font-medium capitalize text-slate-600 dark:text-slate-400">
                          {item.status || "published"}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          onClick={() => handleOpenAdjust(item)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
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
