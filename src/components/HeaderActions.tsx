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
      {authInitializing && !user ? (
        <div
          className="header-user-btn opacity-80 pointer-events-none select-none transition-opacity"
          title="Restoring session..."
        >
          <div className="header-user-avatar overflow-hidden bg-purple-100 animate-pulse flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-purple-400">
              <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="header-user-greeting text-slate-400">
            ···
          </span>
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
                alt={user.name}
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
          className="header-user-btn"
          title="Sign In / Register"
          aria-label="Sign In or Register"
        >
          <div className="header-user-avatar overflow-hidden">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
              <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="header-user-greeting">
            Login
          </span>
        </button>
      )}
    </div>
  );
}
