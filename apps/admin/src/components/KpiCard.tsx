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
      className={`admin-card admin-padding-3-eb6e8 admin-sm-p-4-18845 admin-lg-p-5-00dd7 admin-border-radius-xl-a217b admin-sm-rounded-2xl-39f64 admin-transition-all-0fe7d admin-duration-200-625a4 admin-width-full-6da6a admin-min-width-0-7e0b7 admin-box-border-79063 ${
        onClick ? "admin-cursor-pointer-34516 admin-hover-translate-y-0-5-0ca49 admin-hover-shadow-md-9e85a admin-dark-hover-border-purple-800-50-0de7e" : ""
      } ${className}`}
    >
      <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-1-5-58284 admin-sm-gap-2-81b5d">
        <div className="admin-flex-1-36e57 admin-min-width-0-7e0b7">
          <span className="admin-font-size-10px-1dc57 admin-sm-text-11px-82a41 admin-lg-text-xs-f4363 admin-font-semibold-e83a7 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-display-block-0214b admin-leading-tight-e9fad">
            {title}
          </span>
          <div className="admin-margin-top-1-b6b02 admin-sm-mt-2-d53f2 admin-display-flex-60fbb admin-align-items-baseline-b7012 admin-gap-1-5-58284 admin-sm-gap-2-81b5d admin-flex-wrap-1eb5c">
            <span className="admin-font-size-xl-d5c9b admin-sm-text-2xl-29bf4 admin-lg-text-26px-20863 admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-tracking-tight-1d7f2 admin-leading-none-c2385">
              {value}
            </span>
            {badge && (
              <span
                className={`admin-font-size-8px-05ef0 admin-sm-text-9px-81506 admin-lg-text-10px-1413c admin-font-bold-69450 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-border-ca6bc ${
                  badge.variant === "danger"
                    ? "admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-border-rose-200-959f4 admin-dark-border-rose-800-40-ab10c"
                    : badge.variant === "warning"
                    ? "admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-text-color-amber-600-47d65 admin-dark-text-amber-400-fd09e admin-border-amber-200-97f24 admin-dark-border-amber-800-40-d35e5"
                    : badge.variant === "success"
                    ? "admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-border-emerald-200-5d261 admin-dark-border-emerald-800-40-f1b68"
                    : badge.variant === "purple"
                    ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-border-purple-200-369fa admin-dark-border-purple-800-40-4f43b"
                    : "admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7"
                }`}
              >
                {badge.text}
              </span>
            )}
          </div>
        </div>

        {icon && (
          <div
            className={`admin-width-7-cbbf9 admin-height-7-d0a52 admin-sm-w-8-eace7 admin-sm-h-8-4a01f admin-lg-w-10-e294f admin-lg-h-10-eb735 admin-border-radius-lg-5f22e admin-sm-rounded-xl-b57cc admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51 admin-shrink-0-012fb ${
              iconBgColor || "admin-background-purple-50-89298 admin-dark-bg-purple-950-50-bd181 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-border-ca6bc admin-border-purple-100-3620d admin-dark-border-purple-900-40-a6d5b"
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="admin-margin-top-2-5-f37ae admin-sm-mt-3-5-43d2e admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-font-size-9px-e0988 admin-sm-text-10px-aaa34 admin-lg-text-xs-f4363 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e">
          {trend && (
            <span
              className={`admin-font-semibold-e83a7 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-0-5-a3899 admin-shrink-0-012fb ${
                trend.isNeutral
                  ? "admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027"
                  : trend.isPositive
                  ? "admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641"
                  : "admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de"
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && <span className="admin-truncate-f283e">{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
