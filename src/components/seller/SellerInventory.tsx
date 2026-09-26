import React, { useState } from "react";
import type { SellerProduct, StockAdjustmentLog } from "@/types/seller";
import { adjustSellerInventory } from "@/lib/sellerApi";

interface SellerInventoryProps {
  products?: SellerProduct[];
  onRefresh?: () => void;
  shopId?: number;
}

const ADJUST_REASONS = [
  "New stock",
  "Damaged",
  "Sold",
  "Manual correction",
  "Returned",
  "Expired",
] as const;

export const SellerInventory: React.FC<SellerInventoryProps> = ({
  products = [],
  onRefresh = () => {},
}) => {
  const safeProducts = Array.isArray(products) ? products : [];
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | "InStock" | "LowStock" | "OutOfStock">("All");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Adjustment Modal State
  const [adjustingProduct, setAdjustingProduct] = useState<SellerProduct | null>(null);
  const [newStockInput, setNewStockInput] = useState("");
  const [adjustReason, setAdjustReason] = useState<typeof ADJUST_REASONS[number]>("New stock");
  const [isSavingAdjust, setIsSavingAdjust] = useState(false);

  // Audit History State (stored in local storage session for store history)
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<StockAdjustmentLog[]>(() => {
    try {
      const stored = localStorage.getItem("mohallamart_inventory_logs");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const recordLog = (log: StockAdjustmentLog) => {
    const updated = [log, ...historyLogs.slice(0, 99)];
    setHistoryLogs(updated);
    try {
      localStorage.setItem("mohallamart_inventory_logs", JSON.stringify(updated));
    } catch {}
  };

  const handleQuickAdjust = async (product: SellerProduct, delta: number) => {
    const prev = product.stock || 0;
    const next = Math.max(0, prev + delta);
    setUpdatingId(product.id);
    try {
      await adjustSellerInventory(product.id, delta);
      recordLog({
        id: `LOG-${Date.now()}`,
        product_id: product.id,
        product_name: product.name,
        previous_qty: prev,
        new_qty: next,
        difference: delta,
        reason: delta > 0 ? "New stock" : "Sold",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        updated_by: "Store Owner",
      });
      onRefresh();
    } catch (err) {
      console.warn("Stock quick adjust failed:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenAdjustModal = (product: SellerProduct) => {
    setAdjustingProduct(product);
    setNewStockInput(String(product.stock || 0));
    setAdjustReason("New stock");
  };

  const handleSaveModalAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingProduct) return;

    const prev = adjustingProduct.stock || 0;
    const next = Math.max(0, parseInt(newStockInput, 10) || 0);
    const diff = next - prev;

    setIsSavingAdjust(true);
    try {
      await adjustSellerInventory(adjustingProduct.id, 0, next);
      recordLog({
        id: `LOG-${Date.now()}`,
        product_id: adjustingProduct.id,
        product_name: adjustingProduct.name,
        previous_qty: prev,
        new_qty: next,
        difference: diff,
        reason: adjustReason,
        timestamp: new Date().toLocaleString(),
        updated_by: "Store Owner",
      });
      setAdjustingProduct(null);
      onRefresh();
    } catch (err) {
      console.warn("Stock manual adjust failed:", err);
    } finally {
      setIsSavingAdjust(false);
    }
  };

  // Filter products
  const filtered = safeProducts.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.display_name && p.display_name.toLowerCase().includes(search.toLowerCase())) ||
      (p.category && p.category.toLowerCase().includes(search.toLowerCase()));

    const stockVal = p.stock || 0;
    const threshold = p.low_stock_threshold || 10;
    let matchesStatus = true;
    if (filterStatus === "InStock") matchesStatus = stockVal >= threshold;
    if (filterStatus === "LowStock") matchesStatus = stockVal > 0 && stockVal < threshold;
    if (filterStatus === "OutOfStock") matchesStatus = stockVal <= 0;

    return matchesSearch && matchesStatus;
  });

  const lowStockCount = safeProducts.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) < (p.low_stock_threshold || 10)).length;
  const outOfStockCount = safeProducts.filter((p) => (p.stock || 0) <= 0).length;

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Inventory & Stock Manager ({safeProducts.length} Items)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Single source of truth. Stock updates save to the database and sync live with customer apps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#475569] transition-colors cursor-pointer"
          >
            <span>📜</span> View Audit History ({historyLogs.length})
          </button>
        </div>
      </div>

      {/* Quick Summary Pill Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setFilterStatus("All")}
          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === "All" ? "border-[#5B21F5] bg-[#EDE9FE]/20" : "border-[#E2E8F0] bg-white"
          }`}
        >
          <span className="text-[11px] text-[#64748B] font-medium">Total Products</span>
          <div className="text-xl font-black font-display text-[#1E1B4B]">{safeProducts.length}</div>
        </div>

        <div
          onClick={() => setFilterStatus("InStock")}
          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === "InStock" ? "border-[#5B21F5] bg-[#EDE9FE]/20" : "border-[#E2E8F0] bg-white"
          }`}
        >
          <span className="text-[11px] text-[#5B21F5] font-medium">Well Stocked</span>
          <div className="text-xl font-black font-display text-[#5B21F5]">
            {safeProducts.length - lowStockCount - outOfStockCount}
          </div>
        </div>

        <div
          onClick={() => setFilterStatus("LowStock")}
          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === "LowStock" ? "border-amber-500 bg-amber-50" : "border-[#E2E8F0] bg-white"
          }`}
        >
          <span className="text-[11px] text-amber-700 font-medium">Low Stock (&lt; 10)</span>
          <div className="text-xl font-black font-display text-amber-700">{lowStockCount}</div>
        </div>

        <div
          onClick={() => setFilterStatus("OutOfStock")}
          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === "OutOfStock" ? "border-red-500 bg-red-50" : "border-[#E2E8F0] bg-white"
          }`}
        >
          <span className="text-[11px] text-red-600 font-medium">Out of Stock (0)</span>
          <div className="text-xl font-black font-display text-red-600">{outOfStockCount}</div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items by product name or category..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {(["All", "InStock", "LowStock", "OutOfStock"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === status
                  ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {status === "All" && "All"}
              {status === "InStock" && "In Stock"}
              {status === "LowStock" && "Low Stock"}
              {status === "OutOfStock" && "Out of Stock"}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Items List */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Available Stock</th>
                <th className="py-3.5 px-4">Reserved</th>
                <th className="py-3.5 px-4">Low Threshold</th>
                <th className="py-3.5 px-4">Stock Status</th>
                <th className="py-3.5 px-4 text-center">Quick Adjust</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.map((item) => {
                const stock = item.stock || 0;
                const threshold = item.low_stock_threshold || 10;
                const isOut = stock <= 0;
                const isLow = !isOut && stock < threshold;
                const isUpdating = updatingId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                    {/* Product */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-10 h-10 object-cover rounded-xl border border-[#E2E8F0] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#1E1B4B] truncate max-w-xs">{item.name}</div>
                          <div className="text-[10px] text-[#64748B]">
                            {item.category} · {item.quantity || "1 unit"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Available Stock */}
                    <td className="py-3 px-4">
                      <span className={`text-sm font-black font-display ${
                        isOut ? "text-red-600" : isLow ? "text-amber-600" : "text-[#1E1B4B]"
                      }`}>
                        {stock}
                      </span>
                      <span className="text-[10px] text-[#64748B] ml-1">units</span>
                    </td>

                    {/* Reserved Stock */}
                    <td className="py-3 px-4 text-[#64748B] font-medium">
                      {item.reserved_stock || 0} units
                    </td>

                    {/* Low Stock Threshold */}
                    <td className="py-3 px-4 text-[#64748B] font-medium">
                      &lt; {threshold}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isOut
                            ? "bg-red-50 text-red-600"
                            : isLow
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                      </span>
                    </td>

                    {/* Quick Adjust Buttons */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-xl">
                        <button
                          type="button"
                          disabled={isUpdating || stock <= 0}
                          onClick={() => handleQuickAdjust(item, -1)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 text-xs font-bold text-[#1E1B4B] shadow-2xs transition-colors cursor-pointer disabled:opacity-40"
                          title="Reduce 1"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleQuickAdjust(item, 1)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 text-xs font-bold text-[#5B21F5] shadow-2xs transition-colors cursor-pointer disabled:opacity-40"
                          title="Add 1"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleQuickAdjust(item, 5)}
                          className="px-2 h-7 rounded-lg bg-white hover:bg-gray-100 text-xs font-bold text-[#5B21F5] shadow-2xs transition-colors cursor-pointer disabled:opacity-40"
                          title="Add 5"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleQuickAdjust(item, 10)}
                          className="px-2 h-7 rounded-lg bg-white hover:bg-gray-100 text-xs font-bold text-[#5B21F5] shadow-2xs transition-colors cursor-pointer disabled:opacity-40"
                          title="Add 10"
                        >
                          +10
                        </button>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenAdjustModal(item)}
                        className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs border border-[#E2E8F0] transition-colors cursor-pointer"
                      >
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock with Reason Modal */}
      {adjustingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E2E8F0] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <span className="text-xl">📦</span>
                <div>
                  <h3 className="font-bold text-sm text-[#1E1B4B]">Adjust Inventory</h3>
                  <div className="text-[11px] text-[#64748B] truncate max-w-xs">{adjustingProduct.name}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdjustingProduct(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveModalAdjust} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div>
                  <span className="text-[#64748B]">Previous Stock:</span>
                  <div className="text-base font-black text-[#1E1B4B]">{adjustingProduct.stock || 0} units</div>
                </div>
                <div>
                  <span className="text-[#64748B]">Difference:</span>
                  <div className={`text-base font-black ${
                    (Number(newStockInput) - (adjustingProduct.stock || 0)) >= 0 ? "text-[#5B21F5]" : "text-red-600"
                  }`}>
                    {(Number(newStockInput) - (adjustingProduct.stock || 0)) >= 0 ? "+" : ""}
                    {Number(newStockInput) - (adjustingProduct.stock || 0)} units
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  New Stock Count *
                </label>
                <input
                  type="number"
                  value={newStockInput}
                  onChange={(e) => setNewStockInput(e.target.value)}
                  min="0"
                  required
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Reason for Adjustment *
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                >
                  {ADJUST_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-[#64748B] mt-0.5 block">
                  Logged in store audit history for inventory reconciliation
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAdjustingProduct(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAdjust}
                  className="px-5 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSavingAdjust ? "Saving..." : "Confirm & Update Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border border-[#E2E8F0] p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xl">📜</span>
                <div>
                  <h3 className="font-bold text-sm text-[#1E1B4B]">Stock Adjustment Audit Log</h3>
                  <div className="text-[11px] text-[#64748B]">Recent adjustments made by store manager</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {historyLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64748B]">
                  No adjustment logs recorded yet. Changes will appear here.
                </div>
              ) : (
                historyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#1E1B4B]">{log.product_name}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        Reason: <span className="font-semibold text-[#1E1B4B]">{log.reason}</span> · {log.timestamp}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-black text-xs ${log.difference >= 0 ? "text-[#5B21F5]" : "text-red-600"}`}>
                        {log.difference >= 0 ? `+${log.difference}` : log.difference}
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">
                        {log.previous_qty} → {log.new_qty}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
