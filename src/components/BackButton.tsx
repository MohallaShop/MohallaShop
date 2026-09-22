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
      className={`inline-flex items-center justify-center transition-all cursor-pointer active:scale-95 flex-shrink-0 select-none
        /* MOBILE VIEW (2nd Image): White circle with purple chevron < */
        w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-[#5B21F5] border border-[#E4E0F5] shadow-xs hover:bg-[#F5F3FF]
        /* DESKTOP VIEW (1st Image): Lavender pill with bold purple '← Back' text */
        md:w-auto md:h-auto md:px-4 md:py-1.5 md:rounded-full md:bg-[#EDE9FE] md:hover:bg-[#DDD6FE] md:text-[#5B21F5] md:font-bold md:text-sm md:border-0 md:shadow-2xs md:gap-1.5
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
        className="w-4 h-4 md:hidden text-[#5B21F5]"
      >
        <path d="M15 19l-7-7 7-7" />
      </svg>

      {/* Desktop Content (1st Image: ← Back) */}
      <span className="hidden md:inline-flex items-center gap-1.5 text-[#5B21F5] font-bold">
        <span className="text-base leading-none">←</span>
        <span>{label}</span>
      </span>
    </button>
  );
};

export default BackButton;
