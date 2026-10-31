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
    <div className="admin-filter-bar__layout-c876902 admin-card">
      {/* Search Input and Filters */}
      <div className="admin-filter-bar__layout-ee86994">
        <div className="admin-filter-bar__section-7f8522b">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="admin-filter-bar__field-07ae5af"
          />
          <span className="admin-filter-bar__text-1910474">
            🔍
          </span>
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="admin-filter-bar__action-b0e5a68"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dynamic Select Filters */}
        <div className="admin-filter-bar__layout-b79982b">
          {filters.map((f) => (
            <div key={f.key} className="admin-filter-bar__layout-79dbf29">
              <select
                value={f.value}
                onChange={(e) => f.onChange(e.target.value)}
                className="admin-filter-bar__field-a5a2f43"
              >
                {f.options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="admin-filter-bar__option-d6d007c">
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
              className="admin-filter-bar__action-fb51c32"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right side: Count or Actions */}
      <div className="admin-filter-bar__layout-a31c573">
        {totalCount !== undefined && (
          <span className="admin-filter-bar__text-f6ad796">
            Total: <strong className="admin-filter-bar__strong-e1dafcc">{totalCount}</strong> {itemLabel}
          </span>
        )}
        {actions && <div className="admin-filter-bar__layout-a2e3fe3">{actions}</div>}
      </div>
    </div>
  );
};
