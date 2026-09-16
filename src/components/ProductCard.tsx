import type { ProductItem } from "@/types";
import ProductCardImage from "./ProductCardImage";

export type ProductCardProps = {
  product: ProductItem;
  cartQty: number;
  onAdd: (product: Omit<ProductItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onImageClick?: () => void;
};

export default function ProductCard({
  product,
  cartQty,
  onAdd,
  onRemove,
  onImageClick,
}: ProductCardProps) {
  return (
    <div className="product-card">
      <div onClick={onImageClick} className={onImageClick ? "cursor-pointer" : ""}>
        <ProductCardImage
          src={product.img}
          alt={product.name}
          emoji={product.emoji}
          badge={product.off}
        />
      </div>
      <div className="product-body">
        <div>
          {product.qty ? (
            <div className="product-qty-label">{product.qty}</div>
          ) : null}
          <div className="product-title">{product.name}</div>
          <div className="product-price-row flex items-center gap-2">
            <span className="product-price text-[#1A1A2E] font-bold">₹{product.price}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-[#7C6FA0] text-[10px] line-through font-medium">₹{product.mrp}</span>
            )}
          </div>
        </div>
        <div className="product-actions">
          {cartQty === 0 ? (
            <button
              onClick={(e) =>
                onAdd(
                  {
                    name: product.name,
                    price: product.price,
                    shop: product.shop,
                    emoji: product.emoji,
                    img: product.img,
                    mrp: product.mrp,
                    unit: product.qty,
                  },
                  e
                )
              }
              className="btn-product-add active:scale-90 transition-transform select-none"
            >
              ADD
            </button>
          ) : (
            <div className="product-qty-stepper">
              <button
                onClick={() => onRemove(product.name)}
                className="btn-stepper active:scale-90 transition-transform select-none"
              >
                −
              </button>
              <span className="stepper-count">{cartQty}</span>
              <button
                onClick={(e) =>
                  onAdd(
                    {
                      name: product.name,
                      price: product.price,
                      shop: product.shop,
                      emoji: product.emoji,
                      img: product.img,
                      mrp: product.mrp,
                      unit: product.qty,
                    },
                    e
                  )
                }
                className="btn-stepper active:scale-90 transition-transform select-none"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
