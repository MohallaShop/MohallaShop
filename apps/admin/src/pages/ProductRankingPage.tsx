import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";

export const ProductRankingPage: React.FC = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<any>({});
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [classificationFilter, setClassificationFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 20;

  // Weights Config Drawer
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false);
  const [editWeights, setEditWeights] = useState({
    demand: 50,
    conversion: 15,
    profit: 20,
    momentum: 10,
    availability: 5,
  });
  const [autoRankingEnabled, setAutoRankingEnabled] = useState(true);

  // Override Dialog
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideType, setOverrideType] = useState<"pin" | "exclude">("pin");
  const [pinPosition, setPinPosition] = useState(1);
  const [overrideReason, setOverrideReason] = useState("");

  const fetchRankings = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const res = await adminApi.getProductRankings({
        search,
        category: categoryFilter,
        classification: classificationFilter,
        stock: stockFilter,
        page,
        limit,
        refresh: forceRefresh,
      });
      if (res && res.success) {
        setProducts(res.products || []);
        setTotal(res.total || 0);
        setCounts(res.counts || {});
        if (res.config) {
          setConfig(res.config);
          const w = res.config.scoring_weights || {};
          setEditWeights({
            demand: Math.round((w.demand || 0.5) * 100),
            conversion: Math.round((w.conversion || 0.15) * 100),
            profit: Math.round((w.profit || 0.20) * 100),
            momentum: Math.round((w.momentum || 0.10) * 100),
            availability: Math.round((w.availability || 0.05) * 100),
          });
          setAutoRankingEnabled(res.config.auto_ranking_enabled === 1);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load product rankings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();
  }, [search, categoryFilter, classificationFilter, stockFilter, page]);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await adminApi.recalculateRankings();
      if (res && res.success) {
        toast.success("Product rankings refreshed successfully!");
        fetchRankings(true);
      }
    } catch (err: any) {
      toast.error(err.message || "Recalculation failed");
    } finally {
      setRecalculating(false);
    }
  };

  const handleSaveConfig = async () => {
    const totalWeight =
      Number(editWeights.demand) +
      Number(editWeights.conversion) +
      Number(editWeights.profit) +
      Number(editWeights.momentum) +
      Number(editWeights.availability);

    if (totalWeight !== 100) {
      toast.error(`Weights must sum to 100% (currently ${totalWeight}%).`);
      return;
    }

    try {
      const res = await adminApi.updateRankingConfig({
        scoring_weights: {
          demand: editWeights.demand / 100.0,
          conversion: editWeights.conversion / 100.0,
          profit: editWeights.profit / 100.0,
          momentum: editWeights.momentum / 100.0,
          availability: editWeights.availability / 100.0,
        },
        auto_ranking_enabled: autoRankingEnabled ? 1 : 0,
      });
      if (res && res.success) {
        toast.success("Ranking weights and settings saved!");
        setConfigDrawerOpen(false);
        fetchRankings(true);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update ranking configuration");
    }
  };

  const handleSaveOverride = async () => {
    if (!selectedProduct) return;
    try {
      const res = await adminApi.overrideProductRanking({
        productId: selectedProduct.id,
        overrideType,
        pinPosition: overrideType === "pin" ? Number(pinPosition) : undefined,
        reason: overrideReason,
        action: "set",
      });
      if (res && res.success) {
        toast.success(`Product ${overrideType === "pin" ? "pinned" : "excluded"} successfully.`);
        setOverrideModalOpen(false);
        fetchRankings(true);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to apply override");
    }
  };

  const handleRemoveOverride = async (p: any) => {
    try {
      const res = await adminApi.overrideProductRanking({
        productId: p.id,
        action: "remove",
      });
      if (res && res.success) {
        toast.success("Manual override removed.");
        fetchRankings(true);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to remove override");
    }
  };

  const getClassificationBadge = (cls: string) => {
    switch (cls) {
      case "star_product":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">⭐ Star Product</span>;
      case "customer_favorite":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">❤️ Customer Favorite</span>;
      case "profit_opportunity":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">💎 Profit Opportunity</span>;
      case "low_performer":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">⚠️ Low Performer</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">🌱 New Product</span>;
    }
  };

  const columns: Column<any>[] = [
    {
      key: "rank",
      header: "Rank",
      render: (r) => (
        <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
          <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-center leading-6 text-xs font-black">
            {r.rank}
          </span>
          {r.override_type === "pin" && (
            <span className="text-amber-500 text-xs" title={`Pinned by Admin (#${r.pin_position})`}>📌</span>
          )}
          {r.override_type === "exclude" && (
            <span className="text-rose-500 text-xs" title="Excluded from Customer View">🚫</span>
          )}
        </div>
      ),
    },
    {
      key: "product",
      header: "Product & Merchant",
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={r.image_url || "/mohallashop.jpg"}
            alt={r.name}
            className="w-10 h-10 object-cover rounded border border-slate-200 dark:border-slate-700"
          />
          <div>
            <div className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">{r.name}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {r.shop_name} • ₹{r.price}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "final_score",
      header: "Ranking Score",
      render: (r) => (
        <div>
          <div className="font-extrabold text-sm text-purple-600 dark:text-purple-400">{r.scores?.final} / 100</div>
          <div className="text-[11px] text-slate-500 line-clamp-1">{r.reason}</div>
        </div>
      ),
    },
    {
      key: "demand",
      header: "7d Demand",
      render: (r) => (
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {r.metrics?.unitsSold7d || 0} units ({r.metrics?.ordersCount7d || 0} orders)
          </div>
          <div className="text-[11px] text-slate-500">Score: {r.scores?.demand}</div>
        </div>
      ),
    },
    {
      key: "conversion",
      header: "Conversion",
      render: (r) => (
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {r.metrics?.conversionRatePct || 0}%
          </div>
          <div className="text-[11px] text-slate-500">Score: {r.scores?.conversion}</div>
        </div>
      ),
    },
    {
      key: "profit",
      header: "Platform Profit",
      render: (r) => (
        <div>
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            ₹{r.metrics?.platformContribution7d || 0} ({r.metrics?.contributionMarginPct || 0}%)
          </div>
          <div className="text-[11px] text-slate-500">Score: {r.scores?.profit}</div>
        </div>
      ),
    },
    {
      key: "momentum",
      header: "Momentum",
      render: (r) => (
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Score: {r.scores?.momentum}
          </div>
          <div className="text-[11px] text-slate-500">
            {r.scores?.momentum >= 60 ? "🔥 Rising" : r.scores?.momentum <= 40 ? "❄️ Slowing" : "↔️ Stable"}
          </div>
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      render: (r) => (
        <div>
          <span
            className={`inline-block text-xs font-bold ${
              r.stock > 10 ? "text-emerald-600" : r.stock > 0 ? "text-amber-500" : "text-rose-500"
            }`}
          >
            {r.stock > 0 ? `${r.stock} in stock` : "Out of Stock"}
          </span>
        </div>
      ),
    },
    {
      key: "classification",
      header: "Classification",
      render: (r) => getClassificationBadge(r.ranking_class),
    },
    {
      key: "actions",
      header: "Override",
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {r.override_type ? (
            <button
              onClick={() => handleRemoveOverride(r)}
              className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
            >
              Clear
            </button>
          ) : (
            <button
              onClick={() => {
                setSelectedProduct(r);
                setOverrideType("pin");
                setPinPosition(r.rank || 1);
                setOverrideReason("");
                setOverrideModalOpen(true);
              }}
              className="text-xs px-2 py-1 rounded bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-950 dark:hover:bg-purple-900 dark:text-purple-300"
            >
              Override
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top Banner & Control Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Demand-First Product Ranking Engine
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Active • 7-Day Window
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Prioritizes genuine customer purchases, platform contribution profit, Bayesian conversion, and stock availability.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setConfigDrawerOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition-colors"
          >
            ⚙️ Configure Weights
          </button>
          <button
            onClick={handleRecalculate}
            disabled={recalculating}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition-colors disabled:opacity-50"
          >
            {recalculating ? "Recalculating..." : "🔄 Recalculate Now"}
          </button>
        </div>
      </div>

      {/* KPI Cards: Classification Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Ranked Products</div>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{total}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{counts.inStock || 0} in stock</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 shadow-sm">
          <div className="text-[11px] font-semibold text-emerald-600 uppercase">⭐ Star Products</div>
          <div className="text-xl font-extrabold text-emerald-600 mt-1">{counts.starProducts || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">High Demand + Margin</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/50 shadow-sm">
          <div className="text-[11px] font-semibold text-blue-600 uppercase">❤️ Customer Favorites</div>
          <div className="text-xl font-extrabold text-blue-600 mt-1">{counts.customerFavorites || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">High Volume Demand</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-purple-200 dark:border-purple-900/50 shadow-sm">
          <div className="text-[11px] font-semibold text-purple-600 uppercase">💎 Profit Opps</div>
          <div className="text-xl font-extrabold text-purple-600 mt-1">{counts.profitOpportunities || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">High Margin Discovery</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/50 shadow-sm">
          <div className="text-[11px] font-semibold text-amber-600 uppercase">⚠️ Low Performers</div>
          <div className="text-xl font-extrabold text-amber-600 mt-1">{counts.lowPerformers || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Low Demand & Margin</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-600 uppercase">🌱 New Products</div>
          <div className="text-xl font-extrabold text-slate-700 dark:text-slate-300 mt-1">{counts.newProducts || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Exploring Catalog</div>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search ranked products or merchant..."
        filters={[
          {
            key: "classification",
            label: "Classification",
            value: classificationFilter,
            options: [
              { label: "All Classifications", value: "all" },
              { label: "Star Products", value: "star_product" },
              { label: "Customer Favorites", value: "customer_favorite" },
              { label: "Profit Opportunities", value: "profit_opportunity" },
              { label: "Low Performers", value: "low_performer" },
              { label: "New Products", value: "new_product" },
            ],
            onChange: setClassificationFilter,
          },
          {
            key: "stock",
            label: "Stock Filter",
            value: stockFilter,
            options: [
              { label: "All Stock", value: "all" },
              { label: "In Stock Only", value: "in_stock" },
              { label: "Low Stock (≤5)", value: "low_stock" },
              { label: "Out of Stock", value: "out_of_stock" },
            ],
            onChange: setStockFilter,
          },
        ]}
      />

      {/* Main Ranking Table */}
      <DataTable
        columns={columns}
        data={products}
        keyExtractor={(r: any) => r.id}
        loading={loading}
        currentPage={page}
        totalItems={total}
        itemsPerPage={limit}
        onPageChange={setPage}
      />

      {/* Configuration Drawer */}
      <Drawer
        isOpen={configDrawerOpen}
        onClose={() => setConfigDrawerOpen(false)}
        title="Ranking Scoring Weights & Strategy"
      >
        <div className="space-y-6 p-4">
          <p className="text-xs text-slate-500">
            Adjust the 5-factor scoring weights. Total weights must sum to 100%. The formula will re-rank the catalog instantly upon saving.
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Purchase Demand Weight</span>
                <span className="text-purple-600 font-bold">{editWeights.demand}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={editWeights.demand}
                onChange={(e) => setEditWeights({ ...editWeights, demand: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-[11px] text-slate-400">Rolling 7-day verified units, orders, and customer frequency.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Contribution Profit Weight</span>
                <span className="text-purple-600 font-bold">{editWeights.profit}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={editWeights.profit}
                onChange={(e) => setEditWeights({ ...editWeights, profit: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-[11px] text-slate-400">Platform commission + fee minus gateway and discount costs.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Purchase Conversion Weight</span>
                <span className="text-purple-600 font-bold">{editWeights.conversion}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={editWeights.conversion}
                onChange={(e) => setEditWeights({ ...editWeights, conversion: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-[11px] text-slate-400">Bayesian-smoothed orders / session detail views.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Sales Momentum Weight</span>
                <span className="text-purple-600 font-bold">{editWeights.momentum}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={editWeights.momentum}
                onChange={(e) => setEditWeights({ ...editWeights, momentum: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-[11px] text-slate-400">Recent 3-day velocity vs prior 4-day velocity.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Product Availability Weight</span>
                <span className="text-purple-600 font-bold">{editWeights.availability}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={editWeights.availability}
                onChange={(e) => setEditWeights({ ...editWeights, availability: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-[11px] text-slate-400">Stock health indicator (out-of-stock = 0).</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs flex justify-between items-center">
            <span className="font-semibold">Total Weight Sum:</span>
            <span
              className={`font-black text-sm ${
                Number(editWeights.demand) + Number(editWeights.conversion) + Number(editWeights.profit) + Number(editWeights.momentum) + Number(editWeights.availability) === 100
                  ? "text-emerald-600"
                  : "text-rose-600"
              }`}
            >
              {Number(editWeights.demand) + Number(editWeights.conversion) + Number(editWeights.profit) + Number(editWeights.momentum) + Number(editWeights.availability)}%
            </span>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
            <button
              onClick={() => setConfigDrawerOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </Drawer>

      {/* Manual Override Dialog */}
      {overrideModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Manual Ranking Override
            </h3>
            <p className="text-xs text-slate-500">
              Apply administrative pin or exclusion for <strong>{selectedProduct.name}</strong>.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Action Type</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setOverrideType("pin")}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      overrideType === "pin" ? "bg-purple-50 border-purple-500 text-purple-700" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    📌 Pin to Position
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverrideType("exclude")}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      overrideType === "exclude" ? "bg-rose-50 border-rose-500 text-rose-700" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    🚫 Exclude from Top
                  </button>
                </div>
              </div>

              {overrideType === "pin" && (
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Pin Position</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={pinPosition}
                    onChange={(e) => setPinPosition(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full mt-1 p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Reason for Override</label>
                <textarea
                  rows={2}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g., Seasonal campaign promotion, supplier exclusivity..."
                  className="w-full mt-1 p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOverrideModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveOverride}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white"
              >
                Apply Override
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductRankingPage;
