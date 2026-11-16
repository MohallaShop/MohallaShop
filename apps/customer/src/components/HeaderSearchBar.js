import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function HeaderSearchBar({ searchInputRef, searchQuery = "", onSearchChange, onActivate, onOpenVoiceSearch, }) {
    return (_jsxs("div", { onClick: () => onActivate(), className: "header-search-wrap", children: [_jsx("div", { className: "header-search-icon", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "w-4 h-4", children: [_jsx("circle", { cx: "11", cy: "11", r: "7" }), _jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }) }), _jsx("input", { ref: searchInputRef, type: "text", value: searchQuery, onChange: (e) => {
                    onSearchChange?.(e.target.value);
                    onActivate(e.target.value);
                }, onFocus: () => onActivate(), className: "header-search-input", placeholder: typeof window !== "undefined" && window.innerWidth < 400
                    ? "Search for anything..."
                    : "Search for anything (milk, apple, medicine...)" }), _jsxs("div", { className: "header-search-actions flex items-center gap-1", children: [searchQuery && (_jsx("button", { type: "button", onClick: (e) => {
                            e.stopPropagation();
                            onSearchChange?.("");
                        }, className: "header-search-clear-btn", title: "Clear search", children: "\u2715" })), _jsx("button", { type: "button", onClick: (e) => {
                            e.stopPropagation();
                            if (onOpenVoiceSearch) {
                                onOpenVoiceSearch();
                            }
                            else {
                                onActivate();
                            }
                        }, className: "header-search-submit-btn flex items-center justify-center bg-[#6C2BD9] hover:bg-[#5B21F5] text-white transition-all active:scale-95 shadow-2xs", title: "Order by Voice (Bolkar Order Karein)", "aria-label": "Order by Voice", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", className: "w-4 h-4", children: [_jsx("path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" }), _jsx("path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }), _jsx("line", { x1: "12", y1: "19", x2: "12", y2: "22" })] }) })] })] }));
}
