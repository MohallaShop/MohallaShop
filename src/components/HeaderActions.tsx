import type { AccountSection, User, View } from "@/types";

import CartIcon from "./CartIcon";

type HeaderActionsProps = {
  cartCount: number;
  onCartClick: () => void;
  user: User | null;
  view: View;
  onAccountPage: (section: AccountSection) => void;
  onSignIn: () => void;
};

export default function HeaderActions({
  cartCount,
  onCartClick,
  user,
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

      {/* User / Login Button */}
      {user ? (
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
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <span className="header-user-greeting">
            Hi, {user.name.split(" ")[0]}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onSignIn}
          className="header-login-btn"
        >
          Login
        </button>
      )}
    </div>
  );
}
