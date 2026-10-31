import React from "react";

interface CartIconProps {
  className?: string;
  size?: number;
  alt?: string;
}

export default function CartIcon({
  className = "w-6 h-6",
  size,
  alt = "Cart",
}: CartIconProps) {
  return (
    <img
      src="/cart-basket.png"
      alt={alt}
      className={`carticon__image-001 ${className}`}
      style={size ? { width: size, height: size } : undefined}
      loading="eager"
      draggable={false}
    />
  );
}
