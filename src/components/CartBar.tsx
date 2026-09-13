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
  const preview = cartItems.slice(0, 3);
  return (
    <div className="fixed bottom-0 right-0 z-40 transition-all duration-300">
      <div className="max-w-5xl mx-auto px-6 pb-4">
        <div className="bg-[#5B21F5] rounded-2xl flex items-center justify-between px-5 py-3.5 shadow-2xl shadow-[#5B21F5]/40 gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex -space-x-2">
              {preview.map((item) => (
                <div
                  key={item.name}
                  className="w-9 h-9 rounded-lg border-2 border-[#5B21F5] overflow-hidden bg-white flex-shrink-0"
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              {cartItems.length > 3 && (
                <div className="w-9 h-9 rounded-lg border-2 border-[#5B21F5] bg-white/20 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                  +{cartItems.length - 3}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-white/70 text-[10px] font-bold uppercase tracking-wider">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </div>
              <div className="text-white text-xs font-medium truncate">
                {preview.map((item) => item.name.split(" ")[0]).join(", ")}
                {cartItems.length > 3 ? "…" : ""}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-white font-display font-black text-xl">
              ₹{totalPrice}
            </div>
            <button
              onClick={onViewCart}
              className="bg-white text-[#5B21F5] font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-[#EDE9FE] transition-colors flex items-center gap-2 group"
            >
              <CartIcon className="w-5 h-5 drop-shadow-sm" />
              <span>View Cart →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
