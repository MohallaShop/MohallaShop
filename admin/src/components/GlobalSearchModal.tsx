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
    <div className="admin-global-search-modal__layout-d48bcd7">
      <div
        className="admin-global-search-modal__panel-375d187"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Search input bar */}
        <div className="admin-global-search-modal__layout-404278b">
          <span className="admin-global-search-modal__text-0692191">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across Sellers, Products, Orders, Customers, Categories..."
            className="admin-global-search-modal__field-bdd5925"
          />
          {loading && <span className="admin-global-search-modal__text-6d079db">Searching...</span>}
          <button
            onClick={onClose}
            className="admin-global-search-modal__action-697c8ab"
          >
            ESC
          </button>
        </div>

        {/* Results area */}
        <div className="admin-global-search-modal__section-83d093d">
          {!query.trim() && (
            <div className="admin-global-search-modal__section-4f4b4b6">
              Type a name, store name, order number, product, or mobile number to search...
            </div>
          )}

          {query.trim() && !loading && totalResults === 0 && (
            <div className="admin-global-search-modal__section-1b36382">
              No results found for &ldquo;<strong className="admin-global-search-modal__strong-557121f">{query}</strong>&rdquo;
            </div>
          )}

          {/* Sellers group */}
          {results.sellers.length > 0 && (
            <div>
              <div className="admin-global-search-modal__section-83ce903">
                Sellers & Stores ({results.sellers.length})
              </div>
              <div className="admin-global-search-modal__section-584648d">
                {results.sellers.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => handleSelect("/sellers", s)}
                    className="admin-global-search-modal__layout-3825306"
                  >
                    <div>
                      <div className="admin-global-search-modal__section-ae2fb14">{s.title}</div>
                      <div className="admin-global-search-modal__section-0bc1e24">{s.subtitle} · {s.category}</div>
                    </div>
                    <span className="admin-global-search-modal__text-c626b6b">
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
              <div className="admin-global-search-modal__section-83ce903">
                Products ({results.products.length})
              </div>
              <div className="admin-global-search-modal__section-584648d">
                {results.products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelect("/products", p)}
                    className="admin-global-search-modal__layout-3825306"
                  >
                    <div>
                      <div className="admin-global-search-modal__section-ae2fb14">{p.title}</div>
                      <div className="admin-global-search-modal__section-0bc1e24">{p.subtitle}</div>
                    </div>
                    <span className="admin-global-search-modal__text-a553a6a">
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
              <div className="admin-global-search-modal__section-83ce903">
                Orders ({results.orders.length})
              </div>
              <div className="admin-global-search-modal__section-584648d">
                {results.orders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => handleSelect("/orders", o)}
                    className="admin-global-search-modal__layout-3825306"
                  >
                    <div>
                      <div className="admin-global-search-modal__section-ae2fb14">{o.title}</div>
                      <div className="admin-global-search-modal__section-0bc1e24">{o.subtitle}</div>
                    </div>
                    <span className="admin-global-search-modal__text-86e1dd5">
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
              <div className="admin-global-search-modal__section-83ce903">
                Customers ({results.customers.length})
              </div>
              <div className="admin-global-search-modal__section-584648d">
                {results.customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelect("/customers", c)}
                    className="admin-global-search-modal__layout-3825306"
                  >
                    <div>
                      <div className="admin-global-search-modal__section-ae2fb14">{c.title}</div>
                      <div className="admin-global-search-modal__section-0bc1e24">{c.subtitle}</div>
                    </div>
                    <span className="admin-global-search-modal__text-c09b52d">Customer</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories group */}
          {results.categories.length > 0 && (
            <div>
              <div className="admin-global-search-modal__section-83ce903">
                Categories ({results.categories.length})
              </div>
              <div className="admin-global-search-modal__section-584648d">
                {results.categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleSelect("/categories", cat)}
                    className="admin-global-search-modal__layout-3825306"
                  >
                    <div>
                      <div className="admin-global-search-modal__section-ae2fb14">{cat.title}</div>
                      <div className="admin-global-search-modal__section-0bc1e24">/{cat.subtitle}</div>
                    </div>
                    <span className="admin-global-search-modal__text-c09b52d">Taxonomy</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="admin-global-search-modal__layout-abf9f7b">
          <span>Navigate using search results</span>
          <span>MohallaShop Central Operations</span>
        </div>
      </div>
    </div>
  );
};
