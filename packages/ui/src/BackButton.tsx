import React from "react";
import { ArrowLeft } from "lucide-react";

export type BackButtonProps = {
  onClick: () => void;
  label?: string;
  className?: string;
};

export function BackButton({ onClick, label = "Back", className = "" }: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors active:scale-95 cursor-pointer ${className}`}
      aria-label={label}
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}
