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
        <div className="admin-products-page__layout-2370313">
          <div className="admin-products-page__layout-01b4301">
            {p.image_url ? (
              <img src={p.image_url} alt="" className="admin-products-page__img-c6316b7" />
            ) : (
              <span className="admin-products-page__text-869ecc5">📦</span>
            )}
          </div>
          <div>
            <div className="admin-products-page__section-865cf44">{p.name}</div>
            <div className="admin-products-page__section-060f676">{p.shop_name} · {p.category}</div>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (p) => (
        <div>
          <span className="admin-products-page__text-1c3d4f1">₹{p.price}</span>
          {p.old_price && <span className="admin-products-page__text-28b83c7">₹{p.old_price}</span>}
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock Level",
      render: (p) => (
        <span
          className={`admin-products-page__text-f7a1b60 ${
            p.stock === 0 ? "admin-products-page__text-75fabb2" : p.stock <= 10 ? "admin-products-page__text-987ee75" : "admin-products-page__text-40e175b"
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
      render: (p) => <span className="admin-products-page__text-07b2a02">{p.total_sold ?? 0}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="admin-products-page__layout-3870cb9">
          <button
            onClick={() => handleOpenProduct(p)}
            className="admin-products-page__action-23cec23"
          >
            Edit
          </button>
          {p.status === "published" ? (
            <button
              onClick={() => promptStatusChange(p.id, "unpublished")}
              className="admin-products-page__action-b87de89"
            >
              Unpublish
            </button>
          ) : (
            <button
              onClick={() => promptStatusChange(p.id, "published")}
              className="admin-products-page__action-c8ce71f"
            >
              Publish
            </button>
          )}
        </div>
      ),
    },
  ];

  const mobileCardRender = (p: AdminProduct) => (
    <div className="admin-products-page__layout-da00fdf">
      <div className="admin-products-page__layout-3ae79d9">
        <div className="admin-products-page__layout-7691002">
          {p.image_url ? (
            <img src={p.image_url} alt="" className="admin-products-page__img-c6316b7" />
          ) : (
            <span className="admin-products-page__text-6d9eb02">📦</span>
          )}
        </div>
        <div className="admin-products-page__section-582f016">
          <div className="admin-products-page__section-ac77498">
            {p.name}
          </div>
          <div className="admin-products-page__section-2738ff6">
            {p.shop_name} · {p.category}
          </div>
          <div className="admin-products-page__section-b704ba8">
            <span className="admin-products-page__text-5a39015">₹{p.price}</span>
            <span className="admin-products-page__text-ac1c5bb">·</span>
            <span className={p.stock <= 10 ? "admin-products-page__text-c4e79d4" : "admin-products-page__text-00ebfd4"}>
              Stock: {p.stock}
            </span>
          </div>
        </div>
      </div>

      <div className="admin-products-page__layout-76724d5">
        <StatusBadge status={p.status || "published"} size="sm" />
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenProduct(p);
          }}
          className="admin-products-page__action-3498ee7"
        >
          Inspect →
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-products-page__section-ba18999">
      <div>
        <h2 className="admin-heading">Product Catalog Management</h2>
        <p className="admin-products-page__body-text-daa6dec admin-desc">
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
        widthClass="admin-products-page__drawer-width-879934e"
        footer={
          <div className="admin-products-page__layout-a385e64">
            <button
              onClick={() => setDrawerOpen(false)}
              className="admin-products-page__action-f996533"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdits}
              className="admin-products-page__action-24f2794"
            >
              Save Changes
            </button>
          </div>
        }
      >
        {selectedProduct && (
          <div className="admin-products-page__section-81ccc6e">
            {selectedProduct.image_url && (
              <div className="admin-products-page__panel-6838154">
                <img src={selectedProduct.image_url} alt="" className="admin-products-page__img-c6316b7" />
              </div>
            )}

            <div className="admin-products-page__panel-640031f">
              <h4 className="admin-products-page__heading-79603fa">
                Product Parameters
              </h4>
              <div className="admin-products-page__section-6dafd0b">
                <div>
                  <label className="admin-products-page__field-label-4f7cda9">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="admin-products-page__field-d56011c"
                  />
                </div>
                <div>
                  <label className="admin-products-page__field-label-4f7cda9">
                    Available Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="admin-products-page__field-d56011c"
                  />
                </div>
              </div>
            </div>

            <div className="admin-products-page__panel-69dd8a0">
              <h4 className="admin-products-page__heading-79603fa">
                Moderation Actions
              </h4>
              <div className="admin-products-page__layout-a385e64">
                {selectedProduct.status === "published" ? (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "unpublished")}
                    className="admin-products-page__action-27ed02b"
                  >
                    Unpublish from Customer App
                  </button>
                ) : (
                  <button
                    onClick={() => promptStatusChange(selectedProduct.id, "published")}
                    className="admin-products-page__action-cb8e2bb"
                  >
                    Publish to Customer App
                  </button>
                )}
                <button
                  onClick={() => promptStatusChange(selectedProduct.id, "archived")}
                  className="admin-products-page__action-1170fd4"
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
