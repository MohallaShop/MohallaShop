import React, { useState, useMemo } from "react";
import type { CartItem } from "@/types";
import {
  COMBO_PRODUCTS,
  COMBO_CATEGORIES,
  type ComboCategory,
  type ComboProduct,
} from "@/data/combosData";

type ComboOffersPageProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack: () => void;
  onCartClick?: () => void;
  onSelectShop?: (shopName: string) => void;
};

export default function ComboOffersPage({
  cartItems,
  onAdd,
  onRemove,
  onBack: _onBack,
  onCartClick: _onCartClick,
  onSelectShop,
}: ComboOffersPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<ComboCategory>("All Combos");
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("MohallShop_combo_wishlist") || "[]");
    } catch {
      return [];
    }
  });

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
  }, [cartItems]);

  const toggleWishlist = (comboId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(comboId)
        ? prev.filter((id) => id !== comboId)
        : [...prev, comboId];
      try {
        localStorage.setItem("MohallShop_combo_wishlist", JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const getComboQty = (comboName: string) => {
    const item = cartItems.find((c) => c.name === comboName);
    return item ? item.qty : 0;
  };

  const filteredCombos = useMemo(() => {
    return COMBO_PRODUCTS.filter((combo) => {
      if (selectedCategory !== "All Combos" && combo.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = combo.name.toLowerCase().includes(q);
        const matchesShop = combo.shop.toLowerCase().includes(q);
        const matchesItems = combo.items.some((it) => it.toLowerCase().includes(q));
        if (!matchesName && !matchesShop && !matchesItems) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="comboofferspage__container-001 animate-fade-in">
      {/* ─── 1. TOP BAR (Without duplicate cart button) ─── */}
      <div className="comboofferspage__layout-001">
        <div className="comboofferspage__layout-002">
          <div className="comboofferspage__layout-003">
            🧺
          </div>
          <div className="comboofferspage__container-002">
            <h1 className="comboofferspage__heading-001">
              <span>Combo Offers</span>
              <span className="comboofferspage__status-badge-001">
                Special Bundles
              </span>
            </h1>
            <p className="comboofferspage__copy-001">
              Save more with everyday grocery bundles ({filteredCombos.length} available)
            </p>
          </div>
        </div>
      </div>

      {/* ─── 2. SEARCH & CATEGORY FILTER TABS (PLACED ON TOP) ─── */}
      <div className="comboofferspage__container-003">
        {/* Quick Search */}
        <div className="comboofferspage__container-004">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search combo packages, atta, oil, tea..."
            className="comboofferspage__form-field-001"
          />
          <span className="comboofferspage__text-001">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="comboofferspage__action-button-001"
            >
              ✕
            </button>
          )}
        </div>

        {/* Categories Bar */}
        <div
          className="comboofferspage__layout-004"
          style={{ scrollbarWidth: "none" }}
        >
          {COMBO_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => setSelectedCategory(cat.label)}
                className={`comboofferspage__action-button-002 ${isActive
                    ? "comboofferspage__action-button-003"
                    : "comboofferspage__action-button-004"
                  }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 3. COMPACT HERO PROMO BANNER ─── */}
      <div className="comboofferspage__layout-005">
        <div className="comboofferspage__container-005">
          <div className="comboofferspage__pill-001">
            <span>⚡ LIMITED TIME VALUE PACKS</span>
          </div>
          <h2 className="comboofferspage__heading-002">
            Save More with Combo Offers
          </h2>
          <p className="comboofferspage__copy-002">
            Handpicked grocery bundles of atta, dairy, oil & snacks delivered in 15–25 mins.
          </p>
          <div className="comboofferspage__layout-006">
            <span className="comboofferspage__text-002">
              <span className="comboofferspage__text-003">✓</span> Free delivery
            </span>
            <span className="comboofferspage__text-002">
              <span className="comboofferspage__text-003">✓</span> 100% Genuine
            </span>
          </div>
        </div>

        {/* Hero Visual Right: Compact Image with Starburst */}
        <div className="comboofferspage__container-006">
          <div className="comboofferspage__pill-002">
            <span className="comboofferspage__text-004">UP TO</span>
            <span className="comboofferspage__text-005">30%</span>
            <span className="comboofferspage__text-004">OFF</span>
          </div>
          <div className="comboofferspage__card-001">
            <img
              src="/images/combo-basket.webp"
              alt="Combo Offers"
              className="comboofferspage__image-001"
            />
          </div>
        </div>
      </div>

      {/* ─── 4. COMBO PRODUCTS GRID ─── */}
      {filteredCombos.length === 0 ? (
        <div className="comboofferspage__card-002">
          <div className="comboofferspage__container-007">🧺</div>
          <h3 className="comboofferspage__heading-003">
            No Combos Found
          </h3>
          <p className="comboofferspage__copy-003">
            No combo packages match your current search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All Combos");
              setSearchQuery("");
            }}
            className="comboofferspage__action-button-005"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="comboofferspage__grid-001">
          {filteredCombos.map((combo) => {
            const qty = getComboQty(combo.name);
            const isFav = wishlist.includes(combo.id);

            return (
              <div
                key={combo.id}
                className="comboofferspage__card-003 hover-lift"
              >
                <div>
                  {/* Top Image + Badges Container */}
                  <div className="comboofferspage__container-008">
                    <img
                      src={combo.img}
                      alt={combo.name}
                      className="comboofferspage__image-002"
                    />

                    {/* Discount Badge Left */}
                    <div className="comboofferspage__layout-007">
                      <span className="comboofferspage__text-006">
                        {combo.discount}
                      </span>
                      <span className="comboofferspage__text-007">
                        {combo.badge}
                      </span>
                    </div>

                    {/* Wishlist Heart Right */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(combo.id)}
                      className={`comboofferspage__action-button-006 ${isFav
                          ? "comboofferspage__danger-button-001"
                          : "comboofferspage__danger-button-002"
                        }`}
                      title={isFav ? "Remove from wishlist" : "Add to wishlist"}
                      aria-label="Toggle wishlist"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill={isFav ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={2}
                        className="comboofferspage__icon-001"
                      >
                        <path
                          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {/* Delivery Time & Rating Pill Bottom */}
                    <div className="comboofferspage__layout-008">
                      <span className="comboofferspage__status-badge-002">
                        ⚡ {combo.deliveryTime}
                      </span>
                      <span className="comboofferspage__status-badge-003">
                        ★ {combo.rating} ({combo.ratingCount})
                      </span>
                    </div>
                  </div>

                  {/* Shop Name Header */}
                  <div className="comboofferspage__layout-009">
                    <button
                      type="button"
                      onClick={() => onSelectShop && onSelectShop(combo.shop)}
                      className="comboofferspage__action-button-007"
                    >
                      <span>🏪 {combo.shop}</span>
                    </button>
                    <span className="comboofferspage__text-008 py-0.2">
                      {combo.unit}
                    </span>
                  </div>

                  {/* Combo Name */}
                  <h3 className="comboofferspage__heading-004">
                    {combo.name}
                  </h3>

                  {/* Included Items Box */}
                  <div className="comboofferspage__container-009">
                    <div className="comboofferspage__layout-010">
                      <span>📦 Pack Contents ({combo.items.length} items):</span>
                    </div>
                    <ul className="comboofferspage__ul-001">
                      {combo.items.map((it, i) => (
                        <li key={i} className="comboofferspage__layout-011">
                          <span className="comboofferspage__text-009">•</span>
                          <span className="comboofferspage__text-010">{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom Row: Pricing & Working Add/Quantity Controls */}
                <div className="comboofferspage__layout-012">
                  <div>
                    <div className="comboofferspage__layout-013">
                      <span className="comboofferspage__text-011">
                        ₹{combo.price}
                      </span>
                      {combo.mrp && (
                        <span className="comboofferspage__text-012">
                          ₹{combo.mrp}
                        </span>
                      )}
                    </div>
                    <div className="comboofferspage__container-010">
                      Save ₹{combo.mrp - combo.price}
                    </div>
                  </div>

                  {/* Add / Qty Control */}
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        onAdd(
                          {
                            name: combo.name,
                            price: combo.price,
                            mrp: combo.mrp,
                            shop: combo.shop,
                            emoji: combo.emoji,
                            img: combo.img,
                            unit: combo.unit,
                          },
                          e
                        )
                      }
                      className="comboofferspage__action-button-008"
                    >
                      <span>Add Combo</span>
                      <span className="comboofferspage__text-013">+</span>
                    </button>
                  ) : (
                    <div className="comboofferspage__layout-014">
                      <button
                        type="button"
                        onClick={() => onRemove(combo.name)}
                        className="comboofferspage__danger-button-003"
                        title="Decrease"
                      >
                        –
                      </button>
                      <span className="comboofferspage__text-014">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) =>
                          onAdd(
                            {
                              name: combo.name,
                              price: combo.price,
                              mrp: combo.mrp,
                              shop: combo.shop,
                              emoji: combo.emoji,
                              img: combo.img,
                              unit: combo.unit,
                            },
                            e
                          )
                        }
                        className="comboofferspage__action-button-009"
                        title="Increase"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
