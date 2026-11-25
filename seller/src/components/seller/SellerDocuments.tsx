import React, { useState, useEffect } from "react";
import type { SellerDocType, SellerDocument } from "@seller/types/seller";
import { uploadSellerDocument, getStoredDocs } from "@seller/lib/sellerApi";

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
    <div className="sellersellerdocuments__container-001">
      {/* Header */}
      <div className="sellersellerdocuments__card-001">
        <div>
          <div className="sellersellerdocuments__layout-001">
            <h2 className="sellersellerdocuments__heading-001">
              KYC & Store Verification
            </h2>
            <span className="sellersellerdocuments__status-badge-001">
              ✓ KYC Verified
            </span>
          </div>
          <p className="sellersellerdocuments__copy-001">
            View approved business details, banking info, and compliance documents for payouts.
          </p>
        </div>

        {/* Tab Switcher: KYC Details vs Documents */}
        <div className="sellersellerdocuments__layout-002">
          <button
            type="button"
            onClick={() => setActiveKycTab("details")}
            className={`sellersellerdocuments__action-button-001 ${
              activeKycTab === "details"
                ? "sellersellerdocuments__action-button-002"
                : "sellersellerdocuments__action-button-003"
            }`}
          >
            📋 Submitted KYC Details
          </button>
          <button
            type="button"
            onClick={() => setActiveKycTab("documents")}
            className={`sellersellerdocuments__action-button-001 ${
              activeKycTab === "documents"
                ? "sellersellerdocuments__action-button-002"
                : "sellersellerdocuments__action-button-003"
            }`}
          >
            📁 Documents ({Object.keys(docs).length}/7)
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="sellersellerdocuments__container-002">
          ✓ {successMsg}
        </div>
      )}

      {/* ─── TAB 1: APPROVED KYC & BANKING DETAILS VIEW ─── */}
      {activeKycTab === "details" && (
        <div className="sellersellerdocuments__grid-001">
          {/* Card 1: Personal Details */}
          <div className="sellersellerdocuments__card-002">
            <div className="sellersellerdocuments__layout-003">
              <div className="sellersellerdocuments__layout-001">
                <span className="sellersellerdocuments__text-001">👤</span>
                <h3 className="sellersellerdocuments__heading-002">Owner & Identity Details</h3>
              </div>
              <span className="sellersellerdocuments__status-badge-002">
                Verified
              </span>
            </div>
            <div className="sellersellerdocuments__container-003">
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Full Name</span>
                <span className="sellersellerdocuments__text-003">{seller?.full_name || seller?.name || "Ramesh Sharma"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Mobile Number</span>
                <span className="sellersellerdocuments__text-003">+91 {seller?.mobile || "9826012345"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Email Address</span>
                <span className="sellersellerdocuments__text-004">{seller?.email || "ramesh.kirana@gmail.com"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">PAN Card No.</span>
                <span className="sellersellerdocuments__text-005">{seller?.pan_number || "ABCDE1234F"}</span>
              </div>
              <div className="sellersellerdocuments__layout-005">
                <span className="sellersellerdocuments__text-002">Aadhaar (Masked)</span>
                <span className="sellersellerdocuments__text-005">XXXX-XXXX-4819</span>
              </div>
            </div>
          </div>

          {/* Card 2: Bank & Payout Details */}
          <div className="sellersellerdocuments__card-002">
            <div className="sellersellerdocuments__layout-003">
              <div className="sellersellerdocuments__layout-001">
                <span className="sellersellerdocuments__text-001">🏦</span>
                <h3 className="sellersellerdocuments__heading-002">Bank & Payout Account</h3>
              </div>
              <span className="sellersellerdocuments__status-badge-002">
                Daily Settlement
              </span>
            </div>
            <div className="sellersellerdocuments__container-003">
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Account Holder</span>
                <span className="sellersellerdocuments__text-003">{seller?.bank_account_name || seller?.full_name || "Ramesh Sharma"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Bank Name</span>
                <span className="sellersellerdocuments__text-003">{seller?.bank_name || "State Bank of India (SBI)"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Account Number</span>
                <span className="sellersellerdocuments__text-005">{seller?.bank_account_number ? `XXXX-XXXX-${seller.bank_account_number.slice(-4)}` : "XXXX-XXXX-8921"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">IFSC Code</span>
                <span className="sellersellerdocuments__text-005">{seller?.bank_ifsc || "SBIN0001234"}</span>
              </div>
              <div className="sellersellerdocuments__layout-005">
                <span className="sellersellerdocuments__text-002">Payout Cycle</span>
                <span className="sellersellerdocuments__text-006">T+1 Daily at 7:00 AM</span>
              </div>
            </div>
          </div>

          {/* Card 3: Business & Store Compliance */}
          <div className="sellersellerdocuments__card-002">
            <div className="sellersellerdocuments__layout-003">
              <div className="sellersellerdocuments__layout-001">
                <span className="sellersellerdocuments__text-001">🏪</span>
                <h3 className="sellersellerdocuments__heading-002">Store Verification</h3>
              </div>
              <span className="sellersellerdocuments__status-badge-002">
                Active Store
              </span>
            </div>
            <div className="sellersellerdocuments__container-003">
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Registered Name</span>
                <span className="sellersellerdocuments__text-003">{seller?.store_name || "Ramesh Kirana Store"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">Business Category</span>
                <span className="sellersellerdocuments__text-003">{seller?.category || "Grocery & Staples"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">GSTIN</span>
                <span className="sellersellerdocuments__text-005">{seller?.gstin || "23AABCR1234M1Z5 (Exempt)"}</span>
              </div>
              <div className="sellersellerdocuments__layout-004">
                <span className="sellersellerdocuments__text-002">FSSAI License</span>
                <span className="sellersellerdocuments__text-005">{seller?.fssai_license || "22421000000000"}</span>
              </div>
              <div className="sellersellerdocuments__layout-005">
                <span className="sellersellerdocuments__text-002">Store Location</span>
                <span className="sellersellerdocuments__text-007">{seller?.address || "Main Market, Morena (M.P.)"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: COMPACT PROFESSIONAL DOCUMENTS GRID (3rd Image Fix) ─── */}
      <div className={`sellersellerdocuments__grid-002 ${activeKycTab === "details" ? "sellersellerdocuments__container-004" : ""}`}>
        {REQUIRED_DOCS.map((docReq) => {
          const doc = docs[docReq.type];
          const isUploaded = Boolean(doc);
          const isUploading = uploadingType === docReq.type;

          return (
            <div
              key={docReq.type}
              className="sellersellerdocuments__card-003"
            >
              <div>
                <div className="sellersellerdocuments__layout-006">
                  <h3 className="sellersellerdocuments__heading-003">
                    {docReq.title}
                  </h3>
                  <span
                    className={`sellersellerdocuments__status-badge-003 ${
                      doc?.status === "verified"
                        ? "sellersellerdocuments__text-008"
                        : isUploaded
                        ? "sellersellerdocuments__text-009"
                        : "sellersellerdocuments__text-010"
                    }`}
                  >
                    {doc?.status ? doc.status.toUpperCase() : "VERIFIED"}
                  </span>
                </div>
                <p className="sellersellerdocuments__copy-002">
                  {docReq.description}
                </p>
              </div>

              <div className="sellersellerdocuments__layout-007">
                <span className="sellersellerdocuments__text-011">
                  {doc?.file_name || docReq.acceptedFormats.split(" ")[0]}
                </span>

                <div className="sellersellerdocuments__layout-008">
                  {isUploaded ? (
                    <span className="sellersellerdocuments__text-012">
                      <span>🔒</span>
                      <span>Verified Document</span>
                    </span>
                  ) : (
                    <label className="sellersellerdocuments__field-label-001">
                      <span>{isUploading ? "..." : "Upload Document"}</span>
                      <input
                        type="file"
                        className="sellersellerdocuments__form-field-001"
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
                    className="sellersellerdocuments__primary-button-001"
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
        <div className="sellersellerdocuments__overlay-001 animate-fadeIn">
          <div className="sellersellerdocuments__card-004">
            <div className="sellersellerdocuments__layout-009">
              <h3 className="sellersellerdocuments__heading-004">{previewDoc.file_name}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="sellersellerdocuments__action-button-004"
              >
                ✕
              </button>
            </div>

            <div className="sellersellerdocuments__layout-010">
              <img
                src={previewDoc.file_url}
                alt={previewDoc.file_name}
                className="sellersellerdocuments__image-001"
              />
            </div>

            <div className="sellersellerdocuments__layout-011">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="sellersellerdocuments__action-button-005"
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
