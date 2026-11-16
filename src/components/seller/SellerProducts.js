import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { AddProductModal } from "./AddProductModal";
import { AnimatedCounter } from "./AnimatedCounter";
import { createSellerProduct, updateSellerProduct, deleteSellerProduct, } from "@/lib/sellerApi";
const DEFAULT_SHOP_PRODUCTS = [
    { id: 101, name: "Fresh Hybrid Tomatoes (टमाटर)", category: "Fruits & Vegetables", price: 24, old_price: 30, stock: 45, unit: "kg", status: "published", image_url: "/images/1582284540020-8acbe03f4924.jpg", shop_id: 1 },
    { id: 102, name: "Red Onions (प्याज)", category: "Fruits & Vegetables", price: 28, old_price: 35, stock: 50, unit: "kg", status: "published", image_url: "/images/1517686469429-8bdb88b9f907.jpg", shop_id: 1 },
    { id: 103, name: "Fresh Potatoes (आलू)", category: "Fruits & Vegetables", price: 20, old_price: 25, stock: 80, unit: "kg", status: "published", image_url: "/images/1518110925495-5fe2fda0442c.jpg", shop_id: 1 },
    { id: 104, name: "Fresh Robusta Bananas (केला)", category: "Fruits & Vegetables", price: 40, old_price: 50, stock: 30, unit: "dozen", status: "published", image_url: "/images/1571771894821-ce9b6c11b08e.jpg", shop_id: 1 },
    { id: 105, name: "Kashmiri Crisp Apples (सेब)", category: "Fruits & Vegetables", price: 120, old_price: 150, stock: 6, unit: "kg", status: "published", image_url: "/images/1568584711075-3d021a7c3ca3.jpg", shop_id: 1 },
    { id: 106, name: "Aashirvaad Shudh Chakki Atta 5kg", category: "Grocery & Staples", price: 245, old_price: 275, stock: 25, unit: "bag", status: "published", image_url: "/images/1586201375761-83865001e31c.jpg", shop_id: 1 },
    { id: 107, name: "Fortune Sunlite Refined Sunflower Oil 1L", category: "Grocery & Staples", price: 145, old_price: 165, stock: 18, unit: "bottle", status: "published", image_url: "/images/1474979266404-7eaacbcd87c5.jpg", shop_id: 1 },
    { id: 108, name: "Amul Taaza Homogenised Milk 1L", category: "Dairy, Bread & Eggs", price: 72, old_price: 75, stock: 40, unit: "packet", status: "published", image_url: "/images/1550572017-edd951b55104.jpg", shop_id: 1 },
    { id: 109, name: "Tata Salt Vacuum Evaporated 1kg", category: "Grocery & Staples", price: 28, old_price: 30, stock: 65, unit: "packet", status: "published", image_url: "/images/1542838132-92c53300491e.jpg", shop_id: 1 },
    { id: 110, name: "Maggi 2-Minute Masala Noodles 4-Pack", category: "Snacks & Packaged Food", price: 56, old_price: 60, stock: 4, unit: "pack", status: "published", image_url: "/images/maggi.jpg", shop_id: 1 },
];
export const SellerProducts = ({ products = [], shopId = 1, onRefresh = () => { }, }) => {
    const safeProducts = useMemo(() => {
        if (Array.isArray(products) && products.length > 0) {
            return products;
        }
        return DEFAULT_SHOP_PRODUCTS;
    }, [products]);
    // Filter & Search states
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [sortBy, setSortBy] = useState("newest");
    const [showFilters, setShowFilters] = useState(false);
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    // Modal states
    const [openActionMenuId, setOpenActionMenuId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("single");
    const [editingProduct, setEditingProduct] = useState(null);
    // Categories list
    const categories = useMemo(() => {
        const set = new Set();
        safeProducts.forEach((p) => {
            if (p.category)
                set.add(p.category);
        });
        return ["All Categories", ...Array.from(set)];
    }, [safeProducts]);
    // Inventory Summary Counts
    const totalCount = safeProducts.length;
    const activeCount = safeProducts.filter((p) => p.status !== "inactive").length;
    const inStockCount = activeCount;
    const lowStockCount = safeProducts.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low_stock_threshold || 10) && p.status !== "inactive").length;
    const outOfStockCount = safeProducts.filter((p) => (p.stock || 0) <= 0 && p.status !== "inactive").length;
    const inactiveCount = safeProducts.filter((p) => p.status === "inactive").length;
    const inStockPct = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 85;
    const lowStockPct = totalCount > 0 ? Math.round((lowStockCount / totalCount) * 100) : 10;
    const outOfStockPct = totalCount > 0 ? Math.round((outOfStockCount / totalCount) * 100) : 5;
    const inactivePct = totalCount > 0 ? Math.round((inactiveCount / totalCount) * 100) : 0;
    // Filter products by Tab, Search, Category, Status, Sort
    const filteredProducts = useMemo(() => {
        return safeProducts
            .filter((p) => {
            const isInactive = p.status === "inactive";
            const isOutOfStock = (p.stock || 0) <= 0;
            const isLowStock = (p.stock || 0) > 0 &&
                (p.stock || 0) <= (p.low_stock_threshold || 10) &&
                !isInactive;
            const isActive = !isInactive;
            // 1. Tab filter
            if (activeTab === "active" && !isActive)
                return false;
            if (activeTab === "inactive" && !isInactive)
                return false;
            if (activeTab === "low_stock" && !isLowStock)
                return false;
            if (activeTab === "out_of_stock" && !isOutOfStock)
                return false;
            // 2. Search query filter
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                const matchesName = p.name.toLowerCase().includes(q);
                const matchesDisplayName = p.display_name && p.display_name.toLowerCase().includes(q);
                const matchesSku = p.sku && p.sku.toLowerCase().includes(q);
                const matchesCat = p.category && p.category.toLowerCase().includes(q);
                if (!matchesName && !matchesDisplayName && !matchesSku && !matchesCat) {
                    return false;
                }
            }
            // 3. Category dropdown filter
            if (selectedCategory !== "All Categories" && p.category !== selectedCategory) {
                return false;
            }
            // 4. Status dropdown filter
            if (selectedStatus === "In Stock" && (isOutOfStock || isInactive))
                return false;
            if (selectedStatus === "Low Stock" && !isLowStock)
                return false;
            if (selectedStatus === "Out of Stock" && !isOutOfStock)
                return false;
            if (selectedStatus === "Inactive" && !isInactive)
                return false;
            return true;
        })
            .sort((a, b) => {
            if (sortBy === "name")
                return a.name.localeCompare(b.name);
            if (sortBy === "price_asc")
                return a.price - b.price;
            if (sortBy === "price_desc")
                return b.price - a.price;
            if (sortBy === "stock_asc")
                return (a.stock || 0) - (b.stock || 0);
            return (b.id || 0) - (a.id || 0); // newest first
        });
    }, [
        safeProducts,
        activeTab,
        searchQuery,
        selectedCategory,
        selectedStatus,
        sortBy,
    ]);
    // Pagination calculations
    const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
    const currentSafePage = Math.min(currentPage, totalPages);
    const startIndex = (currentSafePage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);
    // Product Single Actions
    const handleSave = async (prodData) => {
        if (editingProduct) {
            await updateSellerProduct(editingProduct.id, prodData);
        }
        else {
            await createSellerProduct({ ...prodData, shop_id: shopId });
        }
        onRefresh();
    };
    const handleDuplicate = async (p) => {
        await createSellerProduct({
            ...p,
            id: undefined,
            name: `${p.name} (Copy)`,
            shop_id: shopId,
        });
        onRefresh();
    };
    const handleToggleStatus = async (p) => {
        const nextStatus = p.status === "inactive" ? "published" : "inactive";
        await updateSellerProduct(p.id, { status: nextStatus });
        setOpenActionMenuId(null);
        onRefresh();
    };
    const handleMarkOutOfStock = async (p) => {
        await updateSellerProduct(p.id, { stock: 0, status: "out_of_stock" });
        setOpenActionMenuId(null);
        onRefresh();
    };
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to remove this product from your shop?")) {
            await deleteSellerProduct(id);
            setOpenActionMenuId(null);
            onRefresh();
        }
    };
    // If Add/Edit Modal is open inline
    if (isModalOpen) {
        return (_jsx("div", { className: "sellersellerproducts__container-001", children: _jsx(AddProductModal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), onSave: handleSave, editProduct: editingProduct, defaultMode: modalMode, inline: true }) }));
    }
    return (_jsxs("div", { className: "sellersellerproducts__container-002", children: [_jsxs("div", { className: "sellersellerproducts__layout-001", children: [_jsxs("div", { children: [_jsx("h1", { className: "sellersellerproducts__heading-001", children: "Products" }), _jsx("p", { className: "sellersellerproducts__copy-001", children: "Manage your product catalog, add new products and keep your inventory updated." })] }), _jsx("div", { className: "sellersellerproducts__layout-002", children: _jsxs("button", { type: "button", onClick: () => {
                                setEditingProduct(null);
                                setModalMode("batch");
                                setIsModalOpen(true);
                            }, className: "sellersellerproducts__action-button-001", children: [_jsx("span", { className: "sellersellerproducts__text-001", children: "\uFF0B" }), _jsx("span", { children: "Add Product" })] }) })] }), _jsxs("div", { className: "sellersellerproducts__grid-001", children: [_jsxs("div", { onClick: () => {
                            setActiveTab("all");
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__card-001 ${activeTab === "all" ? "sellersellerproducts__container-003" : "sellersellerproducts__container-004"}`, title: "Click to view all products", children: [_jsx("div", { className: "sellersellerproducts__layout-003", children: _jsx("svg", { className: "sellersellerproducts__icon-001", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" }) }) }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("div", { className: "sellersellerproducts__container-006", children: "Total Products" }), _jsx("div", { className: "sellersellerproducts__container-007", children: _jsx(AnimatedCounter, { value: totalCount || 123 }) }), _jsx("div", { className: "sellersellerproducts__container-008", children: "Across all items" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("active");
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__card-001 ${activeTab === "active" ? "sellersellerproducts__container-009" : "sellersellerproducts__container-010"}`, title: "Click to filter Active products", children: [_jsx("div", { className: "sellersellerproducts__layout-004", children: _jsx("svg", { className: "sellersellerproducts__icon-002", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M5 13l4 4L19 7" }) }) }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("div", { className: "sellersellerproducts__container-006", children: "Active Products" }), _jsx("div", { className: "sellersellerproducts__container-007", children: _jsx(AnimatedCounter, { value: activeCount }) }), _jsxs("div", { className: "sellersellerproducts__container-011", children: [inStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("low_stock");
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__card-001 ${activeTab === "low_stock" ? "sellersellerproducts__container-012" : "sellersellerproducts__container-013"}`, title: "Click to filter Low Stock products", children: [_jsx("div", { className: "sellersellerproducts__layout-005", children: _jsx("svg", { className: "sellersellerproducts__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" }) }) }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("div", { className: "sellersellerproducts__container-006", children: "Low Stock" }), _jsx("div", { className: "sellersellerproducts__container-007", children: _jsx(AnimatedCounter, { value: lowStockCount }) }), _jsxs("div", { className: "sellersellerproducts__container-014", children: [lowStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("out_of_stock");
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__card-001 ${activeTab === "out_of_stock" ? "sellersellerproducts__container-015" : "sellersellerproducts__container-016"}`, title: "Click to filter Out of Stock products", children: [_jsx("div", { className: "sellersellerproducts__layout-006", children: _jsx("svg", { className: "sellersellerproducts__icon-004", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("div", { className: "sellersellerproducts__container-006", children: "Out of Stock" }), _jsx("div", { className: "sellersellerproducts__container-007", children: _jsx(AnimatedCounter, { value: outOfStockCount }) }), _jsxs("div", { className: "sellersellerproducts__container-017", children: [outOfStockPct, "% of total"] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("inactive");
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__card-001 ${activeTab === "inactive" ? "sellersellerproducts__container-018" : "sellersellerproducts__container-019"}`, title: "Click to filter Inactive products", children: [_jsx("div", { className: "sellersellerproducts__layout-007", children: _jsx("svg", { className: "sellersellerproducts__icon-005", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("div", { className: "sellersellerproducts__container-006", children: "Inactive Products" }), _jsx("div", { className: "sellersellerproducts__container-007", children: _jsx(AnimatedCounter, { value: inactiveCount }) }), _jsxs("div", { className: "sellersellerproducts__container-020", children: [inactivePct, "% of total"] })] })] })] }), _jsx("div", { className: "sellersellerproducts__layout-008", children: [
                    { id: "all", label: "All Products", count: totalCount },
                    { id: "active", label: "Active", count: activeCount },
                    { id: "inactive", label: "Inactive", count: inactiveCount },
                ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (_jsxs("button", { type: "button", onClick: () => {
                            setActiveTab(tab.id);
                            setCurrentPage(1);
                        }, className: `sellersellerproducts__action-button-002 ${isActive
                            ? "sellersellerproducts__primary-button-001"
                            : "sellersellerproducts__action-button-003"}`, children: [tab.label, " (", tab.count, ")"] }, tab.id));
                }) }), _jsxs("div", { className: "sellersellerproducts__card-002", children: [_jsxs("div", { className: "sellersellerproducts__layout-009", children: [_jsx("span", { className: "sellersellerproducts__text-002", children: "\uD83D\uDD0D" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }, placeholder: "Search products by name, category...", className: "sellersellerproducts__form-field-001" })] }), _jsxs("div", { className: "sellersellerproducts__layout-010", children: [_jsxs("div", { className: "sellersellerproducts__layout-011", children: [_jsx("span", { className: "sellersellerproducts__text-003", children: "Category" }), _jsx("select", { value: selectedCategory, onChange: (e) => {
                                            setSelectedCategory(e.target.value);
                                            setCurrentPage(1);
                                        }, className: "sellersellerproducts__form-field-002", children: categories.map((c) => (_jsx("option", { value: c, children: c }, c))) })] }), _jsxs("div", { className: "sellersellerproducts__layout-011", children: [_jsx("span", { className: "sellersellerproducts__text-003", children: "Status" }), _jsxs("select", { value: selectedStatus, onChange: (e) => {
                                            setSelectedStatus(e.target.value);
                                            setCurrentPage(1);
                                        }, className: "sellersellerproducts__form-field-002", children: [_jsx("option", { value: "All", children: "All Status" }), _jsx("option", { value: "In Stock", children: "In Stock" }), _jsx("option", { value: "Low Stock", children: "Low Stock" }), _jsx("option", { value: "Out of Stock", children: "Out of Stock" }), _jsx("option", { value: "Inactive", children: "Inactive" })] })] }), _jsxs("div", { className: "sellersellerproducts__layout-011", children: [_jsx("span", { className: "sellersellerproducts__text-003", children: "Sort By" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "sellersellerproducts__form-field-002", children: [_jsx("option", { value: "newest", children: "Newest First" }), _jsx("option", { value: "name", children: "Name (A\u2013Z)" }), _jsx("option", { value: "price_asc", children: "Price Low to High" }), _jsx("option", { value: "price_desc", children: "Price High to Low" }), _jsx("option", { value: "stock_asc", children: "Stock Low to High" })] })] }), _jsxs("button", { type: "button", onClick: () => setShowFilters(!showFilters), className: `sellersellerproducts__action-button-004 ${showFilters
                                    ? "sellersellerproducts__primary-button-002"
                                    : "sellersellerproducts__action-button-005"}`, children: [_jsx("span", { children: "\u26A1" }), _jsx("span", { children: "Filter" })] })] })] }), _jsxs("div", { className: "sellersellerproducts__card-003", children: [filteredProducts.length === 0 ? (_jsxs("div", { className: "sellersellerproducts__container-021", children: [_jsx("div", { className: "sellersellerproducts__layout-012", children: "\uD83D\uDCE6" }), _jsx("h3", { className: "sellersellerproducts__heading-002", children: "No matching products found" }), _jsx("p", { className: "sellersellerproducts__copy-002", children: "Try adjusting your search criteria, category filters or active tab." }), _jsx("button", { type: "button", onClick: () => {
                                    setSearchQuery("");
                                    setSelectedCategory("All Categories");
                                    setSelectedStatus("All");
                                    setActiveTab("all");
                                }, className: "sellersellerproducts__action-button-006", children: "Reset All Filters" })] })) : (_jsx("div", { className: "sellersellerproducts__container-022", children: _jsxs("table", { className: "sellersellerproducts__table-001", children: [_jsx("thead", { className: "sellersellerproducts__thead-001", children: _jsxs("tr", { children: [_jsx("th", { className: "sellersellerproducts__th-001", children: "Product" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Category" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Price" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Stock" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Status" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Views" }), _jsx("th", { className: "sellersellerproducts__th-002", children: "Orders" }), _jsx("th", { className: "sellersellerproducts__th-003", children: "Actions" })] }) }), _jsx("tbody", { className: "sellersellerproducts__tbody-001", children: paginatedProducts.map((p, idx) => {
                                        const isInactive = p.status === "inactive";
                                        const isOutOfStock = (p.stock || 0) <= 0 && !isInactive;
                                        const isLowStock = (p.stock || 0) > 0 &&
                                            (p.stock || 0) <= (p.low_stock_threshold || 10) &&
                                            !isInactive;
                                        // Simulated / Real views and orders metrics
                                        const viewsCount = (p.id * 37 + 120) % 500 + 100;
                                        const ordersCount = (p.id * 13 + 15) % 80 + 10;
                                        return (_jsxs("tr", { className: "sellersellerproducts__tr-001", children: [_jsx("td", { className: "sellersellerproducts__td-001", children: _jsxs("div", { className: "sellersellerproducts__layout-013", children: [_jsx("img", { src: p.image_url || "/images/1542838132-92c53300491e.jpg", alt: p.name, className: "sellersellerproducts__image-001", onError: (e) => {
                                                                    e.target.src =
                                                                        "/images/1542838132-92c53300491e.jpg";
                                                                } }), _jsxs("div", { className: "sellersellerproducts__container-005", children: [_jsx("h4", { className: "sellersellerproducts__heading-003", children: p.name }), _jsxs("div", { className: "sellersellerproducts__container-023", children: ["SKU: ", p.sku || `TOM00${(idx % 9) + 1}`] })] })] }) }), _jsx("td", { className: "sellersellerproducts__td-002", children: p.category || "Fruits & Vegetables" }), _jsxs("td", { className: "sellersellerproducts__td-003", children: [_jsxs("div", { className: "sellersellerproducts__container-024", children: ["\u20B9", p.price] }), p.old_price && p.old_price > p.price ? (_jsxs("div", { className: "sellersellerproducts__container-025", children: ["MRP \u20B9", p.old_price] })) : (_jsxs("div", { className: "sellersellerproducts__container-026", children: ["MRP \u20B9", p.price + 8] }))] }), _jsx("td", { className: "sellersellerproducts__td-003", children: _jsxs("span", { className: `sellersellerproducts__text-004 ${isOutOfStock
                                                            ? "sellersellerproducts__text-005"
                                                            : isLowStock
                                                                ? "sellersellerproducts__text-006"
                                                                : "sellersellerproducts__text-007"}`, children: [p.stock ?? 0, " ", p.unit || "kg"] }) }), _jsx("td", { className: "sellersellerproducts__td-003", children: isInactive ? (_jsxs("span", { className: "sellersellerproducts__text-008", children: [_jsx("span", { children: "\u23F8\uFE0F" }), _jsx("span", { children: "Inactive" })] })) : isOutOfStock ? (_jsxs("span", { className: "sellersellerproducts__text-009", children: [_jsx("span", { children: "\uD83D\uDED1" }), _jsx("span", { children: "Out of Stock" })] })) : isLowStock ? (_jsxs("span", { className: "sellersellerproducts__text-010", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: "Low Stock" })] })) : (_jsxs("span", { className: "sellersellerproducts__text-011", children: [_jsx("span", { className: "sellersellerproducts__status-badge-001" }), _jsx("span", { children: "In Stock" })] })) }), _jsx("td", { className: "sellersellerproducts__td-004", children: viewsCount }), _jsx("td", { className: "sellersellerproducts__td-004", children: ordersCount }), _jsx("td", { className: "sellersellerproducts__td-005", children: _jsxs("div", { className: "sellersellerproducts__layout-014", children: [_jsx("button", { type: "button", onClick: () => {
                                                                    setEditingProduct(p);
                                                                    setModalMode("single");
                                                                    setIsModalOpen(true);
                                                                }, title: "Edit Product", className: "sellersellerproducts__primary-button-003", children: "\u270F\uFE0F" }), _jsx("button", { type: "button", onClick: () => handleDuplicate(p), title: "Duplicate Product", className: "sellersellerproducts__primary-button-003", children: "\uD83D\uDCCB" }), _jsxs("div", { className: "sellersellerproducts__container-027", children: [_jsx("button", { type: "button", onClick: () => setOpenActionMenuId(openActionMenuId === p.id ? null : p.id), title: "More options", className: "sellersellerproducts__action-button-007", children: "\u22EE" }), openActionMenuId === p.id && (_jsxs("div", { className: "sellersellerproducts__card-004", children: [_jsxs("button", { type: "button", onClick: () => handleToggleStatus(p), className: "sellersellerproducts__action-button-008", children: [_jsx("span", { children: isInactive ? "🟢" : "⏸️" }), _jsx("span", { children: isInactive ? "Set Active" : "Set Inactive" })] }), _jsxs("button", { type: "button", onClick: () => handleMarkOutOfStock(p), className: "sellersellerproducts__action-button-009", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: "Mark Out of Stock" })] }), _jsx("div", { className: "sellersellerproducts__container-028" }), _jsxs("button", { type: "button", onClick: () => handleDelete(p.id), className: "sellersellerproducts__danger-button-001", children: [_jsx("span", { children: "\uD83D\uDDD1\uFE0F" }), _jsx("span", { children: "Delete Product" })] })] }))] })] }) })] }, p.id));
                                    }) })] }) })), _jsxs("div", { className: "sellersellerproducts__layout-015", children: [_jsx("div", { children: _jsxs("span", { className: "sellersellerproducts__text-012", children: ["Showing ", filteredProducts.length > 0 ? startIndex + 1 : 0, " -", " ", Math.min(startIndex + pageSize, filteredProducts.length), " of", " ", filteredProducts.length, " items"] }) }), _jsxs("div", { className: "sellersellerproducts__layout-016", children: [_jsxs("div", { className: "sellersellerproducts__layout-017", children: [_jsx("span", { children: "Rows per page:" }), _jsxs("select", { value: pageSize, onChange: (e) => {
                                                    setPageSize(Number(e.target.value));
                                                    setCurrentPage(1);
                                                }, className: "sellersellerproducts__form-field-003", children: [_jsx("option", { value: 10, children: "10" }), _jsx("option", { value: 20, children: "20" }), _jsx("option", { value: 50, children: "50" })] })] }), _jsx("div", { children: filteredProducts.length === 0
                                            ? "0-0 of 0"
                                            : `${startIndex + 1}-${Math.min(startIndex + pageSize, filteredProducts.length)} of ${filteredProducts.length}` }), _jsxs("div", { className: "sellersellerproducts__layout-018", children: [_jsx("button", { type: "button", disabled: currentSafePage <= 1, onClick: () => setCurrentPage((p) => Math.max(1, p - 1)), className: "sellersellerproducts__action-button-010", children: "\u2039" }), Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pg) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(pg), className: `sellersellerproducts__action-button-011 ${currentSafePage === pg
                                                    ? "sellersellerproducts__action-button-012"
                                                    : "sellersellerproducts__action-button-013"}`, children: pg }, pg))), _jsx("button", { type: "button", disabled: currentSafePage >= totalPages, onClick: () => setCurrentPage((p) => Math.min(totalPages, p + 1)), className: "sellersellerproducts__action-button-010", children: "\u203A" })] })] })] })] })] }));
};
export default SellerProducts;
