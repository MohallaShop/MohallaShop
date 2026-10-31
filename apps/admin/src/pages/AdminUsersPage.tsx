import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
  const [rolesList, setRolesList] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(initialAction === "create");

  // Form states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<string>("OPERATIONS_ADMIN");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        adminApi.getAdminUsers(),
        adminApi.getRoles(),
      ]);
      if (uRes && uRes.users) {
        setUsers(uRes.users);
      }
      if (rRes && rRes.roles) {
        setRolesList(rRes.roles.map((r: any) => ({ slug: r.slug, name: r.name })));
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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Internal Admin User Management</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Internal administrator provisioning and RBAC assignments. (Public admin registration is strictly disabled).
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="admin-btn-action admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-self-start-5aae0 admin-sm-self-auto-ad5c9 admin-box-shadow-xs-cef5b"
        >
          + Provision Admin User
        </button>
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading administrators...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {users.map((u) => (
                <div key={u.id} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12px-69cdf admin-truncate-f283e">{u.name}</div>
                      <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">
                        {u.email} · <span className="admin-font-mono-0e657">@{u.username}</span>
                      </div>
                    </div>
                    <StatusBadge status={u.status} size="sm" />
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <span className="admin-font-semibold-e83a7 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-size-10px-1dc57">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                    {u.username !== "admin" && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-border-radius-07389 admin-border-ca6bc admin-cursor-pointer-34516 admin-transition-colors-ceb69 ${
                          u.status === "active"
                            ? "admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-hover-bg-rose-100-c29b4"
                            : "admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e admin-hover-bg-emerald-100-8c8cc"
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
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Administrator</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Username</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">System Role</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Last Login</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {users.map((u) => (
                    <tr key={u.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{u.name}</div>
                        <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{u.email}</div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">@{u.username}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-10px-1dc57">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never"}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        {u.username !== "admin" && (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-radius-07389 admin-border-ca6bc admin-cursor-pointer-34516 admin-transition-colors-ceb69 ${
                              u.status === "active"
                                ? "admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-hover-bg-rose-100-c29b4"
                                : "admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e admin-hover-bg-emerald-100-8c8cc"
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

      {/* Internal Provisioning Modal (Portal centered in middle of viewport) */}
      {showCreateModal &&
        createPortal(
          <div
            className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-3-eb6e8 admin-sm-p-4-18845 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a animate-in fade-in admin-duration-150-233c0"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02 animate-in zoom-in-95 admin-duration-150-233c0 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                <div>
                  <h3 className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747 admin-sm-text-base-9bcf4">
                    Provision New Administrator
                  </h3>
                  <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b">
                    Internal authorization and credential setup.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-500-30426 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-white-48a4d admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-font-size-sm-fc747"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreate} className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-vertical-space-3-5-9c6cd admin-font-size-xs-35909">
                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Rahul Sharma"
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>

                <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-3-1004c">
                  <div>
                    <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Username *</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="e.g. rahul_admin"
                      className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-mono-0e657 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                    />
                  </div>
                  <div>
                    <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Assigned Role *</label>
                    <select
                      value={role}
                      onChange={(e: any) => setRole(e.target.value)}
                      className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-2-5-0b914 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a admin-cursor-pointer-34516"
                    >
                      {rolesList.length > 0 ? (
                        rolesList.map((r) => (
                          <option key={r.slug} value={r.slug}>
                            {r.name}
                          </option>
                        ))
                      ) : (
                        Object.entries(ROLE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Work Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="rahul@mohallashop.in"
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Temporary Password *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>

                <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-border-radius-lg-5f22e admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-padding-inline-4-5-79566 admin-padding-block-2-03b4d admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-box-shadow-xs-cef5b admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  >
                    Create Admin Account
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
