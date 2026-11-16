import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
export const ProductsPage = ({ initialStatus }) => {
    const { toast } = useToast();
    const [products, setProducts] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [stockFilter, setStockFilter] = useState("all");
    const [page, setPage] = useState(1);
    const limit = 15;
    // Selected Product for quick edit / view
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editPrice, setEditPrice] = useState(0);
    const [editStock, setEditStock] = useState(0);
    // Confirm Dialog
    const [confirmDialog, setConfirmDialog] = useState({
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
        }
        catch (err) {
            toast.error(err.message || "Failed to load products");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchProducts();
    }, [search, statusFilter, categoryFilter, stockFilter, page]);
    const handleOpenProduct = (p) => {
        setSelectedProduct(p);
        setEditPrice(p.price);
        setEditStock(p.stock);
        setDrawerOpen(true);
    };
    const promptStatusChange = (productId, status) => {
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
    const handleConfirmStatus = async (reason) => {
        if (!confirmDialog.productId)
            return;
        try {
            const res = await adminApi.updateProductStatus(confirmDialog.productId, confirmDialog.actionType, reason);
            toast.success(res.message || "Product status updated");
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            if (selectedProduct && selectedProduct.id === confirmDialog.productId) {
                setSelectedProduct({ ...selectedProduct, status: confirmDialog.actionType });
            }
            fetchProducts();
        }
        catch (err) {
            toast.error(err.message || "Action failed");
        }
    };
    const handleSaveEdits = async () => {
        if (!selectedProduct)
            return;
        try {
            await adminApi.updateProduct(selectedProduct.id, {
                price: editPrice,
                stock: editStock,
            });
            toast.success("Product price and inventory saved");
            setDrawerOpen(false);
            fetchProducts();
        }
        catch (err) {
            toast.error(err.message || "Failed to update product");
        }
    };
    const columns = [
        {
            key: "name",
            header: "Product Details",
            render: (p) => (_jsxs("div", { className: "admin-products-page__layout-2370313", children: [_jsx("div", { className: "admin-products-page__layout-01b4301", children: p.image_url ? (_jsx("img", { src: p.image_url, alt: "", className: "admin-products-page__img-c6316b7" })) : (_jsx("span", { className: "admin-products-page__text-869ecc5", children: "\uD83D\uDCE6" })) }), _jsxs("div", { children: [_jsx("div", { className: "admin-products-page__section-865cf44", children: p.name }), _jsxs("div", { className: "admin-products-page__section-060f676", children: [p.shop_name, " \u00B7 ", p.category] })] })] })),
        },
        {
            key: "price",
            header: "Price",
            render: (p) => (_jsxs("div", { children: [_jsxs("span", { className: "admin-products-page__text-1c3d4f1", children: ["\u20B9", p.price] }), p.old_price && _jsxs("span", { className: "admin-products-page__text-28b83c7", children: ["\u20B9", p.old_price] })] })),
        },
        {
            key: "stock",
            header: "Stock Level",
            render: (p) => (_jsx("span", { className: `admin-products-page__text-f7a1b60 ${p.stock === 0 ? "admin-products-page__text-75fabb2" : p.stock <= 10 ? "admin-products-page__text-987ee75" : "admin-products-page__text-40e175b"}`, children: p.stock === 0 ? "Out of Stock" : `${p.stock} units` })),
        },
        {
            key: "status",
            header: "Status",
            render: (p) => _jsx(StatusBadge, { status: p.status || "published", size: "sm" }),
        },
        {
            key: "total_sold",
            header: "Units Sold",
            render: (p) => _jsx("span", { className: "admin-products-page__text-07b2a02", children: p.total_sold ?? 0 }),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (p) => (_jsxs("div", { className: "admin-products-page__layout-3870cb9", children: [_jsx("button", { onClick: () => handleOpenProduct(p), className: "admin-products-page__action-23cec23", children: "Edit" }), p.status === "published" ? (_jsx("button", { onClick: () => promptStatusChange(p.id, "unpublished"), className: "admin-products-page__action-b87de89", children: "Unpublish" })) : (_jsx("button", { onClick: () => promptStatusChange(p.id, "published"), className: "admin-products-page__action-c8ce71f", children: "Publish" }))] })),
        },
    ];
    const mobileCardRender = (p) => (_jsxs("div", { className: "admin-products-page__layout-da00fdf", children: [_jsxs("div", { className: "admin-products-page__layout-3ae79d9", children: [_jsx("div", { className: "admin-products-page__layout-7691002", children: p.image_url ? (_jsx("img", { src: p.image_url, alt: "", className: "admin-products-page__img-c6316b7" })) : (_jsx("span", { className: "admin-products-page__text-6d9eb02", children: "\uD83D\uDCE6" })) }), _jsxs("div", { className: "admin-products-page__section-582f016", children: [_jsx("div", { className: "admin-products-page__section-ac77498", children: p.name }), _jsxs("div", { className: "admin-products-page__section-2738ff6", children: [p.shop_name, " \u00B7 ", p.category] }), _jsxs("div", { className: "admin-products-page__section-b704ba8", children: [_jsxs("span", { className: "admin-products-page__text-5a39015", children: ["\u20B9", p.price] }), _jsx("span", { className: "admin-products-page__text-ac1c5bb", children: "\u00B7" }), _jsxs("span", { className: p.stock <= 10 ? "admin-products-page__text-c4e79d4" : "admin-products-page__text-00ebfd4", children: ["Stock: ", p.stock] })] })] })] }), _jsxs("div", { className: "admin-products-page__layout-76724d5", children: [_jsx(StatusBadge, { status: p.status || "published", size: "sm" }), _jsx("button", { onClick: (e) => {
                            e.stopPropagation();
                            handleOpenProduct(p);
                        }, className: "admin-products-page__action-3498ee7", children: "Inspect \u2192" })] })] }));
    return (_jsxs("div", { className: "admin-products-page__section-ba18999", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Product Catalog Management" }), _jsx("p", { className: "admin-products-page__body-text-daa6dec admin-desc", children: "Global product moderation, pricing audit, inventory control, and visibility." })] }), _jsx(FilterBar, { searchQuery: search, onSearchChange: setSearch, searchPlaceholder: "Search product by name or store...", totalCount: total, itemLabel: "products", hasActiveFilters: search !== "" || statusFilter !== "all" || categoryFilter !== "all" || stockFilter !== "all", onClearFilters: () => {
                    setSearch("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                    setStockFilter("all");
                    setPage(1);
                }, filters: [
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
                ] }), _jsx(DataTable, { columns: columns, data: products, keyExtractor: (p) => p.id, loading: loading, currentPage: page, totalPages: Math.ceil(total / limit), totalItems: total, onPageChange: setPage, onRowClick: handleOpenProduct, mobileCardRender: mobileCardRender, emptyTitle: "No products found", emptyDescription: "Try adjusting your search query or filter criteria." }), _jsx(Drawer, { isOpen: drawerOpen, onClose: () => setDrawerOpen(false), title: selectedProduct?.name || "Product Inspection", subtitle: `Store: ${selectedProduct?.shop_name || "Merchant"} · Category: ${selectedProduct?.category}`, badge: _jsx(StatusBadge, { status: selectedProduct?.status || "published" }), widthClass: "admin-products-page__drawer-width-879934e", footer: _jsxs("div", { className: "admin-products-page__layout-a385e64", children: [_jsx("button", { onClick: () => setDrawerOpen(false), className: "admin-products-page__action-f996533", children: "Cancel" }), _jsx("button", { onClick: handleSaveEdits, className: "admin-products-page__action-24f2794", children: "Save Changes" })] }), children: selectedProduct && (_jsxs("div", { className: "admin-products-page__section-81ccc6e", children: [selectedProduct.image_url && (_jsx("div", { className: "admin-products-page__panel-6838154", children: _jsx("img", { src: selectedProduct.image_url, alt: "", className: "admin-products-page__img-c6316b7" }) })), _jsxs("div", { className: "admin-products-page__panel-640031f", children: [_jsx("h4", { className: "admin-products-page__heading-79603fa", children: "Product Parameters" }), _jsxs("div", { className: "admin-products-page__section-6dafd0b", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-products-page__field-label-4f7cda9", children: "Selling Price (\u20B9)" }), _jsx("input", { type: "number", value: editPrice, onChange: (e) => setEditPrice(Number(e.target.value)), className: "admin-products-page__field-d56011c" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-products-page__field-label-4f7cda9", children: "Available Stock Quantity" }), _jsx("input", { type: "number", value: editStock, onChange: (e) => setEditStock(Number(e.target.value)), className: "admin-products-page__field-d56011c" })] })] })] }), _jsxs("div", { className: "admin-products-page__panel-69dd8a0", children: [_jsx("h4", { className: "admin-products-page__heading-79603fa", children: "Moderation Actions" }), _jsxs("div", { className: "admin-products-page__layout-a385e64", children: [selectedProduct.status === "published" ? (_jsx("button", { onClick: () => promptStatusChange(selectedProduct.id, "unpublished"), className: "admin-products-page__action-27ed02b", children: "Unpublish from Customer App" })) : (_jsx("button", { onClick: () => promptStatusChange(selectedProduct.id, "published"), className: "admin-products-page__action-cb8e2bb", children: "Publish to Customer App" })), _jsx("button", { onClick: () => promptStatusChange(selectedProduct.id, "archived"), className: "admin-products-page__action-1170fd4", children: "Archive" })] })] })] })) }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, title: confirmDialog.title, message: confirmDialog.message, requireReason: confirmDialog.requireReason, onConfirm: handleConfirmStatus, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })) })] }));
};
