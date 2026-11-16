import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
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
function getImageSuggestions(query) {
    if (!query || query.trim().length < 2)
        return [];
    const q = query.trim().toLowerCase();
    const matched = PRODUCT_IMAGE_LIBRARY.filter((item) => item.keywords.some((k) => q.includes(k) || k.includes(q)));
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
export const AddProductModal = ({ isOpen, onClose, onSave, editProduct, defaultMode = "single", inline = false, }) => {
    const [mode, setMode] = useState(defaultMode);
    // Single Product Form State (Screen 3)
    const [name, setName] = useState("");
    const [category, setCategory] = useState("Fruits & Vegetables");
    const [sellingPrice, setSellingPrice] = useState("");
    const [mrp, setMrp] = useState("");
    const [stock, setStock] = useState("100");
    const [unit, setUnit] = useState("kg");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("published");
    const [imagePreview, setImagePreview] = useState(DEFAULT_PRESET_IMAGES[0].url);
    // Batch Mode State (Screen 4)
    const [batchItems, setBatchItems] = useState([]);
    // Input fields for current item being typed in batch mode
    const [batchName, setBatchName] = useState("");
    const [batchCategory, setBatchCategory] = useState("Fruits & Vegetables");
    const [batchPrice, setBatchPrice] = useState("");
    const [batchMrp, setBatchMrp] = useState("");
    const [batchStock, setBatchStock] = useState("100");
    const [batchUnit, setBatchUnit] = useState("kg");
    const [batchImage, setBatchImage] = useState(DEFAULT_PRESET_IMAGES[0].url);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const galleryInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const batchGalleryRef = useRef(null);
    const batchCameraRef = useRef(null);
    // Lock background scroll when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        }
        else {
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
        }
        else {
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
    if (!isOpen)
        return null;
    // Single form image suggestions
    const singleSuggestions = getImageSuggestions(name);
    // Batch form image suggestions
    const batchSuggestions = getImageSuggestions(batchName);
    // File Upload Handlers
    const handlePhotoUpload = (e, isBatch = false) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === "string") {
                    if (isBatch) {
                        setBatchImage(reader.result);
                    }
                    else {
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
        const newItem = {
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
    const handleRemoveBatchItem = (id) => {
        setBatchItems((prev) => prev.filter((item) => item.id !== id));
    };
    // Submit Handler
    const handleSubmit = async (e) => {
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
            }
            else {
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
        }
        catch (err) {
            setError(err.message || "Failed to save product(s). Please try again.");
        }
        finally {
            setIsSaving(false);
        }
    };
    return (_jsxs("div", { className: "selleraddproductmodal__container-001 animate-in fade-in", children: [_jsxs("div", { className: "selleraddproductmodal__layout-001", children: [_jsxs("div", { className: "selleraddproductmodal__layout-002", children: [_jsxs("button", { type: "button", onClick: onClose, className: "selleraddproductmodal__action-button-001", title: "Back to Products", children: [_jsx("span", { children: "\u2190" }), _jsx("span", { children: "Back to Products" })] }), _jsxs("div", { children: [_jsx("h2", { className: "selleraddproductmodal__heading-001", children: mode === "batch"
                                            ? "Batch Add Multiple Products"
                                            : editProduct
                                                ? `Edit: ${editProduct.name}`
                                                : "Add New Product" }), _jsx("p", { className: "selleraddproductmodal__copy-001", children: mode === "batch"
                                            ? "Add multiple grocery items with auto image suggestions & submit together"
                                            : "Create a single item in your store inventory" })] })] }), !editProduct && (_jsxs("div", { className: "selleraddproductmodal__layout-003", children: [_jsxs("button", { type: "button", onClick: () => setMode("single"), className: `selleraddproductmodal__action-button-002 ${mode === "single"
                                    ? "selleraddproductmodal__action-button-003"
                                    : "selleraddproductmodal__action-button-004"}`, children: [_jsx("span", { children: "\uFF0B" }), _jsx("span", { children: "Add Single Product" })] }), _jsxs("button", { type: "button", onClick: () => setMode("batch"), className: `selleraddproductmodal__action-button-002 ${mode === "batch"
                                    ? "selleraddproductmodal__action-button-003"
                                    : "selleraddproductmodal__action-button-004"}`, children: [_jsx("span", { children: "\uD83D\uDCCB" }), _jsx("span", { children: "Add Multiple Products" }), batchItems.length > 0 && (_jsx("span", { className: "selleraddproductmodal__status-badge-001 py-0.2", children: batchItems.length }))] })] }))] }), _jsxs("main", { className: "selleraddproductmodal__main-001", children: [error && (_jsxs("div", { className: "selleraddproductmodal__layout-004", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: error })] })), _jsxs("form", { onSubmit: handleSubmit, className: "selleraddproductmodal__form-001", children: [mode === "single" && (_jsxs("div", { className: "selleraddproductmodal__card-001", children: [_jsxs("div", { children: [_jsxs("label", { className: "selleraddproductmodal__field-label-001", children: ["Product Name * ", _jsx("span", { className: "selleraddproductmodal__text-001", children: "(English or Hindi e.g. Tamatar, Aalu, Milk, Maggi)" })] }), _jsx("input", { type: "text", value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Fresh Tomato 1kg / \u091F\u092E\u093E\u091F\u0930", required: true, className: "selleraddproductmodal__form-field-001" }), name.trim().length >= 2 && singleSuggestions.length > 0 && (_jsxs("div", { className: "selleraddproductmodal__container-002 animate-fadeIn", children: [_jsxs("div", { className: "selleraddproductmodal__layout-005", children: [_jsxs("span", { children: ["Suggested Photos for \u201C", name.trim(), "\u201D (Tap to select):"] }), _jsx("span", { className: "selleraddproductmodal__text-002", children: "Auto-detected" })] }), _jsx("div", { className: "selleraddproductmodal__layout-006", children: singleSuggestions.map((sug, idx) => {
                                                            const isSelected = imagePreview === sug.url;
                                                            return (_jsxs("button", { type: "button", onClick: () => setImagePreview(sug.url), className: `selleraddproductmodal__action-button-005 ${isSelected
                                                                    ? "selleraddproductmodal__action-button-006"
                                                                    : "selleraddproductmodal__action-button-007"}`, children: [_jsx("div", { className: "selleraddproductmodal__layout-007", children: _jsx("img", { src: sug.url, alt: sug.name, className: "selleraddproductmodal__image-001" }) }), _jsx("span", { className: "selleraddproductmodal__text-003", children: sug.name.split(" ")[0] }), isSelected && (_jsx("span", { className: "selleraddproductmodal__status-badge-002", children: "\u2713" }))] }, idx));
                                                        }) })] }))] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-001", children: "Or Upload Your Own Photo" }), _jsxs("div", { className: "selleraddproductmodal__layout-002", children: [_jsx("input", { type: "file", ref: galleryInputRef, accept: "image/*", onChange: (e) => handlePhotoUpload(e, false), className: "selleraddproductmodal__form-field-002" }), _jsx("input", { type: "file", ref: cameraInputRef, accept: "image/*", capture: "environment", onChange: (e) => handlePhotoUpload(e, false), className: "selleraddproductmodal__form-field-002" }), _jsxs("button", { type: "button", onClick: () => galleryInputRef.current?.click(), className: "selleraddproductmodal__action-button-008", children: [_jsx("span", { children: "\uD83D\uDDBC\uFE0F" }), " Upload Gallery"] }), _jsxs("button", { type: "button", onClick: () => cameraInputRef.current?.click(), className: "selleraddproductmodal__success-button-001", children: [_jsx("span", { children: "\uD83D\uDCF7" }), " Take Photo"] }), _jsxs("div", { className: "selleraddproductmodal__layout-008", children: [_jsx("span", { className: "selleraddproductmodal__text-004", children: "Selected:" }), _jsx("img", { src: imagePreview, alt: "Selected", className: "selleraddproductmodal__image-002" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-001", children: "Category *" }), _jsx("select", { value: category, onChange: (e) => setCategory(e.target.value), className: "selleraddproductmodal__form-field-003", children: CATEGORIES.map((cat) => (_jsx("option", { value: cat, children: cat }, cat))) })] }), _jsxs("div", { className: "selleraddproductmodal__grid-001", children: [_jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-001", children: "Selling Price (\u20B9) *" }), _jsx("input", { type: "number", value: sellingPrice, onChange: (e) => setSellingPrice(e.target.value), placeholder: "e.g. 22", required: true, min: "0", step: "0.5", className: "selleraddproductmodal__form-field-004" })] }), _jsxs("div", { children: [_jsxs("label", { className: "selleraddproductmodal__field-label-001", children: ["MRP (\u20B9) ", _jsx("span", { className: "selleraddproductmodal__text-005", children: "(Optional)" })] }), _jsx("input", { type: "number", value: mrp, onChange: (e) => setMrp(e.target.value), placeholder: "e.g. 30", min: "0", step: "0.5", className: "selleraddproductmodal__form-field-004" })] })] }), _jsxs("div", { className: "selleraddproductmodal__grid-001", children: [_jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-001", children: "Stock Quantity *" }), _jsx("input", { type: "number", value: stock, onChange: (e) => setStock(e.target.value), placeholder: "100", required: true, min: "0", className: "selleraddproductmodal__form-field-004" })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-001", children: "Unit *" }), _jsx("select", { value: unit, onChange: (e) => setUnit(e.target.value), className: "selleraddproductmodal__form-field-003", children: UNITS.map((u) => (_jsx("option", { value: u, children: u }, u))) })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "selleraddproductmodal__field-label-001", children: ["Description ", _jsx("span", { className: "selleraddproductmodal__text-005", children: "(Optional)" })] }), _jsx("textarea", { value: description, onChange: (e) => setDescription(e.target.value), placeholder: "Fresh and naturally ripened farm vegetables...", rows: 2, className: "selleraddproductmodal__form-field-005" })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-002", children: "Product Status" }), _jsxs("div", { className: "selleraddproductmodal__layout-009", children: [_jsxs("label", { className: "selleraddproductmodal__field-label-003", children: [_jsx("input", { type: "radio", name: "status", value: "published", checked: status === "published", onChange: () => setStatus("published"), className: "selleraddproductmodal__form-field-006" }), _jsx("span", { children: "Active (Available in store)" })] }), _jsxs("label", { className: "selleraddproductmodal__field-label-004", children: [_jsx("input", { type: "radio", name: "status", value: "inactive", checked: status === "inactive", onChange: () => setStatus("inactive"), className: "selleraddproductmodal__form-field-006" }), _jsx("span", { children: "Inactive (Draft / Hidden)" })] })] })] })] })), mode === "batch" && (_jsxs("div", { className: "selleraddproductmodal__container-003", children: [batchItems.length > 0 && (_jsxs("div", { className: "selleraddproductmodal__card-002", children: [_jsxs("div", { className: "selleraddproductmodal__layout-010", children: [_jsxs("span", { className: "selleraddproductmodal__text-006", children: ["Entered Products List (", batchItems.length, ")"] }), _jsx("span", { className: "selleraddproductmodal__text-007", children: "Ready for batch submission" })] }), _jsx("div", { className: "selleraddproductmodal__container-004", children: batchItems.map((item, index) => (_jsxs("div", { className: "selleraddproductmodal__layout-011", children: [_jsxs("div", { className: "selleraddproductmodal__layout-012", children: [_jsx("img", { src: item.imageUrl, alt: "", className: "selleraddproductmodal__image-003" }), _jsxs("div", { className: "selleraddproductmodal__container-005", children: [_jsxs("div", { className: "selleraddproductmodal__container-006", children: [index + 1, ". ", item.name] }), _jsxs("div", { className: "selleraddproductmodal__layout-013", children: [_jsxs("span", { className: "selleraddproductmodal__text-008", children: ["\u20B9", item.price] }), Number(item.mrp) > Number(item.price) && (_jsxs("span", { className: "selleraddproductmodal__text-009", children: ["\u20B9", item.mrp] })), _jsxs("span", { children: ["\u2022 ", item.stock, " ", item.unit] }), _jsxs("span", { children: ["\u2022 ", item.category] })] })] })] }), _jsx("button", { type: "button", onClick: () => handleRemoveBatchItem(item.id), className: "selleraddproductmodal__danger-button-001", title: "Remove item from batch", children: "\u2715" })] }, item.id))) })] })), _jsxs("div", { className: "selleraddproductmodal__container-007", children: [_jsxs("div", { className: "selleraddproductmodal__layout-010", children: [_jsxs("span", { className: "selleraddproductmodal__text-010", children: ["\uFF0B Add New Product Entry #", batchItems.length + 1] }), _jsx("span", { className: "selleraddproductmodal__text-004", children: "Type name & details, then click Add More" })] }), _jsxs("div", { children: [_jsxs("label", { className: "selleraddproductmodal__field-label-001", children: ["Product Name * ", _jsx("span", { className: "selleraddproductmodal__text-001", children: "(English or Hindi e.g. Tamatar, Pyaz, Aalu, Milk, Maggi)" })] }), _jsx("input", { type: "text", value: batchName, onChange: (e) => setBatchName(e.target.value), placeholder: "e.g. Onion 1kg / \u092A\u094D\u092F\u093E\u091C / Tomato 1kg", className: "selleraddproductmodal__form-field-007" }), batchName.trim().length >= 2 && batchSuggestions.length > 0 && (_jsxs("div", { className: "selleraddproductmodal__container-002 animate-fadeIn", children: [_jsxs("div", { className: "selleraddproductmodal__layout-014", children: [_jsxs("span", { children: ["Suggested Photos for \u201C", batchName.trim(), "\u201D (Tap to select):"] }), _jsx("span", { className: "selleraddproductmodal__text-002", children: "Auto-detected" })] }), _jsx("div", { className: "selleraddproductmodal__layout-015", children: batchSuggestions.map((sug, idx) => {
                                                                    const isSelected = batchImage === sug.url;
                                                                    return (_jsxs("button", { type: "button", onClick: () => setBatchImage(sug.url), className: `selleraddproductmodal__action-button-005 ${isSelected
                                                                            ? "selleraddproductmodal__action-button-006"
                                                                            : "selleraddproductmodal__action-button-007"}`, children: [_jsx("div", { className: "selleraddproductmodal__layout-016", children: _jsx("img", { src: sug.url, alt: sug.name, className: "selleraddproductmodal__image-001" }) }), _jsx("span", { className: "selleraddproductmodal__text-011", children: sug.name.split(" ")[0] }), isSelected && (_jsx("span", { className: "selleraddproductmodal__status-badge-003", children: "\u2713" }))] }, idx));
                                                                }) })] }))] }), _jsxs("div", { className: "selleraddproductmodal__layout-002", children: [_jsx("input", { type: "file", ref: batchGalleryRef, accept: "image/*", onChange: (e) => handlePhotoUpload(e, true), className: "selleraddproductmodal__form-field-002" }), _jsx("input", { type: "file", ref: batchCameraRef, accept: "image/*", capture: "environment", onChange: (e) => handlePhotoUpload(e, true), className: "selleraddproductmodal__form-field-002" }), _jsx("button", { type: "button", onClick: () => batchGalleryRef.current?.click(), className: "selleraddproductmodal__action-button-009", children: "\uD83D\uDDBC\uFE0F Upload Gallery" }), _jsx("button", { type: "button", onClick: () => batchCameraRef.current?.click(), className: "selleraddproductmodal__success-button-002", children: "\uD83D\uDCF7 Take Photo" }), _jsxs("div", { className: "selleraddproductmodal__layout-017", children: [_jsx("span", { className: "selleraddproductmodal__text-012", children: "Selected:" }), _jsx("img", { src: batchImage, alt: "", className: "selleraddproductmodal__image-004" })] })] }), _jsxs("div", { className: "selleraddproductmodal__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-005", children: "Selling Price (\u20B9) *" }), _jsx("input", { type: "number", value: batchPrice, onChange: (e) => setBatchPrice(e.target.value), placeholder: "e.g. 24", className: "selleraddproductmodal__form-field-008" })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-005", children: "MRP (\u20B9) Optional" }), _jsx("input", { type: "number", value: batchMrp, onChange: (e) => setBatchMrp(e.target.value), placeholder: "e.g. 30", className: "selleraddproductmodal__form-field-008" })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-005", children: "Stock Quantity *" }), _jsx("input", { type: "number", value: batchStock, onChange: (e) => setBatchStock(e.target.value), placeholder: "100", className: "selleraddproductmodal__form-field-008" })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-005", children: "Unit *" }), _jsx("select", { value: batchUnit, onChange: (e) => setBatchUnit(e.target.value), className: "selleraddproductmodal__form-field-009", children: UNITS.map((u) => (_jsx("option", { value: u, children: u }, u))) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "selleraddproductmodal__field-label-005", children: "Category" }), _jsx("select", { value: batchCategory, onChange: (e) => setBatchCategory(e.target.value), className: "selleraddproductmodal__form-field-010", children: CATEGORIES.map((cat) => (_jsx("option", { value: cat, children: cat }, cat))) })] }), _jsx("div", { className: "selleraddproductmodal__container-008", children: _jsxs("button", { type: "button", onClick: handleAddMoreProduct, className: "selleraddproductmodal__primary-button-001", children: [_jsx("span", { children: "\uFF0B" }), " Add This Product & Add More"] }) })] })] })), _jsxs("div", { className: "selleraddproductmodal__layout-018", children: [_jsx("button", { type: "button", onClick: onClose, className: "selleraddproductmodal__action-button-010", children: "Cancel" }), mode === "batch" ? (_jsx("button", { type: "submit", disabled: isSaving || (batchItems.length === 0 && !batchName.trim()), className: "selleraddproductmodal__action-button-011", children: isSaving
                                            ? "Saving All Products to Store..."
                                            : `Submit All Products (${batchItems.length + (batchName.trim() ? 1 : 0)})` })) : (_jsx("button", { type: "submit", disabled: isSaving, className: "selleraddproductmodal__action-button-011", children: isSaving ? "Saving Product..." : editProduct ? "Save Changes" : "Save Product to Store" }))] })] })] })] }));
};
