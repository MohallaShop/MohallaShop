import React, { useState, useRef } from "react";
import type { SellerDocType } from "@seller/types/seller";

interface DocumentUploadCardProps {
  docType: SellerDocType;
  title: string;
  description: string;
  required?: boolean;
  acceptedFormats?: string[];
  maxSizeMb?: number;
  infoTooltip?: string;
  currentUrl?: string;
  currentFileName?: string;
  onUpload: (docType: SellerDocType, fileName: string, fileUrl: string) => void;
  onRemove?: (docType: SellerDocType) => void;
}

export const DocumentUploadCard: React.FC<DocumentUploadCardProps> = ({
  docType,
  title,
  description,
  required = true,
  acceptedFormats = ["JPG", "JPEG", "PNG", "PDF"],
  maxSizeMb = 5,
  infoTooltip,
  currentUrl,
  currentFileName,
  onUpload,
  onRemove,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [fileName, setFileName] = useState<string>(currentFileName || "");
  const [previewUrl, setPreviewUrl] = useState<string>(currentUrl || "");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    const ext = file.name.split(".").pop()?.toUpperCase() || "";
    if (!acceptedFormats.includes(ext)) {
      setError(`Format not supported. Please upload ${acceptedFormats.join(", ")}.`);
      return;
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMb} MB limit.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setFileName(file.name);
      setPreviewUrl(dataUrl);
      onUpload(docType, file.name, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    setFileName("");
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (onRemove) onRemove(docType);
  };

  const isPdf = fileName.toLowerCase().endsWith(".pdf") || previewUrl.startsWith("data:application/pdf");

  return (
    <div
      className={`sellerdocumentuploadcard__container-001 ${
        previewUrl
          ? "sellerdocumentuploadcard__container-002"
          : isDragging
          ? "sellerdocumentuploadcard__container-003"
          : "sellerdocumentuploadcard__container-004"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header row */}
      <div className="sellerdocumentuploadcard__layout-001">
        <div>
          <div className="sellerdocumentuploadcard__layout-002">
            <h4 className="sellerdocumentuploadcard__heading-001">
              {title}
            </h4>
            {required && (
              <span className="sellerdocumentuploadcard__text-001" title="Required">
                *
              </span>
            )}
            {/* Info popover button matching Reference Image 3 */}
            <div className="sellerdocumentuploadcard__container-005">
              <button
                type="button"
                aria-label="Document info"
                onClick={() => setShowTooltip(!showTooltip)}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="sellerdocumentuploadcard__action-button-001"
              >
                ⓘ
              </button>

              {/* Popover Bubble */}
              {showTooltip && (
                <div className="sellerdocumentuploadcard__container-006 animate-fadeIn">
                  <p className="sellerdocumentuploadcard__copy-001">
                    {infoTooltip ||
                      `Accepted: ${acceptedFormats.join(", ")}. Max size: ${maxSizeMb}MB. Make sure photo/text is clearly visible.`}
                  </p>
                  <div className="sellerdocumentuploadcard__container-007" />
                </div>
              )}
            </div>
          </div>
          <p className="sellerdocumentuploadcard__copy-002">{description}</p>
        </div>

        {/* Status indicator */}
        {previewUrl && (
          <span className="sellerdocumentuploadcard__status-badge-001">
            ✓ Uploaded
          </span>
        )}
      </div>

      {/* Hidden native input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFormats.map((f) => `.${f.toLowerCase()}`).join(",")}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
        className="sellerdocumentuploadcard__form-field-001"
      />

      {/* Content body */}
      {!previewUrl ? (
        <div className="sellerdocumentuploadcard__layout-003">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="sellerdocumentuploadcard__action-button-002"
          >
            <svg className="sellerdocumentuploadcard__icon-001" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Choose File
          </button>
          <span className="sellerdocumentuploadcard__text-002">
            No file chosen (Drag & drop here)
          </span>
        </div>
      ) : (
        <div className="sellerdocumentuploadcard__card-001">
          <div className="sellerdocumentuploadcard__layout-004">
            {isPdf ? (
              <div className="sellerdocumentuploadcard__layout-005">
                PDF
              </div>
            ) : (
              <img
                src={previewUrl}
                alt={title}
                className="sellerdocumentuploadcard__image-001"
              />
            )}
            <div className="sellerdocumentuploadcard__container-008">
              <div className="sellerdocumentuploadcard__container-009">
                {fileName || "Document attached"}
              </div>
              <div className="sellerdocumentuploadcard__container-010">Ready for verification</div>
            </div>
          </div>

          <div className="sellerdocumentuploadcard__layout-006">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="sellerdocumentuploadcard__action-button-003"
              title="Replace file"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="sellerdocumentuploadcard__danger-button-001"
              title="Remove file"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="sellerdocumentuploadcard__copy-003">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};
