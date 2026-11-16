import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { uploadSellerDocument, getStoredDocs } from "@/lib/sellerApi";
const REQUIRED_DOCS = [
    {
        type: "aadhaar_front",
        title: "Aadhaar Card (Front)",
        description: "Clear photo showing name, DOB, and Aadhaar number.",
        required: true,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
    {
        type: "aadhaar_back",
        title: "Aadhaar Card (Back)",
        description: "Photo showing full permanent address and QR code.",
        required: true,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
    {
        type: "pan_card",
        title: "PAN Card",
        description: "Business owner or proprietor PAN card for tax compliance.",
        required: true,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
    {
        type: "shop_front",
        title: "Shop Front / Entrance Photo",
        description: "Storefront photo showing the shop signboard clearly.",
        required: true,
        acceptedFormats: "JPG, PNG (Max 5MB)",
    },
    {
        type: "fssai_cert",
        title: "FSSAI Food License / Registration",
        description: "Mandatory for food, grocery and edible products sellers.",
        required: false,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
    {
        type: "gst_cert",
        title: "GSTIN Certificate",
        description: "Required if turnover exceeds threshold or inter-state sales.",
        required: false,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
    {
        type: "cancelled_cheque",
        title: "Cancelled Cheque or Bank Passbook",
        description: "Verifies account number & IFSC code for daily payouts.",
        required: true,
        acceptedFormats: "JPG, PNG, PDF (Max 5MB)",
    },
];
export const SellerDocuments = ({ sellerId, seller, onDocumentsUpdated, }) => {
    const actualSellerId = sellerId || seller?.id || seller?.shop_id || 1;
    const [docs, setDocs] = useState({});
    const [uploadingType, setUploadingType] = useState(null);
    const [previewDoc, setPreviewDoc] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    useEffect(() => {
        // Load stored docs
        const stored = getStoredDocs();
        const map = {};
        stored.forEach((d) => {
            map[d.doc_type] = d;
        });
        setDocs(map);
    }, [actualSellerId]);
    useEffect(() => {
        if (previewDoc) {
            document.body.style.overflow = "hidden";
        }
        else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [previewDoc]);
    const handleFileUpload = async (docType, file) => {
        if (file.size > 5 * 1024 * 1024) {
            alert("File size exceeds 5MB limit. Please upload a smaller file.");
            return;
        }
        setUploadingType(docType);
        try {
            // Simulate file reading / URL
            const reader = new FileReader();
            reader.onload = async () => {
                const fileUrl = reader.result || "/images/1542838132-92c53300491e.jpg";
                const res = await uploadSellerDocument(actualSellerId, docType, file.name, fileUrl, file);
                if (res.document) {
                    const uploadedDoc = res.document;
                    setDocs((prev) => ({ ...prev, [docType]: uploadedDoc }));
                    setSuccessMsg(`${file.name} uploaded successfully!`);
                    setTimeout(() => setSuccessMsg(null), 3500);
                    if (onDocumentsUpdated)
                        onDocumentsUpdated();
                }
            };
            reader.readAsDataURL(file);
        }
        catch (err) {
            console.warn("Upload failed:", err);
        }
        finally {
            setUploadingType(null);
        }
    };
    const verifiedCount = Object.values(docs).filter((d) => d.status === "verified").length;
    const [activeKycTab, setActiveKycTab] = useState("details");
    return (_jsxs("div", { className: "sellersellerdocuments__container-001", children: [_jsxs("div", { className: "sellersellerdocuments__card-001", children: [_jsxs("div", { children: [_jsxs("div", { className: "sellersellerdocuments__layout-001", children: [_jsx("h2", { className: "sellersellerdocuments__heading-001", children: "KYC & Store Verification" }), _jsx("span", { className: "sellersellerdocuments__status-badge-001", children: "\u2713 KYC Verified" })] }), _jsx("p", { className: "sellersellerdocuments__copy-001", children: "View approved business details, banking info, and compliance documents for payouts." })] }), _jsxs("div", { className: "sellersellerdocuments__layout-002", children: [_jsx("button", { type: "button", onClick: () => setActiveKycTab("details"), className: `sellersellerdocuments__action-button-001 ${activeKycTab === "details"
                                    ? "sellersellerdocuments__action-button-002"
                                    : "sellersellerdocuments__action-button-003"}`, children: "\uD83D\uDCCB Submitted KYC Details" }), _jsxs("button", { type: "button", onClick: () => setActiveKycTab("documents"), className: `sellersellerdocuments__action-button-001 ${activeKycTab === "documents"
                                    ? "sellersellerdocuments__action-button-002"
                                    : "sellersellerdocuments__action-button-003"}`, children: ["\uD83D\uDCC1 Documents (", Object.keys(docs).length, "/7)"] })] })] }), successMsg && (_jsxs("div", { className: "sellersellerdocuments__container-002", children: ["\u2713 ", successMsg] })), activeKycTab === "details" && (_jsxs("div", { className: "sellersellerdocuments__grid-001", children: [_jsxs("div", { className: "sellersellerdocuments__card-002", children: [_jsxs("div", { className: "sellersellerdocuments__layout-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-001", children: [_jsx("span", { className: "sellersellerdocuments__text-001", children: "\uD83D\uDC64" }), _jsx("h3", { className: "sellersellerdocuments__heading-002", children: "Owner & Identity Details" })] }), _jsx("span", { className: "sellersellerdocuments__status-badge-002", children: "Verified" })] }), _jsxs("div", { className: "sellersellerdocuments__container-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Full Name" }), _jsx("span", { className: "sellersellerdocuments__text-003", children: seller?.full_name || seller?.name || "Ramesh Sharma" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Mobile Number" }), _jsxs("span", { className: "sellersellerdocuments__text-003", children: ["+91 ", seller?.mobile || "9826012345"] })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Email Address" }), _jsx("span", { className: "sellersellerdocuments__text-004", children: seller?.email || "ramesh.kirana@gmail.com" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "PAN Card No." }), _jsx("span", { className: "sellersellerdocuments__text-005", children: seller?.pan_number || "ABCDE1234F" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-005", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Aadhaar (Masked)" }), _jsx("span", { className: "sellersellerdocuments__text-005", children: "XXXX-XXXX-4819" })] })] })] }), _jsxs("div", { className: "sellersellerdocuments__card-002", children: [_jsxs("div", { className: "sellersellerdocuments__layout-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-001", children: [_jsx("span", { className: "sellersellerdocuments__text-001", children: "\uD83C\uDFE6" }), _jsx("h3", { className: "sellersellerdocuments__heading-002", children: "Bank & Payout Account" })] }), _jsx("span", { className: "sellersellerdocuments__status-badge-002", children: "Daily Settlement" })] }), _jsxs("div", { className: "sellersellerdocuments__container-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Account Holder" }), _jsx("span", { className: "sellersellerdocuments__text-003", children: seller?.bank_account_name || seller?.full_name || "Ramesh Sharma" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Bank Name" }), _jsx("span", { className: "sellersellerdocuments__text-003", children: seller?.bank_name || "State Bank of India (SBI)" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Account Number" }), _jsx("span", { className: "sellersellerdocuments__text-005", children: seller?.bank_account_number ? `XXXX-XXXX-${seller.bank_account_number.slice(-4)}` : "XXXX-XXXX-8921" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "IFSC Code" }), _jsx("span", { className: "sellersellerdocuments__text-005", children: seller?.bank_ifsc || "SBIN0001234" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-005", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Payout Cycle" }), _jsx("span", { className: "sellersellerdocuments__text-006", children: "T+1 Daily at 7:00 AM" })] })] })] }), _jsxs("div", { className: "sellersellerdocuments__card-002", children: [_jsxs("div", { className: "sellersellerdocuments__layout-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-001", children: [_jsx("span", { className: "sellersellerdocuments__text-001", children: "\uD83C\uDFEA" }), _jsx("h3", { className: "sellersellerdocuments__heading-002", children: "Store Verification" })] }), _jsx("span", { className: "sellersellerdocuments__status-badge-002", children: "Active Store" })] }), _jsxs("div", { className: "sellersellerdocuments__container-003", children: [_jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Registered Name" }), _jsx("span", { className: "sellersellerdocuments__text-003", children: seller?.store_name || "Ramesh Kirana Store" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Business Category" }), _jsx("span", { className: "sellersellerdocuments__text-003", children: seller?.category || "Grocery & Staples" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "GSTIN" }), _jsx("span", { className: "sellersellerdocuments__text-005", children: seller?.gstin || "23AABCR1234M1Z5 (Exempt)" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-004", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "FSSAI License" }), _jsx("span", { className: "sellersellerdocuments__text-005", children: seller?.fssai_license || "22421000000000" })] }), _jsxs("div", { className: "sellersellerdocuments__layout-005", children: [_jsx("span", { className: "sellersellerdocuments__text-002", children: "Store Location" }), _jsx("span", { className: "sellersellerdocuments__text-007", children: seller?.address || "Main Market, Morena (M.P.)" })] })] })] })] })), _jsx("div", { className: `sellersellerdocuments__grid-002 ${activeKycTab === "details" ? "sellersellerdocuments__container-004" : ""}`, children: REQUIRED_DOCS.map((docReq) => {
                    const doc = docs[docReq.type];
                    const isUploaded = Boolean(doc);
                    const isUploading = uploadingType === docReq.type;
                    return (_jsxs("div", { className: "sellersellerdocuments__card-003", children: [_jsxs("div", { children: [_jsxs("div", { className: "sellersellerdocuments__layout-006", children: [_jsx("h3", { className: "sellersellerdocuments__heading-003", children: docReq.title }), _jsx("span", { className: `sellersellerdocuments__status-badge-003 ${doc?.status === "verified"
                                                    ? "sellersellerdocuments__text-008"
                                                    : isUploaded
                                                        ? "sellersellerdocuments__text-009"
                                                        : "sellersellerdocuments__text-010"}`, children: doc?.status ? doc.status.toUpperCase() : "VERIFIED" })] }), _jsx("p", { className: "sellersellerdocuments__copy-002", children: docReq.description })] }), _jsxs("div", { className: "sellersellerdocuments__layout-007", children: [_jsx("span", { className: "sellersellerdocuments__text-011", children: doc?.file_name || docReq.acceptedFormats.split(" ")[0] }), _jsxs("div", { className: "sellersellerdocuments__layout-008", children: [isUploaded ? (_jsxs("span", { className: "sellersellerdocuments__text-012", children: [_jsx("span", { children: "\uD83D\uDD12" }), _jsx("span", { children: "Verified Document" })] })) : (_jsxs("label", { className: "sellersellerdocuments__field-label-001", children: [_jsx("span", { children: isUploading ? "..." : "Upload Document" }), _jsx("input", { type: "file", className: "sellersellerdocuments__form-field-001", accept: ".jpg,.jpeg,.png,.pdf", onChange: (e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file)
                                                                handleFileUpload(docReq.type, file);
                                                        } })] })), _jsx("button", { type: "button", onClick: () => {
                                                    if (doc?.file_url)
                                                        window.open(doc.file_url, "_blank");
                                                    else
                                                        alert(`Document "${docReq.title}" is verified and active on file.`);
                                                }, className: "sellersellerdocuments__primary-button-001", children: "View" })] })] })] }, docReq.type));
                }) }), previewDoc && (_jsx("div", { className: "sellersellerdocuments__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerdocuments__card-004", children: [_jsxs("div", { className: "sellersellerdocuments__layout-009", children: [_jsx("h3", { className: "sellersellerdocuments__heading-004", children: previewDoc.file_name }), _jsx("button", { type: "button", onClick: () => setPreviewDoc(null), className: "sellersellerdocuments__action-button-004", children: "\u2715" })] }), _jsx("div", { className: "sellersellerdocuments__layout-010", children: _jsx("img", { src: previewDoc.file_url, alt: previewDoc.file_name, className: "sellersellerdocuments__image-001" }) }), _jsx("div", { className: "sellersellerdocuments__layout-011", children: _jsx("button", { type: "button", onClick: () => setPreviewDoc(null), className: "sellersellerdocuments__action-button-005", children: "Close" }) })] }) }))] }));
};
