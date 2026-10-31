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
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c">
          <div className="admin-width-9-ae218 admin-height-9-e7a76 admin-border-radius-md-421ac admin-background-slate-100-34d54 admin-border-ca6bc admin-border-slate-200-52f4d admin-overflow-hidden-2cd02 admin-shrink-0-012fb admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843">
            {p.image_url ? (
              <img src={p.image_url} alt="" className="admin-width-full-6da6a admin-height-full-668b2 admin-object-cover-7d85d" />
            ) : (
              <span className="admin-text-color-slate-400-8d44c admin-font-size-xs-35909">📦</span>
            )}
          </div>
          <div>
            <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13">{p.name}</div>
            <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{p.shop_name} · {p.category}</div>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (p) => (
        <div>
          <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13">₹{p.price}</span>
          {p.old_price && <span className="admin-margin-left-1-f58b0 admin-text-color-slate-400-8d44c admin-line-through-093ca admin-font-size-11px-d058c">₹{p.old_price}</span>}
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock Level",
      render: (p) => (
        <span
          className={`admin-font-semibold-e83a7 ${
            p.stock === 0 ? "admin-text-color-rose-600-595fc admin-font-bold-69450" : p.stock <= 10 ? "admin-text-color-amber-600-47d65 admin-font-bold-69450" : "admin-text-color-slate-800-c6979"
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
      render: (p) => <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca">{p.total_sold ?? 0}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
          <button
            onClick={() => handleOpenProduct(p)}
            className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-hover-bg-slate-100-f3653 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-cursor-pointer-34516"
          >
            Edit
          </button>
          {p.status === "published" ? (
            <button
              onClick={() => promptStatusChange(p.id, "unpublished")}
              className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-hover-bg-rose-50-85cfc admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-cursor-pointer-34516"
            >
              Unpublish
            </button>
          ) : (
            <button
              onClick={() => promptStatusChange(p.id, "published")}
              className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-hover-bg-emerald-50-8d177 admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-cursor-pointer-34516"
            >
              Publish
            </button>
          )}
        </div>
      ),
    },
  ];

  const mobileCardRender = (p: AdminProduct) => (
    <div className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-min-width-0-7e0b7 admin-flex-1-36e57">
        <div className="admin-width-9-ae218 admin-height-9-e7a76 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-overflow-hidden-2cd02 admin-shrink-0-012fb admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
          {p.image_url ? (
            <img src={p.image_url} alt="" className="admin-width-full-6da6a admin-height-full-668b2 admin-object-cover-7d85d" />
          ) : (
            <span className="admin-text-color-slate-400-8d44c">📦</span>
          )}
        </div>
        <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-11px-d058c admin-leading-tight-e9fad admin-truncate-f283e">
            {p.name}
          </div>
          <div className="admin-font-size-8-5px-68d75 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b admin-leading-tight-e9fad">
            {p.shop_name} · {p.category}
          </div>
          <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-margin-top-0-5-15e1b admin-leading-tight-e9fad">
            <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41">₹{p.price}</span>
            <span className="admin-margin-inline-1-0da48 admin-text-color-slate-300-02d45 admin-dark-text-slate-600-d8ef3">·</span>
            <span className={p.stock <= 10 ? "admin-text-color-amber-600-47d65 admin-dark-text-amber-400-fd09e admin-font-semibold-e83a7" : "admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027"}>
              Stock: {p.stock}
            </span>
          </div>
        </div>
      </div>

      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-align-items-end-6f27f admin-gap-1-5-58284 admin-shrink-0-012fb">
        <StatusBadge status={p.status || "published"} size="sm" />
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenProduct(p);
          }}
          className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-hover-underline-f673f admin-cursor-pointer-34516"
        >
          Inspect →
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Product Catalog Management</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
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
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <button
              onClick={() => setDrawerOpen(false)}
              className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-hover-bg-slate-100-f3653 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdits}
              className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-white-72a4c admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-border-radius-07389 admin-box-shadow-xs-cef5b"
            >
              Save Changes
            </button>
          </div>
        }
      >
        {selectedProduct && (
          <div className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
            {selectedProduct.image_url && (
              <div className="admin-width-full-6da6a admin-height-44-54dd2 admin-border-radius-lg-5f22e admin-overflow-hidden-2cd02 admin-background-slate-100-34d54 admin-border-ca6bc admin-border-slate-200-52f4d">
                <img src={selectedProduct.image_url} alt="" className="admin-width-full-6da6a admin-height-full-668b2 admin-object-cover-7d85d" />
              </div>
            )}

            <div className="admin-background-white-5e10c admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-vertical-space-3-6ed54">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">
                Product Parameters
              </h4>
              <div className="admin-vertical-space-3-6ed54">
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-semibold-e83a7 admin-text-color-slate-600-2d6fb admin-margin-bottom-1-65281">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13 admin-font-bold-69450"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-semibold-e83a7 admin-text-color-slate-600-2d6fb admin-margin-bottom-1-65281">
                    Available Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13 admin-font-bold-69450"
                  />
                </div>
              </div>
            </div>

            <div className="admin-background-white-5e10c admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-vertical-space-2-6f7e0">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">
                Moderation Actions
              </h4>
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                {selectedProduct.status === "published" ? (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "unpublished")}
                    className="admin-flex-1-36e57 admin-padding-block-2-03b4d admin-background-rose-50-0759a admin-text-color-rose-700-b5442 admin-hover-bg-rose-100-c29b4 admin-border-ca6bc admin-border-rose-200-959f4 admin-font-semibold-e83a7 admin-border-radius-07389"
                  >
                    Unpublish from Customer App
                  </button>
                ) : (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "published")}
                    className="admin-flex-1-36e57 admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-hover-bg-emerald-700-5e6d7 admin-font-semibold-e83a7 admin-border-radius-07389"
                  >
                    Publish to Customer App
                  </button>
                )}
                <button
                  onClick={() => promptStatusChange(selectedProduct.id, "archived")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-text-color-slate-700-bcbca admin-hover-bg-slate-200-70656 admin-border-ca6bc admin-border-slate-200-52f4d admin-font-semibold-e83a7 admin-border-radius-07389"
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
