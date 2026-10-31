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
    <div className="admin-permission-gate__section-d88cac1 admin-card">
      <div className="admin-permission-gate__badge-c604a40">
        🔒
      </div>
      <h3 className="admin-permission-gate__heading-2fedcd7">Access Restricted</h3>
      <p className="admin-permission-gate__body-text-36b093e">
        You do not have the required administrative permission{" "}
        {requiredPermission && (
          <code className="admin-permission-gate__code-4396036">
            {requiredPermission}
          </code>
        )}{" "}
        to view or modify this resource. Please contact your Super Administrator for access.
      </p>
    </div>
  );
};
