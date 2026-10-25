import React from "react";

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  render?: (item: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  hideOnMobile?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
  // Mobile card renderer
  mobileCardRender?: (item: T) => React.ReactNode;
  // Pagination
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
  onRowClick?: (item: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "There are no entries matching your search or filters.",
  onClearFilters,
  mobileCardRender,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  onRowClick,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="admin-card overflow-hidden">
        <div className="p-4 border-b border-slate-100 animate-pulse flex items-center justify-between">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-4 bg-slate-200 rounded w-1/6" />
        </div>
        <div className="divide-y divide-slate-100">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 animate-pulse flex items-center gap-4">
              <div className="h-4 bg-slate-200 rounded w-1/5" />
              <div className="h-4 bg-slate-100 rounded w-1/4" />
              <div className="h-4 bg-slate-200 rounded w-1/6" />
              <div className="h-4 bg-slate-100 rounded w-1/6" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="admin-card p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400 text-xl mb-3">
          📋
        </div>
        <h4 className="text-sm font-semibold text-slate-900">{emptyTitle}</h4>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          {emptyDescription}
        </p>
        {onClearFilters && (
          <button
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors cursor-pointer"
          >
            Clear Active Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="admin-card overflow-hidden">
      {/* ── MOBILE VIEW (< 768px): Structured Cards ── */}
      {mobileCardRender ? (
        <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((item) => (
            <div
              key={keyExtractor(item)}
              onClick={() => onRowClick && onRowClick(item)}
              className={onRowClick ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 active:bg-slate-100 dark:active:bg-slate-800" : ""}
            >
              {mobileCardRender(item)}
            </div>
          ))}
        </div>
      ) : null}

      {/* ── DESKTOP VIEW (>= 768px): Clean High-Density Table ── */}
      <div className={`${mobileCardRender ? "hidden md:block" : "block"} overflow-x-auto`}>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2.5 sm:px-3.5 sm:py-2.5 ${
                    col.align === "center"
                      ? "text-center"
                      : col.align === "right"
                      ? "text-right"
                      : "text-left"
                  } ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
            {data.map((item, idx) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick && onRowClick(item)}
                className={`transition-colors ${
                  onRowClick
                    ? "cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800"
                    : "hover:bg-slate-50/40 dark:hover:bg-slate-800/20"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 py-2 sm:px-3.5 sm:py-2.5 text-slate-700 dark:text-slate-200 whitespace-nowrap text-[11.5px] ${
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                        ? "text-right"
                        : "text-left"
                    } ${col.className || ""}`}
                  >
                    {col.render
                      ? col.render(item, idx)
                      : (item as any)[col.key] !== undefined
                      ? String((item as any)[col.key])
                      : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {(totalItems !== undefined || (totalPages && totalPages > 0)) && onPageChange && currentPage && (
        <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="text-center sm:text-left">
            Showing Page <strong className="text-slate-900 dark:text-white font-bold">{currentPage}</strong> of{" "}
            <strong className="text-slate-900 dark:text-white font-bold">{Math.max(1, totalPages || 1)}</strong>
            {totalItems !== undefined ? (
              <span className="text-slate-500 dark:text-slate-400 ml-1">
                ({totalItems} total {totalItems === 1 ? "record" : "records"})
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-semibold flex items-center gap-1 shadow-2xs"
            >
              <span>←</span>
              <span>Prev</span>
            </button>

            {/* Numeric Page Buttons */}
            {totalPages && totalPages > 1 && (
              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let p = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    p = currentPage - 2 + i;
                    if (p > totalPages) p = totalPages - 4 + i;
                  }
                  if (p < 1 || p > totalPages) return null;
                  const isCurrent = p === currentPage;
                  return (
                    <button
                      key={p}
                      onClick={() => onPageChange(p)}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-[#6C2BD9] text-white shadow-xs"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!totalPages || currentPage >= totalPages}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-semibold flex items-center gap-1 shadow-2xs"
            >
              <span>Next</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
