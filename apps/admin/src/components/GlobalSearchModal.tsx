import React, { useState, useEffect, useRef } from "react";
import { adminApi } from "../lib/adminApi";

export interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string, state?: any) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    sellers: any[];
    products: any[];
    orders: any[];
    customers: any[];
    categories: any[];
  }>({
    sellers: [],
    products: [],
    orders: [],
    customers: [],
    categories: [],
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
      setResults({ sellers: [], products: [], orders: [], customers: [], categories: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ sellers: [], products: [], orders: [], customers: [], categories: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await adminApi.globalSearch(query.trim());
        if (res && res.results) {
          setResults(res.results);
        }
      } catch (err) {
        console.error("Global search error:", err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalResults =
    results.sellers.length +
    results.products.length +
    results.orders.length +
    results.customers.length +
    results.categories.length;

  const handleSelect = (link: string, item: any) => {
    onNavigate(link, item);
    onClose();
  };

  return (
    <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-center-86843 admin-padding-top-16-dae55 admin-sm-pt-24-85064 admin-padding-4-8e634 admin-background-slate-900-60-17b6d admin-dark-bg-black-80-4c187 admin-backdrop-blur-xs-1839a animate-in fade-in admin-duration-150-233c0">
      <div
        className="admin-width-full-6da6a admin-max-width-2xl-2cc80 admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02 animate-in zoom-in-95 admin-duration-150-233c0"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Search input bar */}
        <div className="admin-padding-3-5-56796 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c admin-background-slate-50-50-dc229 admin-dark-bg-slate-800-40-f7b29">
          <span className="admin-text-color-slate-400-8d44c admin-font-size-sm-fc747">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across Sellers, Products, Orders, Customers, Categories..."
            className="admin-flex-1-36e57 admin-background-transparent-7f19c admin-font-size-sm-fc747 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-placeholder-slate-400-b2ee5 admin-focus-outline-none-55d04 admin-font-medium-2689f"
          />
          {loading && <span className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-animate-pulse-d59b9">Searching...</span>}
          <button
            onClick={onClose}
            className="admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-hover-text-slate-700-eb53d admin-dark-hover-text-slate-200-7f6c8 admin-background-slate-200-60-2ffff admin-dark-bg-slate-700-60-541da admin-border-radius-07389 admin-cursor-pointer-34516"
          >
            ESC
          </button>
        </div>

        {/* Results area */}
        <div className="admin-max-height-60vh-5be60 admin-overflow-y-auto-92bf8 admin-padding-3-eb6e8 admin-vertical-space-4-3e7ce">
          {!query.trim() && (
            <div className="admin-padding-block-8-a1f61 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
              Type a name, store name, order number, product, or mobile number to search...
            </div>
          )}

          {query.trim() && !loading && totalResults === 0 && (
            <div className="admin-padding-block-8-a1f61 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-500-30426">
              No results found for &ldquo;<strong className="admin-text-color-slate-800-c6979">{query}</strong>&rdquo;
            </div>
          )}

          {/* Sellers group */}
          {results.sellers.length > 0 && (
            <div>
              <div className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">
                Sellers & Stores ({results.sellers.length})
              </div>
              <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
                {results.sellers.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => handleSelect("/sellers", s)}
                    className="admin-padding-2-5-9fe52 admin-hover-bg-slate-50-ec704 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                  >
                    <div>
                      <div className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{s.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{s.subtitle} · {s.category}</div>
                    </div>
                    <span className="admin-font-size-11px-d058c admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-border-ca6bc admin-border-emerald-200-5d261 admin-font-medium-2689f admin-capitalize-d01a3">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products group */}
          {results.products.length > 0 && (
            <div>
              <div className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">
                Products ({results.products.length})
              </div>
              <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
                {results.products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelect("/products", p)}
                    className="admin-padding-2-5-9fe52 admin-hover-bg-slate-50-ec704 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                  >
                    <div>
                      <div className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{p.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{p.subtitle}</div>
                    </div>
                    <span className="admin-font-size-11px-d058c admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-slate-100-34d54 admin-text-color-slate-700-bcbca admin-border-ca6bc admin-border-slate-200-52f4d admin-font-medium-2689f admin-capitalize-d01a3">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders group */}
          {results.orders.length > 0 && (
            <div>
              <div className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">
                Orders ({results.orders.length})
              </div>
              <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
                {results.orders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => handleSelect("/orders", o)}
                    className="admin-padding-2-5-9fe52 admin-hover-bg-slate-50-ec704 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                  >
                    <div>
                      <div className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{o.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{o.subtitle}</div>
                    </div>
                    <span className="admin-font-size-11px-d058c admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-blue-50-3cc00 admin-text-color-blue-700-65b7d admin-border-ca6bc admin-border-blue-200-cf740 admin-font-medium-2689f admin-capitalize-d01a3">
                      {o.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customers group */}
          {results.customers.length > 0 && (
            <div>
              <div className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">
                Customers ({results.customers.length})
              </div>
              <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
                {results.customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelect("/customers", c)}
                    className="admin-padding-2-5-9fe52 admin-hover-bg-slate-50-ec704 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                  >
                    <div>
                      <div className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{c.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{c.subtitle}</div>
                    </div>
                    <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-medium-2689f">Customer</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories group */}
          {results.categories.length > 0 && (
            <div>
              <div className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">
                Categories ({results.categories.length})
              </div>
              <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
                {results.categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleSelect("/categories", cat)}
                    className="admin-padding-2-5-9fe52 admin-hover-bg-slate-50-ec704 admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                  >
                    <div>
                      <div className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{cat.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">/{cat.subtitle}</div>
                    </div>
                    <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-medium-2689f">Taxonomy</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="admin-padding-2-5-9fe52 admin-background-slate-50-f97e9 admin-border-t-b950d admin-border-slate-200-52f4d admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
          <span>Navigate using search results</span>
          <span>MohallaShop Central Operations</span>
        </div>
      </div>
    </div>
  );
};
