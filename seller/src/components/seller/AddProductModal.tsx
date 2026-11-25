import React, { useState, useEffect, useRef } from "react";
import type { SellerProduct, ProductStatus } from "@seller/types/seller";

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
    <div className="selleraddproductmodal__container-001 animate-in fade-in">
      {/* ── TOP HEADER (CLEAN, MATCHING PRODUCTS CATALOG LAYOUT) ── */}
      <div className="selleraddproductmodal__layout-001">
        <div className="selleraddproductmodal__layout-002">
          <button
            type="button"
            onClick={onClose}
            className="selleraddproductmodal__action-button-001"
            title="Back to Products"
          >
            <span>←</span>
            <span>Back to Products</span>
          </button>

          <div>
            <h2 className="selleraddproductmodal__heading-001">
              {mode === "batch"
                ? "Batch Add Multiple Products"
                : editProduct
                ? `Edit: ${editProduct.name}`
                : "Add New Product"}
            </h2>
            <p className="selleraddproductmodal__copy-001">
              {mode === "batch"
                ? "Add multiple grocery items with auto image suggestions & submit together"
                : "Create a single item in your store inventory"}
            </p>
          </div>
        </div>

        {/* Mode Switcher Buttons (Matching Products Catalog Header Actions) */}
        {!editProduct && (
          <div className="selleraddproductmodal__layout-003">
            <button
              type="button"
              onClick={() => setMode("single")}
              className={`selleraddproductmodal__action-button-002 ${
                mode === "single"
                  ? "selleraddproductmodal__action-button-003"
                  : "selleraddproductmodal__action-button-004"
              }`}
            >
              <span>＋</span>
              <span>Add Single Product</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("batch")}
              className={`selleraddproductmodal__action-button-002 ${
                mode === "batch"
                  ? "selleraddproductmodal__action-button-003"
                  : "selleraddproductmodal__action-button-004"
              }`}
            >
              <span>📋</span>
              <span>Add Multiple Products</span>
              {batchItems.length > 0 && (
                <span className="selleraddproductmodal__status-badge-001 py-0.2">
                  {batchItems.length}
                </span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ── WORKSPACE CONTENT (MATCHING PRODUCTS CATALOG WIDTH & PADDING) ── */}
      <main className="selleraddproductmodal__main-001">
        {error && (
          <div className="selleraddproductmodal__layout-004">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="selleraddproductmodal__form-001">
          {/* ─────────────────────────────────────────────────────────────────────────────
              MODE 1: SINGLE PRODUCT FORM (CLEAN WHITE CARD)
          ───────────────────────────────────────────────────────────────────────────── */}
          {mode === "single" && (
            <div className="selleraddproductmodal__card-001">
              {/* Product Name with Smart Hindi/English Image Suggestion */}
              <div>
                <label className="selleraddproductmodal__field-label-001">
                  Product Name * <span className="selleraddproductmodal__text-001">(English or Hindi e.g. Tamatar, Aalu, Milk, Maggi)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh Tomato 1kg / टमाटर"
                  required
                  className="selleraddproductmodal__form-field-001"
                />

                {/* Auto Suggested Images Algorithm (Hindi + English) - Only show when name is entered */}
                {name.trim().length >= 2 && singleSuggestions.length > 0 && (
                  <div className="selleraddproductmodal__container-002 animate-fadeIn">
                    <div className="selleraddproductmodal__layout-005">
                      <span>Suggested Photos for &ldquo;{name.trim()}&rdquo; (Tap to select):</span>
                      <span className="selleraddproductmodal__text-002">Auto-detected</span>
                    </div>
                    <div className="selleraddproductmodal__layout-006">
                      {singleSuggestions.map((sug, idx) => {
                        const isSelected = imagePreview === sug.url;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setImagePreview(sug.url)}
                            className={`selleraddproductmodal__action-button-005 ${
                              isSelected
                                ? "selleraddproductmodal__action-button-006"
                                : "selleraddproductmodal__action-button-007"
                            }`}
                          >
                            <div className="selleraddproductmodal__layout-007">
                              <img
                                src={sug.url}
                                alt={sug.name}
                                className="selleraddproductmodal__image-001"
                              />
                            </div>
                            <span className="selleraddproductmodal__text-003">
                              {sug.name.split(" ")[0]}
                            </span>
                            {isSelected && (
                              <span className="selleraddproductmodal__status-badge-002">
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
                <label className="selleraddproductmodal__field-label-001">
                  Or Upload Your Own Photo
                </label>
                <div className="selleraddproductmodal__layout-002">
                  <input
                    type="file"
                    ref={galleryInputRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="selleraddproductmodal__form-field-002"
                  />
                  <input
                    type="file"
                    ref={cameraInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, false)}
                    className="selleraddproductmodal__form-field-002"
                  />

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="selleraddproductmodal__action-button-008"
                  >
                    <span>🖼️</span> Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="selleraddproductmodal__success-button-001"
                  >
                    <span>📷</span> Take Photo
                  </button>

                  <div className="selleraddproductmodal__layout-008">
                    <span className="selleraddproductmodal__text-004">Selected:</span>
                    <img
                      src={imagePreview}
                      alt="Selected"
                      className="selleraddproductmodal__image-002"
                    />
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="selleraddproductmodal__field-label-001">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="selleraddproductmodal__form-field-003"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Price & MRP */}
              <div className="selleraddproductmodal__grid-001">
                <div>
                  <label className="selleraddproductmodal__field-label-001">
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
                    className="selleraddproductmodal__form-field-004"
                  />
                </div>
                <div>
                  <label className="selleraddproductmodal__field-label-001">
                    MRP (₹) <span className="selleraddproductmodal__text-005">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    placeholder="e.g. 30"
                    min="0"
                    step="0.5"
                    className="selleraddproductmodal__form-field-004"
                  />
                </div>
              </div>

              {/* Stock Quantity & Unit */}
              <div className="selleraddproductmodal__grid-001">
                <div>
                  <label className="selleraddproductmodal__field-label-001">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="100"
                    required
                    min="0"
                    className="selleraddproductmodal__form-field-004"
                  />
                </div>
                <div>
                  <label className="selleraddproductmodal__field-label-001">
                    Unit *
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="selleraddproductmodal__form-field-003"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description (Optional) */}
              <div>
                <label className="selleraddproductmodal__field-label-001">
                  Description <span className="selleraddproductmodal__text-005">(Optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fresh and naturally ripened farm vegetables..."
                  rows={2}
                  className="selleraddproductmodal__form-field-005"
                />
              </div>

              {/* Status Radio Buttons */}
              <div>
                <label className="selleraddproductmodal__field-label-002">
                  Product Status
                </label>
                <div className="selleraddproductmodal__layout-009">
                  <label className="selleraddproductmodal__field-label-003">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === "published"}
                      onChange={() => setStatus("published")}
                      className="selleraddproductmodal__form-field-006"
                    />
                    <span>Active (Available in store)</span>
                  </label>
                  <label className="selleraddproductmodal__field-label-004">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === "inactive"}
                      onChange={() => setStatus("inactive")}
                      className="selleraddproductmodal__form-field-006"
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
            <div className="selleraddproductmodal__container-003">
              {/* LIST OF ENTERED PRODUCTS IN CURRENT BATCH */}
              {batchItems.length > 0 && (
                <div className="selleraddproductmodal__card-002">
                  <div className="selleraddproductmodal__layout-010">
                    <span className="selleraddproductmodal__text-006">
                      Entered Products List ({batchItems.length})
                    </span>
                    <span className="selleraddproductmodal__text-007">
                      Ready for batch submission
                    </span>
                  </div>

                  <div className="selleraddproductmodal__container-004">
                    {batchItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="selleraddproductmodal__layout-011"
                      >
                        <div className="selleraddproductmodal__layout-012">
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="selleraddproductmodal__image-003"
                          />
                          <div className="selleraddproductmodal__container-005">
                            <div className="selleraddproductmodal__container-006">
                              {index + 1}. {item.name}
                            </div>
                            <div className="selleraddproductmodal__layout-013">
                              <span className="selleraddproductmodal__text-008">₹{item.price}</span>
                              {Number(item.mrp) > Number(item.price) && (
                                <span className="selleraddproductmodal__text-009">₹{item.mrp}</span>
                              )}
                              <span>• {item.stock} {item.unit}</span>
                              <span>• {item.category}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveBatchItem(item.id)}
                          className="selleraddproductmodal__danger-button-001"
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
              <div className="selleraddproductmodal__container-007">
                <div className="selleraddproductmodal__layout-010">
                  <span className="selleraddproductmodal__text-010">
                    ＋ Add New Product Entry #{batchItems.length + 1}
                  </span>
                  <span className="selleraddproductmodal__text-004">
                    Type name & details, then click Add More
                  </span>
                </div>

                {/* Name with Hindi/English Auto Suggestions */}
                <div>
                  <label className="selleraddproductmodal__field-label-001">
                    Product Name * <span className="selleraddproductmodal__text-001">(English or Hindi e.g. Tamatar, Pyaz, Aalu, Milk, Maggi)</span>
                  </label>
                  <input
                    type="text"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    placeholder="e.g. Onion 1kg / प्याज / Tomato 1kg"
                    className="selleraddproductmodal__form-field-007"
                  />

                  {/* Auto-Suggested Images - Only show when batchName has input */}
                  {batchName.trim().length >= 2 && batchSuggestions.length > 0 && (
                    <div className="selleraddproductmodal__container-002 animate-fadeIn">
                      <div className="selleraddproductmodal__layout-014">
                        <span>Suggested Photos for &ldquo;{batchName.trim()}&rdquo; (Tap to select):</span>
                        <span className="selleraddproductmodal__text-002">Auto-detected</span>
                      </div>
                      <div className="selleraddproductmodal__layout-015">
                        {batchSuggestions.map((sug, idx) => {
                          const isSelected = batchImage === sug.url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setBatchImage(sug.url)}
                              className={`selleraddproductmodal__action-button-005 ${
                                isSelected
                                  ? "selleraddproductmodal__action-button-006"
                                  : "selleraddproductmodal__action-button-007"
                              }`}
                            >
                              <div className="selleraddproductmodal__layout-016">
                                <img
                                  src={sug.url}
                                  alt={sug.name}
                                  className="selleraddproductmodal__image-001"
                                />
                              </div>
                              <span className="selleraddproductmodal__text-011">
                                {sug.name.split(" ")[0]}
                              </span>
                              {isSelected && (
                                <span className="selleraddproductmodal__status-badge-003">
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
                <div className="selleraddproductmodal__layout-002">
                  <input
                    type="file"
                    ref={batchGalleryRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="selleraddproductmodal__form-field-002"
                  />
                  <input
                    type="file"
                    ref={batchCameraRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, true)}
                    className="selleraddproductmodal__form-field-002"
                  />

                  <button
                    type="button"
                    onClick={() => batchGalleryRef.current?.click()}
                    className="selleraddproductmodal__action-button-009"
                  >
                    🖼️ Upload Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => batchCameraRef.current?.click()}
                    className="selleraddproductmodal__success-button-002"
                  >
                    📷 Take Photo
                  </button>
                  <div className="selleraddproductmodal__layout-017">
                    <span className="selleraddproductmodal__text-012">Selected:</span>
                    <img
                      src={batchImage}
                      alt=""
                      className="selleraddproductmodal__image-004"
                    />
                  </div>
                </div>

                {/* Price, MRP, Stock, Unit in a 4-Col Grid */}
                <div className="selleraddproductmodal__grid-002">
                  <div>
                    <label className="selleraddproductmodal__field-label-005">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      value={batchPrice}
                      onChange={(e) => setBatchPrice(e.target.value)}
                      placeholder="e.g. 24"
                      className="selleraddproductmodal__form-field-008"
                    />
                  </div>
                  <div>
                    <label className="selleraddproductmodal__field-label-005">
                      MRP (₹) Optional
                    </label>
                    <input
                      type="number"
                      value={batchMrp}
                      onChange={(e) => setBatchMrp(e.target.value)}
                      placeholder="e.g. 30"
                      className="selleraddproductmodal__form-field-008"
                    />
                  </div>
                  <div>
                    <label className="selleraddproductmodal__field-label-005">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={batchStock}
                      onChange={(e) => setBatchStock(e.target.value)}
                      placeholder="100"
                      className="selleraddproductmodal__form-field-008"
                    />
                  </div>
                  <div>
                    <label className="selleraddproductmodal__field-label-005">
                      Unit *
                    </label>
                    <select
                      value={batchUnit}
                      onChange={(e) => setBatchUnit(e.target.value)}
                      className="selleraddproductmodal__form-field-009"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="selleraddproductmodal__field-label-005">
                    Category
                  </label>
                  <select
                    value={batchCategory}
                    onChange={(e) => setBatchCategory(e.target.value)}
                    className="selleraddproductmodal__form-field-010"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* + Add to List Button */}
                <div className="selleraddproductmodal__container-008">
                  <button
                    type="button"
                    onClick={handleAddMoreProduct}
                    className="selleraddproductmodal__primary-button-001"
                  >
                    <span>＋</span> Add This Product &amp; Add More
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── BOTTOM STICKY ACTION BAR ── */}
          <div className="selleraddproductmodal__layout-018">
            <button
              type="button"
              onClick={onClose}
              className="selleraddproductmodal__action-button-010"
            >
              Cancel
            </button>

            {mode === "batch" ? (
              <button
                type="submit"
                disabled={isSaving || (batchItems.length === 0 && !batchName.trim())}
                className="selleraddproductmodal__action-button-011"
              >
                {isSaving
                  ? "Saving All Products to Store..."
                  : `Submit All Products (${batchItems.length + (batchName.trim() ? 1 : 0)})`}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSaving}
                className="selleraddproductmodal__action-button-011"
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
