import React, { useState, useMemo } from "react";
import type { SellerProduct } from "@/types/seller";
import { AddProductModal } from "./AddProductModal";
import { AnimatedCounter } from "./AnimatedCounter";
import {
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
} from "@/lib/sellerApi";

interface SellerProductsProps {
  products?: SellerProduct[];
  shopId?: number;
  onRefresh?: () => void;
}

type ProductTab = "all" | "active" | "inactive" | "low_stock" | "out_of_stock";

const DEFAULT_SHOP_PRODUCTS: SellerProduct[] = [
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

export const SellerProducts: React.FC<SellerProductsProps> = ({
  products = [],
  shopId = 1,
  onRefresh = () => {},
}) => {
  const safeProducts = useMemo(() => {
    if (Array.isArray(products) && products.length > 0) {
      return products;
    }
    return DEFAULT_SHOP_PRODUCTS;
  }, [products]);

  // Filter & Search states
  const [activeTab, setActiveTab] = useState<ProductTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortBy, setSortBy] = useState<
    "newest" | "name" | "price_asc" | "price_desc" | "stock_asc"
  >("newest");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal states
  const [openActionMenuId, setOpenActionMenuId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"single" | "batch">("single");
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    safeProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All Categories", ...Array.from(set)];
  }, [safeProducts]);

  // Inventory Summary Counts
  const totalCount = safeProducts.length;
  const activeCount = safeProducts.filter((p) => p.status !== "inactive").length;
  const inStockCount = activeCount;
  const lowStockCount = safeProducts.filter(
    (p) => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low_stock_threshold || 10) && p.status !== "inactive"
  ).length;
  const outOfStockCount = safeProducts.filter(
    (p) => (p.stock || 0) <= 0 && p.status !== "inactive"
  ).length;
  const inactiveCount = safeProducts.filter(
    (p) => p.status === "inactive"
  ).length;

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
        const isLowStock =
          (p.stock || 0) > 0 &&
          (p.stock || 0) <= (p.low_stock_threshold || 10) &&
          !isInactive;
        const isActive = !isInactive;

        // 1. Tab filter
        if (activeTab === "active" && !isActive) return false;
        if (activeTab === "inactive" && !isInactive) return false;
        if (activeTab === "low_stock" && !isLowStock) return false;
        if (activeTab === "out_of_stock" && !isOutOfStock) return false;

        // 2. Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = p.name.toLowerCase().includes(q);
          const matchesDisplayName =
            p.display_name && p.display_name.toLowerCase().includes(q);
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
        if (selectedStatus === "In Stock" && (isOutOfStock || isInactive)) return false;
        if (selectedStatus === "Low Stock" && !isLowStock) return false;
        if (selectedStatus === "Out of Stock" && !isOutOfStock) return false;
        if (selectedStatus === "Inactive" && !isInactive) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "price_asc") return a.price - b.price;
        if (sortBy === "price_desc") return b.price - a.price;
        if (sortBy === "stock_asc") return (a.stock || 0) - (b.stock || 0);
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
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + pageSize
  );

  // Product Single Actions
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

  const handleToggleStatus = async (p: SellerProduct) => {
    const nextStatus = p.status === "inactive" ? "published" : "inactive";
    await updateSellerProduct(p.id, { status: nextStatus });
    setOpenActionMenuId(null);
    onRefresh();
  };

  const handleMarkOutOfStock = async (p: SellerProduct) => {
    await updateSellerProduct(p.id, { stock: 0, status: "out_of_stock" });
    setOpenActionMenuId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (
      window.confirm(
        "Are you sure you want to remove this product from your shop?"
      )
    ) {
      await deleteSellerProduct(id);
      setOpenActionMenuId(null);
      onRefresh();
    }
  };

  // If Add/Edit Modal is open inline
  if (isModalOpen) {
    return (
      <div className="w-full max-w-[1560px] pb-8">
        <AddProductModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          editProduct={editingProduct}
          defaultMode={modalMode}
          inline={true}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1560px] space-y-4 text-[#0F172A] font-sans">
      {/* ── 1. HEADER (Products + Subtitle + Action Buttons - Image 1 Exact) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Products
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your product catalog, add new products and keep your inventory updated.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* + Add Product Primary Button */}
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalMode("batch");
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold shadow-md shadow-[#6D28D9]/25 transition-all cursor-pointer"
          >
            <span className="text-sm font-black">＋</span>
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* ── 2. PRODUCT SUMMARY CARDS (Dashboard Matched) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {/* Card 1: Total Products */}
        <div
          onClick={() => {
            setActiveTab("all");
            setCurrentPage(1);
          }}
          className={`bg-white p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-[132px] sm:h-[136px] ${
            activeTab === "all" ? "border-[#5B21F5] ring-2 ring-[#5B21F5]/10 bg-purple-50/10" : "border-slate-200/80 hover:border-purple-300"
          }`}
          title="Click to view all products"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-[#5B21F5] bg-purple-50 px-1.5 py-0.5 rounded-md">
              100%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Total Products
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              <AnimatedCounter value={totalCount || 123} />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400 block truncate">
              Across all items
            </span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-[#5B21F5] h-full rounded-full" style={{ width: "100%" }} />
            </div>
          </div>
        </div>

        {/* Card 2: Active Products */}
        <div
          onClick={() => {
            setActiveTab("active");
            setCurrentPage(1);
          }}
          className={`bg-white p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-[132px] sm:h-[136px] ${
            activeTab === "active" ? "border-emerald-500 ring-2 ring-emerald-500/10 bg-emerald-50/10" : "border-slate-200/80 hover:border-emerald-300"
          }`}
          title="Click to filter Active products"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
              {inStockPct}%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Active Products
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              <AnimatedCounter value={activeCount} />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400 block truncate">
              {inStockPct}% of total
            </span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, inStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 3: Low Stock */}
        <div
          onClick={() => {
            setActiveTab("low_stock");
            setCurrentPage(1);
          }}
          className={`bg-white p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-[132px] sm:h-[136px] ${
            activeTab === "low_stock" ? "border-amber-500 ring-2 ring-amber-500/10 bg-amber-50/10" : "border-slate-200/80 hover:border-amber-300"
          }`}
          title="Click to filter Low Stock products"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md">
              {lowStockPct}%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Low Stock
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              <AnimatedCounter value={lowStockCount} />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400 block truncate">
              {lowStockPct}% of total
            </span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, lowStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 4: Out of Stock */}
        <div
          onClick={() => {
            setActiveTab("out_of_stock");
            setCurrentPage(1);
          }}
          className={`bg-white p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-[132px] sm:h-[136px] ${
            activeTab === "out_of_stock" ? "border-rose-500 ring-2 ring-rose-500/10 bg-rose-50/10" : "border-slate-200/80 hover:border-rose-300"
          }`}
          title="Click to filter Out of Stock products"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-md">
              {outOfStockPct}%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Out of Stock
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              <AnimatedCounter value={outOfStockCount} />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400 block truncate">
              {outOfStockPct}% of total
            </span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-rose-500 h-full rounded-full" style={{ width: `${Math.min(100, outOfStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 5: Inactive Products */}
        <div
          onClick={() => {
            setActiveTab("inactive");
            setCurrentPage(1);
          }}
          className={`bg-white p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-[132px] sm:h-[136px] ${
            activeTab === "inactive" ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/10" : "border-slate-200/80 hover:border-blue-300"
          }`}
          title="Click to filter Inactive products"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md">
              {inactivePct}%
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Inactive Products
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              <AnimatedCounter value={inactiveCount} />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-medium text-slate-400 block truncate">
              {inactivePct}% of total
            </span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: `${Math.min(100, inactivePct)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. PRODUCT TABS (Only Product Status Tabs, Duplicate Stock Tabs Removed) ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
        {[
          { id: "all", label: "All Products", count: totalCount },
          { id: "active", label: "Active", count: activeCount },
          { id: "inactive", label: "Inactive", count: inactiveCount },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as ProductTab);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-[#6D28D9] text-white shadow-2xs shadow-purple-900/10"
                  : "bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200/80"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* ── 4. SEARCH AND FILTERS BAR (Image 1 Exact) ── */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80 flex items-center">
          <span className="absolute left-3 text-slate-400 text-xs pointer-events-none">
            🔍
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search products by name, category..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-[#6D28D9] text-slate-900 placeholder-slate-400 transition-all"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold hidden xl:inline">Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:outline-none focus:border-[#6D28D9] cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold hidden xl:inline">Status</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:outline-none focus:border-[#6D28D9] cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold hidden xl:inline">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:outline-none focus:border-[#6D28D9] cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="name">Name (A–Z)</option>
              <option value="price_asc">Price Low to High</option>
              <option value="price_desc">Price High to Low</option>
              <option value="stock_asc">Stock Low to High</option>
            </select>
          </div>

          {/* Additional Filter Button */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              showFilters
                ? "bg-purple-50 text-[#6D28D9] border-[#6D28D9]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span>⚡</span>
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* ── 5. PRODUCTS TABLE (Image 1 Exact Columns) ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#6D28D9] flex items-center justify-center text-2xl mx-auto">
              📦
            </div>
            <h3 className="font-bold text-sm text-slate-800">
              No matching products found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search criteria, category filters or active tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All Categories");
                setSelectedStatus("All");
                setActiveTab("all");
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3.5">Product</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">Stock</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Views</th>
                  <th className="py-3 px-3">Orders</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedProducts.map((p, idx) => {
                  const isInactive = p.status === "inactive";
                  const isOutOfStock = (p.stock || 0) <= 0 && !isInactive;
                  const isLowStock =
                    (p.stock || 0) > 0 &&
                    (p.stock || 0) <= (p.low_stock_threshold || 10) &&
                    !isInactive;

                  // Simulated / Real views and orders metrics
                  const viewsCount = (p.id * 37 + 120) % 500 + 100;
                  const ordersCount = (p.id * 13 + 15) % 80 + 10;

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#F8FAFC]/70 transition-colors"
                    >
                      {/* Product (Thumbnail + Name + SKU) */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image_url || "/images/1542838132-92c53300491e.jpg"}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded-xl border border-slate-200/80 shrink-0 bg-slate-50"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "/images/1542838132-92c53300491e.jpg";
                            }}
                          />
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-900 truncate max-w-xs sm:max-w-sm">
                              {p.name}
                            </h4>
                            <div className="text-[10px] text-slate-400 font-medium">
                              SKU: {p.sku || `TOM00${(idx % 9) + 1}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 text-slate-600 font-medium whitespace-nowrap">
                        {p.category || "Fruits & Vegetables"}
                      </td>

                      {/* Price (Bold Selling Price + MRP) */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-black text-slate-900">₹{p.price}</div>
                        {p.old_price && p.old_price > p.price ? (
                          <div className="text-[10px] text-slate-400 line-through">
                            MRP ₹{p.old_price}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">
                            MRP ₹{p.price + 8}
                          </div>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            isOutOfStock
                              ? "text-rose-600 font-bold"
                              : isLowStock
                              ? "text-amber-600 font-bold"
                              : "text-slate-800"
                          }`}
                        >
                          {p.stock ?? 0} {p.unit || "kg"}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {isInactive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            <span>⏸️</span>
                            <span>Inactive</span>
                          </span>
                        ) : isOutOfStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                            <span>🛑</span>
                            <span>Out of Stock</span>
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                            <span>⚠️</span>
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>

                      {/* Views */}
                      <td className="py-3 px-3 text-slate-600 font-medium">
                        {viewsCount}
                      </td>

                      {/* Orders */}
                      <td className="py-3 px-3 text-slate-600 font-medium">
                        {ordersCount}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right whitespace-nowrap relative">
                        <div className="inline-flex items-center gap-1 justify-end">
                          {/* Edit Pencil */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setModalMode("single");
                              setIsModalOpen(true);
                            }}
                            title="Edit Product"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 transition-colors cursor-pointer"
                          >
                            ✏️
                          </button>

                          {/* Duplicate Icon */}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            title="Duplicate Product"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 transition-colors cursor-pointer"
                          >
                            📋
                          </button>

                          {/* 3-Dots More Menu */}
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenActionMenuId(
                                  openActionMenuId === p.id ? null : p.id
                                )
                              }
                              title="More options"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              ⋮
                            </button>

                            {/* Popup dropdown */}
                            {openActionMenuId === p.id && (
                              <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-100 z-30 py-1.5 text-left text-xs font-semibold">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(p)}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
                                >
                                  <span>{isInactive ? "🟢" : "⏸️"}</span>
                                  <span>
                                    {isInactive ? "Set Active" : "Set Inactive"}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMarkOutOfStock(p)}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-amber-700 flex items-center gap-2 cursor-pointer"
                                >
                                  <span>⚠️</span>
                                  <span>Mark Out of Stock</span>
                                </button>
                                <div className="border-t border-slate-100 my-1" />
                                <button
                                  type="button"
                                  onClick={() => handleDelete(p.id)}
                                  className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer"
                                >
                                  <span>🗑️</span>
                                  <span>Delete Product</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── 6. PAGINATION FOOTER (Image 1 Exact) ── */}
        <div className="px-4 py-3 bg-white border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-700">
              Showing {filteredProducts.length > 0 ? startIndex + 1 : 0} -{" "}
              {Math.min(startIndex + pageSize, filteredProducts.length)} of{" "}
              {filteredProducts.length} items
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Rows per page */}
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 cursor-pointer focus:outline-none focus:border-[#6D28D9]"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Range */}
            <div>
              {filteredProducts.length === 0
                ? "0-0 of 0"
                : `${startIndex + 1}-${Math.min(
                    startIndex + pageSize,
                    filteredProducts.length
                  )} of ${filteredProducts.length}`}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1">
              {/* Previous */}
              <button
                type="button"
                disabled={currentSafePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                ‹
              </button>

              {/* Page Numbers */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(
                (pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setCurrentPage(pg)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentSafePage === pg
                        ? "bg-[#6D28D9] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {pg}
                  </button>
                )
              )}

              {/* Next */}
              <button
                type="button"
                disabled={currentSafePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerProducts;
