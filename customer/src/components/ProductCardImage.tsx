import { useState } from "react";

type ProductCardImageProps = {
  src?: string;
  alt: string;
  emoji?: string;
  badge?: string;
};

export default function ProductCardImage({
  src,
  alt,
  emoji,
  badge,
}: ProductCardImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="product-image-box">
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="product-fallback-box">
          <span className="product-fallback-emoji productcardimage__text-001">
            {emoji || "🛍️"}
          </span>
          <span className="product-fallback-name">{alt}</span>
        </div>
      )}
      {badge && <span className="product-badge">{badge}</span>}
    </div>
  );
}
