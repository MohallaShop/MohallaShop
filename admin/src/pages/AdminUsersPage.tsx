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
    <div className="admin-admin-users-page__section-1060b16">
      <div className="admin-admin-users-page__layout-4535d0b">
        <div>
          <h2 className="admin-heading">Internal Admin User Management</h2>
          <p className="admin-admin-users-page__body-text-53f6e2a admin-desc">
            Internal administrator provisioning and RBAC assignments. (Public admin registration is strictly disabled).
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="admin-admin-users-page__action-6348c40 admin-btn-action"
        >
          + Provision Admin User
        </button>
      </div>

      <div className="admin-admin-users-page__section-018080a admin-card">
        {loading ? (
          <div className="admin-admin-users-page__section-2639137">Loading administrators...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-admin-users-page__section-fbf4c41">
              {users.map((u) => (
                <div key={u.id} className="admin-admin-users-page__section-1faebfe">
                  <div className="admin-admin-users-page__layout-1644f34">
                    <div className="admin-admin-users-page__section-d3e1311">
                      <div className="admin-admin-users-page__section-8d2f550">{u.name}</div>
                      <div className="admin-admin-users-page__section-9f4fa9f">
                        {u.email} · <span className="admin-admin-users-page__text-f046618">@{u.username}</span>
                      </div>
                    </div>
                    <StatusBadge status={u.status} size="sm" />
                  </div>

                  <div className="admin-admin-users-page__layout-5806594">
                    <span className="admin-admin-users-page__text-56c6db4">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                    {u.username !== "admin" && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`admin-admin-users-page__action-3dfb0ac ${
                          u.status === "active"
                            ? "admin-admin-users-page__action-2b1a3ac"
                            : "admin-admin-users-page__action-6332ecf"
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
            <div className="admin-admin-users-page__section-d56b3de">
              <table className="admin-admin-users-page__table-7283dde">
                <thead>
                  <tr className="admin-admin-users-page__row-a25b0e4">
                    <th className="admin-admin-users-page__column-heading-a36d2d4">Administrator</th>
                    <th className="admin-admin-users-page__column-heading-a36d2d4">Username</th>
                    <th className="admin-admin-users-page__column-heading-a36d2d4">System Role</th>
                    <th className="admin-admin-users-page__column-heading-a36d2d4">Status</th>
                    <th className="admin-admin-users-page__column-heading-a36d2d4">Last Login</th>
                    <th className="admin-admin-users-page__column-heading-91b1ff1">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-admin-users-page__tbody-906f731">
                  {users.map((u) => (
                    <tr key={u.id} className="admin-admin-users-page__row-e349dba">
                      <td className="admin-admin-users-page__cell-5932287">
                        <div className="admin-admin-users-page__section-4bc2cce">{u.name}</div>
                        <div className="admin-admin-users-page__section-8cc2228">{u.email}</div>
                      </td>
                      <td className="admin-admin-users-page__cell-8b21719">@{u.username}</td>
                      <td className="admin-admin-users-page__cell-5932287">
                        <span className="admin-admin-users-page__text-a371144">
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="admin-admin-users-page__cell-5932287">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="admin-admin-users-page__cell-ba68f89">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never"}
                      </td>
                      <td className="admin-admin-users-page__cell-498cb1b">
                        {u.username !== "admin" && (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`admin-admin-users-page__action-a9279e8 ${
                              u.status === "active"
                                ? "admin-admin-users-page__action-35b7a80"
                                : "admin-admin-users-page__action-5d21969"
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
            className="admin-admin-users-page__layout-e93d623"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="admin-admin-users-page__panel-5fdb6b9"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-admin-users-page__layout-bde24cc">
                <div>
                  <h3 className="admin-admin-users-page__heading-67fb48b">
                    Provision New Administrator
                  </h3>
                  <p className="admin-admin-users-page__body-text-bc5a131">
                    Internal authorization and credential setup.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="admin-admin-users-page__action-0a981e9"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreate} className="admin-admin-users-page__form-b589d11">
                <div>
                  <label className="admin-admin-users-page__field-label-5e2c2be">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Rahul Sharma"
                    className="admin-admin-users-page__field-38fd681"
                  />
                </div>

                <div className="admin-admin-users-page__layout-671d137">
                  <div>
                    <label className="admin-admin-users-page__field-label-5e2c2be">Username *</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="e.g. rahul_admin"
                      className="admin-admin-users-page__field-734e8f0"
                    />
                  </div>
                  <div>
                    <label className="admin-admin-users-page__field-label-5e2c2be">Assigned Role *</label>
                    <select
                      value={role}
                      onChange={(e: any) => setRole(e.target.value)}
                      className="admin-admin-users-page__field-95a61d6"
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
                  <label className="admin-admin-users-page__field-label-5e2c2be">Work Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="rahul@mohallashop.in"
                    className="admin-admin-users-page__field-38fd681"
                  />
                </div>

                <div>
                  <label className="admin-admin-users-page__field-label-5e2c2be">Temporary Password *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="admin-admin-users-page__field-920e261"
                  />
                </div>

                <div className="admin-admin-users-page__layout-ed3cdfb">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="admin-admin-users-page__action-8f77683"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-admin-users-page__action-cf8829d"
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
