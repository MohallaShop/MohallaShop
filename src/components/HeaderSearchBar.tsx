import { type RefObject } from "react";

type HeaderSearchBarProps = {
  searchInputRef?: RefObject<HTMLInputElement | null>;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onActivate: (queryValue?: string) => void;
};

export default function HeaderSearchBar({
  searchInputRef,
  searchQuery = "",
  onSearchChange,
  onActivate,
}: HeaderSearchBarProps) {
  return (
    <div
      onClick={() => onActivate()}
      className="header-search-wrap"
    >
      <div className="header-search-icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>

      <input
        ref={searchInputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => {
          onSearchChange?.(e.target.value);
          onActivate(e.target.value);
        }}
        onFocus={() => onActivate()}
        className="header-search-input"
        placeholder={
          typeof window !== "undefined" && window.innerWidth < 400
            ? "Search for anything..."
            : "Search for anything (milk, apple, medicine...)"
        }
      />

      <div className="header-search-actions">
        {searchQuery && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSearchChange?.("");
            }}
            className="header-search-clear-btn"
            title="Clear search"
          >
            ✕
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActivate();
          }}
          className="header-search-submit-btn"
          title="Search"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </div>
    </div>
  );
}
