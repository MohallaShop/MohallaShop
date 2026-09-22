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
      className={`relative rounded-2xl border-2 transition-all p-4 sm:p-5 ${
        previewUrl
          ? "border-[#16A34A]/40 bg-[#F0FDF4]/50"
          : isDragging
          ? "border-[#5B21F5] bg-[#F5F3FF]"
          : "border-dashed border-[#CBD5E1] hover:border-[#5B21F5]/60 bg-white"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="font-semibold text-sm sm:text-base text-[#1E1B4B]">
              {title}
            </h4>
            {required && (
              <span className="text-red-500 font-bold text-xs" title="Required">
                *
              </span>
            )}
            {/* Info popover button matching Reference Image 3 */}
            <div className="relative inline-block">
              <button
                type="button"
                aria-label="Document info"
                onClick={() => setShowTooltip(!showTooltip)}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="w-4 h-4 rounded-full bg-[#E0E7FF] text-[#4338CA] hover:bg-[#C7D2FE] flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer"
              >
                ⓘ
              </button>

              {/* Popover Bubble */}
              {showTooltip && (
                <div className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-[#1E1B4B] text-white text-xs rounded-xl shadow-xl pointer-events-none animate-fadeIn">
                  <p className="font-medium">
                    {infoTooltip ||
                      `Accepted: ${acceptedFormats.join(", ")}. Max size: ${maxSizeMb}MB. Make sure photo/text is clearly visible.`}
                  </p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1E1B4B]" />
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">{description}</p>
        </div>

        {/* Status indicator */}
        {previewUrl && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full shrink-0">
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
        className="hidden"
      />

      {/* Content body */}
      {!previewUrl ? (
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#5B21F5] text-xs font-semibold text-[#1E1B4B] shadow-xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 text-[#5B21F5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Choose File
          </button>
          <span className="text-xs text-[#94A3B8] italic truncate">
            No file chosen (Drag & drop here)
          </span>
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-[#E2E8F0]">
          <div className="flex items-center gap-3 min-w-0">
            {isPdf ? (
              <div className="w-10 h-10 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-bold text-xs flex items-center justify-center shrink-0">
                PDF
              </div>
            ) : (
              <img
                src={previewUrl}
                alt={title}
                className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#1E1B4B] truncate max-w-[200px] sm:max-w-xs">
                {fileName || "Document attached"}
              </div>
              <div className="text-[10px] text-[#64748B]">Ready for verification</div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-xs text-[#4338CA] hover:bg-[#EEF2FF] rounded-lg font-medium transition-colors cursor-pointer"
              title="Replace file"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors cursor-pointer"
              title="Remove file"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-600 mt-2 font-medium flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};
