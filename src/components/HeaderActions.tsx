import type { AccountSection, User, View } from "@/types";

import CartIcon from "./CartIcon";

type HeaderActionsProps = {
  cartCount: number;
  onCartClick: () => void;
  user: User | null;
  authInitializing?: boolean;
  view: View;
  onAccountPage: (section: AccountSection) => void;
  onSignIn: () => void;
};

export default function HeaderActions({
  cartCount,
  onCartClick,
  user,
  authInitializing = false,
  view,
  onAccountPage,
  onSignIn,
}: HeaderActionsProps) {
  return (
    <div className="header-actions-wrap">
      {/* Cart Button (hidden on dedicated Cart page) */}
      {view !== "cart" && (
        <button
          onClick={onCartClick}
          className="header-cart-btn flex items-center justify-center p-2 rounded-xl transition-all relative group hover:bg-[#F0EEFF]"
          aria-label="View Shopping Cart"
        >
          <CartIcon className="w-6 h-6 drop-shadow-sm transition-transform group-hover:scale-110" />
          {cartCount > 0 && (
            <span className="header-cart-badge">
              {cartCount}
            </span>
          )}
        </button>
      )}

      {/* User / Login Button: Distinct handling for authInitializing vs user vs unauthenticated */}
      {/* User / Login Button: Distinct handling for authInitializing vs user vs unauthenticated */}
      {authInitializing && !user ? (
        <div
          className="header-login-btn opacity-60 pointer-events-none select-none"
          title="Restoring session..."
        >
          <span className="font-extrabold text-[12px] sm:text-[13px] text-[#6C2BD9]">···</span>
        </div>
      ) : user ? (
        <button
          type="button"
          onClick={() => onAccountPage("menu")}
          className={`header-user-btn ${view === "account" ? "is-account-view" : ""}`}
          title="Customer Profile & Account"
        >
          <div className="header-user-avatar overflow-hidden">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || "Customer"}
                className="w-full h-full object-cover"
              />
            ) : (
              user.name ? user.name.charAt(0).toUpperCase() : "C"
            )}
          </div>
          <span className="header-user-greeting">
            Hi, {user.name ? user.name.split(" ")[0] : "Customer"}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onSignIn()}
          className="header-login-btn"
          title="Sign In / Register"
          aria-label="Login to MohallaMart"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5 shrink-0 text-[#6C2BD9]"
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
          <span className="font-extrabold text-[12.5px] sm:text-[13.5px] text-[#6C2BD9] leading-none">
            Login
          </span>
        </button>
      )}
    </div>
  );
}
