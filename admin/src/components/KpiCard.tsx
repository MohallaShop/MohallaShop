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
      className={`admin-kpi-card__section-893cdc9 admin-card ${
        onClick ? "admin-kpi-card__section-dba8882" : ""
      } ${className}`}
    >
      <div className="admin-kpi-card__layout-61fad3e">
        <div className="admin-kpi-card__section-3a45119">
          <span className="admin-kpi-card__text-7162cce">
            {title}
          </span>
          <div className="admin-kpi-card__layout-adb84a0">
            <span className="admin-kpi-card__text-493cc33">
              {value}
            </span>
            {badge && (
              <span
                className={`admin-kpi-card__badge-a0e69bf ${
                  badge.variant === "danger"
                    ? "admin-kpi-card__text-eac5ec3"
                    : badge.variant === "warning"
                    ? "admin-kpi-card__text-4c5f799"
                    : badge.variant === "success"
                    ? "admin-kpi-card__text-c65ebbf"
                    : badge.variant === "purple"
                    ? "admin-kpi-card__text-875838a"
                    : "admin-kpi-card__text-252710a"
                }`}
              >
                {badge.text}
              </span>
            )}
          </div>
        </div>

        {icon && (
          <div
            className={`admin-kpi-card__layout-69c9f4c ${
              iconBgColor || "admin-kpi-card__section-a762f3a"
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="admin-kpi-card__layout-1411d79">
          {trend && (
            <span
              className={`admin-kpi-card__text-475a5fa ${
                trend.isNeutral
                  ? "admin-kpi-card__text-a26c8e3"
                  : trend.isPositive
                  ? "admin-kpi-card__text-eece0bd"
                  : "admin-kpi-card__text-2c11d07"
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && <span className="admin-kpi-card__text-a80f316">{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
