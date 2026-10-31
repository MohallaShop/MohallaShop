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
      <div className="admin-card admin-overflow-hidden-2cd02">
        <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-animate-pulse-d59b9 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
          <div className="admin-height-4-11e59 admin-background-slate-200-5793d admin-border-radius-07389 admin-width-1-4-9c98f" />
          <div className="admin-height-4-11e59 admin-background-slate-200-5793d admin-border-radius-07389 admin-width-1-6-089d9" />
        </div>
        <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="admin-padding-4-8e634 admin-animate-pulse-d59b9 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-4-0c3bc">
              <div className="admin-height-4-11e59 admin-background-slate-200-5793d admin-border-radius-07389 admin-width-1-5-bd3c6" />
              <div className="admin-height-4-11e59 admin-background-slate-100-34d54 admin-border-radius-07389 admin-width-1-4-9c98f" />
              <div className="admin-height-4-11e59 admin-background-slate-200-5793d admin-border-radius-07389 admin-width-1-6-089d9" />
              <div className="admin-height-4-11e59 admin-background-slate-100-34d54 admin-border-radius-07389 admin-width-1-6-089d9" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="admin-card admin-padding-12-16a58 admin-text-color-center-ca6bf">
        <div className="admin-width-12-e7e37 admin-height-12-508eb admin-border-radius-full-ac204 admin-background-slate-100-34d54 admin-border-ca6bc admin-border-slate-200-52f4d admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-margin-inline-auto-0e12d admin-text-color-slate-400-8d44c admin-font-size-xl-d5c9b admin-margin-bottom-3-1bb88">
          📋
        </div>
        <h4 className="admin-font-size-sm-fc747 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13">{emptyTitle}</h4>
        <p className="admin-margin-top-1-b6b02 admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-leading-relaxed-6b189">
          {emptyDescription}
        </p>
        {onClearFilters && (
          <button
            onClick={onClearFilters}
            className="admin-margin-top-4-0ab86 admin-display-inline-flex-52083 admin-align-items-center-3960f admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-medium-2689f admin-text-color-emerald-700-cf2c3 admin-background-emerald-50-d01e7 admin-hover-bg-emerald-100-8c8cc admin-border-ca6bc admin-border-emerald-200-5d261 admin-border-radius-md-421ac admin-transition-colors-ceb69 admin-cursor-pointer-34516"
          >
            Clear Active Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="admin-card admin-overflow-hidden-2cd02">
      {/* ── MOBILE VIEW (< 768px): Structured Cards ── */}
      {mobileCardRender ? (
        <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
          {data.map((item) => (
            <div
              key={keyExtractor(item)}
              onClick={() => onRowClick && onRowClick(item)}
              className={onRowClick ? "admin-cursor-pointer-34516 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-800-50-7eb75 admin-active-bg-slate-100-4b6ed admin-dark-active-bg-slate-800-2cbea" : ""}
            >
              {mobileCardRender(item)}
            </div>
          ))}
        </div>
      ) : null}

      {/* ── DESKTOP VIEW (>= 768px): Clean High-Density Table ── */}
      <div className={`${mobileCardRender ? "admin-display-none-99d72 admin-md-block-9d60b" : "admin-display-block-0214b"} admin-overflow-x-auto-1384f`}>
        <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-border-collapse-4583f admin-font-size-xs-35909">
          <thead>
            <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`admin-padding-inline-3-0e17f admin-padding-block-2-5-e7ee5 admin-sm-px-3-5-3598e admin-sm-py-2-5-3b283 ${
                    col.align === "center"
                      ? "admin-text-color-center-ca6bf"
                      : col.align === "right"
                      ? "admin-text-color-right-308fc"
                      : "admin-text-color-left-2eba0"
                  } ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
            {data.map((item, idx) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick && onRowClick(item)}
                className={`admin-transition-colors-ceb69 ${
                  onRowClick
                    ? "admin-cursor-pointer-34516 admin-hover-bg-slate-50-80-e13e6 admin-dark-hover-bg-slate-800-40-b1c92 admin-active-bg-slate-100-4b6ed admin-dark-active-bg-slate-800-2cbea"
                    : "admin-hover-bg-slate-50-40-864d2 admin-dark-hover-bg-slate-800-20-8f086"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-sm-px-3-5-3598e admin-sm-py-2-5-3b283 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-whitespace-nowrap-e82ae admin-font-size-11-5px-4563c ${
                      col.align === "center"
                        ? "admin-text-color-center-ca6bf"
                        : col.align === "right"
                        ? "admin-text-color-right-308fc"
                        : "admin-text-color-left-2eba0"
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
        <div className="admin-padding-3-5-56796 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-60-43aaa admin-border-t-b950d admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-gap-3-1004c admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">
          <div className="admin-text-color-center-ca6bf admin-sm-text-left-6e29a">
            Showing Page <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-bold-69450">{currentPage}</strong> of{" "}
            <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-bold-69450">{Math.max(1, totalPages || 1)}</strong>
            {totalItems !== undefined ? (
              <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-left-1-f58b0">
                ({totalItems} total {totalItems === 1 ? "record" : "records"})
              </span>
            ) : null}
          </div>

          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-flex-wrap-1eb5c admin-justify-content-center-86843">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-300-85684 admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-700-dff06 admin-disabled-opacity-40-765ae admin-disabled-cursor-not-allowed-5f533 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-font-semibold-e83a7 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-box-shadow-2xs-ea11c"
            >
              <span>←</span>
              <span>Prev</span>
            </button>

            {/* Numeric Page Buttons */}
            {totalPages && totalPages > 1 && (
              <div className="admin-display-none-99d72 admin-sm-flex-02fc1 admin-align-items-center-3960f admin-gap-1-44ee8">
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
                      className={`admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-all-0fe7d admin-cursor-pointer-34516 ${
                        isCurrent
                          ? "admin-background-6c2bd9-ccb16 admin-text-color-white-72a4c admin-box-shadow-xs-cef5b"
                          : "admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-700-dff06"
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
              className="admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-300-85684 admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-700-dff06 admin-disabled-opacity-40-765ae admin-disabled-cursor-not-allowed-5f533 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-font-semibold-e83a7 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-box-shadow-2xs-ea11c"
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
