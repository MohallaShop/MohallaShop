import React from "react";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterSelect {
  key: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

export interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchPlaceholder?: string;
  filters?: FilterSelect[];
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
  totalCount?: number;
  itemLabel?: string;
  actions?: React.ReactNode;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search records...",
  filters = [],
  onClearFilters,
  hasActiveFilters = false,
  totalCount,
  itemLabel = "items",
  actions,
}) => {
  return (
    <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-5-1dde3 admin-margin-bottom-3-1bb88 admin-sm-mb-4-a2cea admin-display-flex-60fbb admin-flex-col-8ddde admin-md-flex-row-4102d admin-align-items-stretch-a13d4 admin-md-items-center-3e625 admin-justify-content-between-8ef22 admin-gap-2-77a2a admin-sm-gap-3-153fd">
      {/* Search Input and Filters */}
      <div className="admin-display-flex-60fbb admin-flex-wrap-1eb5c admin-align-items-center-3960f admin-gap-1-5-58284 admin-sm-gap-2-81b5d admin-flex-1-36e57">
        <div className="admin-relative-d8997 admin-width-full-6da6a admin-sm-w-auto-48c41 admin-sm-min-w-200px-d3f5e admin-flex-1-36e57 admin-max-width-sm-2472e">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="admin-width-full-6da6a admin-height-8-ed8a5 admin-sm-h-9-87ae4 admin-padding-left-8-e4af8 admin-padding-right-7-107cc admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-sm-text-xs-87ca8 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-80-aeee5 admin-border-radius-lg-5f22e admin-focus-bg-white-c5ea4 admin-dark-focus-bg-slate-800-67ef6 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-500-92e70 admin-transition-colors-ceb69 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-placeholder-slate-400-b2ee5"
          />
          <span className="admin-absolute-da4db admin-left-2-5-ecfeb admin-top-1-2-d694b admin-translate-y-1-2-36b38 admin-text-color-slate-400-8d44c admin-font-size-xs-35909 admin-pointer-events-none-a4326">
            🔍
          </span>
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="admin-absolute-da4db admin-right-2-7b2d6 admin-top-1-2-d694b admin-translate-y-1-2-36b38 admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506 admin-dark-hover-text-slate-200-7f6c8 admin-font-size-xs-35909 admin-padding-1-eb6a3 admin-cursor-pointer-34516"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dynamic Select Filters */}
        <div className="admin-display-flex-60fbb admin-flex-wrap-1eb5c admin-align-items-center-3960f admin-gap-1-5-58284 admin-sm-gap-2-81b5d">
          {filters.map((f) => (
            <div key={f.key} className="admin-display-flex-60fbb admin-align-items-center-3960f">
              <select
                value={f.value}
                onChange={(e) => f.onChange(e.target.value)}
                className="admin-height-8-ed8a5 admin-sm-h-9-87ae4 admin-padding-inline-2-d5eab admin-sm-px-2-5-d50bd admin-padding-block-1-660d2 admin-font-size-10-5px-b486a admin-sm-text-xs-87ca8 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-80-aeee5 admin-border-radius-lg-5f22e admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-focus-bg-white-c5ea4 admin-dark-focus-bg-slate-800-67ef6 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-500-92e70 admin-cursor-pointer-34516 admin-font-medium-2689f"
              >
                {f.options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {/* Clear Filters Button */}
          {hasActiveFilters && onClearFilters && (
            <button
              onClick={onClearFilters}
              className="admin-height-8-ed8a5 admin-sm-h-9-87ae4 admin-padding-inline-2-d5eab admin-sm-px-2-5-d50bd admin-padding-block-1-660d2 admin-font-size-10px-1dc57 admin-sm-text-xs-87ca8 admin-font-medium-2689f admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-slate-200-7f6c8 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-dashed-a29b7 admin-border-slate-300-85684 admin-dark-border-slate-700-30fb7 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right side: Count or Actions */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-md-justify-end-70ce0 admin-gap-2-77a2a admin-font-size-10-5px-b486a admin-sm-text-xs-87ca8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-padding-top-1-5-6874b admin-md-pt-0-30dec admin-border-t-b950d admin-md-border-t-0-f6099 admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
        {totalCount !== undefined && (
          <span className="admin-font-medium-2689f admin-whitespace-nowrap-e82ae">
            Total: <strong className="admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41">{totalCount}</strong> {itemLabel}
          </span>
        )}
        {actions && <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">{actions}</div>}
      </div>
    </div>
  );
};
