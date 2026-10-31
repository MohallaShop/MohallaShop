import React from "react";

type BackButtonProps = {
  onClick?: () => void;
  className?: string;
  title?: string;
  label?: string;
};

export const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  className = "",
  title = "Go back",
  label = "Back",
}) => {
  if (!onClick) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`backbutton__action-button-001 /* MOBILE VIEW (2nd Image): White circle with purple chevron < */ /* DESKTOP VIEW (1st Image): Lavender pill with bold purple '← Back' text */
        ${className}`}
      title={title}
      aria-label={title}
    >
      {/* Mobile Icon (2nd Image: Purple Chevron <) */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="backbutton__icon-001"
      >
        <path d="M15 19l-7-7 7-7" />
      </svg>

      {/* Desktop Content (1st Image: ← Back) */}
      <span className="backbutton__text-001">
        <span className="backbutton__text-002">←</span>
        <span>{label}</span>
      </span>
    </button>
  );
};

export default BackButton;
