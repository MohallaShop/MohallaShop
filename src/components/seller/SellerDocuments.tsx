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

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            KYC & Store Verification Documents
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Upload legal business documents for government compliance and daily payout activation.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs">
          <span>🛡️</span> Government & Banking Compliance
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          ✓ {successMsg}
        </div>
      )}

      {/* Verification Status Overview */}
      <div className="p-5 rounded-3xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-[#1E1B4B]">Verification Progress</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21F5] font-bold text-[10px]">
              {Object.keys(docs).length} / {REQUIRED_DOCS.length} Uploaded
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Documents are reviewed by the MohallaShop compliance team within 24 hours.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xl font-black font-display text-[#16A34A]">
              {verifiedCount} Verified
            </div>
            <div className="text-[10px] text-[#64748B]">All features active</div>
          </div>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REQUIRED_DOCS.map((docReq) => {
          const doc = docs[docReq.type];
          const isUploaded = Boolean(doc);
          const isUploading = uploadingType === docReq.type;

          return (
            <div
              key={docReq.type}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-[#1E1B4B] flex items-center gap-1.5">
                      <span>{docReq.title}</span>
                      {docReq.required && (
                        <span className="text-[10px] text-red-500 font-bold">*Required</span>
                      )}
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{docReq.description}</p>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      doc?.status === "verified"
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : doc?.status === "rejected"
                        ? "bg-red-50 text-red-600"
                        : isUploaded
                        ? "bg-amber-50 text-amber-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {doc?.status ? doc.status.toUpperCase() : "PENDING"}
                  </span>
                </div>

                <div className="mt-3 text-[10px] text-[#94A3B8]">
                  Accepted formats: {docReq.acceptedFormats}
                </div>

                {isUploaded && (
                  <div className="mt-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
                    <div className="truncate font-mono text-[11px] text-[#1E1B4B]">
                      📄 {doc.file_name}
                    </div>
                    <span className="text-[10px] text-[#64748B] shrink-0 ml-2">
                      {doc.uploaded_at?.split("T")[0] || "Uploaded"}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                {isUploaded ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                    >
                      👁️ View Preview
                    </button>

                    <label className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer">
                      <span>{isUploading ? "Uploading..." : "Replace File"}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        disabled={isUploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(docReq.type, file);
                        }}
                        className="hidden"
                      />
                    </label>
                  </>
                ) : (
                  <label className="w-full py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E1B4B] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5">
                    <span>📤</span>
                    <span>{isUploading ? "Uploading..." : "Upload Document"}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      disabled={isUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(docReq.type, file);
                      }}
                      className="hidden"
                    />
                  </label>
                )}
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
