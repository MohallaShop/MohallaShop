import React from "react";

export interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "", size = "md" }) => {
  const s = (status || "").toLowerCase().replace(/\s+/g, "_");

  let style = "admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7";

  if (["active", "approved", "published", "delivered", "success", "paid", "resolved", "settled"].includes(s)) {
    style = "admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-border-emerald-200-5d261 admin-dark-border-emerald-800-50-ac2b0";
  } else if (["pending", "under_review", "pending_review", "waiting", "in_progress", "processing", "draft"].includes(s)) {
    style = "admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-text-color-amber-700-85d79 admin-dark-text-amber-400-fd09e admin-border-amber-200-97f24 admin-dark-border-amber-800-50-d4ca1";
  } else if (["rejected", "cancelled", "failed", "suspended", "disabled"].includes(s)) {
    style = "admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-text-color-rose-700-b5442 admin-dark-text-rose-400-897de admin-border-rose-200-959f4 admin-dark-border-rose-800-50-53266";
  } else if (["changes_requested", "replacement_requested", "flagged", "low_stock", "on_hold"].includes(s)) {
    style = "admin-background-orange-50-4077d admin-dark-bg-orange-950-40-38036 admin-text-color-orange-700-21720 admin-dark-text-orange-400-d0f7b admin-border-orange-200-13657 admin-dark-border-orange-800-50-79d2a";
  } else if (["archived", "closed", "hidden", "inactive", "out_of_stock"].includes(s)) {
    style = "admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7";
  }

  const label = status
    ? status
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ")
    : "Unknown";

  const sizeClasses =
    size === "sm"
      ? "admin-font-size-8-5px-68d75 admin-sm-text-9-5px-e23f9 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-full-ac204"
      : "admin-font-size-9px-e0988 admin-sm-text-10-5px-b5b18 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-sm-px-2-5-d50bd admin-sm-py-1-812fe admin-border-radius-full-ac204";

  return (
    <span
      className={`admin-display-inline-flex-52083 admin-align-items-center-3960f admin-font-semibold-e83a7 admin-border-ca6bc admin-tracking-wide-8baf1 admin-whitespace-nowrap-e82ae ${sizeClasses} ${style} ${className}`}
    >
      <span className="admin-width-1-5-c696a admin-height-1-5-095ac admin-border-radius-full-ac204 admin-margin-right-1-61816 admin-opacity-80-71481 admin-background-current-dde87 admin-shrink-0-012fb" />
      {label}
    </span>
  );
};
