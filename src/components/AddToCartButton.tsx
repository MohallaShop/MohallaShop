import React from "react";

export type AddToCartButtonProps = {
  cartQty: number;
  onAdd: (event: React.MouseEvent) => void;
  onRemove: () => void;
  className?: string;
  size?: "sm" | "md";
  iconOnly?: boolean;
};

export default function AddToCartButton({
  cartQty,
  onAdd,
  onRemove,
  className = "",
  size = "md",
  iconOnly = false,
}: AddToCartButtonProps) {
  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAdd(e);
  };

  const sizeClasses =
    size === "sm"
      ? "text-[11px] h-7 px-2.5"
      : "text-xs h-7 sm:h-8 px-3 sm:px-3.5";

  // STATE 2: STEPPER (Item in cart, user can adjust quantity)
  if (cartQty > 0) {
    return (
      <div
        className={`w-full bg-[#6C2BD9] text-white font-bold rounded-full flex items-center justify-between shadow-xs transition-all duration-200 select-none overflow-hidden ${sizeClasses} ${className}`}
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
      className={`btn-add-morph btn-add-morph-default w-full font-bold rounded-full flex items-center justify-center gap-1 bg-[#E9DFFF]/70 hover:bg-[#E9DFFF] text-[#6C2BD9] hover:text-[#5B21B6] border border-[#E8DFFF] transition-all duration-200 active:scale-95 shadow-2xs cursor-pointer select-none ${sizeClasses} ${className}`}
      aria-label="Add to Cart"
    >
      <span className="text-sm leading-none font-black text-[#6C2BD9]">+</span>
      {!iconOnly && <span className="font-display tracking-wide">Add</span>}
    </button>
  );
}
