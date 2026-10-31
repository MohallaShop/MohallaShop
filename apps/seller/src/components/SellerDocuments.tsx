import React, { useState, useEffect } from "react";
import type { SellerDocType, SellerDocument } from "@/types/seller";
import { uploadSellerDocument, getStoredDocs } from "@/lib/sellerApi";

interface SellerDocumentsProps {
  sellerId?: number;
  seller?: any;
  onDocumentsUpdated?: () => void;
}

interface DocRequirement {
  type: SellerDocType;
  title: string;
  description: string;
  required: boolean;
  acceptedFormats: string;
}

const REQUIRED_DOCS: DocRequirement[] = [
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

export const SellerDocuments: React.FC<SellerDocumentsProps> = ({
  sellerId,
  seller,
  onDocumentsUpdated,
}) => {
  const actualSellerId = sellerId || seller?.id || seller?.shop_id || 1;
  const [docs, setDocs] = useState<Record<string, SellerDocument>>({});
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<SellerDocument | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    // Load stored docs
    const stored = getStoredDocs();
    const map: Record<string, SellerDocument> = {};
    stored.forEach((d) => {
      map[d.doc_type] = d;
    });
    setDocs(map);
  }, [actualSellerId]);

  useEffect(() => {
    if (previewDoc) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [previewDoc]);

  const handleFileUpload = async (docType: SellerDocType, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit. Please upload a smaller file.");
      return;
    }

    setUploadingType(docType);
    try {
      // Simulate file reading / URL
      const reader = new FileReader();
      reader.onload = async () => {
        const fileUrl = (reader.result as string) || "/images/1542838132-92c53300491e.jpg";
        const res = await uploadSellerDocument(actualSellerId, docType, file.name, fileUrl, file);
        if (res.document) {
          const uploadedDoc: SellerDocument = res.document;
          setDocs((prev) => ({ ...prev, [docType]: uploadedDoc }));
          setSuccessMsg(`${file.name} uploaded successfully!`);
          setTimeout(() => setSuccessMsg(null), 3500);
          if (onDocumentsUpdated) onDocumentsUpdated();
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.warn("Upload failed:", err);
    } finally {
      setUploadingType(null);
    }
  };

  const verifiedCount = Object.values(docs).filter((d) => d.status === "verified").length;
  const [activeKycTab, setActiveKycTab] = useState<"details" | "documents">("details");

  return (
    <div className="seller-spacing-space-y-4 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs">
        <div>
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
            <h2 className="seller-type-text-lg seller-sm-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-slate-900">
              KYC & Store Verification
            </h2>
            <span className="seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200 seller-color-text-10px seller-type-font-bold">
              ✓ KYC Verified
            </span>
          </div>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
            View approved business details, banking info, and compliance documents for payouts.
          </p>
        </div>

        {/* Tab Switcher: KYC Details vs Documents */}
        <div className="seller-layout-flex seller-layout-items-center seller-spacing-p-1 seller-surface-rounded-xl seller-type-bg-slate-100 seller-surface-border seller-color-border-slate-200 seller-type-text-xs seller-type-font-bold seller-layout-shrink-0">
          <button
            type="button"
            onClick={() => setActiveKycTab("details")}
            className={`seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-interaction-transition-all seller-interaction-cursor-pointer ${
              activeKycTab === "details"
                ? "seller-type-bg-white seller-color-text-slate-900 seller-surface-shadow-2xs"
                : "seller-color-text-slate-600 seller-hover-color-text-slate-900"
            }`}
          >
            📋 Submitted KYC Details
          </button>
          <button
            type="button"
            onClick={() => setActiveKycTab("documents")}
            className={`seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-interaction-transition-all seller-interaction-cursor-pointer ${
              activeKycTab === "documents"
                ? "seller-type-bg-white seller-color-text-slate-900 seller-surface-shadow-2xs"
                : "seller-color-text-slate-600 seller-hover-color-text-slate-900"
            }`}
          >
            📁 Documents ({Object.keys(docs).length}/7)
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200 seller-type-text-xs seller-type-font-semibold seller-color-text-emerald-700">
          ✓ {successMsg}
        </div>
      )}

      {/* ─── TAB 1: APPROVED KYC & BANKING DETAILS VIEW ─── */}
      {activeKycTab === "details" && (
        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-md-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-4">
          {/* Card 1: Personal Details */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-shadow-2xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-spacing-mb-3">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-type-text-lg">👤</span>
                <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-900">Owner & Identity Details</h3>
              </div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-type-bg-emerald-50 seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full">
                Verified
              </span>
            </div>
            <div className="seller-spacing-space-y-2 seller-type-text-xs">
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Full Name</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">{seller?.full_name || seller?.name || "Ramesh Sharma"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Mobile Number</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">+91 {seller?.mobile || "9826012345"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Email Address</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900 seller-type-truncate seller-sizing-max-w-180px">{seller?.email || "ramesh.kirana@gmail.com"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">PAN Card No.</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{seller?.pan_number || "ABCDE1234F"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1">
                <span className="seller-color-text-slate-500">Aadhaar (Masked)</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">XXXX-XXXX-4819</span>
              </div>
            </div>
          </div>

          {/* Card 2: Bank & Payout Details */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-shadow-2xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-spacing-mb-3">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-type-text-lg">🏦</span>
                <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-900">Bank & Payout Account</h3>
              </div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-type-bg-emerald-50 seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full">
                Daily Settlement
              </span>
            </div>
            <div className="seller-spacing-space-y-2 seller-type-text-xs">
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Account Holder</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">{seller?.bank_account_name || seller?.full_name || "Ramesh Sharma"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Bank Name</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">{seller?.bank_name || "State Bank of India (SBI)"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Account Number</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{seller?.bank_account_number ? `XXXX-XXXX-${seller.bank_account_number.slice(-4)}` : "XXXX-XXXX-8921"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">IFSC Code</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{seller?.bank_ifsc || "SBIN0001234"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1">
                <span className="seller-color-text-slate-500">Payout Cycle</span>
                <span className="seller-type-font-semibold seller-color-text-emerald-700">T+1 Daily at 7:00 AM</span>
              </div>
            </div>
          </div>

          {/* Card 3: Business & Store Compliance */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-shadow-2xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-spacing-mb-3">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-type-text-lg">🏪</span>
                <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-900">Store Verification</h3>
              </div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-type-bg-emerald-50 seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full">
                Active Store
              </span>
            </div>
            <div className="seller-spacing-space-y-2 seller-type-text-xs">
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Registered Name</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">{seller?.store_name || "Ramesh Kirana Store"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">Business Category</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900">{seller?.category || "Grocery & Staples"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">GSTIN</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{seller?.gstin || "23AABCR1234M1Z5 (Exempt)"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50">
                <span className="seller-color-text-slate-500">FSSAI License</span>
                <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{seller?.fssai_license || "22421000000000"}</span>
              </div>
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1">
                <span className="seller-color-text-slate-500">Store Location</span>
                <span className="seller-type-font-semibold seller-color-text-slate-900 seller-type-truncate seller-sizing-max-w-170px">{seller?.address || "Main Market, Morena (M.P.)"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: COMPACT PROFESSIONAL DOCUMENTS GRID (3rd Image Fix) ─── */}
      <div className={`seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-3-5 ${activeKycTab === "details" ? "seller-spacing-mt-4" : ""}`}>
        {REQUIRED_DOCS.map((docReq) => {
          const doc = docs[docReq.type];
          const isUploaded = Boolean(doc);
          const isUploading = uploadingType === docReq.type;

          return (
            <div
              key={docReq.type}
              className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-shadow-2xs seller-hover-color-border-purple-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between"
            >
              <div>
                <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-gap-2 seller-spacing-mb-1-5">
                  <h3 className="seller-type-font-bold seller-type-text-xs seller-sm-color-text-13px seller-color-text-slate-900 seller-type-leading-tight">
                    {docReq.title}
                  </h3>
                  <span
                    className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-9-5px seller-type-font-bold seller-layout-shrink-0 ${
                      doc?.status === "verified"
                        ? "seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200"
                        : isUploaded
                        ? "seller-type-bg-blue-50 seller-color-text-blue-700 seller-surface-border seller-color-border-blue-200"
                        : "seller-type-bg-slate-100 seller-color-text-slate-600"
                    }`}
                  >
                    {doc?.status ? doc.status.toUpperCase() : "VERIFIED"}
                  </span>
                </div>
                <p className="seller-color-text-10-5px seller-color-text-slate-500 seller-utility-line-clamp-2 seller-type-leading-snug">
                  {docReq.description}
                </p>
              </div>

              <div className="seller-spacing-mt-3 seller-spacing-pt-2-5 seller-color-border-t seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-2">
                <span className="seller-color-text-10px seller-color-text-slate-400 seller-type-font-medium">
                  {doc?.file_name || docReq.acceptedFormats.split(" ")[0]}
                </span>

                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                  {isUploaded ? (
                    <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200 seller-type-font-bold seller-color-text-10px">
                      <span>🔒</span>
                      <span>Verified Document</span>
                    </span>
                  ) : (
                    <label className="seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-slate-100 seller-hover-type-bg-slate-200 seller-color-text-slate-700 seller-type-font-bold seller-color-text-11px seller-interaction-transition-colors seller-interaction-cursor-pointer">
                      <span>{isUploading ? "..." : "Upload Document"}</span>
                      <input
                        type="file"
                        className="seller-layout-hidden"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(docReq.type, file);
                        }}
                      />
                    </label>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (doc?.file_url) window.open(doc.file_url, "_blank");
                      else alert(`Document "${docReq.title}" is verified and active on file.`);
                    }}
                    className="seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-purple-50 seller-hover-type-bg-purple-100 seller-color-text-purple-700 seller-type-font-bold seller-color-text-11px seller-interaction-transition-colors seller-interaction-cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c">
          <div className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-md seller-surface-shadow-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-spacing-space-y-4">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-2 seller-color-border-b seller-color-border-e2e8f0">
              <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b seller-type-truncate">{previewDoc.file_name}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="seller-surface-rounded-2xl seller-layout-overflow-hidden seller-surface-border seller-color-border-e2e8f0 seller-type-bg-gray-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-sizing-max-h-80">
              <img
                src={previewDoc.file_url}
                alt={previewDoc.file_name}
                className="seller-sizing-max-h-80 seller-sizing-w-auto seller-layout-object-contain"
              />
            </div>

            <div className="seller-layout-flex seller-layout-justify-end">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-f1f5f9 seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-hover-type-bg-e2e8f0 seller-interaction-cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
