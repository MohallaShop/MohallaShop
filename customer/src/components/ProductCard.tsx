import type { CartItem, ProductItem, Shop } from "@/types";
import AddToCartButton from "./AddToCartButton";
import ProductCardImage from "./ProductCardImage";
import ShopInfoPill from "./ShopInfoPill";

export type { ProductItem };

type ProductCardProps = {
  product: ProductItem;
  cartQty: number;
  onAdd: (product: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onImageClick?: () => void;
  onProductClick?: (product: ProductItem) => void;
};

export default function ProductCard({
  product,
  cartQty,
  onAdd,
  onRemove,
  onImageClick,
  onProductClick,
}: ProductCardProps) {
  const handleProductOpen = () => {
    if (onProductClick) {
      onProductClick(product);
    } else if (onImageClick) {
      onImageClick();
    }
  };

  return (
    <div className="product-card productcard__container-001">
      <div onClick={handleProductOpen} className="productcard__container-002">
        <ProductCardImage
          src={product.img}
          alt={product.name}
          emoji={product.emoji}
          badge={product.off}
        />
        {product.shop && <ShopInfoPill shopName={product.shop} />}
      </div>
      <div className="product-body">
        <div onClick={handleProductOpen} className="productcard__container-003">
          {product.qty ? <div className="product-qty-label">{product.qty}</div> : null}
          <div className="product-title productcard__container-004">{product.name}</div>
          <div className="product-price-row productcard__layout-001">
            <span className="product-price productcard__text-001">₹{product.price}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="productcard__text-002">₹{product.mrp}</span>
            )}
          </div>
        </div>
        <div className="product-actions">
          <AddToCartButton
            cartQty={cartQty}
            onAdd={(e) => onAdd({ name: product.name, price: product.price, shop: product.shop, emoji: product.emoji, img: product.img, mrp: product.mrp, unit: product.unit || product.qty, sizes: product.sizes, colors: product.colors }, e)}
            onRemove={() => onRemove(product.name)}
          />
        </div>
      </div>
    </div>
  );
}
