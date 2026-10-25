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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#131B2E] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Search input bar */}
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-slate-400 text-sm">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across Sellers, Products, Orders, Customers, Categories..."
            className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none font-medium"
          />
          {loading && <span className="text-xs text-slate-400 animate-pulse">Searching...</span>}
          <button
            onClick={onClose}
            className="px-1.5 py-0.5 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-200/60 dark:bg-slate-700/60 rounded cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results area */}
        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {!query.trim() && (
            <div className="py-8 text-center text-xs text-slate-400">
              Type a name, store name, order number, product, or mobile number to search...
            </div>
          )}

          {query.trim() && !loading && totalResults === 0 && (
            <div className="py-8 text-center text-xs text-slate-500">
              No results found for &ldquo;<strong className="text-slate-800">{query}</strong>&rdquo;
            </div>
          )}

          {/* Sellers group */}
          {results.sellers.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Sellers & Stores ({results.sellers.length})
              </div>
              <div className="divide-y divide-slate-100">
                {results.sellers.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => handleSelect("/sellers", s)}
                    className="p-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{s.title}</div>
                      <div className="text-[11px] text-slate-500">{s.subtitle} · {s.category}</div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium capitalize">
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
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Products ({results.products.length})
              </div>
              <div className="divide-y divide-slate-100">
                {results.products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelect("/products", p)}
                    className="p-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{p.title}</div>
                      <div className="text-[11px] text-slate-500">{p.subtitle}</div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium capitalize">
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
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Orders ({results.orders.length})
              </div>
              <div className="divide-y divide-slate-100">
                {results.orders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => handleSelect("/orders", o)}
                    className="p-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{o.title}</div>
                      <div className="text-[11px] text-slate-500">{o.subtitle}</div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium capitalize">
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
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Customers ({results.customers.length})
              </div>
              <div className="divide-y divide-slate-100">
                {results.customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelect("/customers", c)}
                    className="p-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{c.title}</div>
                      <div className="text-[11px] text-slate-500">{c.subtitle}</div>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">Customer</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories group */}
          {results.categories.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Categories ({results.categories.length})
              </div>
              <div className="divide-y divide-slate-100">
                {results.categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleSelect("/categories", cat)}
                    className="p-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{cat.title}</div>
                      <div className="text-[11px] text-slate-500">/{cat.subtitle}</div>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">Taxonomy</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Navigate using search results</span>
          <span>MohallaShop Central Operations</span>
        </div>
      </div>
    </div>
  );
};
