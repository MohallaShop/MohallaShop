import React from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export interface PermissionGateProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  children,
  fallback = null,
}) => {
  const { can } = useAdminAuth();

  if (can(permission)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

export const PermissionDeniedScreen: React.FC<{ requiredPermission?: string }> = ({
  requiredPermission,
}) => {
  return (
    <div className="admin-card admin-padding-12-16a58 admin-text-color-center-ca6bf admin-margin-block-8-adfb0">
      <div className="admin-width-12-e7e37 admin-height-12-508eb admin-border-radius-full-ac204 admin-background-rose-50-0759a admin-border-ca6bc admin-border-rose-200-959f4 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-margin-inline-auto-0e12d admin-text-color-rose-600-595fc admin-font-size-xl-d5c9b admin-margin-bottom-3-1bb88">
        🔒
      </div>
      <h3 className="admin-font-size-base-4ee73 admin-font-bold-69450 admin-text-color-slate-900-f5f13">Access Restricted</h3>
      <p className="admin-margin-top-1-b6b02 admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-max-width-md-9794a admin-margin-inline-auto-0e12d admin-leading-relaxed-6b189">
        You do not have the required administrative permission{" "}
        {requiredPermission && (
          <code className="admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-background-slate-100-34d54 admin-border-radius-07389 admin-text-color-slate-700-bcbca admin-font-mono-0e657 admin-font-size-11px-d058c">
            {requiredPermission}
          </code>
        )}{" "}
        to view or modify this resource. Please contact your Super Administrator for access.
      </p>
    </div>
  );
};
