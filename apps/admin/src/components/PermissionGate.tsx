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
    <div className="admin-card p-12 text-center my-8">
      <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600 text-xl mb-3">
        🔒
      </div>
      <h3 className="text-base font-bold text-slate-900">Access Restricted</h3>
      <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
        You do not have the required administrative permission{" "}
        {requiredPermission && (
          <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700 font-mono text-[11px]">
            {requiredPermission}
          </code>
        )}{" "}
        to view or modify this resource. Please contact your Super Administrator for access.
      </p>
    </div>
  );
};
