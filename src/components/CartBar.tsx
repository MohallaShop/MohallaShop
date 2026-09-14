import type { CartItem } from "@/types";
import CartIcon from "./CartIcon";

type Props = {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  onViewCart: () => void;
};

export default function CartBar({
  cartItems,
  totalItems,
  totalPrice,
  onViewCart,
}: Props) {
  if (!totalItems || !cartItems.length) return null;

  // Show up to 3 thumbnails on tablet/desktop, 2 on mobile
  const preview = cartItems.slice(0, 3);
  const remainingCount = cartItems.length - preview.length;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-2 sm:p-4 pointer-events-none pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-all duration-300">
      <div className="max-w-4xl mx-auto pointer-events-auto">
        <div className="bg-[#5B21F5] text-white rounded-2xl sm:rounded-2xl p-2.5 sm:px-5 sm:py-3.5 shadow-2xl shadow-[#5B21F5]/40 border border-white/15 flex items-center justify-between gap-2.5 sm:gap-4 transition-all">
          {/* Left: Thumbnails + Item count + Price + Summary */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            {/* Product thumbnails (gracefully adaptive) */}
            <div className="flex -space-x-1.5 sm:-space-x-2 flex-shrink-0">
              {preview.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg border-2 border-[#5B21F5] overflow-hidden bg-white flex-shrink-0 shadow-2xs ${
                    idx >= 2 ? "hidden sm:block" : ""
                  }`}
                >
                  {item.img ? (
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs">
                      {item.emoji || "🛍️"}
                    </div>
                  )}
                </div>
              ))}
              {remainingCount > 0 && (
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg border-2 border-[#5B21F5] bg-white/25 flex items-center justify-center text-white text-[9px] sm:text-[10px] font-black flex-shrink-0">
                  +{remainingCount}
                </div>
              )}
            </div>

            {/* Price & Items Info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 leading-tight">
                <span className="font-display font-black text-sm sm:text-lg text-white tracking-tight">
                  ₹{totalPrice}
                </span>
                <span className="text-white/75 text-[10px] sm:text-xs font-semibold">
                  · {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>
              <div className="text-white/80 text-[10.5px] sm:text-xs font-medium truncate mt-0.5">
                {preview.map((i) => i.name.split(" ")[0]).join(", ")}
                {remainingCount > 0 ? ` +${remainingCount} more` : ""}
              </div>
            </div>
          </div>

          {/* Right: View Cart Button (Never clipped, always visible) */}
          <div className="flex-shrink-0">
            <button
              type="button"
              onClick={onViewCart}
              className="bg-white text-[#5B21F5] hover:bg-[#EDE9FE] active:bg-[#DDD6FE] font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 sm:gap-2 transition-transform active:scale-95 whitespace-nowrap cursor-pointer select-none"
              aria-label={`View cart with ${totalItems} items for ₹${totalPrice}`}
            >
              <CartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#5B21F5] drop-shadow-2xs flex-shrink-0" />
              <span className="font-display">View Cart</span>
              <span className="text-xs sm:text-sm leading-none">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
