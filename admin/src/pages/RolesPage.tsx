import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { PERMISSION_MODULES, ROLE_LABELS } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
import { AdminRole, AdminRoleSlug } from "../types/admin";

export const RolesPage: React.FC = () => {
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
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Role-Based Access Control (RBAC) Matrix
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Action-based governance matrix enforcing authorized capabilities across the MohallaShop platform.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200">
        {roles.map((r) => (
          <button
            key={r.slug}
            onClick={() => setActiveRoleSlug(r.slug)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeRoleSlug === r.slug
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {ROLE_LABELS[r.slug] || r.name}
          </button>
        ))}
      </div>

      {/* Active Role Card */}
      {activeRole && (
        <div className="admin-card p-4 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm">{activeRole.name}</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                {activeRole.slug}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{activeRole.description}</p>
          </div>
          <div className="text-xs text-slate-600">
            Granted Actions: <strong className="text-slate-900">{activeRole.permissions?.length ?? 0}</strong>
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
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3 w-1/4">Functional Module</th>
                  <th className="px-4 py-3 w-1/3">Action Key</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-center">Authorization Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {PERMISSION_MODULES.flatMap((mod) =>
                  mod.actions.map((act, actIdx) => {
                    const hasAccess =
                      activeRole?.slug === "SUPER_ADMIN" ||
                      activeRole?.permissions?.includes(act.key);

                    return (
                      <tr key={act.key} className="hover:bg-slate-50/60 transition-colors">
                        {actIdx === 0 && (
                          <td
                            rowSpan={mod.actions.length}
                            className="px-4 py-3 font-bold text-slate-900 border-r border-slate-100 bg-slate-50/30 align-top"
                          >
                            {mod.name}
                          </td>
                        )}
                        <td className="px-4 py-2 font-mono text-slate-700">{act.key}</td>
                        <td className="px-4 py-2 text-slate-500">{act.description}</td>
                        <td className="px-4 py-2 text-center">
                          {hasAccess ? (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-400 text-xs">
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
