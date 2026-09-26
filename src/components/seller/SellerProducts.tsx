import React, { useState } from "react";
import type { SellerProduct } from "@/types/seller";
import { AddProductModal } from "./AddProductModal";
import { createSellerProduct, updateSellerProduct, deleteSellerProduct } from "@/lib/sellerApi";

interface SellerProductsProps {
  products?: SellerProduct[];
  shopId?: number;
  onRefresh?: () => void;
}

export const SellerProducts: React.FC<SellerProductsProps> = ({
  products = [],
  shopId = 1,
  onRefresh = () => {},
}) => {
  const safeProducts = Array.isArray(products) ? products : [];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [stockFilter, setStockFilter] = useState<"All" | "InStock" | "LowStock" | "OutOfStock">("All");
  const [sortBy, setSortBy] = useState<"name" | "price_asc" | "price_desc" | "stock_asc">("name");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);

  const categories = ["All", ...Array.from(new Set(safeProducts.map((p) => p.category || "Grocery")))];

  // Filter & Sort
  const filteredProducts = safeProducts.filter((p) => {
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.display_name && p.display_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));

    const statusVal = p.status || ((p.stock || 0) <= 0 ? "out_of_stock" : "published");
    const matchesStatus = selectedStatus === "All" || statusVal === selectedStatus;

    let matchesStock = true;
    if (stockFilter === "InStock") matchesStock = (p.stock || 0) >= 10;
    if (stockFilter === "LowStock") matchesStock = (p.stock || 0) > 0 && (p.stock || 0) < 10;
    if (stockFilter === "OutOfStock") matchesStock = (p.stock || 0) <= 0;

    return matchesCategory && matchesSearch && matchesStatus && matchesStock;
  }).sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "price_asc") return a.price - b.price;
    if (sortBy === "price_desc") return b.price - a.price;
    if (sortBy === "stock_asc") return (a.stock || 0) - (b.stock || 0);
    return 0;
  });

  const handleSave = async (prodData: Partial<SellerProduct>) => {
    if (editingProduct) {
      await updateSellerProduct(editingProduct.id, prodData);
    } else {
      await createSellerProduct({ ...prodData, shop_id: shopId });
    }
    onRefresh();
  };

  const handleDuplicate = async (p: SellerProduct) => {
    await createSellerProduct({
      ...p,
      id: undefined as any,
      name: `${p.name} (Copy)`,
      shop_id: shopId,
    });
    onRefresh();
  };

  const handleTogglePublish = async (p: SellerProduct) => {
    const nextStatus = p.status === "inactive" ? "published" : "inactive";
    await updateSellerProduct(p.id, { status: nextStatus });
    onRefresh();
  };

  const handleMarkOutOfStock = async (p: SellerProduct) => {
    await updateSellerProduct(p.id, { stock: 0, status: "out_of_stock" });
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to remove this product from your shop?")) {
      await deleteSellerProduct(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Products Catalog ({safeProducts.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Manage your store items, MRP, selling price, stock, and status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md transition-colors cursor-pointer shrink-0"
        >
          <span>＋</span> Add New Item
        </button>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E2E8F0] space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, short names, SKU..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
            />
          </div>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
          >
            <option value="All">All Statuses</option>
            <option value="published">🟢 Published</option>
            <option value="draft">📝 Draft</option>
            <option value="out_of_stock">⚠️ Out of Stock</option>
            <option value="inactive">⏸️ Inactive</option>
            <option value="archived">📦 Archived</option>
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
          >
            <option value="All">All Stock Levels</option>
            <option value="InStock">In Stock (10+)</option>
            <option value="LowStock">Low Stock (&lt; 10)</option>
            <option value="OutOfStock">Out of Stock (0)</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5] ml-auto"
          >
            <option value="name">Sort: Name (A-Z)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="stock_asc">Stock: Low to High</option>
          </select>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full pt-1 scrollbar-none border-t border-[#F1F5F9]">
          <span className="text-[11px] font-bold text-[#64748B] shrink-0 mr-1">Categories:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#5B21F5] text-white shadow-2xs"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS DISPLAY */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2E8F0] shadow-xs">
          <div className="text-3xl mb-2">🏷️</div>
          <h3 className="font-bold text-sm text-[#1E1B4B]">No matching products found</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search terms or filter criteria to see available catalog items.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setSelectedStatus("All");
              setStockFilter("All");
            }}
            className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE VIEW (Visible on sm and up) */}
          <div className="hidden sm:block bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Item Details</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Pricing</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredProducts.map((p) => {
                    const isOut = (p.stock || 0) <= 0;
                    const isLow = !isOut && (p.stock || 0) < (p.low_stock_threshold || 10);
                    const isInactive = p.status === "inactive";

                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                        {/* Item Details */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="w-10 h-10 object-cover rounded-xl border border-[#E2E8F0] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[#1E1B4B] truncate max-w-xs">{p.name}</div>
                              {p.display_name && (
                                <div className="text-[10px] text-[#5B21F5] font-semibold truncate">
                                  Short: {p.display_name}
                                </div>
                              )}
                              <div className="text-[10px] text-[#64748B]">
                                {p.quantity || "1 unit"} {p.brand && `· ${p.brand}`} {p.sku && `· SKU: ${p.sku}`}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4 text-[#475569] font-medium">
                          <div>{p.category}</div>
                          {p.subcategory && (
                            <div className="text-[10px] text-[#94A3B8]">{p.subcategory}</div>
                          )}
                        </td>

                        {/* Pricing */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#5B21F5]">₹{p.price}</div>
                          {p.old_price && p.old_price > p.price && (
                            <div className="text-[10px] text-[#94A3B8] line-through">
                              MRP ₹{p.old_price}
                            </div>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isOut ? "bg-red-500" : isLow ? "bg-amber-500" : "bg-[#5B21F5]"
                              }`}
                            />
                            <span
                              className={`font-bold ${
                                isOut ? "text-red-600" : isLow ? "text-amber-600" : "text-[#1E1B4B]"
                              }`}
                            >
                              {p.stock} units
                            </span>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isInactive
                                ? "bg-gray-100 text-gray-600"
                                : isOut
                                ? "bg-red-50 text-red-600"
                                : isLow
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {isInactive ? "Inactive" : isOut ? "Out of Stock" : isLow ? "Low Stock" : "Live"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(p);
                                setIsModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#5B21F5] cursor-pointer"
                              title="Edit"
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(p)}
                              className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#5B21F5] cursor-pointer"
                              title="Duplicate"
                            >
                              📋
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(p)}
                              className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                              title={isInactive ? "Publish" : "Unpublish"}
                            >
                              {isInactive ? "👁️" : "⏸️"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              className="p-1.5 rounded-lg text-[#475569] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              title="Delete"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE COMPACT PRODUCT CARDS (Visible on mobile screens) */}
          <div className="sm:hidden grid grid-cols-1 gap-3">
            {filteredProducts.map((p) => {
              const isOut = (p.stock || 0) <= 0;
              const isLow = !isOut && (p.stock || 0) < (p.low_stock_threshold || 10);
              const isInactive = p.status === "inactive";

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 shadow-xs space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-16 h-16 object-cover rounded-xl border border-[#E2E8F0] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-[#1E1B4B] line-clamp-2">
                        {p.display_name || p.name}
                      </div>
                      <div className="text-[10px] text-[#64748B] mt-0.5">
                        {p.category} · {p.quantity || "1 unit"}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-bold text-sm text-[#5B21F5]">₹{p.price}</span>
                        {p.old_price && p.old_price > p.price && (
                          <span className="text-[10px] text-[#94A3B8] line-through">
                            ₹{p.old_price}
                          </span>
                        )}
                        <span
                          className={`ml-auto px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            isInactive
                              ? "bg-gray-100 text-gray-600"
                              : isOut
                              ? "bg-red-50 text-red-600"
                              : isLow
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {isInactive ? "Inactive" : isOut ? "Out of Stock" : isLow ? "Low Stock" : "Live"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between">
                    <div className="text-[11px] font-semibold text-[#475569]">
                      Stock: <span className={isOut ? "text-red-600 font-bold" : "text-[#1E1B4B]"}>{p.stock}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setIsModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p)}
                        className="px-2 py-1 rounded-lg bg-[#F1F5F9] text-xs text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
                      >
                        {isInactive ? "Publish" : "Pause"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add / Edit Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        editProduct={editingProduct}
      />
    </div>
  );
};
