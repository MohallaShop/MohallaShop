import React from "react";

export interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "", size = "md" }) => {
  const s = (status || "").toLowerCase().replace(/\s+/g, "_");

  let style = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";

  if (["active", "approved", "published", "delivered", "success", "paid", "resolved", "settled"].includes(s)) {
    style = "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50";
  } else if (["pending", "under_review", "pending_review", "waiting", "in_progress", "processing", "draft"].includes(s)) {
    style = "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/50";
  } else if (["rejected", "cancelled", "failed", "suspended", "disabled"].includes(s)) {
    style = "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/50";
  } else if (["changes_requested", "replacement_requested", "flagged", "low_stock", "on_hold"].includes(s)) {
    style = "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/50";
  } else if (["archived", "closed", "hidden", "inactive", "out_of_stock"].includes(s)) {
    style = "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700";
  }

  const label = status
    ? status
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ")
    : "Unknown";

  const sizeClasses =
    size === "sm"
      ? "text-[8.5px] sm:text-[9.5px] px-1.5 py-0.5 rounded-full"
      : "text-[9px] sm:text-[10.5px] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full";

  return (
    <span
      className={`inline-flex items-center font-semibold border tracking-wide whitespace-nowrap ${sizeClasses} ${style} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1 opacity-80 bg-current shrink-0" />
      {label}
    </span>
  );
};
