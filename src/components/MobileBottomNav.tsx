import type { View, User } from "@/types";
import CartIcon from "./CartIcon";

type Props = {
  view: View;
  onHome: () => void;
  onShops: () => void;
  onCategories: () => void;
  onOrders: () => void;
  onCart: () => void;
  cartCount: number;
  onSignIn: () => void;
  user: User | null;
};

const ICONS: Record<string, string> = {
  home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  shop: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
  grid: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z",
  orders: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2",
};

function NavIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      {(ICONS[name] || "")
        .split("M")
        .filter(Boolean)
        .map((path, index) => (
          <path key={index} d={`M${path}`} />
        ))}
    </svg>
  );
}

export default function MobileBottomNav({
  view,
  onHome,
  onShops,
  onCategories,
  onOrders,
  onCart,
  cartCount,
}: Props) {
  const tabs = [
    { icon: "home", label: "Home", action: onHome, active: view === "home" },
    { icon: "shop", label: "Shops", action: onShops, active: view === "shop" },
    { icon: "grid", label: "Categories", action: onCategories, active: false },
    {
      icon: "orders",
      label: "Orders",
      action: onOrders,
      active: view === "account",
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E4E0F5] flex items-center shadow-lg shadow-black/5">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          onClick={tab.action}
          className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors ${tab.active ? "text-[#5B21F5]" : "text-[#7C6FA0]"}`}
        >
          <NavIcon name={tab.icon} />
          <span className="text-[10px] font-semibold">{tab.label}</span>
        </button>
      ))}
      <button
        onClick={onCart}
        className={`flex-1 flex flex-col items-center py-2 gap-0.5 relative transition-colors ${view === "cart" ? "text-[#5B21F5]" : "text-[#7C6FA0]"}`}
      >
        <div className="relative">
          <CartIcon className="w-5 h-5 drop-shadow-sm" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-[#5B21F5] text-white text-[8px] font-bold rounded-full flex items-center justify-center shadow-sm">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-semibold">Cart</span>
      </button>
    </div>
  );
}
