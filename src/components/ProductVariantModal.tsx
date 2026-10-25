import React, { useState, useMemo, useEffect } from "react";
import type { CartItem, ProductItem, ProductVariantOption } from "@/types";

export type ProductVariantModalProps = {
  product: ProductItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, "qty"> & { qty?: number; __skipVariantModal?: boolean }) => void;
};

// Helper: standard color code mappings for common colour names
const COLOR_MAP: Record<string, string> = {
  black: "#0F172A",
  "midnight black": "#020617",
  "jet black": "#09090B",
  white: "#F8FAFC",
  "pearl white": "#F1F5F9",
  red: "#DC2626",
  "crimson red": "#B91C1C",
  blue: "#2563EB",
  "navy blue": "#1E3A8A",
  "ocean blue": "#0284C7",
  green: "#16A34A",
  "olive green": "#3F6212",
  "forest green": "#14532D",
  yellow: "#EAB308",
  gold: "#CA8A04",
  "rose gold": "#FB7185",
  silver: "#94A3B8",
  gray: "#64748B",
  grey: "#64748B",
  pink: "#EC4899",
  purple: "#7C3AED",
  orange: "#EA580C",
  maroon: "#881337",
  brown: "#78350F",
  teal: "#0D9488",
};

function resolveColorCode(name: string, fallback?: string): string {
  if (fallback) return fallback;
  const clean = (name || "").toLowerCase().trim();
  if (COLOR_MAP[clean]) return COLOR_MAP[clean];
  for (const [key, code] of Object.entries(COLOR_MAP)) {
    if (clean.includes(key)) return code;
  }
  return "#6C2BD9"; // MohallaShop purple fallback
}

export default function ProductVariantModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
}: ProductVariantModalProps) {
  if (!isOpen || !product) return null;

  // 1. Normalize Size Options
  const sizeOptions = useMemo<ProductVariantOption[]>(() => {
    if (!product.sizes || !Array.isArray(product.sizes) || product.sizes.length === 0) {
      return [];
    }
    return product.sizes.map((s, idx) => {
      if (typeof s === "string") {
        return {
          id: `size-${idx}-${s}`,
          name: s,
          label: s,
          price: product.price,
          mrp: product.mrp,
        };
      }
      return {
        id: s.id || `size-${idx}-${s.name || s.label}`,
        name: s.name || s.label || "",
        label: s.label || s.name || "",
        price: typeof s.price === "number" ? s.price : product.price,
        mrp: typeof s.mrp === "number" ? s.mrp : product.mrp,
        discount: s.discount,
      };
    });
  }, [product]);

  // 2. Normalize Color Options
  const colorOptions = useMemo<ProductVariantOption[]>(() => {
    if (!product.colors || !Array.isArray(product.colors) || product.colors.length === 0) {
      return [];
    }
    return product.colors.map((c, idx) => {
      if (typeof c === "string") {
        return {
          id: `color-${idx}-${c}`,
          name: c,
          label: c,
          colorCode: resolveColorCode(c),
        };
      }
      return {
        id: c.id || `color-${idx}-${c.name || c.label}`,
        name: c.name || c.label || "",
        label: c.label || c.name || "",
        colorCode: resolveColorCode(c.name || c.label || "", c.colorCode),
      };
    });
  }, [product]);

  // Selected Size State (defaults to first size)
  const [selectedSizeId, setSelectedSizeId] = useState<string>(() => {
    return sizeOptions[0]?.id || "";
  });

  // Selected Color State (defaults to first color)
  const [selectedColorId, setSelectedColorId] = useState<string>(() => {
    return colorOptions[0]?.id || "";
  });

  // Quantity State (defaults to 1)
  const [qty, setQty] = useState<number>(1);

  // Sync defaults when product changes
  useEffect(() => {
    if (sizeOptions.length > 0) {
      setSelectedSizeId(sizeOptions[0].id || "");
    }
    if (colorOptions.length > 0) {
      setSelectedColorId(colorOptions[0].id || "");
    }
    setQty(1);
  }, [product, sizeOptions, colorOptions]);

  // Prevent background scroll when bottom sheet is open
  useEffect(() => {
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = origOverflow;
    };
  }, []);

  const activeSize = useMemo(() => {
    return sizeOptions.find((s) => s.id === selectedSizeId) || sizeOptions[0] || null;
  }, [sizeOptions, selectedSizeId]);

  const activeColor = useMemo(() => {
    return colorOptions.find((c) => c.id === selectedColorId) || colorOptions[0] || null;
  }, [colorOptions, selectedColorId]);

  const currentPrice = activeSize && typeof activeSize.price === "number" ? activeSize.price : product.price;
  const currentMrp = activeSize && typeof activeSize.mrp === "number" ? activeSize.mrp : product.mrp;
  const hasDiscount = currentMrp && currentMrp > currentPrice;
  const discountPercent = hasDiscount
    ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100)
    : 0;

  const handleConfirm = () => {
    const chosenUnit = [activeSize?.name, activeColor?.name].filter(Boolean).join(" • ") || product.unit || product.qty;
    onAddToCart({
      name: product.name,
      price: currentPrice,
      mrp: currentMrp,
      shop: product.shop,
      emoji: product.emoji || "🛍️",
      img: product.img,
      unit: chosenUnit,
      weight: activeSize?.name || product.weight,
      selectedSize: activeSize?.name,
      selectedColor: activeColor?.name,
      qty: Math.max(1, qty),
      __skipVariantModal: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Semi-transparent dark backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet / Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-modal-title"
        className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in slide-in-from-bottom-8 duration-200 flex flex-col max-h-[90vh]"
      >
        {/* Mobile Pull Drag Bar */}
        <div className="pt-2.5 pb-1 sm:hidden flex justify-center">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* ─── 1. TOP HEADER: Product Info, Price, Close ─── */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-b from-purple-50/40 to-white">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Product Image Thumbnail */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-2xs relative">
              {product.img ? (
                <img
                  src={product.img}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl">{product.emoji || "🛍️"}</span>
              )}
              {hasDiscount && (
                <span className="absolute bottom-0 inset-x-0 bg-emerald-600 text-white text-[9px] font-black py-0.5 text-center leading-none">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Product Name & Current Pricing */}
            <div className="min-w-0 flex-1">
              {product.shop && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6C2BD9] uppercase tracking-wide bg-[#F4EEFF] px-2 py-0.5 rounded-full mb-1">
                  <span>🏪</span>
                  <span className="truncate max-w-[180px]">{product.shop}</span>
                </span>
              )}
              <h2
                id="variant-modal-title"
                className="font-display font-black text-sm sm:text-base text-[#1A1A2E] leading-tight line-clamp-2"
              >
                {product.name}
              </h2>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-base sm:text-lg font-black text-[#6C2BD9]">
                  ₹{currentPrice}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400 line-through font-medium">
                    ₹{currentMrp}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Close Button '✕' */}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 text-sm font-bold active:scale-95"
            aria-label="Close variant selector"
          >
            ✕
          </button>
        </div>

        {/* ─── 2. MIDDLE CONTENT: Size and Colour Option Buttons ─── */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 sm:space-y-5 flex-1">
          {/* SIZE SELECTION BUTTONS */}
          {sizeOptions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-[#1A1A2E] tracking-tight uppercase flex items-center gap-1.5">
                  <span>📏</span>
                  <span>Select Size / Pack</span>
                </span>
                {activeSize && (
                  <span className="text-[11px] font-bold text-[#6C2BD9]">
                    Selected: {activeSize.name}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sizeOptions.map((s) => {
                  const isSelected = s.id === selectedSizeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSizeId(s.id || "")}
                      className={`px-3 py-2.5 rounded-xl text-left transition-all border cursor-pointer select-none relative flex flex-col justify-between ${
                        isSelected
                          ? "border-2 border-[#6C2BD9] bg-[#F4EEFF] text-[#6C2BD9] shadow-xs"
                          : "border-slate-200 bg-white hover:border-purple-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span className="text-xs font-bold leading-tight truncate">
                          {s.name}
                        </span>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center text-[10px] font-black shrink-0">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xs font-black text-[#1A1A2E]">
                          ₹{s.price ?? product.price}
                        </span>
                        {s.mrp && s.mrp > (s.price ?? product.price) && (
                          <span className="text-[10px] text-slate-400 line-through">
                            ₹{s.mrp}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* COLOUR SELECTION BUTTONS */}
          {colorOptions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-[#1A1A2E] tracking-tight uppercase flex items-center gap-1.5">
                  <span>🎨</span>
                  <span>Select Colour</span>
                </span>
                {activeColor && (
                  <span className="text-[11px] font-bold text-[#6C2BD9]">
                    {activeColor.name}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((c) => {
                  const isSelected = c.id === selectedColorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColorId(c.id || "")}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer select-none ${
                        isSelected
                          ? "border-2 border-[#6C2BD9] bg-[#F4EEFF] text-[#6C2BD9] shadow-xs"
                          : "border-slate-200 bg-white hover:border-purple-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      {/* Colour Dot Swatch */}
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs shrink-0"
                        style={{ backgroundColor: c.colorCode || "#6C2BD9" }}
                      />
                      <span>{c.name}</span>
                      {isSelected && (
                        <span className="text-[11px] font-black text-[#6C2BD9]">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ─── 3. BOTTOM FOOTER: Quantity Stepper & Add to Cart Button ─── */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-white flex items-center gap-3">
          {/* Quantity Stepper */}
          <div className="flex items-center bg-slate-100 rounded-2xl p-1 border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              disabled={qty <= 1}
              className="w-8 h-8 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 flex items-center justify-center font-black text-sm transition-all cursor-pointer disabled:cursor-not-allowed shadow-2xs active:scale-95"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-8 text-center text-xs font-black text-[#1A1A2E]">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((prev) => Math.min(20, prev + 1))}
              className="w-8 h-8 rounded-xl bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center font-black text-sm transition-all cursor-pointer shadow-2xs active:scale-95"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          {/* Add Button with Total Price */}
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 bg-[#6C2BD9] hover:bg-[#5B21B6] active:scale-[0.98] text-white font-extrabold text-sm sm:text-base py-3 px-4 rounded-2xl shadow-md shadow-purple-600/20 transition-all flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <span>🛒</span>
              <span>Add to Cart</span>
            </span>
            <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs sm:text-sm font-black">
              ₹{currentPrice * qty}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
