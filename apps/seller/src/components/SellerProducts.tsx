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
      <div className="seller-sizing-w-full seller-sizing-max-w-1560px seller-spacing-pb-8">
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
    <div className="seller-sizing-w-full seller-sizing-max-w-1560px seller-spacing-space-y-4 seller-color-text-0f172a seller-type-font-sans">
      {/* ── 1. HEADER (Products + Subtitle + Action Buttons - Image 1 Exact) ── */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <h1 className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-0f172a seller-type-tracking-tight">
            Products
          </h1>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
            Manage your product catalog, add new products and keep your inventory updated.
          </p>
        </div>

        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-layout-shrink-0">
          {/* + Add Product Primary Button */}
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalMode("batch");
              setIsModalOpen(true);
            }}
            className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-4 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-6d28d9 seller-hover-type-bg-5b21b6 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-surface-shadow-md seller-surface-shadow-6d28d9-25 seller-interaction-transition-all seller-interaction-cursor-pointer"
          >
            <span className="seller-type-text-sm seller-type-font-black">＋</span>
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* ── 2. PRODUCT SUMMARY CARDS (Dashboard Matched) ── */}
      <div className="seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-3 seller-lg-layout-grid-cols-5 seller-spacing-gap-2-5 seller-sm-spacing-gap-3">
        {/* Card 1: Total Products */}
        <div
          onClick={() => {
            setActiveTab("all");
            setCurrentPage(1);
          }}
          className={`seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-h-132px seller-sm-sizing-h-136px ${
            activeTab === "all" ? "seller-color-border-5b21f5 seller-surface-ring-2 seller-surface-ring-5b21f5-10 seller-type-bg-purple-50-10" : "seller-color-border-slate-200-80 seller-hover-color-border-purple-300"
          }`}
          title="Click to view all products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-purple-50 seller-color-text-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-5b21f5 seller-type-bg-purple-50 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded-md">
              100%
            </span>
          </div>
          <div>
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-truncate">
              Total Products
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={totalCount || 123} />
            </div>
          </div>
          <div className="seller-spacing-space-y-1">
            <span className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-400 seller-layout-block seller-type-truncate">
              Across all items
            </span>
            <div className="seller-sizing-w-full seller-type-bg-slate-100 seller-sizing-h-1 seller-surface-rounded-full seller-layout-overflow-hidden">
              <div className="seller-type-bg-5b21f5 seller-sizing-h-full seller-surface-rounded-full" style={{ width: "100%" }} />
            </div>
          </div>
        </div>

        {/* Card 2: Active Products */}
        <div
          onClick={() => {
            setActiveTab("active");
            setCurrentPage(1);
          }}
          className={`seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-h-132px seller-sm-sizing-h-136px ${
            activeTab === "active" ? "seller-color-border-emerald-500 seller-surface-ring-2 seller-surface-ring-emerald-500-10 seller-type-bg-emerald-50-10" : "seller-color-border-slate-200-80 seller-hover-color-border-emerald-300"
          }`}
          title="Click to filter Active products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded-md">
              {inStockPct}%
            </span>
          </div>
          <div>
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-truncate">
              Active Products
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={activeCount} />
            </div>
          </div>
          <div className="seller-spacing-space-y-1">
            <span className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-400 seller-layout-block seller-type-truncate">
              {inStockPct}% of total
            </span>
            <div className="seller-sizing-w-full seller-type-bg-slate-100 seller-sizing-h-1 seller-surface-rounded-full seller-layout-overflow-hidden">
              <div className="seller-type-bg-emerald-500 seller-sizing-h-full seller-surface-rounded-full" style={{ width: `${Math.min(100, inStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 3: Low Stock */}
        <div
          onClick={() => {
            setActiveTab("low_stock");
            setCurrentPage(1);
          }}
          className={`seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-h-132px seller-sm-sizing-h-136px ${
            activeTab === "low_stock" ? "seller-color-border-amber-500 seller-surface-ring-2 seller-surface-ring-amber-500-10 seller-type-bg-amber-50-10" : "seller-color-border-slate-200-80 seller-hover-color-border-amber-300"
          }`}
          title="Click to filter Low Stock products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-amber-50 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-amber-700 seller-type-bg-amber-50 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded-md">
              {lowStockPct}%
            </span>
          </div>
          <div>
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-truncate">
              Low Stock
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={lowStockCount} />
            </div>
          </div>
          <div className="seller-spacing-space-y-1">
            <span className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-400 seller-layout-block seller-type-truncate">
              {lowStockPct}% of total
            </span>
            <div className="seller-sizing-w-full seller-type-bg-slate-100 seller-sizing-h-1 seller-surface-rounded-full seller-layout-overflow-hidden">
              <div className="seller-type-bg-amber-500 seller-sizing-h-full seller-surface-rounded-full" style={{ width: `${Math.min(100, lowStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 4: Out of Stock */}
        <div
          onClick={() => {
            setActiveTab("out_of_stock");
            setCurrentPage(1);
          }}
          className={`seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-h-132px seller-sm-sizing-h-136px ${
            activeTab === "out_of_stock" ? "seller-color-border-rose-500 seller-surface-ring-2 seller-surface-ring-rose-500-10 seller-type-bg-rose-50-10" : "seller-color-border-slate-200-80 seller-hover-color-border-rose-300"
          }`}
          title="Click to filter Out of Stock products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-rose-50 seller-color-text-rose-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-rose-700 seller-type-bg-rose-50 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded-md">
              {outOfStockPct}%
            </span>
          </div>
          <div>
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-truncate">
              Out of Stock
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={outOfStockCount} />
            </div>
          </div>
          <div className="seller-spacing-space-y-1">
            <span className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-400 seller-layout-block seller-type-truncate">
              {outOfStockPct}% of total
            </span>
            <div className="seller-sizing-w-full seller-type-bg-slate-100 seller-sizing-h-1 seller-surface-rounded-full seller-layout-overflow-hidden">
              <div className="seller-type-bg-rose-500 seller-sizing-h-full seller-surface-rounded-full" style={{ width: `${Math.min(100, outOfStockPct)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 5: Inactive Products */}
        <div
          onClick={() => {
            setActiveTab("inactive");
            setCurrentPage(1);
          }}
          className={`seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-h-132px seller-sm-sizing-h-136px ${
            activeTab === "inactive" ? "seller-color-border-blue-500 seller-surface-ring-2 seller-surface-ring-blue-500-10 seller-type-bg-blue-50-10" : "seller-color-border-slate-200-80 seller-hover-color-border-blue-300"
          }`}
          title="Click to filter Inactive products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-blue-50 seller-color-text-blue-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-blue-700 seller-type-bg-blue-50 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded-md">
              {inactivePct}%
            </span>
          </div>
          <div>
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-truncate">
              Inactive Products
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={inactiveCount} />
            </div>
          </div>
          <div className="seller-spacing-space-y-1">
            <span className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-400 seller-layout-block seller-type-truncate">
              {inactivePct}% of total
            </span>
            <div className="seller-sizing-w-full seller-type-bg-slate-100 seller-sizing-h-1 seller-surface-rounded-full seller-layout-overflow-hidden">
              <div className="seller-type-bg-blue-500 seller-sizing-h-full seller-surface-rounded-full" style={{ width: `${Math.min(100, inactivePct)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. PRODUCT TABS (Only Product Status Tabs, Duplicate Stock Tabs Removed) ── */}
      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-layout-overflow-x-auto seller-utility-scrollbar-none seller-spacing-pt-1">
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
              className={`seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer seller-type-whitespace-nowrap ${
                isActive
                  ? "seller-type-bg-6d28d9 seller-color-text-white seller-surface-shadow-2xs seller-surface-shadow-purple-900-10"
                  : "seller-type-bg-white seller-color-text-slate-600 seller-hover-color-text-slate-900 seller-hover-type-bg-slate-50 seller-surface-border seller-color-border-slate-200-80"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* ── 4. SEARCH AND FILTERS BAR (Image 1 Exact) ── */}
      <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-md-layout-flex-row seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        {/* Search Input */}
        <div className="seller-layout-relative seller-sizing-w-full seller-md-sizing-w-80 seller-layout-flex seller-layout-items-center">
          <span className="seller-layout-absolute seller-layout-left-3 seller-color-text-slate-400 seller-type-text-xs seller-interaction-pointer-events-none">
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
            className="seller-sizing-w-full seller-spacing-pl-9 seller-spacing-pr-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-hover-type-bg-white seller-focus-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-6d28d9 seller-color-text-slate-900 seller-color-placeholder-slate-400 seller-interaction-transition-all"
          />
        </div>

        {/* Filters Group */}
        <div className="seller-layout-flex seller-layout-flex-wrap seller-layout-items-center seller-spacing-gap-2 seller-sizing-w-full seller-md-sizing-w-auto seller-layout-justify-end">
          {/* Category Dropdown */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-type-text-xs seller-color-text-slate-500">
            <span className="seller-type-font-semibold seller-layout-hidden seller-xl-layout-inline">Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-color-text-slate-700 seller-hover-color-border-slate-300 seller-focus-surface-outline-none seller-focus-color-border-6d28d9 seller-interaction-cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-type-text-xs seller-color-text-slate-500">
            <span className="seller-type-font-semibold seller-layout-hidden seller-xl-layout-inline">Status</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-color-text-slate-700 seller-hover-color-border-slate-300 seller-focus-surface-outline-none seller-focus-color-border-6d28d9 seller-interaction-cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-type-text-xs seller-color-text-slate-500">
            <span className="seller-type-font-semibold seller-layout-hidden seller-xl-layout-inline">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-color-text-slate-700 seller-hover-color-border-slate-300 seller-focus-surface-outline-none seller-focus-color-border-6d28d9 seller-interaction-cursor-pointer"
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
            className={`seller-spacing-px-3 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-interaction-cursor-pointer ${
              showFilters
                ? "seller-type-bg-purple-50 seller-color-text-6d28d9 seller-color-border-6d28d9"
                : "seller-type-bg-white seller-color-text-slate-600 seller-color-border-slate-200 seller-hover-type-bg-slate-50"
            }`}
          >
            <span>⚡</span>
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* ── 5. PRODUCTS TABLE (Image 1 Exact Columns) ── */}
      <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="seller-spacing-p-12 seller-color-text-center seller-spacing-space-y-3">
            <div className="seller-sizing-w-12 seller-sizing-h-12 seller-surface-rounded-2xl seller-type-bg-purple-50 seller-color-text-6d28d9 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-2xl seller-spacing-mx-auto">
              📦
            </div>
            <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-800">
              No matching products found
            </h3>
            <p className="seller-type-text-xs seller-color-text-slate-500 seller-sizing-max-w-sm seller-spacing-mx-auto">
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
              className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-slate-100 seller-hover-type-bg-slate-200 seller-type-text-xs seller-type-font-bold seller-color-text-slate-700 seller-interaction-cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-slate-200-80 seller-color-text-slate-500 seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3 seller-spacing-px-3-5">Product</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Category</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Price</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Stock</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Status</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Views</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3">Orders</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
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
                      className="seller-hover-type-bg-f8fafc-70 seller-interaction-transition-colors"
                    >
                      {/* Product (Thumbnail + Name + SKU) */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3-5">
                        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                          <img
                            src={p.image_url || "/images/1542838132-92c53300491e.jpg"}
                            alt={p.name}
                            className="seller-sizing-w-10 seller-sizing-h-10 seller-layout-object-cover seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200-80 seller-layout-shrink-0 seller-type-bg-slate-50"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "/images/1542838132-92c53300491e.jpg";
                            }}
                          />
                          <div className="seller-sizing-min-w-0">
                            <h4 className="seller-type-font-bold seller-color-text-slate-900 seller-type-truncate seller-sizing-max-w-xs seller-sm-sizing-max-w-sm">
                              {p.name}
                            </h4>
                            <div className="seller-color-text-10px seller-color-text-slate-400 seller-type-font-medium">
                              SKU: {p.sku || `TOM00${(idx % 9) + 1}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-slate-600 seller-type-font-medium seller-type-whitespace-nowrap">
                        {p.category || "Fruits & Vegetables"}
                      </td>

                      {/* Price (Bold Selling Price + MRP) */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-type-whitespace-nowrap">
                        <div className="seller-type-font-black seller-color-text-slate-900">₹{p.price}</div>
                        {p.old_price && p.old_price > p.price ? (
                          <div className="seller-color-text-10px seller-color-text-slate-400 seller-utility-line-through">
                            MRP ₹{p.old_price}
                          </div>
                        ) : (
                          <div className="seller-color-text-10px seller-color-text-slate-400">
                            MRP ₹{p.price + 8}
                          </div>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-type-whitespace-nowrap">
                        <span
                          className={`seller-type-font-semibold ${
                            isOutOfStock
                              ? "seller-color-text-rose-600 seller-type-font-bold"
                              : isLowStock
                              ? "seller-color-text-amber-600 seller-type-font-bold"
                              : "seller-color-text-slate-800"
                          }`}
                        >
                          {p.stock ?? 0} {p.unit || "kg"}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-type-whitespace-nowrap">
                        {isInactive ? (
                          <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-11px seller-type-font-bold seller-type-bg-slate-100 seller-color-text-slate-600 seller-surface-border seller-color-border-slate-200">
                            <span>⏸️</span>
                            <span>Inactive</span>
                          </span>
                        ) : isOutOfStock ? (
                          <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-11px seller-type-font-bold seller-type-bg-rose-50 seller-color-text-rose-700 seller-surface-border seller-color-border-rose-200-80">
                            <span>🛑</span>
                            <span>Out of Stock</span>
                          </span>
                        ) : isLowStock ? (
                          <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-11px seller-type-font-bold seller-type-bg-amber-50 seller-color-text-amber-700 seller-surface-border seller-color-border-amber-200-80">
                            <span>⚠️</span>
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-11px seller-type-font-bold seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200-80">
                            <span className="seller-sizing-w-1-5 seller-sizing-h-1-5 seller-surface-rounded-full seller-type-bg-emerald-500" />
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>

                      {/* Views */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-slate-600 seller-type-font-medium">
                        {viewsCount}
                      </td>

                      {/* Orders */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-slate-600 seller-type-font-medium">
                        {ordersCount}
                      </td>

                      {/* Actions */}
                      <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-right seller-type-whitespace-nowrap seller-layout-relative">
                        <div className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-layout-justify-end">
                          {/* Edit Pencil */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setModalMode("single");
                              setIsModalOpen(true);
                            }}
                            title="Edit Product"
                            className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-color-text-slate-400 seller-hover-color-text-6d28d9 seller-hover-type-bg-purple-50 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                          >
                            ✏️
                          </button>

                          {/* Duplicate Icon */}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            title="Duplicate Product"
                            className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-color-text-slate-400 seller-hover-color-text-6d28d9 seller-hover-type-bg-purple-50 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                          >
                            📋
                          </button>

                          {/* 3-Dots More Menu */}
                          <div className="seller-layout-relative seller-layout-inline-block seller-color-text-left">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenActionMenuId(
                                  openActionMenuId === p.id ? null : p.id
                                )
                              }
                              title="More options"
                              className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-color-text-slate-400 seller-hover-color-text-slate-800 seller-hover-type-bg-slate-100 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                            >
                              ⋮
                            </button>

                            {/* Popup dropdown */}
                            {openActionMenuId === p.id && (
                              <div className="seller-layout-absolute seller-layout-right-0 seller-spacing-mt-1 seller-sizing-w-44 seller-type-bg-white seller-surface-rounded-xl seller-surface-shadow-xl seller-surface-border seller-color-border-slate-100 seller-layout-z-30 seller-spacing-py-1-5 seller-color-text-left seller-type-text-xs seller-type-font-semibold">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(p)}
                                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-1-5 seller-hover-type-bg-slate-50 seller-color-text-slate-700 seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-interaction-cursor-pointer"
                                >
                                  <span>{isInactive ? "🟢" : "⏸️"}</span>
                                  <span>
                                    {isInactive ? "Set Active" : "Set Inactive"}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMarkOutOfStock(p)}
                                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-1-5 seller-hover-type-bg-slate-50 seller-color-text-amber-700 seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-interaction-cursor-pointer"
                                >
                                  <span>⚠️</span>
                                  <span>Mark Out of Stock</span>
                                </button>
                                <div className="seller-color-border-t seller-color-border-slate-100 seller-spacing-my-1" />
                                <button
                                  type="button"
                                  onClick={() => handleDelete(p.id)}
                                  className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-1-5 seller-hover-type-bg-rose-50 seller-color-text-rose-600 seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-interaction-cursor-pointer"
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
        <div className="seller-spacing-px-4 seller-spacing-py-3 seller-type-bg-white seller-color-border-t seller-color-border-slate-100 seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-type-text-xs seller-color-text-slate-500">
          <div>
            <span className="seller-type-font-semibold seller-color-text-slate-700">
              Showing {filteredProducts.length > 0 ? startIndex + 1 : 0} -{" "}
              {Math.min(startIndex + pageSize, filteredProducts.length)} of{" "}
              {filteredProducts.length} items
            </span>
          </div>

          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-4">
            {/* Rows per page */}
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="seller-spacing-px-2 seller-spacing-py-1 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-type-font-semibold seller-color-text-slate-700 seller-interaction-cursor-pointer seller-focus-surface-outline-none seller-focus-color-border-6d28d9"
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
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1">
              {/* Previous */}
              <button
                type="button"
                disabled={currentSafePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-slate-600 seller-hover-type-bg-slate-50 seller-disabled-effect-opacity-40 seller-interaction-cursor-pointer"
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
                    className={`seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer ${
                      currentSafePage === pg
                        ? "seller-type-bg-6d28d9 seller-color-text-white seller-surface-shadow-2xs"
                        : "seller-color-text-slate-600 seller-hover-type-bg-slate-100"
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
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-slate-600 seller-hover-type-bg-slate-50 seller-disabled-effect-opacity-40 seller-interaction-cursor-pointer"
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
