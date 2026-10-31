import React from "react";
import "./components.css";

export type AddToCartButtonProps = {
  cartQty: number;
  onAdd: (event: React.MouseEvent) => void;
  onRemove: () => void;
  className?: string;
  size?: "sm" | "md";
};

export function AddToCartButton({
  cartQty,
  onAdd,
  onRemove,
  className = "",
  size = "md",
}: AddToCartButtonProps) {
  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAdd(e);
  };

  const sizeClass = size === "sm" ? "add-to-cart--small" : "add-to-cart--medium";

  if (cartQty > 0) {
    return (
      <div
        className={`add-to-cart-stepper ${sizeClass} ${className}`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="add-to-cart-stepper-control"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="stepper-count">
          {cartQty}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(e);
          }}
          className="add-to-cart-stepper-control"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAddClick}
      className={`add-to-cart-button ${sizeClass} ${className}`}
      aria-label="Add to Cart"
    >
      <span className="add-to-cart-button-icon">+</span>
      <span className="add-to-cart-button-label">Add</span>
    </button>
  );
}
