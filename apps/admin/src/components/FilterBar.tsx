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
    <div className="admin-card p-2.5 sm:p-3.5 mb-3 sm:mb-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-3">
      {/* Search Input and Filters */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 flex-1">
        <div className="relative w-full sm:w-auto sm:min-w-[200px] flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-8 sm:h-9 pl-8 pr-7 py-1 text-[11px] sm:text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors text-slate-800 dark:text-slate-100 placeholder-slate-400"
          />
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none">
            🔍
          </span>
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs p-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dynamic Select Filters */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {filters.map((f) => (
            <div key={f.key} className="flex items-center">
              <select
                value={f.value}
                onChange={(e) => f.onChange(e.target.value)}
                className="h-8 sm:h-9 px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-700 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer font-medium"
              >
                {f.options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#131B2E] text-slate-800 dark:text-slate-100">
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
              className="h-8 sm:h-9 px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right side: Count or Actions */}
      <div className="flex items-center justify-between md:justify-end gap-2 text-[10.5px] sm:text-xs text-slate-500 dark:text-slate-400 pt-1.5 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
        {totalCount !== undefined && (
          <span className="font-medium whitespace-nowrap">
            Total: <strong className="text-slate-800 dark:text-slate-100">{totalCount}</strong> {itemLabel}
          </span>
        )}
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
};
