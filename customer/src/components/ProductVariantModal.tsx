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
    <div className="productvariantmodal__overlay-001">
      {/* Semi-transparent dark backdrop */}
      <div
        className="productvariantmodal__overlay-002 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet / Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-modal-title"
        className="productvariantmodal__card-001 animate-in slide-in-from-bottom-8"
      >
        {/* Mobile Pull Drag Bar */}
        <div className="productvariantmodal__layout-001">
          <div className="productvariantmodal__pill-001" />
        </div>

        {/* ─── 1. TOP HEADER: Product Info, Price, Close ─── */}
        <div className="productvariantmodal__layout-002">
          <div className="productvariantmodal__layout-003">
            {/* Product Image Thumbnail */}
            <div className="productvariantmodal__card-002">
              {product.img ? (
                <img
                  src={product.img}
                  alt={product.name}
                  className="productvariantmodal__image-001"
                />
              ) : (
                <span className="productvariantmodal__text-001">{product.emoji || "🛍️"}</span>
              )}
              {hasDiscount && (
                <span className="productvariantmodal__text-002">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Product Name & Current Pricing */}
            <div className="productvariantmodal__container-001">
              {product.shop && (
                <span className="productvariantmodal__status-badge-001">
                  <span>🏪</span>
                  <span className="productvariantmodal__text-003">{product.shop}</span>
                </span>
              )}
              <h2
                id="variant-modal-title"
                className="productvariantmodal__heading-001"
              >
                {product.name}
              </h2>
              <div className="productvariantmodal__layout-004">
                <span className="productvariantmodal__text-004">
                  ₹{currentPrice}
                </span>
                {hasDiscount && (
                  <span className="productvariantmodal__text-005">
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
            className="productvariantmodal__action-button-001"
            aria-label="Close variant selector"
          >
            ✕
          </button>
        </div>

        {/* ─── 2. MIDDLE CONTENT: Size and Colour Option Buttons ─── */}
        <div className="productvariantmodal__container-002">
          {/* SIZE SELECTION BUTTONS */}
          {sizeOptions.length > 0 && (
            <div>
              <div className="productvariantmodal__layout-005">
                <span className="productvariantmodal__text-006">
                  <span>📏</span>
                  <span>Select Size / Pack</span>
                </span>
                {activeSize && (
                  <span className="productvariantmodal__text-007">
                    Selected: {activeSize.name}
                  </span>
                )}
              </div>
              <div className="productvariantmodal__grid-001">
                {sizeOptions.map((s) => {
                  const isSelected = s.id === selectedSizeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSizeId(s.id || "")}
                      className={`productvariantmodal__action-button-002 ${
                        isSelected
                          ? "productvariantmodal__action-button-003"
                          : "productvariantmodal__primary-button-001"
                      }`}
                    >
                      <div className="productvariantmodal__layout-006">
                        <span className="productvariantmodal__text-008">
                          {s.name}
                        </span>
                        {isSelected && (
                          <span className="productvariantmodal__status-badge-002">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="productvariantmodal__layout-007">
                        <span className="productvariantmodal__text-009">
                          ₹{s.price ?? product.price}
                        </span>
                        {s.mrp && s.mrp > (s.price ?? product.price) && (
                          <span className="productvariantmodal__text-010">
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
              <div className="productvariantmodal__layout-005">
                <span className="productvariantmodal__text-006">
                  <span>🎨</span>
                  <span>Select Colour</span>
                </span>
                {activeColor && (
                  <span className="productvariantmodal__text-007">
                    {activeColor.name}
                  </span>
                )}
              </div>
              <div className="productvariantmodal__layout-008">
                {colorOptions.map((c) => {
                  const isSelected = c.id === selectedColorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColorId(c.id || "")}
                      className={`productvariantmodal__action-button-004 ${
                        isSelected
                          ? "productvariantmodal__action-button-003"
                          : "productvariantmodal__primary-button-001"
                      }`}
                    >
                      {/* Colour Dot Swatch */}
                      <span
                        className="productvariantmodal__status-badge-003"
                        style={{ backgroundColor: c.colorCode || "#6C2BD9" }}
                      />
                      <span>{c.name}</span>
                      {isSelected && (
                        <span className="productvariantmodal__text-011">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ─── 3. BOTTOM FOOTER: Quantity Stepper & Add to Cart Button ─── */}
        <div className="productvariantmodal__layout-009">
          {/* Quantity Stepper */}
          <div className="productvariantmodal__layout-010">
            <button
              type="button"
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              disabled={qty <= 1}
              className="productvariantmodal__action-button-005"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="productvariantmodal__text-012">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((prev) => Math.min(20, prev + 1))}
              className="productvariantmodal__action-button-006"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          {/* Add Button with Total Price */}
          <button
            type="button"
            onClick={handleConfirm}
            className="productvariantmodal__primary-button-002"
          >
            <span className="productvariantmodal__text-013">
              <span>🛒</span>
              <span>Add to Cart</span>
            </span>
            <span className="productvariantmodal__text-014">
              ₹{currentPrice * qty}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
