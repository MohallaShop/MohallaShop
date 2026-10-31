import React from "react";
import { ArrowLeft } from "lucide-react";
import "./components.css";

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
      className={`back-button ${className}`}
      aria-label={label}
    >
      <ArrowLeft className="back-button-icon" />
      <span>{label}</span>
    </button>
  );
}
