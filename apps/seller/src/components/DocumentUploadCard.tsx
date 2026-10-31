import React, { useState, useRef } from "react";
import type { SellerDocType } from "@/types/seller";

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
      className={`seller-layout-relative seller-surface-rounded-2xl seller-surface-border-2 seller-interaction-transition-all seller-spacing-p-4 seller-sm-spacing-p-5 ${
        previewUrl
          ? "seller-color-border-5b21f5-40 seller-type-bg-f5f3ff-50"
          : isDragging
          ? "seller-color-border-5b21f5 seller-type-bg-f5f3ff"
          : "seller-surface-border-dashed seller-color-border-cbd5e1 seller-hover-color-border-5b21f5-60 seller-type-bg-white"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header row */}
      <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-gap-3 seller-spacing-mb-2">
        <div>
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-layout-flex-wrap">
            <h4 className="seller-type-font-semibold seller-type-text-sm seller-sm-type-text-base seller-color-text-1e1b4b">
              {title}
            </h4>
            {required && (
              <span className="seller-color-text-red-500 seller-type-font-bold seller-type-text-xs" title="Required">
                *
              </span>
            )}
            {/* Info popover button matching Reference Image 3 */}
            <div className="seller-layout-relative seller-layout-inline-block">
              <button
                type="button"
                aria-label="Document info"
                onClick={() => setShowTooltip(!showTooltip)}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded-full seller-type-bg-e0e7ff seller-color-text-4338ca seller-hover-type-bg-c7d2fe seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-10px seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer"
              >
                ⓘ
              </button>

              {/* Popover Bubble */}
              {showTooltip && (
                <div className="seller-layout-absolute seller-layout-z-30 seller-layout-bottom-full seller-layout-left-1-2 seller-utility-translate-x-1-2 seller-spacing-mb-2 seller-sizing-w-64 seller-spacing-p-3 seller-type-bg-1e1b4b seller-color-text-white seller-type-text-xs seller-surface-rounded-xl seller-surface-shadow-xl seller-interaction-pointer-events-none seller-animation-fade-in-36626c">
                  <p className="seller-type-font-medium">
                    {infoTooltip ||
                      `Accepted: ${acceptedFormats.join(", ")}. Max size: ${maxSizeMb}MB. Make sure photo/text is clearly visible.`}
                  </p>
                  <div className="seller-layout-absolute seller-layout-top-full seller-layout-left-1-2 seller-utility-translate-x-1-2 seller-surface-border-4 seller-color-border-transparent seller-color-border-t-1e1b4b" />
                </div>
              )}
            </div>
          </div>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">{description}</p>
        </div>

        {/* Status indicator */}
        {previewUrl && (
          <span className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 seller-color-text-11px seller-type-font-semibold seller-color-text-4c1d95 seller-type-bg-ede9fe seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-layout-shrink-0">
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
        className="seller-layout-hidden"
      />

      {/* Content body */}
      {!previewUrl ? (
        <div className="seller-spacing-mt-3 seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-spacing-gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="seller-layout-inline-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-white seller-surface-border seller-color-border-cbd5e1 seller-hover-color-border-5b21f5 seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b seller-surface-shadow-xs seller-interaction-transition-colors seller-interaction-cursor-pointer"
          >
            <svg className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-5b21f5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Choose File
          </button>
          <span className="seller-type-text-xs seller-color-text-94a3b8 seller-type-italic seller-type-truncate">
            No file chosen (Drag & drop here)
          </span>
        </div>
      ) : (
        <div className="seller-spacing-mt-3 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-type-bg-white seller-spacing-p-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-e2e8f0">
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-sizing-min-w-0">
            {isPdf ? (
              <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-lg seller-type-bg-fee2e2 seller-color-text-dc2626 seller-type-font-bold seller-type-text-xs seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
                PDF
              </div>
            ) : (
              <img
                src={previewUrl}
                alt={title}
                className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-lg seller-layout-object-cover seller-surface-border seller-color-border-e2e8f0 seller-layout-shrink-0"
              />
            )}
            <div className="seller-sizing-min-w-0">
              <div className="seller-type-text-xs seller-type-font-medium seller-color-text-1e1b4b seller-type-truncate seller-sizing-max-w-200px seller-sm-sizing-max-w-xs">
                {fileName || "Document attached"}
              </div>
              <div className="seller-color-text-10px seller-color-text-64748b">Ready for verification</div>
            </div>
          </div>

          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-layout-shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="seller-spacing-p-1-5 seller-type-text-xs seller-color-text-4338ca seller-hover-type-bg-eef2ff seller-surface-rounded-lg seller-type-font-medium seller-interaction-transition-colors seller-interaction-cursor-pointer"
              title="Replace file"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="seller-spacing-p-1-5 seller-type-text-xs seller-color-text-red-600 seller-hover-type-bg-red-50 seller-surface-rounded-lg seller-type-font-medium seller-interaction-transition-colors seller-interaction-cursor-pointer"
              title="Remove file"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="seller-type-text-xs seller-color-text-red-600 seller-spacing-mt-2 seller-type-font-medium seller-layout-flex seller-layout-items-center seller-spacing-gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};
