import React, { useState, useEffect, useRef } from "react";
import type { SellerProduct, ProductStatus } from "@/types/seller";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Partial<SellerProduct>) => Promise<void>;
  editProduct?: SellerProduct | null;
  defaultMode?: "single" | "batch";
  inline?: boolean;
}

// Comprehensive product image suggestion library with English, Hindi, and Hinglish keywords
const PRODUCT_IMAGE_LIBRARY = [
  {
    name: "Fresh Tomatoes (टमाटर)",
    url: "/images/1582284540020-8acbe03f4924.jpg",
    keywords: ["tomato", "tomatoes", "tamatar", "tamaatar", "tamator", "tamater", "टमाटर"],
  },
  {
    name: "Fresh Potatoes (आलू)",
    url: "/images/1518110925495-5fe2fda0442c.jpg",
    keywords: ["potato", "potatoes", "aloo", "aalu", "aaloo", "alu", "batata", "आलू"],
  },
  {
    name: "Red Onions (प्याज)",
    url: "/images/1517686469429-8bdb88b9f907.jpg",
    keywords: ["onion", "onions", "pyaz", "pyaaz", "piyaz", "kanda", "कांदा", "प्याज", "प्याज़"],
  },
  {
    name: "Fresh Bananas (केला)",
    url: "/images/1571771894821-ce9b6c11b08e.jpg",
    keywords: ["banana", "bananas", "kela", "kele", "केला", "केले"],
  },
  {
    name: "Crisp Apples (सेब)",
    url: "/images/1568584711075-3d021a7c3ca3.jpg",
    keywords: ["apple", "apples", "seb", "saib", "सेब"],
  },
  {
    name: "Fresh Milk / Pouch (दूध)",
    url: "/images/1550572017-edd951b55104.jpg",
    keywords: ["milk", "doodh", "dudh", "amul", "taaza", "chambal", "dairy", "दूध"],
  },
  {
    name: "Fresh Bread & Pav (ब्रेड)",
    url: "/images/1509440159596-0249088772ff.jpg",
    keywords: ["bread", "pav", "bun", "loaf", "bakery", "ब्रेड", "पाव"],
  },
  {
    name: "Wheat Atta & Flour (आटा)",
    url: "/images/1586201375761-83865001e31c.jpg",
    keywords: ["atta", "flour", "aata", "wheat", "gehu", "aashirvaad", "chakki", "आटा"],
  },
  {
    name: "Cooking Oil (तेल)",
    url: "/images/1474979266404-7eaacbcd87c5.jpg",
    keywords: ["oil", "tel", "sarson", "mustard", "refined", "fortune", "sunflower", "soya", "तेल"],
  },
  {
    name: "Basmati Rice & Dal (चावल / दाल)",
    url: "/images/1586201375761-83865001e31c.jpg",
    keywords: ["rice", "chawal", "dal", "daal", "lentil", "pulses", "moong", "arhar", "urad", "chana", "चावल", "दाल"],
  },
  {
    name: "Maggi & Instant Noodles (मैगी)",
    url: "/images/maggi.jpg",
    keywords: ["maggi", "noodle", "noodles", "pasta", "yippee", "chowmein", "मैगी"],
  },
  {
    name: "Chips & Namkeen (नमकीन / चिप्स)",
    url: "/images/1566478989037-eec170784d0b.jpg",
    keywords: ["chips", "kurkure", "lays", "namkeen", "snack", "snacks", "कुरकुरे", "नमकीन"],
  },
  {
    name: "Biscuits & Cookies (बिस्कुट)",
    url: "/images/1558961363-fa8fdf82db35.jpg",
    keywords: ["biscuit", "biscuits", "parle", "marie", "cookie", "cookies", "bourbon", "बिस्कुट"],
  },
  {
    name: "Tea / Chai Patti (चाय पत्ती)",
    url: "/images/1576092768241-dec231879fc3.jpg",
    keywords: ["tea", "chai", "patti", "taj", "red label", "wagh bakri", "चाय"],
  },
  {
    name: "Soap & Body Wash (साबुन)",
    url: "/images/1584308666744-24d5c474f2ae.jpg",
    keywords: ["soap", "sabun", "dettol", "lifebuoy", "lux", "dove", "shampoo", "साबुन", "शैम्पू"],
  },
  {
    name: "Butter, Ghee & Paneer (मक्खन / पनीर)",
    url: "/images/1589985270826-4b7bb135bc9d.jpg",
    keywords: ["butter", "ghee", "makhan", "paneer", "dahi", "curd", "cheese", "मक्खन", "घी", "पनीर", "दही"],
  },
  {
    name: "Sugar / Cheeni (चीनी / शक्कर)",
    url: "/images/1542838132-92c53300491e.jpg",
    keywords: ["sugar", "cheeni", "chini", "shakkar", "bura", "चीनी", "शक्कर"],
  },
  {
    name: "Spices & Masala (मसाले)",
    url: "/images/1542838132-92c53300491e.jpg",
    keywords: ["spices", "masala", "mirch", "haldi", "dhaniya", "jeera", "garam masala", "मसाले", "हल्दी", "मिर्च"],
  },
];

const DEFAULT_PRESET_IMAGES = [
  { name: "Fresh Tomatoes", url: "/images/1582284540020-8acbe03f4924.jpg" },
  { name: "Fresh Potatoes", url: "/images/1518110925495-5fe2fda0442c.jpg" },
  { name: "Red Onions", url: "/images/1517686469429-8bdb88b9f907.jpg" },
  { name: "Wheat Atta", url: "/images/1586201375761-83865001e31c.jpg" },
  { name: "Cooking Oil", url: "/images/1474979266404-7eaacbcd87c5.jpg" },
  { name: "Grocery Essentials", url: "/images/1542838132-92c53300491e.jpg" },
];

function getImageSuggestions(query: string): Array<{ name: string; url: string }> {
  if (!query || query.trim().length < 2) return [];
  const q = query.trim().toLowerCase();
  const matched = PRODUCT_IMAGE_LIBRARY.filter((item) =>
    item.keywords.some((k) => q.includes(k) || k.includes(q))
  );
  if (matched.length > 0) {
    return matched.map((m) => ({ name: m.name, url: m.url }));
  }
  return [];
}

const CATEGORIES = [
  "Fruits & Vegetables",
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
  "Pharmacy & Wellness",
];

const UNITS = ["kg", "g", "L", "ml", "pcs", "pack", "box", "dozen"];

interface BatchItem {
  id: string;
  name: string;
  category: string;
  price: string;
  mrp: string;
  stock: string;
  unit: string;
  description: string;
  status: ProductStatus;
  imageUrl: string;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editProduct,
  defaultMode = "single",
  inline = false,
}) => {
  const [mode, setMode] = useState<"single" | "batch">(defaultMode);

  // Single Product Form State (Screen 3)
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Fruits & Vegetables");
  const [sellingPrice, setSellingPrice] = useState("");
  const [mrp, setMrp] = useState("");
  const [stock, setStock] = useState("100");
  const [unit, setUnit] = useState("kg");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProductStatus>("published");
  const [imagePreview, setImagePreview] = useState<string>(DEFAULT_PRESET_IMAGES[0].url);

  // Batch Mode State (Screen 4)
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  // Input fields for current item being typed in batch mode
  const [batchName, setBatchName] = useState("");
  const [batchCategory, setBatchCategory] = useState("Fruits & Vegetables");
  const [batchPrice, setBatchPrice] = useState("");
  const [batchMrp, setBatchMrp] = useState("");
  const [batchStock, setBatchStock] = useState("100");
  const [batchUnit, setBatchUnit] = useState("kg");
  const [batchImage, setBatchImage] = useState<string>(DEFAULT_PRESET_IMAGES[0].url);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const batchGalleryRef = useRef<HTMLInputElement | null>(null);
  const batchCameraRef = useRef<HTMLInputElement | null>(null);

  // Lock background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (editProduct) {
      setName(editProduct.name || "");
      setCategory(editProduct.category || "Grocery");
      setSellingPrice(editProduct.price ? String(editProduct.price) : "");
      setMrp(editProduct.old_price ? String(editProduct.old_price) : (editProduct.mrp ? String(editProduct.mrp) : ""));
      setStock(editProduct.stock !== undefined ? String(editProduct.stock) : "100");
      setUnit(editProduct.unit || "kg");
      setDescription(editProduct.description || "");
      setStatus(editProduct.status || "published");
      setImagePreview(editProduct.image_url || DEFAULT_PRESET_IMAGES[0].url);
      setMode("single");
    } else {
      setMode(defaultMode);
      if (defaultMode === "single") {
        setName("");
        setSellingPrice("");
        setMrp("");
        setStock("100");
        setUnit("kg");
        setDescription("");
        setStatus("published");
      }
    }
    setError(null);
  }, [editProduct, isOpen, defaultMode]);

  if (!isOpen) return null;

  // Single form image suggestions
  const singleSuggestions = getImageSuggestions(name);
  // Batch form image suggestions
  const batchSuggestions = getImageSuggestions(batchName);

  // File Upload Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, isBatch = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          if (isBatch) {
            setBatchImage(reader.result);
          } else {
            setImagePreview(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add current batch product to list and reset inputs for next product
  const handleAddMoreProduct = () => {
    setError(null);
    if (!batchName.trim()) {
      setError("Please enter a Product Name before adding.");
      return;
    }
    if (!Number(batchPrice) || Number(batchPrice) <= 0) {
      setError("Please enter a valid selling price for this product.");
      return;
    }

    const newItem: BatchItem = {
      id: String(Date.now()),
      name: batchName.trim(),
      category: batchCategory,
      price: batchPrice.trim(),
      mrp: batchMrp.trim() || batchPrice.trim(),
      stock: batchStock.trim() || "50",
      unit: batchUnit,
      description: "",
      status: "published",
      imageUrl: batchImage,
    };

    setBatchItems((prev) => [...prev, newItem]);

    // Reset entry fields for next item
    setBatchName("");
    setBatchPrice("");
    setBatchMrp("");
    setBatchStock("100");
    setBatchUnit("kg");
    setBatchImage(DEFAULT_PRESET_IMAGES[0].url);
  };

  const handleRemoveBatchItem = (id: string) => {
    setBatchItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      if (mode === "batch") {
        let finalItems = [...batchItems];

        // If seller filled current form but didn't click "Add to List", automatically include it
        if (batchName.trim() && Number(batchPrice) > 0) {
          finalItems.push({
            id: String(Date.now()),
            name: batchName.trim(),
            category: batchCategory,
            price: batchPrice.trim(),
            mrp: batchMrp.trim() || batchPrice.trim(),
            stock: batchStock.trim() || "50",
            unit: batchUnit,
            description: "",
            status: "published",
            imageUrl: batchImage,
          });
        }

        if (finalItems.length === 0) {
          setError("Please add at least one product before submitting.");
          setIsSaving(false);
          return;
        }

        // Save each item
        for (const item of finalItems) {
          const numPrice = Number(item.price);
          const numMrp = Number(item.mrp) || numPrice;
          await onSave({
            name: item.name.trim(),
            display_name: item.name.trim().slice(0, 45),
            category: item.category,
            price: numPrice,
            old_price: numMrp > numPrice ? numMrp : null,
            mrp: numMrp,
            stock: Number(item.stock) || 0,
            unit: item.unit,
            quantity: `1 ${item.unit}`,
            description: item.description.trim() || undefined,
            status: item.status,
            image_url: item.imageUrl,
          });
        }
      } else {
        // Single Product validation & submit
        if (!name.trim()) {
          setError("Product Name is required.");
          setIsSaving(false);
          return;
        }
        const numPrice = Number(sellingPrice);
        if (!numPrice || numPrice <= 0) {
          setError("Please enter a valid selling price.");
          setIsSaving(false);
          return;
        }
        const numMrp = Number(mrp) || numPrice;

        await onSave({
          name: name.trim(),
          display_name: name.trim().slice(0, 45),
          category,
          price: numPrice,
          old_price: numMrp > numPrice ? numMrp : null,
          mrp: numMrp,
          stock: Number(stock) || 0,
          unit,
          quantity: `1 ${unit}`,
          description: description.trim() || undefined,
          status,
          image_url: imagePreview,
        });
      }

      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save product(s). Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-150">
      {/* ── TOP HEADER (CLEAN, MATCHING PRODUCTS CATALOG LAYOUT) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-transparent">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer shadow-2xs shrink-0"
            title="Back to Products"
          >
            <span>←</span>
            <span>Back to Products</span>
          </button>

          <div>
            <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
              {mode === "batch"
                ? "Batch Add Multiple Products"
                : editProduct
                ? `Edit: ${editProduct.name}`
                : "Add New Product"}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {mode === "batch"
                ? "Add multiple grocery items with auto image suggestions & submit together"
                : "Create a single item in your store inventory"}
            </p>
          </div>
        </div>

        {/* Mode Switcher Buttons (Matching Products Catalog Header Actions) */}
        {!editProduct && (
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setMode("single")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === "single"
                  ? "bg-[#5B21F5] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>＋</span>
              <span>Add Single Product</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("batch")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === "batch"
                  ? "bg-[#5B21F5] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>📋</span>
              <span>Add Multiple Products</span>
              {batchItems.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-white text-[#5B21F5] text-[10px] font-black">
                  {batchItems.length}
                </span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ── WORKSPACE CONTENT (MATCHING PRODUCTS CATALOG WIDTH & PADDING) ── */}
      <main className="w-full space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 shadow-2xs">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ─────────────────────────────────────────────────────────────────────────────
              MODE 1: SINGLE PRODUCT FORM (CLEAN WHITE CARD)
          ───────────────────────────────────────────────────────────────────────────── */}
          {mode === "single" && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-2xs space-y-5">
              {/* Product Name with Smart Hindi/English Image Suggestion */}
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Product Name * <span className="text-[11px] font-normal text-[#64748B]">(English or Hindi e.g. Tamatar, Aalu, Milk, Maggi)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh Tomato 1kg / टमाटर"
                  required
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] bg-white font-medium"
                />

                {/* Auto Suggested Images Algorithm (Hindi + English) - Only show when name is entered */}
                {name.trim().length >= 2 && singleSuggestions.length > 0 && (
                  <div className="mt-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] animate-fadeIn">
                    <div className="text-[11px] font-bold text-[#475569] mb-2 flex items-center justify-between">
                      <span>Suggested Photos for &ldquo;{name.trim()}&rdquo; (Tap to select):</span>
                      <span className="text-[10px] text-[#64748B] font-normal">Auto-detected</span>
                    </div>
                    <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                      {singleSuggestions.map((sug, idx) => {
                        const isSelected = imagePreview === sug.url;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setImagePreview(sug.url)}
                            className={`relative flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer shrink-0 bg-white ${
                              isSelected
                                ? "border-[#5B21F5] shadow-xs scale-105"
                                : "border-[#E2E8F0] hover:border-[#5B21F5]/50"
                            }`}
                          >
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                              <img
                                src={sug.url}
                                alt={sug.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="text-[9.5px] font-semibold text-[#334155] max-w-[68px] truncate text-center">
                              {sug.name.split(" ")[0]}
                            </span>
                            {isSelected && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#5B21F5] text-white rounded-full flex items-center justify-center text-[9px] font-bold shadow-xs">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Photo Upload: Camera or Gallery */}
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Or Upload Your Own Photo
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={galleryInputRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="hidden"
                  />
                  <input
                    type="file"
                    ref={cameraInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs hover:bg-[#DDD6FE] transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🖼️</span> Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs hover:bg-emerald-100 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>📷</span> Take Photo
                  </button>

                  <div className="flex items-center gap-2 ml-auto">
                    <span className="text-[11px] text-[#64748B]">Selected:</span>
                    <img
                      src={imagePreview}
                      alt="Selected"
                      className="w-9 h-9 object-cover rounded-lg border border-[#E2E8F0]"
                    />
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Price & MRP */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="e.g. 22"
                    required
                    min="0"
                    step="0.5"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    MRP (₹) <span className="font-normal text-[#64748B]">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    placeholder="e.g. 30"
                    min="0"
                    step="0.5"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
              </div>

              {/* Stock Quantity & Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="100"
                    required
                    min="0"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Unit *
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description (Optional) */}
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                  Description <span className="font-normal text-[#64748B]">(Optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fresh and naturally ripened farm vegetables..."
                  rows={2}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              {/* Status Radio Buttons */}
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1.5">
                  Product Status
                </label>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#1E1B4B]">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === "published"}
                      onChange={() => setStatus("published")}
                      className="text-[#5B21F5] focus:ring-[#5B21F5]"
                    />
                    <span>Active (Available in store)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#64748B]">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === "inactive"}
                      onChange={() => setStatus("inactive")}
                      className="text-[#5B21F5] focus:ring-[#5B21F5]"
                    />
                    <span>Inactive (Draft / Hidden)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────────────────────
              MODE 2: ADD MULTIPLE PRODUCTS (REALTIME BATCH LIST + ADD MORE PRODUCT)
          ───────────────────────────────────────────────────────────────────────────── */}
          {mode === "batch" && (
            <div className="space-y-6">
              {/* LIST OF ENTERED PRODUCTS IN CURRENT BATCH */}
              {batchItems.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                    <span className="text-xs font-bold text-[#1E1B4B]">
                      Entered Products List ({batchItems.length})
                    </span>
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      Ready for batch submission
                    </span>
                  </div>

                  <div className="divide-y divide-[#F1F5F9]">
                    {batchItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="w-11 h-11 object-cover rounded-xl border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                              {index + 1}. {item.name}
                            </div>
                            <div className="text-[11px] text-[#64748B] flex items-center gap-2 mt-0.5">
                              <span className="font-bold text-emerald-600">₹{item.price}</span>
                              {Number(item.mrp) > Number(item.price) && (
                                <span className="line-through text-gray-400">₹{item.mrp}</span>
                              )}
                              <span>• {item.stock} {item.unit}</span>
                              <span>• {item.category}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveBatchItem(item.id)}
                          className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0"
                          title="Remove item from batch"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INPUT FORM FOR ADDING NEXT PRODUCT */}
              <div className="bg-white rounded-2xl border-2 border-dashed border-[#C7D2FE] p-4 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                  <span className="text-xs sm:text-sm font-extrabold text-[#5B21F5]">
                    ＋ Add New Product Entry #{batchItems.length + 1}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Type name & details, then click Add More
                  </span>
                </div>

                {/* Name with Hindi/English Auto Suggestions */}
                <div>
                  <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                    Product Name * <span className="text-[11px] font-normal text-[#64748B]">(English or Hindi e.g. Tamatar, Pyaz, Aalu, Milk, Maggi)</span>
                  </label>
                  <input
                    type="text"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    placeholder="e.g. Onion 1kg / प्याज / Tomato 1kg"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-medium"
                  />

                  {/* Auto-Suggested Images - Only show when batchName has input */}
                  {batchName.trim().length >= 2 && batchSuggestions.length > 0 && (
                    <div className="mt-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] animate-fadeIn">
                      <div className="text-[11px] font-bold text-[#475569] mb-1.5 flex items-center justify-between">
                        <span>Suggested Photos for &ldquo;{batchName.trim()}&rdquo; (Tap to select):</span>
                        <span className="text-[10px] text-[#64748B] font-normal">Auto-detected</span>
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                        {batchSuggestions.map((sug, idx) => {
                          const isSelected = batchImage === sug.url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setBatchImage(sug.url)}
                              className={`relative flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer shrink-0 bg-white ${
                                isSelected
                                  ? "border-[#5B21F5] shadow-xs scale-105"
                                  : "border-[#E2E8F0] hover:border-[#5B21F5]/50"
                              }`}
                            >
                              <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                                <img
                                  src={sug.url}
                                  alt={sug.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <span className="text-[9px] font-semibold text-[#334155] max-w-[60px] truncate text-center">
                                {sug.name.split(" ")[0]}
                              </span>
                              {isSelected && (
                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#5B21F5] text-white rounded-full flex items-center justify-center text-[8px] font-bold">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Photo Upload: Camera or Gallery for Batch */}
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={batchGalleryRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="hidden"
                  />
                  <input
                    type="file"
                    ref={batchCameraRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => batchGalleryRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs hover:bg-[#DDD6FE] transition-colors cursor-pointer"
                  >
                    🖼️ Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => batchCameraRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    📷 Take Photo
                  </button>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <span className="text-[10px] text-[#64748B]">Selected:</span>
                    <img
                      src={batchImage}
                      alt=""
                      className="w-7 h-7 object-cover rounded-md border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                {/* Price, MRP, Stock, Unit in a 4-Col Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-[#64748B] block mb-0.5">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      value={batchPrice}
                      onChange={(e) => setBatchPrice(e.target.value)}
                      placeholder="e.g. 24"
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#64748B] block mb-0.5">
                      MRP (₹) Optional
                    </label>
                    <input
                      type="number"
                      value={batchMrp}
                      onChange={(e) => setBatchMrp(e.target.value)}
                      placeholder="e.g. 30"
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#64748B] block mb-0.5">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={batchStock}
                      onChange={(e) => setBatchStock(e.target.value)}
                      placeholder="100"
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#64748B] block mb-0.5">
                      Unit *
                    </label>
                    <select
                      value={batchUnit}
                      onChange={(e) => setBatchUnit(e.target.value)}
                      className="w-full px-2 py-2 text-xs rounded-lg border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="text-[10px] font-bold text-[#64748B] block mb-0.5">
                    Category
                  </label>
                  <select
                    value={batchCategory}
                    onChange={(e) => setBatchCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* + Add to List Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleAddMoreProduct}
                    className="w-full py-2.5 rounded-xl border border-[#5B21F5] bg-purple-50/70 hover:bg-purple-100/70 text-[#5B21F5] font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <span>＋</span> Add This Product &amp; Add More
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── BOTTOM STICKY ACTION BAR ── */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-[#CBD5E1] bg-white text-[#475569] font-bold text-xs sm:text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {mode === "batch" ? (
              <button
                type="submit"
                disabled={isSaving || (batchItems.length === 0 && !batchName.trim())}
                className="flex-1 py-3 px-6 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSaving
                  ? "Saving All Products to Store..."
                  : `Submit All Products (${batchItems.length + (batchName.trim() ? 1 : 0)})`}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-3 px-6 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "Saving Product..." : editProduct ? "Save Changes" : "Save Product to Store"}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
};
