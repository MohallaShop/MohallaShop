import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function DataTable({ columns, data, keyExtractor, loading = false, emptyTitle = "No records found", emptyDescription = "There are no entries matching your search or filters.", onClearFilters, mobileCardRender, currentPage, totalPages, totalItems, onPageChange, onRowClick, }) {
    if (loading) {
        return (_jsxs("div", { className: "admin-data-table__section-32c2a59 admin-card", children: [_jsxs("div", { className: "admin-data-table__layout-2be8eda", children: [_jsx("div", { className: "admin-data-table__panel-065e400" }), _jsx("div", { className: "admin-data-table__panel-70f1ec9" })] }), _jsx("div", { className: "admin-data-table__section-7baedb8", children: [1, 2, 3, 4, 5].map((i) => (_jsxs("div", { className: "admin-data-table__layout-cbd746b", children: [_jsx("div", { className: "admin-data-table__panel-c4929c9" }), _jsx("div", { className: "admin-data-table__panel-142b69b" }), _jsx("div", { className: "admin-data-table__panel-70f1ec9" }), _jsx("div", { className: "admin-data-table__panel-3d04034" })] }, i))) })] }));
    }
    if (!data || data.length === 0) {
        return (_jsxs("div", { className: "admin-data-table__section-eb53d11 admin-card", children: [_jsx("div", { className: "admin-data-table__badge-64dafe1", children: "\uD83D\uDCCB" }), _jsx("h4", { className: "admin-data-table__heading-2d32ab6", children: emptyTitle }), _jsx("p", { className: "admin-data-table__body-text-8eab1e3", children: emptyDescription }), onClearFilters && (_jsx("button", { onClick: onClearFilters, className: "admin-data-table__action-4fb990e", children: "Clear Active Filters" }))] }));
    }
    return (_jsxs("div", { className: "admin-data-table__section-32c2a59 admin-card", children: [mobileCardRender ? (_jsx("div", { className: "admin-data-table__section-9e8ccea", children: data.map((item) => (_jsx("div", { onClick: () => onRowClick && onRowClick(item), className: onRowClick ? "admin-data-table__section-c044f1e" : "", children: mobileCardRender(item) }, keyExtractor(item)))) })) : null, _jsx("div", { className: `${mobileCardRender ? "admin-data-table__section-9816f50" : "admin-data-table__section-063d2b6"} admin-data-table__section-e401f64`, children: _jsxs("table", { className: "admin-data-table__table-1cd0e59", children: [_jsx("thead", { children: _jsx("tr", { className: "admin-data-table__row-b523a76", children: columns.map((col) => (_jsx("th", { className: `admin-data-table__column-heading-ae77c83 ${col.align === "center"
                                        ? "admin-data-table__column-heading-0348537"
                                        : col.align === "right"
                                            ? "admin-data-table__column-heading-7790bc7"
                                            : "admin-data-table__column-heading-b877bf1"} ${col.className || ""}`, children: col.header }, col.key))) }) }), _jsx("tbody", { className: "admin-data-table__tbody-065aeb9", children: data.map((item, idx) => (_jsx("tr", { onClick: () => onRowClick && onRowClick(item), className: `admin-data-table__row-77f8caf ${onRowClick
                                    ? "admin-data-table__row-1560065"
                                    : "admin-data-table__row-a6e6bdf"}`, children: columns.map((col) => (_jsx("td", { className: `admin-data-table__cell-928fb54 ${col.align === "center"
                                        ? "admin-data-table__cell-303b6d9"
                                        : col.align === "right"
                                            ? "admin-data-table__cell-f6978ed"
                                            : "admin-data-table__cell-2fc787c"} ${col.className || ""}`, children: col.render
                                        ? col.render(item, idx)
                                        : item[col.key] !== undefined
                                            ? String(item[col.key])
                                            : "—" }, col.key))) }, keyExtractor(item)))) })] }) }), (totalItems !== undefined || (totalPages && totalPages > 0)) && onPageChange && currentPage && (_jsxs("div", { className: "admin-data-table__layout-485e9a7", children: [_jsxs("div", { className: "admin-data-table__section-6e9c243", children: ["Showing Page ", _jsx("strong", { className: "admin-data-table__strong-a77209e", children: currentPage }), " of", " ", _jsx("strong", { className: "admin-data-table__strong-a77209e", children: Math.max(1, totalPages || 1) }), totalItems !== undefined ? (_jsxs("span", { className: "admin-data-table__text-71e56bf", children: ["(", totalItems, " total ", totalItems === 1 ? "record" : "records", ")"] })) : null] }), _jsxs("div", { className: "admin-data-table__layout-697c9af", children: [_jsxs("button", { onClick: () => onPageChange(currentPage - 1), disabled: currentPage <= 1, className: "admin-data-table__action-8d49c5a", children: [_jsx("span", { children: "\u2190" }), _jsx("span", { children: "Prev" })] }), totalPages && totalPages > 1 && (_jsx("div", { className: "admin-data-table__section-3b6663b", children: Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let p = i + 1;
                                    if (totalPages > 5 && currentPage > 3) {
                                        p = currentPage - 2 + i;
                                        if (p > totalPages)
                                            p = totalPages - 4 + i;
                                    }
                                    if (p < 1 || p > totalPages)
                                        return null;
                                    const isCurrent = p === currentPage;
                                    return (_jsx("button", { onClick: () => onPageChange(p), className: `admin-data-table__action-0ae99e8 ${isCurrent
                                            ? "admin-data-table__action-0d237c7"
                                            : "admin-data-table__action-8b33d61"}`, children: p }, p));
                                }) })), _jsxs("button", { onClick: () => onPageChange(currentPage + 1), disabled: !totalPages || currentPage >= totalPages, className: "admin-data-table__action-8d49c5a", children: [_jsx("span", { children: "Next" }), _jsx("span", { children: "\u2192" })] })] })] }))] }));
}
