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
      <div className="admin-data-table__section-32c2a59 admin-card">
        <div className="admin-data-table__layout-2be8eda">
          <div className="admin-data-table__panel-065e400" />
          <div className="admin-data-table__panel-70f1ec9" />
        </div>
        <div className="admin-data-table__section-7baedb8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="admin-data-table__layout-cbd746b">
              <div className="admin-data-table__panel-c4929c9" />
              <div className="admin-data-table__panel-142b69b" />
              <div className="admin-data-table__panel-70f1ec9" />
              <div className="admin-data-table__panel-3d04034" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="admin-data-table__section-eb53d11 admin-card">
        <div className="admin-data-table__badge-64dafe1">
          📋
        </div>
        <h4 className="admin-data-table__heading-2d32ab6">{emptyTitle}</h4>
        <p className="admin-data-table__body-text-8eab1e3">
          {emptyDescription}
        </p>
        {onClearFilters && (
          <button
            onClick={onClearFilters}
            className="admin-data-table__action-4fb990e"
          >
            Clear Active Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="admin-data-table__section-32c2a59 admin-card">
      {/* ── MOBILE VIEW (< 768px): Structured Cards ── */}
      {mobileCardRender ? (
        <div className="admin-data-table__section-9e8ccea">
          {data.map((item) => (
            <div
              key={keyExtractor(item)}
              onClick={() => onRowClick && onRowClick(item)}
              className={onRowClick ? "admin-data-table__section-c044f1e" : ""}
            >
              {mobileCardRender(item)}
            </div>
          ))}
        </div>
      ) : null}

      {/* ── DESKTOP VIEW (>= 768px): Clean High-Density Table ── */}
      <div className={`${mobileCardRender ? "admin-data-table__section-9816f50" : "admin-data-table__section-063d2b6"} admin-data-table__section-e401f64`}>
        <table className="admin-data-table__table-1cd0e59">
          <thead>
            <tr className="admin-data-table__row-b523a76">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`admin-data-table__column-heading-ae77c83 ${
                    col.align === "center"
                      ? "admin-data-table__column-heading-0348537"
                      : col.align === "right"
                      ? "admin-data-table__column-heading-7790bc7"
                      : "admin-data-table__column-heading-b877bf1"
                  } ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="admin-data-table__tbody-065aeb9">
            {data.map((item, idx) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick && onRowClick(item)}
                className={`admin-data-table__row-77f8caf ${
                  onRowClick
                    ? "admin-data-table__row-1560065"
                    : "admin-data-table__row-a6e6bdf"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`admin-data-table__cell-928fb54 ${
                      col.align === "center"
                        ? "admin-data-table__cell-303b6d9"
                        : col.align === "right"
                        ? "admin-data-table__cell-f6978ed"
                        : "admin-data-table__cell-2fc787c"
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
        <div className="admin-data-table__layout-485e9a7">
          <div className="admin-data-table__section-6e9c243">
            Showing Page <strong className="admin-data-table__strong-a77209e">{currentPage}</strong> of{" "}
            <strong className="admin-data-table__strong-a77209e">{Math.max(1, totalPages || 1)}</strong>
            {totalItems !== undefined ? (
              <span className="admin-data-table__text-71e56bf">
                ({totalItems} total {totalItems === 1 ? "record" : "records"})
              </span>
            ) : null}
          </div>

          <div className="admin-data-table__layout-697c9af">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="admin-data-table__action-8d49c5a"
            >
              <span>←</span>
              <span>Prev</span>
            </button>

            {/* Numeric Page Buttons */}
            {totalPages && totalPages > 1 && (
              <div className="admin-data-table__section-3b6663b">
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
                      className={`admin-data-table__action-0ae99e8 ${
                        isCurrent
                          ? "admin-data-table__action-0d237c7"
                          : "admin-data-table__action-8b33d61"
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
              className="admin-data-table__action-8d49c5a"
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
