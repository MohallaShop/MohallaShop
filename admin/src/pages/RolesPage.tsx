import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { PERMISSION_MODULES, ROLE_LABELS } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
import { AdminRole, AdminRoleSlug } from "../types/admin";

export interface RolesPageProps {
  initialTab?: string;
}

export const RolesPage: React.FC<RolesPageProps> = () => {
  const { toast } = useToast();
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRoleSlug, setActiveRoleSlug] = useState<AdminRoleSlug>("SUPER_ADMIN");

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getRoles();
      if (res && res.roles) {
        setRoles(res.roles);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const activeRole = roles.find((r) => r.slug === activeRoleSlug);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">
          Role-Based Access Control (RBAC) Matrix
        </h2>
        <p className="admin-desc mt-0.5">
          Action-based governance matrix enforcing authorized capabilities across the MohallaShop platform.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 border-b border-slate-200 dark:border-slate-800">
        {roles.map((r) => (
          <button
            key={r.slug}
            onClick={() => setActiveRoleSlug(r.slug)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeRoleSlug === r.slug
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            {ROLE_LABELS[r.slug] || r.name}
          </button>
        ))}
      </div>

      {/* Active Role Card */}
      {activeRole && (
        <div className="admin-card p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">{activeRole.name}</span>
              <span className="font-mono text-[9.5px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                {activeRole.slug}
              </span>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">{activeRole.description}</p>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300">
            Granted Actions: <strong className="text-slate-900 dark:text-white">{activeRole.permissions?.length ?? 0}</strong>
          </div>
        </div>
      )}

      {/* Dynamic Permission Matrix Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading permission definitions...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                  <th className="px-3.5 py-2.5 w-1/4">Functional Module</th>
                  <th className="px-3.5 py-2.5 w-1/3">Action Key</th>
                  <th className="px-3.5 py-2.5">Description</th>
                  <th className="px-3.5 py-2.5 text-center">Authorization Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                {PERMISSION_MODULES.flatMap((mod) =>
                  mod.actions.map((act, actIdx) => {
                    const hasAccess =
                      activeRole?.slug === "SUPER_ADMIN" ||
                      activeRole?.permissions?.includes(act.key);

                    return (
                      <tr key={act.key} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        {actIdx === 0 && (
                          <td
                            rowSpan={mod.actions.length}
                            className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white border-r border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/30 align-top text-[11px]"
                          >
                            {mod.name}
                          </td>
                        )}
                        <td className="px-3.5 py-2 font-mono text-slate-700 dark:text-slate-300 text-[11px]">{act.key}</td>
                        <td className="px-3.5 py-2 text-slate-500 dark:text-slate-400 text-[11px]">{act.description}</td>
                        <td className="px-3.5 py-2 text-center">
                          {hasAccess ? (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
