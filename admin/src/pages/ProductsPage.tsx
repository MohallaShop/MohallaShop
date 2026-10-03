import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminProduct } from "../types/admin";

export interface ProductsPageProps {
  initialStatus?: string;
  initialTab?: string;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ initialStatus }) => {
  const { toast } = useToast();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Selected Product for quick edit / view
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);

  // Confirm Dialog
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: "published" | "unpublished" | "rejected" | "archived";
    productId?: number;
    requireReason: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    actionType: "published",
    requireReason: false,
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getProducts({
        search,
        category: categoryFilter,
        status: statusFilter,
        stock: stockFilter,
        page,
        limit,
      });
      if (res) {
        setProducts(res.products || []);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, statusFilter, categoryFilter, stockFilter, page]);

  const handleOpenProduct = (p: AdminProduct) => {
    setSelectedProduct(p);
    setEditPrice(p.price);
    setEditStock(p.stock);
    setDrawerOpen(true);
  };

  const promptStatusChange = (productId: number, status: "published" | "unpublished" | "rejected" | "archived") => {
    const requireReason = ["unpublished", "rejected", "archived"].includes(status);
    setConfirmDialog({
      isOpen: true,
      title: `${status.toUpperCase()} Product Listing`,
      message: `Are you sure you want to update product visibility to ${status}? ${requireReason ? "A reason is required." : ""}`,
      actionType: status,
      productId,
      requireReason,
    });
  };

  const handleConfirmStatus = async (reason?: string) => {
    if (!confirmDialog.productId) return;
    try {
      const res = await adminApi.updateProductStatus(confirmDialog.productId, confirmDialog.actionType, reason);
      toast.success(res.message || "Product status updated");
      setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      if (selectedProduct && selectedProduct.id === confirmDialog.productId) {
        setSelectedProduct({ ...selectedProduct, status: confirmDialog.actionType });
      }
      fetchProducts();
    } catch (err: any) {
      toast.error(err.message || "Action failed");
    }
  };

  const handleSaveEdits = async () => {
    if (!selectedProduct) return;
    try {
      await adminApi.updateProduct(selectedProduct.id, {
        price: editPrice,
        stock: editStock,
      });
      toast.success("Product price and inventory saved");
      setDrawerOpen(false);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.message || "Failed to update product");
    }
  };

  const columns: Column<AdminProduct>[] = [
    {
      key: "name",
      header: "Product Details",
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
            {p.image_url ? (
              <img src={p.image_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-slate-400 text-xs">📦</span>
            )}
          </div>
          <div>
            <div className="font-bold text-slate-900">{p.name}</div>
            <div className="text-[11px] text-slate-500">{p.shop_name} · {p.category}</div>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (p) => (
        <div>
          <span className="font-bold text-slate-900">₹{p.price}</span>
          {p.old_price && <span className="ml-1 text-slate-400 line-through text-[11px]">₹{p.old_price}</span>}
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock Level",
      render: (p) => (
        <span
          className={`font-semibold ${
            p.stock === 0 ? "text-rose-600 font-bold" : p.stock <= 10 ? "text-amber-600 font-bold" : "text-slate-800"
          }`}
        >
          {p.stock === 0 ? "Out of Stock" : `${p.stock} units`}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => <StatusBadge status={p.status || "published"} size="sm" />,
    },
    {
      key: "total_sold",
      header: "Units Sold",
      render: (p) => <span className="font-medium text-slate-700">{p.total_sold ?? 0}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenProduct(p)}
            className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded border border-slate-200 cursor-pointer"
          >
            Edit
          </button>
          {p.status === "published" ? (
            <button
              onClick={() => promptStatusChange(p.id, "unpublished")}
              className="px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded border border-rose-200 cursor-pointer"
            >
              Unpublish
            </button>
          ) : (
            <button
              onClick={() => promptStatusChange(p.id, "published")}
              className="px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200 cursor-pointer"
            >
              Publish
            </button>
          )}
        </div>
      ),
    },
  ];

  const mobileCardRender = (p: AdminProduct) => (
    <div className="p-2 sm:p-2.5 flex items-center justify-between gap-2.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-xs">
          {p.image_url ? (
            <img src={p.image_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-slate-400">📦</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-slate-900 dark:text-white text-[11px] leading-tight truncate">
            {p.name}
          </div>
          <div className="text-[8.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-tight">
            {p.shop_name} · {p.category}
          </div>
          <div className="text-[9.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
            <span className="font-bold text-slate-900 dark:text-slate-100">₹{p.price}</span>
            <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
            <span className={p.stock <= 10 ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-slate-500 dark:text-slate-400"}>
              Stock: {p.stock}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <StatusBadge status={p.status || "published"} size="sm" />
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenProduct(p);
          }}
          className="text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
        >
          Inspect →
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Product Catalog Management</h2>
        <p className="admin-desc mt-0.5">
          Global product moderation, pricing audit, inventory control, and visibility.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search product by name or store..."
        totalCount={total}
        itemLabel="products"
        hasActiveFilters={search !== "" || statusFilter !== "all" || categoryFilter !== "all" || stockFilter !== "all"}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("all");
          setCategoryFilter("all");
          setStockFilter("all");
          setPage(1);
        }}
        filters={[
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Statuses", value: "all" },
              { label: "Published", value: "published" },
              { label: "Unpublished", value: "unpublished" },
              { label: "Pending Review", value: "pending_review" },
              { label: "Rejected", value: "rejected" },
              { label: "Archived", value: "archived" },
            ],
          },
          {
            key: "category",
            label: "Category",
            value: categoryFilter,
            onChange: (val) => {
              setCategoryFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Categories", value: "all" },
              { label: "Grocery & Staples", value: "Grocery" },
              { label: "Snacks & Packaged Food", value: "Snacks & Packaged Food" },
              { label: "Pharmacy & Wellness", value: "Pharmacy" },
              { label: "Electronics", value: "Electronics" },
            ],
          },
          {
            key: "stock",
            label: "Stock Level",
            value: stockFilter,
            onChange: (val) => {
              setStockFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Stock", value: "all" },
              { label: "Low Stock (≤10)", value: "low" },
              { label: "Out of Stock (0)", value: "out_of_stock" },
            ],
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={products}
        keyExtractor={(p) => p.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={handleOpenProduct}
        mobileCardRender={mobileCardRender}
        emptyTitle="No products found"
        emptyDescription="Try adjusting your search query or filter criteria."
      />

      {/* Product Edit / Moderation Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedProduct?.name || "Product Inspection"}
        subtitle={`Store: ${selectedProduct?.shop_name || "Merchant"} · Category: ${selectedProduct?.category}`}
        badge={<StatusBadge status={selectedProduct?.status || "published"} />}
        widthClass="max-w-2xl sm:max-w-3xl"
        footer={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDrawerOpen(false)}
              className="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded border border-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdits}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded shadow-xs"
            >
              Save Changes
            </button>
          </div>
        }
      >
        {selectedProduct && (
          <div className="space-y-4 text-xs">
            {selectedProduct.image_url && (
              <div className="w-full h-44 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                <img src={selectedProduct.image_url} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Product Parameters
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Available Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900 font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Moderation Actions
              </h4>
              <div className="flex items-center gap-2">
                {selectedProduct.status === "published" ? (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "unpublished")}
                    className="flex-1 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-semibold rounded"
                  >
                    Unpublish from Customer App
                  </button>
                ) : (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "published")}
                    className="flex-1 py-2 bg-emerald-600 text-white hover:bg-emerald-700 font-semibold rounded"
                  >
                    Publish to Customer App
                  </button>
                )}
                <button
                  onClick={() => promptStatusChange(selectedProduct.id, "archived")}
                  className="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-semibold rounded"
                >
                  Archive
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        requireReason={confirmDialog.requireReason}
        onConfirm={handleConfirmStatus}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
