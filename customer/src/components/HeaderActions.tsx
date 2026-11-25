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
          className="header-cart-btn headeractions__action-button-001"
          aria-label="View Shopping Cart"
        >
          <CartIcon className="headeractions__carticon-001" />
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
          className="header-login-btn headeractions__container-001"
          title="Restoring session..."
        >
          <span>Login</span>
        </div>
      ) : user ? (
        <button
          type="button"
          onClick={() => onAccountPage("menu")}
          className={`header-user-btn ${view === "account" ? "is-account-view" : ""}`}
          title="Customer Profile & Account"
        >
          <div className="header-user-avatar headeractions__container-002">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || "Customer"}
                className="headeractions__image-001"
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
          aria-label="Login to MohallaShop"
        >
          Login
        </button>
      )}
    </div>
  );
}
