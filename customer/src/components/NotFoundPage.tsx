import React from "react";
import type { View } from "@/types";

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onNavigateShops?: () => void;
  onOpenSearch?: () => void;
  onNavigate?: (view: View) => void;
}

export default function NotFoundPage({
  onNavigateHome,
  onNavigateShops,
  onOpenSearch,
  onNavigate,
}: NotFoundPageProps) {
  const quickCategories = [
    { label: "Dairy & Eggs", icon: "🥛", cat: "dairy" },
    { label: "Fresh Vegetables", icon: "🥦", cat: "vegetables" },
    { label: "Daily Staples", icon: "🌾", cat: "staples" },
    { label: "Snacks & Munchies", icon: "🍿", cat: "snacks" },
    { label: "Cold Drinks", icon: "🥤", cat: "beverages" },
  ];

  return (
    <div className="notfoundpage__layout-001">
      <div className="notfoundpage__card-001 animate-scale-up">
        {/* 3D Visual Illustration Badge */}
        <div className="notfoundpage__layout-002">
          <img
            src="/not-found-404.jpg"
            alt="Page Not Found"
            className="notfoundpage__image-001 animate-fade-in"
          />
          <span className="notfoundpage__status-badge-001">
            404
          </span>
        </div>

        {/* Headings */}
        <div className="notfoundpage__container-001">
          <span className="notfoundpage__status-badge-002">
            Error 404 • Lost Your Way?
          </span>
          <h1 className="notfoundpage__heading-001">
            Page Not Found
          </h1>
          <p className="notfoundpage__copy-001">
            The page, product link, or shop you're trying to reach doesn't exist, has been moved, or is temporarily unavailable.
          </p>
        </div>

        {/* Quick Category Chips */}
        <div className="notfoundpage__container-002">
          <span className="notfoundpage__text-001">
            Explore Popular Mohalla Aisles
          </span>
          <div className="notfoundpage__layout-003">
            {quickCategories.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={onOpenSearch || onNavigateHome}
                className="notfoundpage__action-button-001"
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="notfoundpage__layout-004">
          <button
            type="button"
            onClick={onNavigateHome}
            className="notfoundpage__action-button-002"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="notfoundpage__icon-001">
              <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15a1 1 0 0 1-1-1v-5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5a1 1 0 0 1-1 1H4.5A1.5 1.5 0 0 1 3 20v-9.5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Back to Homepage</span>
          </button>

          {onNavigateShops && (
            <button
              type="button"
              onClick={onNavigateShops}
              className="notfoundpage__action-button-003"
            >
              <span>🏪</span>
              <span>Browse All Shops</span>
            </button>
          )}

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              className="notfoundpage__action-button-004"
              title="Search MohallShop"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="notfoundpage__icon-001">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
