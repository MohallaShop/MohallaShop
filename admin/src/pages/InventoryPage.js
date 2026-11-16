import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";
export const InventoryPage = ({ initialFilter }) => {
    const { toast } = useToast();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [stockFilter, setStockFilter] = useState(initialFilter || "all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    // Stock Adjustment Modal
    const [adjustItem, setAdjustItem] = useState(null);
    const [adjustAmount, setAdjustAmount] = useState(0);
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
        }
        catch (err) {
            toast.error(err.message || "Failed to load inventory");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchInventory();
    }, [search, stockFilter, categoryFilter]);
    const handleOpenAdjust = (item) => {
        setAdjustItem(item);
        setAdjustAmount(0);
        setAdjustReason("");
    };
    const handleSaveAdjust = async (e) => {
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
        }
        catch (err) {
            toast.error(err.message || "Failed to adjust stock");
        }
    };
    return (_jsxs("div", { className: "admin-inventory-page__section-ba46394", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Central Inventory Monitor" }), _jsx("p", { className: "admin-inventory-page__body-text-9fde5c3 admin-desc", children: "Real-time stock levels, depletion warnings, and operational stock adjustments across all merchants." })] }), _jsx(FilterBar, { searchQuery: search, onSearchChange: setSearch, searchPlaceholder: "Search inventory by product or store...", totalCount: inventory.length, itemLabel: "items", hasActiveFilters: search !== "" || stockFilter !== "all" || categoryFilter !== "all", onClearFilters: () => {
                    setSearch("");
                    setStockFilter("all");
                    setCategoryFilter("all");
                }, filters: [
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
                ] }), _jsx("div", { className: "admin-inventory-page__section-dd8af16 admin-card", children: loading ? (_jsx("div", { className: "admin-inventory-page__section-04ec913", children: "Loading stock monitors..." })) : inventory.length === 0 ? (_jsx("div", { className: "admin-inventory-page__section-263fc56", children: "No inventory records found." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-inventory-page__section-596ac67", children: inventory.map((item) => (_jsxs("div", { className: "admin-inventory-page__section-4238557", children: [_jsxs("div", { className: "admin-inventory-page__layout-41ffb9a", children: [_jsxs("div", { className: "admin-inventory-page__section-1e05aae", children: [_jsx("div", { className: "admin-inventory-page__section-966e514", children: item.name }), _jsxs("div", { className: "admin-inventory-page__section-dc17507", children: [item.shop_name, " \u00B7 ", item.category] })] }), _jsx("span", { className: `admin-inventory-page__text-21d7607 ${item.stock === 0
                                                    ? "admin-inventory-page__text-e872a88"
                                                    : item.stock <= 10
                                                        ? "admin-inventory-page__text-c32a778"
                                                        : "admin-inventory-page__text-38763e1"}`, children: item.stock === 0 ? "Out of Stock" : `${item.stock} in stock` })] }), _jsxs("div", { className: "admin-inventory-page__layout-e4bc7e3", children: [_jsxs("div", { className: "admin-inventory-page__section-32f82de", children: ["Price: ", _jsxs("strong", { className: "admin-inventory-page__strong-5392b07", children: ["\u20B9", item.price] })] }), _jsx("button", { onClick: () => handleOpenAdjust(item), className: "admin-inventory-page__action-1c90ced", children: "Adjust \u00B1" })] })] }, item.id))) }), _jsx("div", { className: "admin-inventory-page__section-e60052d", children: _jsxs("table", { className: "admin-inventory-page__table-ea7e15f", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-inventory-page__row-ec3d189", children: [_jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Product Name" }), _jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Merchant Store" }), _jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Category" }), _jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Price" }), _jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Current Stock" }), _jsx("th", { className: "admin-inventory-page__column-heading-8c24585", children: "Status" }), _jsx("th", { className: "admin-inventory-page__column-heading-876c2cc", children: "Adjustment" })] }) }), _jsx("tbody", { className: "admin-inventory-page__tbody-c4a8c5a", children: inventory.map((item) => (_jsxs("tr", { className: "admin-inventory-page__row-4705424", children: [_jsx("td", { className: "admin-inventory-page__cell-b17f795", children: item.name }), _jsx("td", { className: "admin-inventory-page__cell-f2e2d3c", children: item.shop_name }), _jsx("td", { className: "admin-inventory-page__cell-77b75ee", children: item.category }), _jsxs("td", { className: "admin-inventory-page__cell-c978fe0", children: ["\u20B9", item.price] }), _jsx("td", { className: "admin-inventory-page__cell-86da992", children: _jsx("span", { className: `admin-inventory-page__text-1138bbb ${item.stock === 0
                                                            ? "admin-inventory-page__text-e872a88"
                                                            : item.stock <= 10
                                                                ? "admin-inventory-page__text-c32a778"
                                                                : "admin-inventory-page__text-b7f2595"}`, children: item.stock === 0 ? "Out of Stock" : `${item.stock} in stock` }) }), _jsx("td", { className: "admin-inventory-page__cell-86da992", children: _jsx("span", { className: "admin-inventory-page__text-89e9229", children: item.status || "published" }) }), _jsx("td", { className: "admin-inventory-page__cell-74f74a3", children: _jsx("button", { onClick: () => handleOpenAdjust(item), className: "admin-inventory-page__action-946ddc7", children: "Adjust \u00B1" }) })] }, item.id))) })] }) })] })) }), adjustItem && (_jsx("div", { className: "admin-inventory-page__layout-523b1cc", children: _jsxs("div", { className: "admin-inventory-page__panel-54c2cbe", children: [_jsxs("div", { className: "admin-inventory-page__layout-457d3e0", children: [_jsxs("div", { children: [_jsx("h3", { className: "admin-inventory-page__heading-5aff75c", children: "Adjust Stock Level" }), _jsxs("p", { className: "admin-inventory-page__body-text-50b8762", children: [adjustItem.name, " (", adjustItem.shop_name, ")"] })] }), _jsx("button", { onClick: () => setAdjustItem(null), className: "admin-inventory-page__action-f5bb1c4", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSaveAdjust, className: "admin-inventory-page__form-2be87ad", children: [_jsxs("div", { className: "admin-inventory-page__layout-d981645", children: [_jsx("span", { className: "admin-inventory-page__text-dd68d33", children: "Current Stock:" }), _jsx("span", { className: "admin-inventory-page__text-f2b9dda", children: adjustItem.stock })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-inventory-page__field-label-01ee52d", children: "Adjustment Units (+ to add, - to deduct) *" }), _jsx("input", { type: "number", value: adjustAmount, onChange: (e) => setAdjustAmount(Number(e.target.value)), required: true, placeholder: "+5 or -2", className: "admin-inventory-page__field-655f448" }), _jsxs("div", { className: "admin-inventory-page__section-388c876", children: ["New Resulting Stock: ", _jsx("strong", { children: Math.max(0, adjustItem.stock + adjustAmount) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-inventory-page__field-label-01ee52d", children: "Reason for Adjustment *" }), _jsx("input", { type: "text", value: adjustReason, onChange: (e) => setAdjustReason(e.target.value), required: true, placeholder: "e.g. Physical inventory count correction, damaged stock", className: "admin-inventory-page__field-e7504cb" })] }), _jsxs("div", { className: "admin-inventory-page__layout-00f06ca", children: [_jsx("button", { type: "button", onClick: () => setAdjustItem(null), className: "admin-inventory-page__action-ed60b4f", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-inventory-page__action-6e079a1", children: "Save Stock Adjustment" })] })] })] }) }))] }));
};
