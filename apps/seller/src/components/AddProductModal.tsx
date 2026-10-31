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
    <div className="seller-sizing-w-full seller-spacing-space-y-5 seller-animation-enter seller-animation-fade-in seller-interaction-duration-150">
      {/* ── TOP HEADER (CLEAN, MATCHING PRODUCTS CATALOG LAYOUT) ── */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-type-bg-transparent">
        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
          <button
            type="button"
            onClick={onClose}
            className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-300 seller-type-bg-white seller-hover-type-bg-slate-50 seller-color-text-slate-700 seller-type-font-bold seller-type-text-xs seller-interaction-transition-colors seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-layout-shrink-0"
            title="Back to Products"
          >
            <span>←</span>
            <span>Back to Products</span>
          </button>

          <div>
            <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
              {mode === "batch"
                ? "Batch Add Multiple Products"
                : editProduct
                ? `Edit: ${editProduct.name}`
                : "Add New Product"}
            </h2>
            <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
              {mode === "batch"
                ? "Add multiple grocery items with auto image suggestions & submit together"
                : "Create a single item in your store inventory"}
            </p>
          </div>
        </div>

        {/* Mode Switcher Buttons (Matching Products Catalog Header Actions) */}
        {!editProduct && (
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-self-start seller-sm-layout-self-auto seller-layout-shrink-0">
            <button
              type="button"
              onClick={() => setMode("single")}
              className={`seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer ${
                mode === "single"
                  ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-xs"
                  : "seller-type-bg-white seller-color-text-slate-600 seller-surface-border seller-color-border-slate-200 seller-hover-type-bg-slate-50"
              }`}
            >
              <span>＋</span>
              <span>Add Single Product</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("batch")}
              className={`seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer ${
                mode === "batch"
                  ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-xs"
                  : "seller-type-bg-white seller-color-text-slate-600 seller-surface-border seller-color-border-slate-200 seller-hover-type-bg-slate-50"
              }`}
            >
              <span>📋</span>
              <span>Add Multiple Products</span>
              {batchItems.length > 0 && (
                <span className="seller-spacing-px-1-5 seller-spacing-py-0-2 seller-surface-rounded-full seller-type-bg-white seller-color-text-5b21f5 seller-color-text-10px seller-type-font-black">
                  {batchItems.length}
                </span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ── WORKSPACE CONTENT (MATCHING PRODUCTS CATALOG WIDTH & PADDING) ── */}
      <main className="seller-sizing-w-full seller-spacing-space-y-6">
        {error && (
          <div className="seller-spacing-p-3-5 seller-surface-rounded-xl seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200 seller-color-text-rose-700 seller-type-text-xs seller-type-font-semibold seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-surface-shadow-2xs">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="seller-spacing-space-y-6">
          {/* ─────────────────────────────────────────────────────────────────────────────
              MODE 1: SINGLE PRODUCT FORM (CLEAN WHITE CARD)
          ───────────────────────────────────────────────────────────────────────────── */}
          {mode === "single" && (
            <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-spacing-p-5 seller-sm-spacing-p-7 seller-surface-shadow-2xs seller-spacing-space-y-5">
              {/* Product Name with Smart Hindi/English Image Suggestion */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Product Name * <span className="seller-color-text-11px seller-type-font-normal seller-color-text-64748b">(English or Hindi e.g. Tamatar, Aalu, Milk, Maggi)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh Tomato 1kg / टमाटर"
                  required
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white seller-type-font-medium"
                />

                {/* Auto Suggested Images Algorithm (Hindi + English) - Only show when name is entered */}
                {name.trim().length >= 2 && singleSuggestions.length > 0 && (
                  <div className="seller-spacing-mt-2-5 seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0 seller-animation-fade-in-36626c">
                    <div className="seller-color-text-11px seller-type-font-bold seller-color-text-475569 seller-spacing-mb-2 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                      <span>Suggested Photos for &ldquo;{name.trim()}&rdquo; (Tap to select):</span>
                      <span className="seller-color-text-10px seller-color-text-64748b seller-type-font-normal">Auto-detected</span>
                    </div>
                    <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-layout-overflow-x-auto seller-spacing-pb-1 seller-utility-scrollbar-none">
                      {singleSuggestions.map((sug, idx) => {
                        const isSelected = imagePreview === sug.url;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setImagePreview(sug.url)}
                            className={`seller-layout-relative seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-spacing-gap-1 seller-spacing-p-1-5 seller-surface-rounded-xl seller-surface-border-2 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-shrink-0 seller-type-bg-white ${
                              isSelected
                                ? "seller-color-border-5b21f5 seller-surface-shadow-xs seller-interaction-scale-105"
                                : "seller-color-border-e2e8f0 seller-hover-color-border-5b21f5-50"
                            }`}
                          >
                            <div className="seller-sizing-w-16 seller-sizing-h-16 seller-surface-rounded-lg seller-layout-overflow-hidden seller-type-bg-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-center">
                              <img
                                src={sug.url}
                                alt={sug.name}
                                className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover"
                              />
                            </div>
                            <span className="seller-color-text-9-5px seller-type-font-semibold seller-color-text-334155 seller-sizing-max-w-68px seller-type-truncate seller-color-text-center">
                              {sug.name.split(" ")[0]}
                            </span>
                            {isSelected && (
                              <span className="seller-layout-absolute seller-utility-top-1 seller-utility-right-1 seller-sizing-w-4 seller-sizing-h-4 seller-type-bg-5b21f5 seller-color-text-white seller-surface-rounded-full seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-9px seller-type-font-bold seller-surface-shadow-xs">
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
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Or Upload Your Own Photo
                </label>
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                  <input
                    type="file"
                    ref={galleryInputRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="seller-layout-hidden"
                  />
                  <input
                    type="file"
                    ref={cameraInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="seller-layout-hidden"
                  />

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-hover-type-bg-ddd6fe seller-interaction-transition-colors seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5"
                  >
                    <span>🖼️</span> Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-type-font-bold seller-type-text-xs seller-hover-type-bg-emerald-100 seller-interaction-transition-colors seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5"
                  >
                    <span>📷</span> Take Photo
                  </button>

                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-ml-auto">
                    <span className="seller-color-text-11px seller-color-text-64748b">Selected:</span>
                    <img
                      src={imagePreview}
                      alt="Selected"
                      className="seller-sizing-w-9 seller-sizing-h-9 seller-layout-object-cover seller-surface-rounded-lg seller-surface-border seller-color-border-e2e8f0"
                    />
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Price & MRP */}
              <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-4">
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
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
                    className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    MRP (₹) <span className="seller-type-font-normal seller-color-text-64748b">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    placeholder="e.g. 30"
                    min="0"
                    step="0.5"
                    className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
              </div>

              {/* Stock Quantity & Unit */}
              <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-4">
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="100"
                    required
                    min="0"
                    className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  />
                </div>
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Unit *
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description (Optional) */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                  Description <span className="seller-type-font-normal seller-color-text-64748b">(Optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fresh and naturally ripened farm vegetables..."
                  rows={2}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
              </div>

              {/* Status Radio Buttons */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1-5">
                  Product Status
                </label>
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-6">
                  <label className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-interaction-cursor-pointer seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === "published"}
                      onChange={() => setStatus("published")}
                      className="seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5"
                    />
                    <span>Active (Available in store)</span>
                  </label>
                  <label className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-interaction-cursor-pointer seller-type-text-xs seller-type-font-semibold seller-color-text-64748b">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === "inactive"}
                      onChange={() => setStatus("inactive")}
                      className="seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5"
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
            <div className="seller-spacing-space-y-6">
              {/* LIST OF ENTERED PRODUCTS IN CURRENT BATCH */}
              {batchItems.length > 0 && (
                <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-shadow-2xs seller-spacing-space-y-3">
                  <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-2 seller-color-border-b seller-color-border-f1f5f9">
                    <span className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b">
                      Entered Products List ({batchItems.length})
                    </span>
                    <span className="seller-color-text-11px seller-color-text-emerald-600 seller-type-font-semibold">
                      Ready for batch submission
                    </span>
                  </div>

                  <div className="seller-surface-divide-y seller-surface-divide-f1f5f9">
                    {batchItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="seller-spacing-py-2-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-interaction-group"
                      >
                        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-sizing-min-w-0">
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="seller-sizing-w-11 seller-sizing-h-11 seller-layout-object-cover seller-surface-rounded-xl seller-surface-border seller-color-border-gray-200 seller-layout-shrink-0"
                          />
                          <div className="seller-sizing-min-w-0">
                            <div className="seller-type-text-xs seller-sm-type-text-sm seller-type-font-bold seller-color-text-0f172a seller-type-truncate">
                              {index + 1}. {item.name}
                            </div>
                            <div className="seller-color-text-11px seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-mt-0-5">
                              <span className="seller-type-font-bold seller-color-text-emerald-600">₹{item.price}</span>
                              {Number(item.mrp) > Number(item.price) && (
                                <span className="seller-utility-line-through seller-color-text-gray-400">₹{item.mrp}</span>
                              )}
                              <span>• {item.stock} {item.unit}</span>
                              <span>• {item.category}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveBatchItem(item.id)}
                          className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-rose-50 seller-color-text-rose-500 seller-hover-type-bg-rose-100 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs seller-interaction-transition-colors seller-interaction-cursor-pointer seller-layout-shrink-0"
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
              <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border-2 seller-surface-border-dashed seller-color-border-c7d2fe seller-spacing-p-4 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-2 seller-color-border-b seller-color-border-f1f5f9">
                  <span className="seller-type-text-xs seller-sm-type-text-sm seller-type-font-extrabold seller-color-text-5b21f5">
                    ＋ Add New Product Entry #{batchItems.length + 1}
                  </span>
                  <span className="seller-color-text-11px seller-color-text-64748b">
                    Type name & details, then click Add More
                  </span>
                </div>

                {/* Name with Hindi/English Auto Suggestions */}
                <div>
                  <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
                    Product Name * <span className="seller-color-text-11px seller-type-font-normal seller-color-text-64748b">(English or Hindi e.g. Tamatar, Pyaz, Aalu, Milk, Maggi)</span>
                  </label>
                  <input
                    type="text"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    placeholder="e.g. Onion 1kg / प्याज / Tomato 1kg"
                    className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-sm-type-text-sm seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-medium"
                  />

                  {/* Auto-Suggested Images - Only show when batchName has input */}
                  {batchName.trim().length >= 2 && batchSuggestions.length > 0 && (
                    <div className="seller-spacing-mt-2-5 seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0 seller-animation-fade-in-36626c">
                      <div className="seller-color-text-11px seller-type-font-bold seller-color-text-475569 seller-spacing-mb-1-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                        <span>Suggested Photos for &ldquo;{batchName.trim()}&rdquo; (Tap to select):</span>
                        <span className="seller-color-text-10px seller-color-text-64748b seller-type-font-normal">Auto-detected</span>
                      </div>
                      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-overflow-x-auto seller-spacing-pb-1 seller-utility-scrollbar-none">
                        {batchSuggestions.map((sug, idx) => {
                          const isSelected = batchImage === sug.url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setBatchImage(sug.url)}
                              className={`seller-layout-relative seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-spacing-gap-1 seller-spacing-p-1-5 seller-surface-rounded-xl seller-surface-border-2 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-shrink-0 seller-type-bg-white ${
                                isSelected
                                  ? "seller-color-border-5b21f5 seller-surface-shadow-xs seller-interaction-scale-105"
                                  : "seller-color-border-e2e8f0 seller-hover-color-border-5b21f5-50"
                              }`}
                            >
                              <div className="seller-sizing-w-14 seller-sizing-h-14 seller-surface-rounded-lg seller-layout-overflow-hidden seller-type-bg-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-center">
                                <img
                                  src={sug.url}
                                  alt={sug.name}
                                  className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover"
                                />
                              </div>
                              <span className="seller-color-text-9px seller-type-font-semibold seller-color-text-334155 seller-sizing-max-w-60px seller-type-truncate seller-color-text-center">
                                {sug.name.split(" ")[0]}
                              </span>
                              {isSelected && (
                                <span className="seller-layout-absolute seller-utility-top-1 seller-utility-right-1 seller-sizing-w-3-5 seller-sizing-h-3-5 seller-type-bg-5b21f5 seller-color-text-white seller-surface-rounded-full seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-8px seller-type-font-bold">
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
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                  <input
                    type="file"
                    ref={batchGalleryRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="seller-layout-hidden"
                  />
                  <input
                    type="file"
                    ref={batchCameraRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="seller-layout-hidden"
                  />

                  <button
                    type="button"
                    onClick={() => batchGalleryRef.current?.click()}
                    className="seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-hover-type-bg-ddd6fe seller-interaction-transition-colors seller-interaction-cursor-pointer"
                  >
                    🖼️ Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => batchCameraRef.current?.click()}
                    className="seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-type-font-bold seller-type-text-xs seller-hover-type-bg-emerald-100 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                  >
                    📷 Take Photo
                  </button>
                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-ml-auto">
                    <span className="seller-color-text-10px seller-color-text-64748b">Selected:</span>
                    <img
                      src={batchImage}
                      alt=""
                      className="seller-sizing-w-7 seller-sizing-h-7 seller-layout-object-cover seller-surface-rounded-md seller-surface-border seller-color-border-e2e8f0"
                    />
                  </div>
                </div>

                {/* Price, MRP, Stock, Unit in a 4-Col Grid */}
                <div className="seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-4 seller-spacing-gap-3">
                  <div>
                    <label className="seller-color-text-10px seller-type-font-bold seller-color-text-64748b seller-layout-block seller-spacing-mb-0-5">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      value={batchPrice}
                      onChange={(e) => setBatchPrice(e.target.value)}
                      placeholder="e.g. 24"
                      className="seller-sizing-w-full seller-spacing-px-2-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                    />
                  </div>
                  <div>
                    <label className="seller-color-text-10px seller-type-font-bold seller-color-text-64748b seller-layout-block seller-spacing-mb-0-5">
                      MRP (₹) Optional
                    </label>
                    <input
                      type="number"
                      value={batchMrp}
                      onChange={(e) => setBatchMrp(e.target.value)}
                      placeholder="e.g. 30"
                      className="seller-sizing-w-full seller-spacing-px-2-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                    />
                  </div>
                  <div>
                    <label className="seller-color-text-10px seller-type-font-bold seller-color-text-64748b seller-layout-block seller-spacing-mb-0-5">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={batchStock}
                      onChange={(e) => setBatchStock(e.target.value)}
                      placeholder="100"
                      className="seller-sizing-w-full seller-spacing-px-2-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                    />
                  </div>
                  <div>
                    <label className="seller-color-text-10px seller-type-font-bold seller-color-text-64748b seller-layout-block seller-spacing-mb-0-5">
                      Unit *
                    </label>
                    <select
                      value={batchUnit}
                      onChange={(e) => setBatchUnit(e.target.value)}
                      className="seller-sizing-w-full seller-spacing-px-2 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="seller-color-text-10px seller-type-font-bold seller-color-text-64748b seller-layout-block seller-spacing-mb-0-5">
                    Category
                  </label>
                  <select
                    value={batchCategory}
                    onChange={(e) => setBatchCategory(e.target.value)}
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* + Add to List Button */}
                <div className="seller-spacing-pt-2">
                  <button
                    type="button"
                    onClick={handleAddMoreProduct}
                    className="seller-sizing-w-full seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-5b21f5 seller-type-bg-purple-50-70 seller-hover-type-bg-purple-100-70 seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-sm-type-text-sm seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-1-5 seller-interaction-cursor-pointer seller-surface-shadow-2xs"
                  >
                    <span>＋</span> Add This Product &amp; Add More
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── BOTTOM STICKY ACTION BAR ── */}
          <div className="seller-spacing-pt-4 seller-color-border-t seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-4">
            <button
              type="button"
              onClick={onClose}
              className="seller-spacing-px-5 seller-spacing-py-3 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-color-text-475569 seller-type-font-bold seller-type-text-xs seller-sm-type-text-sm seller-hover-type-bg-f8fafc seller-interaction-transition-colors seller-interaction-cursor-pointer"
            >
              Cancel
            </button>

            {mode === "batch" ? (
              <button
                type="submit"
                disabled={isSaving || (batchItems.length === 0 && !batchName.trim())}
                className="seller-layout-flex-1 seller-spacing-py-3 seller-spacing-px-6 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-extrabold seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer seller-disabled-effect-opacity-50"
              >
                {isSaving
                  ? "Saving All Products to Store..."
                  : `Submit All Products (${batchItems.length + (batchName.trim() ? 1 : 0)})`}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSaving}
                className="seller-layout-flex-1 seller-spacing-py-3 seller-spacing-px-6 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-extrabold seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer seller-disabled-effect-opacity-50"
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
