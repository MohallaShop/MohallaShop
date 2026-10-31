import React from "react";

export interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "", size = "md" }) => {
  const s = (status || "").toLowerCase().replace(/\s+/g, "_");

  let style = "admin-status-badge__status-tone-40c14ea";

  if (["active", "approved", "published", "delivered", "success", "paid", "resolved", "settled"].includes(s)) {
    style = "admin-status-badge__status-tone-00b6925";
  } else if (["pending", "under_review", "pending_review", "waiting", "in_progress", "processing", "draft"].includes(s)) {
    style = "admin-status-badge__status-tone-8b43e8e";
  } else if (["rejected", "cancelled", "failed", "suspended", "disabled"].includes(s)) {
    style = "admin-status-badge__status-tone-bf5b06d";
  } else if (["changes_requested", "replacement_requested", "flagged", "low_stock", "on_hold"].includes(s)) {
    style = "admin-status-badge__status-tone-6d47346";
  } else if (["archived", "closed", "hidden", "inactive", "out_of_stock"].includes(s)) {
    style = "admin-status-badge__status-tone-c3ed69f";
  }

  const label = status
    ? status
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ")
    : "Unknown";

  const sizeClasses =
    size === "sm"
      ? "admin-status-badge__badge-size-6369aa1"
      : "admin-status-badge__badge-size-b24e8fe";

  return (
    <span
      className={`admin-status-badge__text-0ccb8dc ${sizeClasses} ${style} ${className}`}
    >
      <span className="admin-status-badge__badge-7aaa4f9" />
      {label}
    </span>
  );
};
