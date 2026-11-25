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
      ? "addtocartbutton__container-001"
      : "addtocartbutton__container-002";

  // STATE 2: STEPPER (Item in cart, user can adjust quantity)
  if (cartQty > 0) {
    return (
      <div
        className={`addtocartbutton__pill-001 ${sizeClasses} ${className}`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="addtocartbutton__action-button-001"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="stepper-count addtocartbutton__text-001">
          {cartQty}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(e);
          }}
          className="addtocartbutton__action-button-001"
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
      className={`btn-add-morph btn-add-morph-default addtocartbutton__action-button-002 ${sizeClasses} ${className}`}
      aria-label="Add to Cart"
    >
      <span className="addtocartbutton__text-002">+</span>
      {!iconOnly && <span className="addtocartbutton__text-003">Add</span>}
    </button>
  );
}
