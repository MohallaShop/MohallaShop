import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { adminApi } from "../lib/adminApi";
export const GlobalSearchModal = ({ isOpen, onClose, onNavigate, }) => {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState({
        sellers: [],
        products: [],
        orders: [],
        customers: [],
        categories: [],
    });
    const inputRef = useRef(null);
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
        }
        else {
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
            }
            catch (err) {
                console.error("Global search error:", err);
            }
            finally {
                setLoading(false);
            }
        }, 200);
        return () => clearTimeout(timer);
    }, [query]);
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    const totalResults = results.sellers.length +
        results.products.length +
        results.orders.length +
        results.customers.length +
        results.categories.length;
    const handleSelect = (link, item) => {
        onNavigate(link, item);
        onClose();
    };
    return (_jsx("div", { className: "admin-global-search-modal__layout-d48bcd7", children: _jsxs("div", { className: "admin-global-search-modal__panel-375d187", style: { width: "calc(100% - 24px)" }, children: [_jsxs("div", { className: "admin-global-search-modal__layout-404278b", children: [_jsx("span", { className: "admin-global-search-modal__text-0692191", children: "\uD83D\uDD0D" }), _jsx("input", { ref: inputRef, type: "text", value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Search across Sellers, Products, Orders, Customers, Categories...", className: "admin-global-search-modal__field-bdd5925" }), loading && _jsx("span", { className: "admin-global-search-modal__text-6d079db", children: "Searching..." }), _jsx("button", { onClick: onClose, className: "admin-global-search-modal__action-697c8ab", children: "ESC" })] }), _jsxs("div", { className: "admin-global-search-modal__section-83d093d", children: [!query.trim() && (_jsx("div", { className: "admin-global-search-modal__section-4f4b4b6", children: "Type a name, store name, order number, product, or mobile number to search..." })), query.trim() && !loading && totalResults === 0 && (_jsxs("div", { className: "admin-global-search-modal__section-1b36382", children: ["No results found for \u201C", _jsx("strong", { className: "admin-global-search-modal__strong-557121f", children: query }), "\u201D"] })), results.sellers.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "admin-global-search-modal__section-83ce903", children: ["Sellers & Stores (", results.sellers.length, ")"] }), _jsx("div", { className: "admin-global-search-modal__section-584648d", children: results.sellers.map((s) => (_jsxs("div", { onClick: () => handleSelect("/sellers", s), className: "admin-global-search-modal__layout-3825306", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-global-search-modal__section-ae2fb14", children: s.title }), _jsxs("div", { className: "admin-global-search-modal__section-0bc1e24", children: [s.subtitle, " \u00B7 ", s.category] })] }), _jsx("span", { className: "admin-global-search-modal__text-c626b6b", children: s.status })] }, s.id))) })] })), results.products.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "admin-global-search-modal__section-83ce903", children: ["Products (", results.products.length, ")"] }), _jsx("div", { className: "admin-global-search-modal__section-584648d", children: results.products.map((p) => (_jsxs("div", { onClick: () => handleSelect("/products", p), className: "admin-global-search-modal__layout-3825306", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-global-search-modal__section-ae2fb14", children: p.title }), _jsx("div", { className: "admin-global-search-modal__section-0bc1e24", children: p.subtitle })] }), _jsx("span", { className: "admin-global-search-modal__text-a553a6a", children: p.status })] }, p.id))) })] })), results.orders.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "admin-global-search-modal__section-83ce903", children: ["Orders (", results.orders.length, ")"] }), _jsx("div", { className: "admin-global-search-modal__section-584648d", children: results.orders.map((o) => (_jsxs("div", { onClick: () => handleSelect("/orders", o), className: "admin-global-search-modal__layout-3825306", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-global-search-modal__section-ae2fb14", children: o.title }), _jsx("div", { className: "admin-global-search-modal__section-0bc1e24", children: o.subtitle })] }), _jsx("span", { className: "admin-global-search-modal__text-86e1dd5", children: o.status })] }, o.id))) })] })), results.customers.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "admin-global-search-modal__section-83ce903", children: ["Customers (", results.customers.length, ")"] }), _jsx("div", { className: "admin-global-search-modal__section-584648d", children: results.customers.map((c) => (_jsxs("div", { onClick: () => handleSelect("/customers", c), className: "admin-global-search-modal__layout-3825306", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-global-search-modal__section-ae2fb14", children: c.title }), _jsx("div", { className: "admin-global-search-modal__section-0bc1e24", children: c.subtitle })] }), _jsx("span", { className: "admin-global-search-modal__text-c09b52d", children: "Customer" })] }, c.id))) })] })), results.categories.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "admin-global-search-modal__section-83ce903", children: ["Categories (", results.categories.length, ")"] }), _jsx("div", { className: "admin-global-search-modal__section-584648d", children: results.categories.map((cat) => (_jsxs("div", { onClick: () => handleSelect("/categories", cat), className: "admin-global-search-modal__layout-3825306", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-global-search-modal__section-ae2fb14", children: cat.title }), _jsxs("div", { className: "admin-global-search-modal__section-0bc1e24", children: ["/", cat.subtitle] })] }), _jsx("span", { className: "admin-global-search-modal__text-c09b52d", children: "Taxonomy" })] }, cat.id))) })] }))] }), _jsxs("div", { className: "admin-global-search-modal__layout-abf9f7b", children: [_jsx("span", { children: "Navigate using search results" }), _jsx("span", { children: "MohallaShop Central Operations" })] })] }) }));
};
