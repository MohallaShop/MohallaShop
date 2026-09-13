import React from "react";
import type { CartItem, User } from "@/types";
import CartIcon from "./CartIcon";

type CartPageProps = {
  cartItems: CartItem[];
  user: User | null;
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
  onUpdateQty: (name: string, qty: number) => void;
  onProceedToCheckout: () => void;
  onContinueShopping: () => void;
};

export default function CartPage({
  cartItems,
  onAdd,
  onRemove,
  onProceedToCheckout,
  onContinueShopping,
}: CartPageProps) {
  const itemTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const deliveryFee = itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
  const packagingFee = itemTotal > 0 ? 7 : 0;
  const platformFee = itemTotal > 0 ? 6 : 0;
  const totalPayable = itemTotal + deliveryFee + packagingFee + platformFee;
  const savings = cartItems.reduce((sum, item) => {
    const mrp = item.mrp || Math.round(item.price * 1.15);
    return sum + (mrp > item.price ? (mrp - item.price) * item.qty : 0);
  }, 0);

  // Group by shop
  const byShop: Record<string, CartItem[]> = {};
  cartItems.forEach((item) => {
    const shop = item.shop || "Mohalla Store";
    if (!byShop[shop]) byShop[shop] = [];
    byShop[shop].push(item);
  });

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 bg-[#F0EEFF] rounded-3xl flex items-center justify-center p-3 shadow-inner">
          <CartIcon className="w-16 h-16 drop-shadow-md" />
        </div>
        <h2 className="text-2xl font-black text-[#1A1A2E] font-display mb-2">
          Your cart is empty
        </h2>
        <p className="text-sm text-[#7C6FA0] mb-8 max-w-sm mx-auto">
          Explore nearby local neighborhood stores and add your daily essentials with superfast 10–15 min delivery.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="inline-flex items-center justify-center gap-2 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 transition-all text-sm cursor-pointer"
        >
          <span>🏪</span>
          <span>Continue Shopping</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 animate-fade-in pb-28">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#1A1A2E] font-display flex items-center gap-2.5">
            <CartIcon className="w-7 h-7 drop-shadow-sm" />
            <span>Shopping Cart</span>
            <span className="text-xs bg-[#EDE9FE] text-[#5B21F5] px-2.5 py-0.5 rounded-full font-bold">
              {totalQty} {totalQty === 1 ? "item" : "items"}
            </span>
          </h1>
          <p className="text-xs text-[#7C6FA0] mt-0.5">
            Review your basket before proceeding to address and checkout
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-xs sm:text-sm font-bold text-[#5B21F5] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>←</span>
          <span>Continue Shopping</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Cart Items by Shop */}
        <div className="lg:col-span-7 space-y-4">
          {Object.entries(byShop).map(([shopName, items]) => (
            <div
              key={shopName}
              className="bg-white rounded-2xl border border-[#E4E0F5] overflow-hidden shadow-xs"
            >
              {/* Shop Header */}
              <div className="bg-[#FAF9FF] px-4 py-3 border-b border-[#E4E0F5] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#E4E0F5] flex items-center justify-center text-base">
                    🏪
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#1A1A2E]">{shopName}</h2>
                    <p className="text-[11px] text-[#7C6FA0]">
                      Instant Mohalla Delivery · 10–15 mins
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A] px-2 py-0.5 rounded-full">
                  Fast Dispatch
                </span>
              </div>

              {/* Items List */}
              <div className="divide-y divide-[#F0EEFF]">
                {items.map((item) => {
                  const mrp = item.mrp || Math.round(item.price * 1.15);
                  return (
                    <div
                      key={item.name}
                      className="p-4 flex items-center gap-3.5 hover:bg-[#FAF9FF]/50 transition-colors"
                    >
                      {/* Item Image */}
                      <div className="w-16 h-16 rounded-xl bg-[#F0EEFF] overflow-hidden flex-shrink-0 relative border border-[#E4E0F5]">
                        {item.img ? (
                          <img
                            src={item.img}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">
                            {item.emoji || "🛍️"}
                          </div>
                        )}
                      </div>

                      {/* Item Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[#1A1A2E] truncate">
                          {item.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-black text-[#1A1A2E]">
                            ₹{item.price}
                          </span>
                          {mrp > item.price && (
                            <span className="text-xs text-[#94A3B8] line-through">
                              ₹{mrp}
                            </span>
                          )}
                          {mrp > item.price && (
                            <span className="text-[10px] font-bold text-[#16A34A] bg-[#DCFCE7] px-1.5 py-0.2 rounded">
                              Save ₹{mrp - item.price}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Stepper (+ / -) */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="flex items-center bg-[#5B21F5] rounded-xl overflow-hidden shadow-xs">
                          <button
                            type="button"
                            onClick={() => onRemove(item.name)}
                            className="text-white px-2.5 py-1 hover:bg-[#4A17D4] transition-colors font-bold text-sm cursor-pointer"
                            title="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="text-white font-bold text-xs px-2 min-w-[20px] text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onAdd({
                                name: item.name,
                                price: item.price,
                                shop: item.shop,
                                emoji: item.emoji,
                                img: item.img,
                                mrp: item.mrp,
                              })
                            }
                            className="text-white px-2.5 py-1 hover:bg-[#4A17D4] transition-colors font-bold text-sm cursor-pointer"
                            title="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-sm font-black text-[#1A1A2E] min-w-[50px] text-right">
                          ₹{item.price * item.qty}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Delivery Note */}
          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-4 flex items-center gap-3">
            <span className="text-xl">🛵</span>
            <div className="text-xs text-[#1E40AF]">
              <span className="font-bold">Free Delivery on orders above ₹199!</span>
              {itemTotal < 199 && (
                <span className="block text-[#3B82F6] mt-0.5">
                  Add ₹{199 - itemTotal} more items to get free delivery.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Bill Summary & Checkout Button */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider">
              Price Details
            </h2>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Items Subtotal ({totalQty} items)</span>
                <span className="font-semibold text-[#1A1A2E]">₹{itemTotal}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Delivery Partner Fee</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-[#16A34A]">FREE</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Packaging & Safe Bag</span>
                <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Platform Support Fee</span>
                <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
              </div>

              {savings > 0 && (
                <div className="flex justify-between text-[#16A34A] font-bold bg-[#DCFCE7]/60 p-2 rounded-xl">
                  <span>Total Discount Savings</span>
                  <span>-₹{savings}</span>
                </div>
              )}

              <div className="h-px bg-[#E4E0F5] my-2" />

              <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E] font-display">
                <span>Total Amount</span>
                <span className="text-[#5B21F5]">₹{totalPayable}</span>
              </div>
            </div>

            {/* CTA Button: Proceed to Checkout ONLY */}
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm"
            >
              <span>Proceed to Checkout</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <p className="text-[11px] text-[#7C6FA0] text-center">
              Next step: Select or add your delivery address
            </p>
          </div>

          <div className="bg-[#FAF9FF] border border-[#E4E0F5] rounded-2xl p-4 flex items-center gap-3 text-xs text-[#524B66]">
            <span className="text-lg">🛡️</span>
            <div>
              <span className="font-bold block text-[#1A1A2E]">100% Genuine Local Products</span>
              Directly sourced from trusted verified merchants in your Mohalla.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
