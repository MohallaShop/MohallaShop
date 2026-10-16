import React, { useState, useEffect } from "react";
import type { SellerProduct, ProductStatus } from "@/types/seller";
import { mapCategoryToHomepageGroup } from "@/lib/productDiscoveryEngine";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Partial<SellerProduct>) => Promise<void>;
  editProduct?: SellerProduct | null;
}

const PRESET_IMAGES = [
  { label: "Grocery / Essentials", url: "/images/1542838132-92c53300491e.jpg" },
  { label: "Atta / Flours", url: "/images/1586201375761-83865001e31c.jpg" },
  { label: "Cooking Oil", url: "/images/1474979266404-7eaacbcd87c5.jpg" },
  { label: "Dairy / Butter", url: "/images/1589985270826-4b7bb135bc9d.jpg" },
  { label: "Snacks / Chips", url: "/images/1566478989037-eec170784d0b.jpg" },
  { label: "Vegetables", url: "/images/1540420773420-3366772f4999.jpg" },
];

const CATEGORIES = [
  "Grocery",
  "Atta & Flours",
  "Rice & Grains",
  "Cooking Oil & Ghee",
  "Dairy & Bread",
  "Snacks & Packaged Food",
  "Beverages & Tea",
  "Personal Care",
  "Household & Cleaning",
  "Spices & Masala",
  "Fruits & Vegetables",
  "Pharmacy & Wellness",
];

const UNITS = ["kg", "g", "L", "ml", "pcs", "pack", "box", "dozen"];

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editProduct,
}) => {
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [category, setCategory] = useState("Grocery");
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [description, setDescription] = useState("");
  const [mrp, setMrp] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [unit, setUnit] = useState("kg");
  const [quantity, setQuantity] = useState("1 kg");
  const [stock, setStock] = useState("25");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [status, setStatus] = useState<ProductStatus>("published");
  const [tags, setTags] = useState("");
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [customImage, setCustomImage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editProduct) {
      setName(editProduct.name || "");
      setDisplayName(editProduct.display_name || "");
      setCategory(editProduct.category || "Grocery");
      setSubcategory(editProduct.subcategory || "");
      setBrand(editProduct.brand || "");
      setDescription(editProduct.description || "");
      setMrp(editProduct.old_price ? String(editProduct.old_price) : (editProduct.mrp ? String(editProduct.mrp) : ""));
      setSellingPrice(editProduct.price ? String(editProduct.price) : "");
      setUnit(editProduct.unit || "kg");
      setQuantity(editProduct.quantity || "1 kg");
      setStock(editProduct.stock !== undefined ? String(editProduct.stock) : "25");
      setLowStockThreshold(editProduct.low_stock_threshold !== undefined ? String(editProduct.low_stock_threshold) : "5");
      setSku(editProduct.sku || "");
      setBarcode(editProduct.barcode || "");
      setStatus(editProduct.status || ((editProduct.stock || 0) <= 0 ? "out_of_stock" : "published"));
      setTags(editProduct.tags ? editProduct.tags.join(", ") : "");
      setImageUrl(editProduct.image_url || PRESET_IMAGES[0].url);
    } else {
      setName("");
      setDisplayName("");
      setCategory("Grocery");
      setSubcategory("");
      setBrand("");
      setDescription("");
      setMrp("");
      setSellingPrice("");
      setUnit("kg");
      setQuantity("1 kg");
      setStock("25");
      setLowStockThreshold("5");
      setSku("");
      setBarcode("");
      setStatus("published");
      setTags("");
      setImageUrl(PRESET_IMAGES[0].url);
    }
    setError(null);
  }, [editProduct, isOpen]);

  if (!isOpen) return null;

  // Auto calculate discount percentage
  const numMrp = Number(mrp);
  const numSelling = Number(sellingPrice);
  const discountText = numMrp > numSelling && numMrp > 0
    ? `${Math.round(((numMrp - numSelling) / numMrp) * 100)}% OFF`
    : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the product name.");
      return;
    }
    if (!numSelling || numSelling <= 0) {
      setError("Please enter a valid selling price greater than ₹0.");
      return;
    }

    setIsSaving(true);
    setError(null);

    const tagArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await onSave({
        name: name.trim(),
        display_name: displayName.trim() || undefined,
        category,
        subcategory: subcategory.trim() || undefined,
        brand: brand.trim() || undefined,
        description: description.trim() || undefined,
        price: numSelling,
        old_price: numMrp > numSelling ? numMrp : null,
        mrp: numMrp || numSelling,
        discount: discountText || undefined,
        unit,
        quantity,
        stock: Number(stock) || 0,
        low_stock_threshold: Number(lowStockThreshold) || 5,
        sku: sku.trim() || undefined,
        barcode: barcode.trim() || undefined,
        status,
        tags: tagArray,
        image_url: customImage.trim() || imageUrl,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#5B21F5] to-[#4C1D95] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">📦</span>
            <div>
              <h3 className="font-bold text-base font-display">
                {editProduct ? "Edit Product Details" : "Add New Item to Catalog"}
              </h3>
              <p className="text-[11px] text-white/80">
                Configure pricing, stock, category & product identifiers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Section 1: Basic Identifiers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Full Product Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fortune Sunlite Refined Sunflower Oil"
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] focus:ring-1 focus:ring-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Shop Display Name (Short name for compact cards)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Fortune Sunflower Oil 1L"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
              <span className="text-[10px] text-[#64748B] mt-0.5 block">
                Shown on mobile cards to keep titles concise
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Brand Name
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Fortune, Aashirvaad, Amul"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>
          </div>

          {/* Section 2: Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Subcategory
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. Cooking Oil, Wheat Flour"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Product Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              >
                <option value="published">🟢 Published (Live)</option>
                <option value="draft">📝 Draft</option>
                <option value="out_of_stock">⚠️ Out of Stock</option>
                <option value="inactive">⏸️ Inactive (Hidden)</option>
                <option value="archived">📦 Archived</option>
              </select>
            </div>
          </div>

          {/* Section 3: Pricing & Unit */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0]">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="149"
                min="1"
                step="any"
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5] font-bold text-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                MRP (₹) (Optional)
              </label>
              <input
                type="number"
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                placeholder="175"
                min="0"
                step="any"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Pack / Quantity
              </label>
              <input
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 1 kg, 500 ml"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            {discountText && (
              <div className="col-span-2 sm:col-span-4 text-xs font-bold text-[#5B21F5] flex items-center gap-1.5">
                <span>🏷️</span> Discount calculated: {discountText} saving for customer!
              </div>
            )}
          </div>

          {/* Automatic Classification & Discovery Indicator */}
          <div className="bg-[#EEF2FF] border border-[#C7D2FE] p-3 rounded-2xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-base">✨</span>
              <div>
                <p className="font-bold text-[#3730A3]">
                  Automatic Homepage Placement
                </p>
                <p className="text-[11px] text-[#4338CA]">
                  Categorized into <span className="font-semibold underline capitalize">{mapCategoryToHomepageGroup(category, name).replace(/-/g, " & ")}</span> section
                  {numSelling > 0 && numSelling <= 99 ? " • Auto-eligible for ₹99 Deals" : ""}
                  {" • Auto-eligible for New Arrivals (30 days)"}
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#4338CA] text-white text-[10px] font-bold shrink-0">
              Auto-Managed
            </span>
          </div>

          {/* Section 4: Stock & Codes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Current Stock *
              </label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                min="0"
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Low Stock Alert At
              </label>
              <input
                type="number"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                min="1"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                SKU (Item Code)
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. GRO-ATT-001"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Barcode / EAN
              </label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="8901030..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>
          </div>

          {/* Section 5: Description & Tags */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Product Description & Highlights
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Describe key ingredients, freshness, packaging details..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. Popular, Daily Essential, Organic, Atta"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>
          </div>

          {/* Section 6: Image Selection */}
          <div>
            <label className="text-xs font-bold text-[#1E1B4B] block mb-1.5">
              Choose Product Image
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2">
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => {
                    setImageUrl(img.url);
                    setCustomImage("");
                  }}
                  className={`p-1 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    imageUrl === img.url && !customImage
                      ? "border-[#5B21F5] bg-[#EDE9FE]/40 ring-2 ring-[#5B21F5]"
                      : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.label}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <span className="text-[9px] text-[#475569] font-medium truncate w-full text-center">
                    {img.label}
                  </span>
                </button>
              ))}
            </div>

            <input
              type="text"
              value={customImage}
              onChange={(e) => setCustomImage(e.target.value)}
              placeholder="Or paste external image URL..."
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Saving Product..." : editProduct ? "Save Changes" : "Add to Catalog"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
