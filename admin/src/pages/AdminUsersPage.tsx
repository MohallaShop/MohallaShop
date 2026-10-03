import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { ROLE_LABELS } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
import { AdminUser, AdminRoleSlug } from "../types/admin";

export interface AdminUsersPageProps {
  initialAction?: string;
  initialTab?: string;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({ initialAction }) => {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(initialAction === "create");

  // Form states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<AdminRoleSlug>("OPERATIONS_ADMIN");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAdminUsers();
      if (res && res.users) {
        setUsers(res.users);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load admin users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password || !name.trim()) return;

    try {
      await adminApi.createAdminUser({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        name: name.trim(),
        role,
      });
      toast.success(`Admin user ${name} provisioned successfully`);
      setShowCreateModal(false);
      setUsername("");
      setEmail("");
      setPassword("");
      setName("");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to create admin user");
    }
  };

  const handleToggleStatus = async (u: AdminUser) => {
    const nextStatus = u.status === "active" ? "suspended" : "active";
    if (!confirm(`Are you sure you want to change ${u.name}'s status to ${nextStatus}?`)) return;

    try {
      await adminApi.updateAdminUser(u.id, { status: nextStatus });
      toast.success(`User marked as ${nextStatus}`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Internal Admin User Management</h2>
          <p className="admin-desc mt-0.5">
            Internal administrator provisioning and RBAC assignments. (Public admin registration is strictly disabled).
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="admin-btn-action bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          + Provision Admin User
        </button>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading administrators...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <div key={u.id} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white text-[12px] truncate">{u.name}</div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {u.email} · <span className="font-mono">@{u.username}</span>
                      </div>
                    </div>
                    <StatusBadge status={u.status} size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-purple-600 dark:text-purple-400 text-[10px]">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                    {u.username !== "admin" && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`px-2 py-0.5 text-[9.5px] font-semibold rounded border cursor-pointer transition-colors ${
                          u.status === "active"
                            ? "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 hover:bg-rose-100"
                            : "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100"
                        }`}
                      >
                        {u.status === "active" ? "Suspend" : "Reactivate"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Administrator</th>
                    <th className="px-3.5 py-2.5">Username</th>
                    <th className="px-3.5 py-2.5">System Role</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5">Last Login</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{u.email}</div>
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-300">@{u.username}</td>
                      <td className="px-3.5 py-2.5">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 text-[10px]">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never"}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        {u.username !== "admin" && (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                              u.status === "active"
                                ? "text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 hover:bg-rose-100"
                                : "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100"
                            }`}
                          >
                            {u.status === "active" ? "Suspend" : "Reactivate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Internal Provisioning Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Provision New Administrator</h3>
                <p className="text-xs text-slate-500">Internal authorization credential setup.</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Rahul Sharma"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Username *</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="e.g. rahul_admin"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Role *</label>
                  <select
                    value={role}
                    onChange={(e: any) => setRole(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-semibold text-slate-800"
                  >
                    {Object.entries(ROLE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="rahul@mohallashop.in"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Temporary Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded font-bold shadow-xs hover:bg-emerald-700"
                >
                  Create Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
