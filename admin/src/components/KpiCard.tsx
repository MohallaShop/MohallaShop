import React from "react";

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
  };
  icon?: React.ReactNode;
  iconBgColor?: string; // Optional custom bg for icon container
  badge?: {
    text: string;
    variant: "danger" | "warning" | "success" | "neutral" | "purple";
  };
  onClick?: () => void;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  iconBgColor,
  badge,
  onClick,
  className = "",
}) => {
  return (
    <div
      onClick={onClick}
      className={`admin-card p-4 sm:p-5 rounded-2xl transition-all duration-200 ${
        onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md dark:hover:border-purple-800/50" : ""
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 block truncate">
            {title}
          </span>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl lg:text-[26px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              {value}
            </span>
            {badge && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  badge.variant === "danger"
                    ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/40"
                    : badge.variant === "warning"
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/40"
                    : badge.variant === "success"
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40"
                    : badge.variant === "purple"
                    ? "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800/40"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                }`}
              >
                {badge.text}
              </span>
            )}
          </div>
        </div>

        {icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
              iconBgColor || "bg-purple-50 dark:bg-purple-950/50 text-[#5B21B6] dark:text-purple-300 border border-purple-100 dark:border-purple-900/40"
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
          {trend && (
            <span
              className={`font-semibold flex items-center gap-0.5 shrink-0 ${
                trend.isNeutral
                  ? "text-slate-600 dark:text-slate-400"
                  : trend.isPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && <span className="truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
