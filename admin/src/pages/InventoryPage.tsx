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
    <div className="admin-inventory-page__section-ba46394">
      <div>
        <h2 className="admin-heading">Central Inventory Monitor</h2>
        <p className="admin-inventory-page__body-text-9fde5c3 admin-desc">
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

      <div className="admin-inventory-page__section-dd8af16 admin-card">
        {loading ? (
          <div className="admin-inventory-page__section-04ec913">Loading stock monitors...</div>
        ) : inventory.length === 0 ? (
          <div className="admin-inventory-page__section-263fc56">No inventory records found.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-inventory-page__section-596ac67">
              {inventory.map((item) => (
                <div key={item.id} className="admin-inventory-page__section-4238557">
                  <div className="admin-inventory-page__layout-41ffb9a">
                    <div className="admin-inventory-page__section-1e05aae">
                      <div className="admin-inventory-page__section-966e514">
                        {item.name}
                      </div>
                      <div className="admin-inventory-page__section-dc17507">
                        {item.shop_name} · {item.category}
                      </div>
                    </div>
                    <span
                      className={`admin-inventory-page__text-21d7607 ${
                        item.stock === 0
                          ? "admin-inventory-page__text-e872a88"
                          : item.stock <= 10
                          ? "admin-inventory-page__text-c32a778"
                          : "admin-inventory-page__text-38763e1"
                      }`}
                    >
                      {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                    </span>
                  </div>

                  <div className="admin-inventory-page__layout-e4bc7e3">
                    <div className="admin-inventory-page__section-32f82de">
                      Price: <strong className="admin-inventory-page__strong-5392b07">₹{item.price}</strong>
                    </div>
                    <button
                      onClick={() => handleOpenAdjust(item)}
                      className="admin-inventory-page__action-1c90ced"
                    >
                      Adjust ±
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-inventory-page__section-e60052d">
              <table className="admin-inventory-page__table-ea7e15f">
                <thead>
                  <tr className="admin-inventory-page__row-ec3d189">
                    <th className="admin-inventory-page__column-heading-8c24585">Product Name</th>
                    <th className="admin-inventory-page__column-heading-8c24585">Merchant Store</th>
                    <th className="admin-inventory-page__column-heading-8c24585">Category</th>
                    <th className="admin-inventory-page__column-heading-8c24585">Price</th>
                    <th className="admin-inventory-page__column-heading-8c24585">Current Stock</th>
                    <th className="admin-inventory-page__column-heading-8c24585">Status</th>
                    <th className="admin-inventory-page__column-heading-876c2cc">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="admin-inventory-page__tbody-c4a8c5a">
                  {inventory.map((item) => (
                    <tr key={item.id} className="admin-inventory-page__row-4705424">
                      <td className="admin-inventory-page__cell-b17f795">{item.name}</td>
                      <td className="admin-inventory-page__cell-f2e2d3c">{item.shop_name}</td>
                      <td className="admin-inventory-page__cell-77b75ee">{item.category}</td>
                      <td className="admin-inventory-page__cell-c978fe0">₹{item.price}</td>
                      <td className="admin-inventory-page__cell-86da992">
                        <span
                          className={`admin-inventory-page__text-1138bbb ${
                            item.stock === 0
                              ? "admin-inventory-page__text-e872a88"
                              : item.stock <= 10
                              ? "admin-inventory-page__text-c32a778"
                              : "admin-inventory-page__text-b7f2595"
                          }`}
                        >
                          {item.stock === 0 ? "Out of Stock" : `${item.stock} in stock`}
                        </span>
                      </td>
                      <td className="admin-inventory-page__cell-86da992">
                        <span className="admin-inventory-page__text-89e9229">
                          {item.status || "published"}
                        </span>
                      </td>
                      <td className="admin-inventory-page__cell-74f74a3">
                        <button
                          onClick={() => handleOpenAdjust(item)}
                          className="admin-inventory-page__action-946ddc7"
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
        <div className="admin-inventory-page__layout-523b1cc">
          <div className="admin-inventory-page__panel-54c2cbe">
            <div className="admin-inventory-page__layout-457d3e0">
              <div>
                <h3 className="admin-inventory-page__heading-5aff75c">Adjust Stock Level</h3>
                <p className="admin-inventory-page__body-text-50b8762">{adjustItem.name} ({adjustItem.shop_name})</p>
              </div>
              <button onClick={() => setAdjustItem(null)} className="admin-inventory-page__action-f5bb1c4">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdjust} className="admin-inventory-page__form-2be87ad">
              <div className="admin-inventory-page__layout-d981645">
                <span className="admin-inventory-page__text-dd68d33">Current Stock:</span>
                <span className="admin-inventory-page__text-f2b9dda">{adjustItem.stock}</span>
              </div>

              <div>
                <label className="admin-inventory-page__field-label-01ee52d">
                  Adjustment Units (+ to add, - to deduct) *
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Number(e.target.value))}
                  required
                  placeholder="+5 or -2"
                  className="admin-inventory-page__field-655f448"
                />
                <div className="admin-inventory-page__section-388c876">
                  New Resulting Stock: <strong>{Math.max(0, adjustItem.stock + adjustAmount)}</strong>
                </div>
              </div>

              <div>
                <label className="admin-inventory-page__field-label-01ee52d">
                  Reason for Adjustment *
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  required
                  placeholder="e.g. Physical inventory count correction, damaged stock"
                  className="admin-inventory-page__field-e7504cb"
                />
              </div>

              <div className="admin-inventory-page__layout-00f06ca">
                <button
                  type="button"
                  onClick={() => setAdjustItem(null)}
                  className="admin-inventory-page__action-ed60b4f"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-inventory-page__action-6e079a1"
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
