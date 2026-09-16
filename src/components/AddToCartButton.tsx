import React, { useState, useRef, useEffect } from "react";

export type AddToCartButtonProps = {
  cartQty: number;
  onAdd: (event: React.MouseEvent) => void;
  onRemove: () => void;
  className?: string;
  size?: "sm" | "md";
};

export default function AddToCartButton({
  cartQty,
  onAdd,
  onRemove,
  className = "",
  size = "md",
}: AddToCartButtonProps) {
  const [isJustAdded, setIsJustAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    // 1. Immediately call onAdd to preserve real cart state & launch fly animation
    onAdd(e);

    // 2. Trigger visual morph to "✓ Added" state
    setIsJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsJustAdded(false);
    }, 900);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const sizeClasses =
    size === "sm"
      ? "text-[11px] h-7 px-2.5"
      : "text-xs h-7 sm:h-8 px-3 sm:px-3.5";

  // STATE 2: JUST ADDED (Green "✓ Added" with smooth scale pop)
  if (isJustAdded) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleAddClick(e);
        }}
        className={`btn-add-morph btn-add-morph-added w-full font-extrabold rounded-full flex items-center justify-center gap-1.5 shadow-sm bg-emerald-500 hover:bg-emerald-600 text-white border border-emerald-600 transition-all duration-300 transform scale-[1.04] select-none cursor-pointer ${sizeClasses} ${className}`}
        aria-label="Item Added"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          className="w-3.5 h-3.5 animate-check-draw flex-shrink-0"
        >
          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-display tracking-wide">Added</span>
      </button>
    );
  }

  // STATE 3: STEPPER (Item in cart, user can adjust quantity)
  if (cartQty > 0) {
    return (
      <div
        className={`w-full bg-[#5B21F5] text-white font-bold rounded-full flex items-center justify-between shadow-xs transition-all duration-200 select-none overflow-hidden ${sizeClasses} ${className}`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="w-6 h-full flex items-center justify-center hover:bg-white/20 active:scale-90 transition-transform cursor-pointer text-sm font-black"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="stepper-count text-xs font-black px-1 min-w-[18px] text-center">
          {cartQty}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(e);
          }}
          className="w-6 h-full flex items-center justify-center hover:bg-white/20 active:scale-90 transition-transform cursor-pointer text-sm font-black"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    );
  }

  // STATE 1: DEFAULT "+ Add" (Purple pill styling matching Back button theme)
  return (
    <button
      type="button"
      onClick={handleAddClick}
      className={`btn-add-morph btn-add-morph-default w-full font-bold rounded-full flex items-center justify-center gap-1 bg-[#F0EEFF] hover:bg-[#EDE9FE] text-[#5B21F5] hover:text-[#4A17D4] border border-[#E4E0F5] transition-all duration-200 active:scale-95 shadow-2xs cursor-pointer select-none ${sizeClasses} ${className}`}
      aria-label="Add to Cart"
    >
      <span className="text-sm leading-none font-black text-[#5B21F5]">+</span>
      <span className="font-display tracking-wide">Add</span>
    </button>
  );
}
