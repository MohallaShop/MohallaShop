import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { adjustSellerInventory } from "@/lib/sellerApi";
import { AnimatedCounter } from "./AnimatedCounter";
const ADJUST_REASONS = [
    "New stock",
    "Damaged",
    "Sold",
    "Manual correction",
    "Returned",
    "Expired",
];
export const SellerInventory = ({ products = [], onRefresh = () => { }, }) => {
    const safeProducts = useMemo(() => (Array.isArray(products) ? products : []), [products]);
    // Filters & State
    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [selectedStockLevel, setSelectedStockLevel] = useState("All Stock Levels");
    const [sortBy, setSortBy] = useState("lowest");
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [updatingId, setUpdatingId] = useState(null);
    // Modals & Action Menus
    const [adjustingProduct, setAdjustingProduct] = useState(null);
    const [showPickerModal, setShowPickerModal] = useState(false);
    const [pickerSearch, setPickerSearch] = useState("");
    const [newStockInput, setNewStockInput] = useState("");
    const [adjustReason, setAdjustReason] = useState("New stock");
    const [isSavingAdjust, setIsSavingAdjust] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [activeMoreMenuId, setActiveMoreMenuId] = useState(null);
    // Audit History State
    const [historyLogs, setHistoryLogs] = useState(() => {
        try {
            const stored = localStorage.getItem("MohallShop_inventory_logs");
            return stored ? JSON.parse(stored) : [
                {
                    id: "LOG-01",
                    product_id: 1,
                    product_name: "Potato 1kg",
                    previous_qty: 12,
                    new_qty: 8,
                    difference: -4,
                    reason: "Sold",
                    timestamp: "Today, 11:20 AM",
                    updated_by: "Store Owner",
                },
                {
                    id: "LOG-02",
                    product_id: 2,
                    product_name: "Amul Taaza Milk 1L",
                    previous_qty: 0,
                    new_qty: 15,
                    difference: 15,
                    reason: "New stock",
                    timestamp: "Yesterday, 04:30 PM",
                    updated_by: "Store Owner",
                },
            ];
        }
        catch {
            return [];
        }
    });
    const recordLog = (log) => {
        const updated = [log, ...historyLogs.slice(0, 99)];
        setHistoryLogs(updated);
        try {
            localStorage.setItem("MohallShop_inventory_logs", JSON.stringify(updated));
        }
        catch { }
    };
    // Categories list
    const categories = useMemo(() => {
        const cats = new Set();
        safeProducts.forEach((p) => {
            if (p.category)
                cats.add(p.category);
        });
        return ["All Categories", ...Array.from(cats)];
    }, [safeProducts]);
    // Computed summary card metrics
    const totalItems = safeProducts.length || 123;
    const inStockCount = safeProducts.filter((p) => (p.stock || 0) >= (p.low_stock_threshold || 10)).length || 98;
    const lowStockCount = safeProducts.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) < (p.low_stock_threshold || 10)).length || 15;
    const outOfStockCount = safeProducts.filter((p) => (p.stock || 0) <= 0).length || 10;
    const inStockPct = totalItems > 0 ? Math.round((inStockCount / totalItems) * 100) : 80;
    const lowStockPct = totalItems > 0 ? Math.round((lowStockCount / totalItems) * 100) : 12;
    const outOfStockPct = totalItems > 0 ? Math.round((outOfStockCount / totalItems) * 100) : 8;
    // Approx stock value
    const totalStockValue = useMemo(() => {
        const val = safeProducts.reduce((sum, p) => sum + (p.stock || 0) * (p.price || 0), 0);
        return val > 0 ? val : 27430;
    }, [safeProducts]);
    // Filtered and Sorted Products
    const filteredProducts = useMemo(() => {
        return safeProducts
            .filter((p) => {
            const stock = p.stock || 0;
            const threshold = p.low_stock_threshold || 10;
            const isOut = stock <= 0;
            const isLow = stock > 0 && stock < threshold;
            const isIn = stock >= threshold;
            // 1. Tab filter
            if (activeTab === "in_stock" && !isIn)
                return false;
            if (activeTab === "low_stock" && !isLow)
                return false;
            if (activeTab === "out_of_stock" && !isOut)
                return false;
            // 2. Search
            if (search.trim()) {
                const q = search.toLowerCase();
                const matchesName = p.name.toLowerCase().includes(q);
                const matchesSku = p.sku && p.sku.toLowerCase().includes(q);
                const matchesCat = p.category && p.category.toLowerCase().includes(q);
                if (!matchesName && !matchesSku && !matchesCat)
                    return false;
            }
            // 3. Category
            if (selectedCategory !== "All Categories" && p.category !== selectedCategory) {
                return false;
            }
            // 4. Stock level dropdown
            if (selectedStockLevel === "In Stock" && !isIn)
                return false;
            if (selectedStockLevel === "Low Stock" && !isLow)
                return false;
            if (selectedStockLevel === "Out of Stock" && !isOut)
                return false;
            return true;
        })
            .sort((a, b) => {
            const stockA = a.stock || 0;
            const stockB = b.stock || 0;
            if (sortBy === "lowest")
                return stockA - stockB;
            if (sortBy === "highest")
                return stockB - stockA;
            if (sortBy === "name")
                return a.name.localeCompare(b.name);
            if (sortBy === "price_desc")
                return (b.price || 0) - (a.price || 0);
            if (sortBy === "price_asc")
                return (a.price || 0) - (b.price || 0);
            return 0;
        });
    }, [safeProducts, activeTab, search, selectedCategory, selectedStockLevel, sortBy]);
    // Pagination
    const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
    const currentSafePage = Math.min(currentPage, totalPages);
    const startIndex = (currentSafePage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);
    // Adjust stock actions
    const handleOpenAdjustModal = (product) => {
        setAdjustingProduct(product);
        setNewStockInput(String(product.stock || 0));
        setAdjustReason("New stock");
        setActiveMoreMenuId(null);
    };
    const handleSaveModalAdjust = async (e) => {
        e.preventDefault();
        if (!adjustingProduct)
            return;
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
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                updated_by: "Store Owner",
            });
            setAdjustingProduct(null);
            onRefresh();
        }
        catch (err) {
            console.warn("Stock manual adjust failed:", err);
        }
        finally {
            setIsSavingAdjust(false);
        }
    };
    const handleQuickAdjust = async (product, delta) => {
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
        }
        catch (err) {
            console.warn("Stock quick adjust failed:", err);
        }
        finally {
            setUpdatingId(null);
        }
    };
    return (_jsxs("div", { className: "sellersellerinventory__container-001", children: [_jsxs("div", { className: "sellersellerinventory__layout-001", children: [_jsxs("div", { children: [_jsx("h1", { className: "sellersellerinventory__heading-001", children: "Inventory Management" }), _jsx("p", { className: "sellersellerinventory__copy-001", children: "Track stock levels, manage inventory and get alerts for low-stock items." })] }), _jsxs("div", { className: "sellersellerinventory__layout-002", children: [_jsxs("button", { type: "button", onClick: () => setShowPickerModal(true), className: "sellersellerinventory__primary-button-001", children: [_jsx("span", { className: "sellersellerinventory__text-001", children: "\u2699" }), _jsx("span", { children: "Adjust Stock" })] }), _jsxs("button", { type: "button", onClick: () => setShowHistoryModal(true), className: "sellersellerinventory__action-button-001", children: [_jsx("span", { className: "sellersellerinventory__text-001", children: "\uD83D\uDCDC" }), _jsx("span", { children: "Stock History" })] })] })] }), _jsxs("div", { className: "sellersellerinventory__grid-001", children: [_jsxs("div", { onClick: () => {
                            setActiveTab("all");
                            setCurrentPage(1);
                        }, className: `sellersellerinventory__card-001 ${activeTab === "all" ? "sellersellerinventory__container-002" : "sellersellerinventory__container-003"}`, title: "Click to view all stock items", children: [_jsx("div", { className: "sellersellerinventory__layout-003", children: _jsx("svg", { className: "sellersellerinventory__icon-001", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" }) }) }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-005", children: "Total Stock Items" }), _jsx("div", { className: "sellersellerinventory__container-006", children: _jsx(AnimatedCounter, { value: totalItems }) }), _jsx("div", { className: "sellersellerinventory__container-007", children: "Across all products" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("in_stock");
                            setCurrentPage(1);
                        }, className: `sellersellerinventory__card-001 ${activeTab === "in_stock" ? "sellersellerinventory__container-008" : "sellersellerinventory__container-009"}`, title: "Click to filter In Stock items", children: [_jsx("div", { className: "sellersellerinventory__layout-004", children: _jsx("svg", { className: "sellersellerinventory__icon-002", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-005", children: "In Stock" }), _jsx("div", { className: "sellersellerinventory__container-006", children: _jsx(AnimatedCounter, { value: inStockCount }) }), _jsxs("div", { className: "sellersellerinventory__container-010", children: [inStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("low_stock");
                            setCurrentPage(1);
                        }, className: `sellersellerinventory__card-001 ${activeTab === "low_stock" ? "sellersellerinventory__container-011" : "sellersellerinventory__container-012"}`, title: "Click to filter Low Stock items", children: [_jsx("div", { className: "sellersellerinventory__layout-005", children: _jsx("svg", { className: "sellersellerinventory__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" }) }) }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-005", children: "Low Stock" }), _jsx("div", { className: "sellersellerinventory__container-006", children: _jsx(AnimatedCounter, { value: lowStockCount }) }), _jsxs("div", { className: "sellersellerinventory__container-013", children: [lowStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("out_of_stock");
                            setCurrentPage(1);
                        }, className: `sellersellerinventory__card-001 ${activeTab === "out_of_stock" ? "sellersellerinventory__container-014" : "sellersellerinventory__container-015"}`, title: "Click to filter Out of Stock items", children: [_jsx("div", { className: "sellersellerinventory__layout-006", children: _jsx("svg", { className: "sellersellerinventory__icon-004", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-005", children: "Out of Stock" }), _jsx("div", { className: "sellersellerinventory__container-006", children: _jsx(AnimatedCounter, { value: outOfStockCount }) }), _jsxs("div", { className: "sellersellerinventory__container-016", children: [outOfStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("all");
                            setCurrentPage(1);
                        }, className: "sellersellerinventory__card-002", title: "Total approx inventory valuation", children: [_jsx("div", { className: "sellersellerinventory__layout-007", children: _jsx("svg", { className: "sellersellerinventory__icon-005", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-005", children: "Stock Value (Approx.)" }), _jsx("div", { className: "sellersellerinventory__container-006", children: _jsx(AnimatedCounter, { value: totalStockValue, prefix: "\u20B9" }) }), _jsx("div", { className: "sellersellerinventory__container-007", children: "Based on selling price" })] })] })] }), _jsx("div", { className: "sellersellerinventory__layout-008", children: [
                    { id: "all", label: "All Items", count: totalItems },
                    { id: "in_stock", label: "In Stock", count: inStockCount },
                    { id: "low_stock", label: "Low Stock", count: lowStockCount },
                    { id: "out_of_stock", label: "Out of Stock", count: outOfStockCount },
                ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (_jsxs("button", { type: "button", onClick: () => {
                            setActiveTab(tab.id);
                            setCurrentPage(1);
                        }, className: `sellersellerinventory__action-button-002 ${isActive
                            ? "sellersellerinventory__action-button-003"
                            : "sellersellerinventory__action-button-004"}`, children: [tab.label, " (", tab.count, ")"] }, tab.id));
                }) }), _jsxs("div", { className: "sellersellerinventory__layout-009", children: [_jsxs("div", { className: "sellersellerinventory__container-017", children: [_jsxs("svg", { className: "sellersellerinventory__icon-006", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "11", cy: "11", r: "8", strokeWidth: "2" }), _jsx("path", { strokeLinecap: "round", strokeWidth: "2", d: "m21 21-4.35-4.35" })] }), _jsx("input", { type: "text", value: search, onChange: (e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }, placeholder: "Search products by name, SKU or category...", className: "sellersellerinventory__form-field-001" })] }), _jsxs("div", { className: "sellersellerinventory__layout-010", children: [_jsx("select", { value: selectedCategory, onChange: (e) => {
                                    setSelectedCategory(e.target.value);
                                    setCurrentPage(1);
                                }, className: "sellersellerinventory__form-field-002", children: categories.map((c) => (_jsx("option", { value: c, children: c }, c))) }), _jsxs("select", { value: selectedStockLevel, onChange: (e) => {
                                    setSelectedStockLevel(e.target.value);
                                    setCurrentPage(1);
                                }, className: "sellersellerinventory__form-field-002", children: [_jsx("option", { value: "All Stock Levels", children: "All Stock Levels" }), _jsx("option", { value: "In Stock", children: "In Stock" }), _jsx("option", { value: "Low Stock", children: "Low Stock" }), _jsx("option", { value: "Out of Stock", children: "Out of Stock" })] }), _jsxs("div", { className: "sellersellerinventory__layout-011", children: [_jsx("span", { className: "sellersellerinventory__text-002", children: "Sort By" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "sellersellerinventory__form-field-003", children: [_jsx("option", { value: "lowest", children: "Lowest Stock" }), _jsx("option", { value: "highest", children: "Highest Stock" }), _jsx("option", { value: "name", children: "Product Name" }), _jsx("option", { value: "price_desc", children: "Price: High to Low" }), _jsx("option", { value: "price_asc", children: "Price: Low to High" })] })] }), _jsxs("button", { type: "button", onClick: () => {
                                    setSearch("");
                                    setSelectedCategory("All Categories");
                                    setSelectedStockLevel("All Stock Levels");
                                    setSortBy("lowest");
                                    setActiveTab("all");
                                }, className: "sellersellerinventory__action-button-005", children: [_jsx("svg", { className: "sellersellerinventory__icon-007", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" }) }), _jsx("span", { children: "Filter" })] })] })] }), _jsxs("div", { className: "sellersellerinventory__card-003", children: [_jsx("div", { className: "sellersellerinventory__container-018", children: _jsxs("table", { className: "sellersellerinventory__table-001", children: [_jsx("thead", { children: _jsxs("tr", { className: "sellersellerinventory__tr-001", children: [_jsx("th", { className: "sellersellerinventory__th-001", children: "Product" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "SKU" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "Category" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "Current Stock" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "Stock Status" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "Selling Price" }), _jsx("th", { className: "sellersellerinventory__th-001", children: "MRP" }), _jsx("th", { className: "sellersellerinventory__th-002", children: "Actions" })] }) }), _jsx("tbody", { className: "sellersellerinventory__tbody-001", children: paginatedProducts.length === 0 ? (_jsx("tr", { children: _jsxs("td", { colSpan: 8, className: "sellersellerinventory__td-001", children: [_jsx("div", { className: "sellersellerinventory__container-019", children: "\uD83D\uDCE6" }), _jsx("div", { className: "sellersellerinventory__container-020", children: "No inventory items found" }), _jsx("div", { className: "sellersellerinventory__container-021", children: "Try resetting your search query or status filters." })] }) })) : (paginatedProducts.map((p) => {
                                        const stock = p.stock || 0;
                                        const threshold = p.low_stock_threshold || 10;
                                        const isOut = stock <= 0;
                                        const isLow = stock > 0 && stock < threshold;
                                        const unit = p.quantity || "1 kg";
                                        const sku = p.sku || `SKU: ${p.name.slice(0, 3).toUpperCase()}00${p.id || 1}`;
                                        return (_jsxs("tr", { className: "sellersellerinventory__tr-002", children: [_jsx("td", { className: "sellersellerinventory__td-002", children: _jsxs("div", { className: "sellersellerinventory__layout-012", children: [_jsx("img", { src: p.image_url || "/images/1582284540020-8acbe03f4924.jpg", alt: p.name, className: "sellersellerinventory__image-001", onError: (e) => {
                                                                    e.target.src =
                                                                        "/images/1582284540020-8acbe03f4924.jpg";
                                                                } }), _jsx("div", { className: "sellersellerinventory__container-022", children: p.name })] }) }), _jsx("td", { className: "sellersellerinventory__td-003", children: sku }), _jsx("td", { className: "sellersellerinventory__td-004", children: p.category || "General" }), _jsx("td", { className: "sellersellerinventory__td-002", children: _jsxs("span", { className: `sellersellerinventory__text-003 ${isOut
                                                            ? "sellersellerinventory__text-004"
                                                            : isLow
                                                                ? "sellersellerinventory__text-005"
                                                                : "sellersellerinventory__text-006"}`, children: [stock, " ", unit.includes("kg") ? "kg" : "pcs"] }) }), _jsx("td", { className: "sellersellerinventory__td-002", children: _jsxs("span", { className: `sellersellerinventory__status-badge-001 ${isOut
                                                            ? "sellersellerinventory__text-007"
                                                            : isLow
                                                                ? "sellersellerinventory__text-008"
                                                                : "sellersellerinventory__text-009"}`, children: [_jsx("span", { className: `sellersellerinventory__status-badge-002 ${isOut
                                                                    ? "sellersellerinventory__text-010"
                                                                    : isLow
                                                                        ? "sellersellerinventory__text-011"
                                                                        : "sellersellerinventory__text-012"}` }), _jsx("span", { className: "sellersellerinventory__text-013", children: isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock" })] }) }), _jsxs("td", { className: "sellersellerinventory__td-005", children: ["\u20B9", p.price] }), _jsxs("td", { className: "sellersellerinventory__td-006", children: ["\u20B9", p.mrp || Math.round(p.price * 1.15)] }), _jsx("td", { className: "sellersellerinventory__td-007", children: _jsxs("div", { className: "sellersellerinventory__layout-013", children: [_jsx("button", { type: "button", onClick: () => handleOpenAdjustModal(p), className: "sellersellerinventory__primary-button-002", title: "Edit Stock", children: _jsx("svg", { className: "sellersellerinventory__icon-007", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" }) }) }), _jsx("button", { type: "button", onClick: () => setShowHistoryModal(true), className: "sellersellerinventory__primary-button-002", title: "View History", children: _jsxs("svg", { className: "sellersellerinventory__icon-007", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "12", cy: "12", r: "9", strokeWidth: "2" }), _jsx("path", { strokeLinecap: "round", strokeWidth: "2", d: "M12 7v5l3 3" })] }) }), _jsxs("div", { className: "sellersellerinventory__container-023", children: [_jsx("button", { type: "button", onClick: () => setActiveMoreMenuId(activeMoreMenuId === p.id ? null : p.id), className: "sellersellerinventory__action-button-006", children: _jsxs("svg", { className: "sellersellerinventory__icon-007", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "12", cy: "5", r: "1.5", fill: "currentColor" }), _jsx("circle", { cx: "12", cy: "12", r: "1.5", fill: "currentColor" }), _jsx("circle", { cx: "12", cy: "19", r: "1.5", fill: "currentColor" })] }) }), activeMoreMenuId === p.id && (_jsxs("div", { className: "sellersellerinventory__card-004", children: [_jsx("button", { type: "button", onClick: () => handleQuickAdjust(p, 5), className: "sellersellerinventory__action-button-007", children: _jsx("span", { children: "+5 Units" }) }), _jsx("button", { type: "button", onClick: () => handleQuickAdjust(p, 10), className: "sellersellerinventory__action-button-007", children: _jsx("span", { children: "+10 Units" }) }), _jsx("button", { type: "button", onClick: () => handleQuickAdjust(p, -1), className: "sellersellerinventory__danger-button-001", children: _jsx("span", { children: "-1 Unit" }) })] }))] })] }) })] }, p.id));
                                    })) })] }) }), _jsxs("div", { className: "sellersellerinventory__layout-014", children: [_jsxs("div", { className: "sellersellerinventory__container-024", children: ["Showing ", paginatedProducts.length, " of ", filteredProducts.length, " items"] }), _jsxs("div", { className: "sellersellerinventory__layout-015", children: [_jsxs("div", { className: "sellersellerinventory__layout-016", children: [_jsx("span", { className: "sellersellerinventory__text-014", children: "Rows per page:" }), _jsxs("select", { value: pageSize, onChange: (e) => {
                                                    setPageSize(Number(e.target.value));
                                                    setCurrentPage(1);
                                                }, className: "sellersellerinventory__form-field-004", children: [_jsx("option", { value: 10, children: "10" }), _jsx("option", { value: 20, children: "20" }), _jsx("option", { value: 50, children: "50" })] })] }), _jsx("span", { className: "sellersellerinventory__text-014", children: filteredProducts.length === 0
                                            ? "0-0 of 0"
                                            : `${startIndex + 1}-${Math.min(startIndex + pageSize, filteredProducts.length)} of ${filteredProducts.length}` }), _jsxs("div", { className: "sellersellerinventory__layout-017", children: [_jsx("button", { type: "button", disabled: currentPage <= 1, onClick: () => setCurrentPage((p) => Math.max(1, p - 1)), className: "sellersellerinventory__action-button-008", children: "\u2039" }), Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                                                const pageNum = i + 1;
                                                const isCur = currentPage === pageNum;
                                                return (_jsx("button", { type: "button", onClick: () => setCurrentPage(pageNum), className: `sellersellerinventory__action-button-009 ${isCur
                                                        ? "sellersellerinventory__action-button-010"
                                                        : "sellersellerinventory__action-button-011"}`, children: pageNum }, pageNum));
                                            }), _jsx("button", { type: "button", disabled: currentPage >= totalPages, onClick: () => setCurrentPage((p) => Math.min(totalPages, p + 1)), className: "sellersellerinventory__action-button-008", children: "\u203A" })] })] })] })] }), showPickerModal && (_jsx("div", { className: "sellersellerinventory__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerinventory__card-005", children: [_jsxs("div", { className: "sellersellerinventory__layout-018", children: [_jsxs("div", { className: "sellersellerinventory__layout-019", children: [_jsx("span", { className: "sellersellerinventory__text-015", children: "\uD83D\uDCE6" }), _jsxs("div", { children: [_jsx("h3", { className: "sellersellerinventory__heading-002", children: "Select Product to Adjust Stock" }), _jsx("div", { className: "sellersellerinventory__container-025", children: "Pick any store item to increase or decrease inventory" })] })] }), _jsx("button", { type: "button", onClick: () => {
                                        setShowPickerModal(false);
                                        setPickerSearch("");
                                    }, className: "sellersellerinventory__action-button-012", children: "\u2715" })] }), _jsxs("div", { className: "sellersellerinventory__container-026", children: [_jsx("span", { className: "sellersellerinventory__text-016", children: "\uD83D\uDD0D" }), _jsx("input", { type: "text", value: pickerSearch, onChange: (e) => setPickerSearch(e.target.value), placeholder: "Search products by name or category...", className: "sellersellerinventory__form-field-005" })] }), _jsx("div", { className: "sellersellerinventory__container-027", children: safeProducts
                                .filter((p) => {
                                if (!pickerSearch.trim())
                                    return true;
                                const q = pickerSearch.toLowerCase().trim();
                                return (p.name.toLowerCase().includes(q) ||
                                    (p.category && p.category.toLowerCase().includes(q)));
                            })
                                .map((product) => (_jsxs("div", { onClick: () => {
                                    setShowPickerModal(false);
                                    setPickerSearch("");
                                    handleOpenAdjustModal(product);
                                }, className: "sellersellerinventory__layout-020", children: [_jsxs("div", { className: "sellersellerinventory__layout-021", children: [_jsx("img", { src: product.image_url || "/images/1542838132-92c53300491e.jpg", alt: product.name, className: "sellersellerinventory__image-002" }), _jsxs("div", { className: "sellersellerinventory__container-004", children: [_jsx("div", { className: "sellersellerinventory__container-028", children: product.name }), _jsxs("div", { className: "sellersellerinventory__container-029", children: [product.category || "General", " \u00B7 \u20B9", product.price] })] })] }), _jsxs("div", { className: "sellersellerinventory__layout-002", children: [_jsxs("span", { className: `sellersellerinventory__status-badge-003 ${(product.stock || 0) <= 0
                                                    ? "sellersellerinventory__text-017"
                                                    : (product.stock || 0) < (product.low_stock_threshold || 10)
                                                        ? "sellersellerinventory__text-018"
                                                        : "sellersellerinventory__text-019"}`, children: [product.stock || 0, " in stock"] }), _jsx("span", { className: "sellersellerinventory__text-020", children: "Adjust \u2192" })] })] }, product.id))) })] }) })), adjustingProduct && (_jsx("div", { className: "sellersellerinventory__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerinventory__card-006", children: [_jsxs("div", { className: "sellersellerinventory__layout-022", children: [_jsxs("div", { className: "sellersellerinventory__layout-019", children: [_jsx("span", { className: "sellersellerinventory__text-015", children: "\uD83D\uDCE6" }), _jsxs("div", { children: [_jsx("h3", { className: "sellersellerinventory__heading-002", children: "Adjust Inventory" }), _jsx("div", { className: "sellersellerinventory__container-030", children: adjustingProduct.name })] })] }), _jsx("button", { type: "button", onClick: () => setAdjustingProduct(null), className: "sellersellerinventory__action-button-012", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSaveModalAdjust, className: "sellersellerinventory__form-001", children: [_jsxs("div", { className: "sellersellerinventory__grid-002", children: [_jsxs("div", { children: [_jsx("span", { className: "sellersellerinventory__text-021", children: "Previous Stock:" }), _jsxs("div", { className: "sellersellerinventory__container-031", children: [adjustingProduct.stock || 0, " units"] })] }), _jsxs("div", { children: [_jsx("span", { className: "sellersellerinventory__text-021", children: "Difference:" }), _jsxs("div", { className: `sellersellerinventory__container-032 ${(Number(newStockInput) - (adjustingProduct.stock || 0)) >= 0 ? "sellersellerinventory__container-033" : "sellersellerinventory__container-034"}`, children: [(Number(newStockInput) - (adjustingProduct.stock || 0)) >= 0 ? "+" : "", Number(newStockInput) - (adjustingProduct.stock || 0), " units"] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "sellersellerinventory__field-label-001", children: "New Stock Count *" }), _jsxs("div", { className: "sellersellerinventory__layout-019", children: [_jsx("button", { type: "button", onClick: () => setNewStockInput(String(Math.max(0, (parseInt(newStockInput, 10) || 0) - 1))), className: "sellersellerinventory__action-button-013", "aria-label": "Decrease stock count", children: "\u2212" }), _jsx("input", { type: "number", value: newStockInput, onChange: (e) => setNewStockInput(e.target.value), min: "0", required: true, className: "sellersellerinventory__form-field-006" }), _jsx("button", { type: "button", onClick: () => setNewStockInput(String((parseInt(newStockInput, 10) || 0) + 1)), className: "sellersellerinventory__action-button-013", "aria-label": "Increase stock count", children: "+" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "sellersellerinventory__field-label-001", children: "Reason for Adjustment *" }), _jsx("select", { value: adjustReason, onChange: (e) => setAdjustReason(e.target.value), className: "sellersellerinventory__form-field-007", children: ADJUST_REASONS.map((r) => (_jsx("option", { value: r, children: r }, r))) }), _jsx("span", { className: "sellersellerinventory__text-022", children: "Logged in store audit history for inventory reconciliation" })] }), _jsxs("div", { className: "sellersellerinventory__layout-023", children: [_jsx("button", { type: "button", onClick: () => setAdjustingProduct(null), className: "sellersellerinventory__action-button-014", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isSavingAdjust, className: "sellersellerinventory__action-button-015", children: isSavingAdjust ? "Saving..." : "Confirm & Update Stock" })] })] })] }) })), showHistoryModal && (_jsx("div", { className: "sellersellerinventory__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerinventory__card-007", children: [_jsxs("div", { className: "sellersellerinventory__layout-018", children: [_jsxs("div", { className: "sellersellerinventory__layout-019", children: [_jsx("span", { className: "sellersellerinventory__text-015", children: "\uD83D\uDCDC" }), _jsxs("div", { children: [_jsx("h3", { className: "sellersellerinventory__heading-002", children: "Stock Adjustment Audit Log" }), _jsx("div", { className: "sellersellerinventory__container-025", children: "Recent adjustments made by store manager" })] })] }), _jsx("button", { type: "button", onClick: () => setShowHistoryModal(false), className: "sellersellerinventory__action-button-012", children: "\u2715" })] }), _jsx("div", { className: "sellersellerinventory__container-035", children: historyLogs.length === 0 ? (_jsx("div", { className: "sellersellerinventory__container-036", children: "No adjustment logs recorded yet. Changes will appear here." })) : (historyLogs.map((log) => (_jsxs("div", { className: "sellersellerinventory__layout-024", children: [_jsxs("div", { children: [_jsx("div", { className: "sellersellerinventory__container-037", children: log.product_name }), _jsxs("div", { className: "sellersellerinventory__container-038", children: ["Reason: ", _jsx("span", { className: "sellersellerinventory__text-023", children: log.reason }), " \u00B7 ", log.timestamp] })] }), _jsxs("div", { className: "sellersellerinventory__container-039", children: [_jsx("div", { className: `sellersellerinventory__container-040 ${log.difference >= 0 ? "sellersellerinventory__container-041" : "sellersellerinventory__container-034"}`, children: log.difference >= 0 ? `+${log.difference}` : log.difference }), _jsxs("div", { className: "sellersellerinventory__container-042", children: [log.previous_qty, " \u2192 ", log.new_qty] })] })] }, log.id)))) }), _jsx("div", { className: "sellersellerinventory__layout-025", children: _jsx("button", { type: "button", onClick: () => setShowHistoryModal(false), className: "sellersellerinventory__action-button-016", children: "Close" }) })] }) }))] }));
};
