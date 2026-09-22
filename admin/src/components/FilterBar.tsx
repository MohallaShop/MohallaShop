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
    <div className="bg-white p-3.5 rounded-lg border border-slate-200 mb-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      {/* Search Input and Filters */}
      <div className="flex flex-wrap items-center gap-2.5 flex-1">
        <div className="relative min-w-[200px] flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-slate-800 placeholder-slate-400"
          />
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
            🔍
          </span>
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dynamic Select Filters */}
        {filters.map((f) => (
          <div key={f.key} className="flex items-center">
            <select
              value={f.value}
              onChange={(e) => f.onChange(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer font-medium"
            >
              {f.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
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
            className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md border border-dashed border-slate-300 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Right side: Count or Actions */}
      <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-500 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        {totalCount !== undefined && (
          <span className="font-medium whitespace-nowrap">
            Total: <strong className="text-slate-800">{totalCount}</strong> {itemLabel}
          </span>
        )}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};
