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
    <div className="space-y-4 w-full max-w-[1560px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900">
              KYC & Store Verification
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              ✓ KYC Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            View approved business details, banking info, and compliance documents for payouts.
          </p>
        </div>

        {/* Tab Switcher: KYC Details vs Documents */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold shrink-0">
          <button
            type="button"
            onClick={() => setActiveKycTab("details")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeKycTab === "details"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📋 Submitted KYC Details
          </button>
          <button
            type="button"
            onClick={() => setActiveKycTab("documents")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeKycTab === "documents"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📁 Documents ({Object.keys(docs).length}/7)
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          ✓ {successMsg}
        </div>
      )}

      {/* ─── TAB 1: APPROVED KYC & BANKING DETAILS VIEW ─── */}
      {activeKycTab === "details" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Personal Details */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">👤</span>
                <h3 className="font-bold text-sm text-slate-900">Owner & Identity Details</h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Verified
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Full Name</span>
                <span className="font-semibold text-slate-900">{seller?.full_name || seller?.name || "Ramesh Sharma"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Mobile Number</span>
                <span className="font-semibold text-slate-900">+91 {seller?.mobile || "9826012345"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Email Address</span>
                <span className="font-semibold text-slate-900 truncate max-w-[180px]">{seller?.email || "ramesh.kirana@gmail.com"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">PAN Card No.</span>
                <span className="font-mono font-bold text-slate-900">{seller?.pan_number || "ABCDE1234F"}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Aadhaar (Masked)</span>
                <span className="font-mono font-bold text-slate-900">XXXX-XXXX-4819</span>
              </div>
            </div>
          </div>

          {/* Card 2: Bank & Payout Details */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🏦</span>
                <h3 className="font-bold text-sm text-slate-900">Bank & Payout Account</h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Daily Settlement
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Account Holder</span>
                <span className="font-semibold text-slate-900">{seller?.bank_account_name || seller?.full_name || "Ramesh Sharma"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Bank Name</span>
                <span className="font-semibold text-slate-900">{seller?.bank_name || "State Bank of India (SBI)"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Account Number</span>
                <span className="font-mono font-bold text-slate-900">{seller?.bank_account_number ? `XXXX-XXXX-${seller.bank_account_number.slice(-4)}` : "XXXX-XXXX-8921"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">IFSC Code</span>
                <span className="font-mono font-bold text-slate-900">{seller?.bank_ifsc || "SBIN0001234"}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Payout Cycle</span>
                <span className="font-semibold text-emerald-700">T+1 Daily at 7:00 AM</span>
              </div>
            </div>
          </div>

          {/* Card 3: Business & Store Compliance */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🏪</span>
                <h3 className="font-bold text-sm text-slate-900">Store Verification</h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Active Store
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Registered Name</span>
                <span className="font-semibold text-slate-900">{seller?.store_name || "Ramesh Kirana Store"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Business Category</span>
                <span className="font-semibold text-slate-900">{seller?.category || "Grocery & Staples"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">GSTIN</span>
                <span className="font-mono font-bold text-slate-900">{seller?.gstin || "23AABCR1234M1Z5 (Exempt)"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">FSSAI License</span>
                <span className="font-mono font-bold text-slate-900">{seller?.fssai_license || "22421000000000"}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Store Location</span>
                <span className="font-semibold text-slate-900 truncate max-w-[170px]">{seller?.address || "Main Market, Morena (M.P.)"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: COMPACT PROFESSIONAL DOCUMENTS GRID (3rd Image Fix) ─── */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 ${activeKycTab === "details" ? "mt-4" : ""}`}>
        {REQUIRED_DOCS.map((docReq) => {
          const doc = docs[docReq.type];
          const isUploaded = Boolean(doc);
          const isUploading = uploadingType === docReq.type;

          return (
            <div
              key={docReq.type}
              className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs hover:border-purple-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-bold text-xs sm:text-[13px] text-slate-900 leading-tight">
                    {docReq.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shrink-0 ${
                      doc?.status === "verified"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : isUploaded
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {doc?.status ? doc.status.toUpperCase() : "VERIFIED"}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-snug">
                  {docReq.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 font-medium">
                  {doc?.file_name || docReq.acceptedFormats.split(" ")[0]}
                </span>

                <div className="flex items-center gap-1.5">
                  {isUploaded ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                      <span>🔒</span>
                      <span>Verified Document</span>
                    </span>
                  ) : (
                    <label className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition-colors cursor-pointer">
                      <span>{isUploading ? "..." : "Upload Document"}</span>
                      <input
                        type="file"
                        className="hidden"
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
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] transition-colors cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h3 className="font-bold text-sm text-[#1E1B4B] truncate">{previewDoc.file_name}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] bg-gray-50 flex items-center justify-center max-h-80">
              <img
                src={previewDoc.file_url}
                alt={previewDoc.file_name}
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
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
