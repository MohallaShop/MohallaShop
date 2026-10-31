import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { adminApi } from "../lib/adminApi";
import { PERMISSION_MODULES, ROLE_LABELS } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
import { AdminRole, AdminRoleSlug, AdminUser } from "../types/admin";
import { StatusBadge } from "../components/StatusBadge";

export interface RolesPageProps {
  initialTab?: string;
  initialAction?: string;
}

export const RolesPage: React.FC<RolesPageProps> = ({ initialTab, initialAction }) => {
  const { toast } = useToast();
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRoleSlug, setActiveRoleSlug] = useState<string>("SUPER_ADMIN");
  const [activeTab, setActiveTab] = useState<"matrix" | "assignments">(
    initialTab === "assignments" ? "assignments" : "matrix"
  );

  // Modal State for Create / Edit Role
  const [showRoleModal, setShowRoleModal] = useState(initialAction === "create");
  const [isEditing, setIsEditing] = useState(false);
  const [modalRoleName, setModalRoleName] = useState("");
  const [modalRoleSlug, setModalRoleSlug] = useState("");
  const [modalRoleDescription, setModalRoleDescription] = useState("");
  const [modalSelectedPermissions, setModalSelectedPermissions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation State
  const [deletingRoleSlug, setDeletingRoleSlug] = useState<string | null>(null);

  const fetchRolesAndUsers = async () => {
    setLoading(true);
    try {
      const [rolesRes, usersRes] = await Promise.all([
        adminApi.getRoles(),
        adminApi.getAdminUsers(),
      ]);
      if (rolesRes && rolesRes.roles) {
        setRoles(rolesRes.roles);
        if (!rolesRes.roles.some((r: AdminRole) => r.slug === activeRoleSlug) && rolesRes.roles.length > 0) {
          setActiveRoleSlug(rolesRes.roles[0].slug);
        }
      }
      if (usersRes && usersRes.users) {
        setAdminUsers(usersRes.users);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load roles and administrators");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRolesAndUsers();
  }, []);

  const activeRole = roles.find((r) => r.slug === activeRoleSlug) || roles[0];

  // Open Create Role Modal
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setModalRoleName("");
    setModalRoleSlug("");
    setModalRoleDescription("");
    setModalSelectedPermissions([]);
    setShowRoleModal(true);
  };

  // Open Edit Role Modal
  const handleOpenEditModal = (roleToEdit: AdminRole) => {
    setIsEditing(true);
    setModalRoleName(roleToEdit.name);
    setModalRoleSlug(roleToEdit.slug);
    setModalRoleDescription(roleToEdit.description || "");
    setModalSelectedPermissions([...(roleToEdit.permissions || [])]);
    setShowRoleModal(true);
  };

  // Toggle Single Permission
  const togglePermission = (key: string) => {
    setModalSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  // Select / Deselect All
  const handleSelectAll = () => {
    const all = PERMISSION_MODULES.flatMap((m) => m.actions.map((a) => a.key));
    setModalSelectedPermissions(all);
  };

  const handleClearAll = () => {
    setModalSelectedPermissions([]);
  };

  // Submit Create or Edit Role
  const handleSubmitRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalRoleName.trim()) {
      toast.error("Role Name is required");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await adminApi.updateRole(modalRoleSlug, {
          name: modalRoleName.trim(),
          description: modalRoleDescription.trim(),
          permissions: modalSelectedPermissions,
        });
        toast.success(`Role '${modalRoleName}' updated successfully`);
      } else {
        const slug =
          modalRoleSlug.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_") ||
          modalRoleName.trim().toUpperCase().replace(/\s+/g, "_").replace(/[^A-Z0-9_]/g, "");

        if (!slug) {
          toast.error("Valid Role Identifier Slug is required");
          setIsSubmitting(false);
          return;
        }

        await adminApi.createRole({
          name: modalRoleName.trim(),
          slug,
          description: modalRoleDescription.trim(),
          permissions: modalSelectedPermissions,
        });
        toast.success(`New role '${modalRoleName}' created successfully`);
        setActiveRoleSlug(slug);
      }

      setShowRoleModal(false);
      fetchRolesAndUsers();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Role
  const handleDeleteRole = async (slug: string) => {
    if (!confirm(`Are you sure you want to delete role '${slug}'? This cannot be undone.`)) return;

    try {
      await adminApi.deleteRole(slug);
      toast.success(`Role '${slug}' deleted successfully`);
      setActiveRoleSlug("SUPER_ADMIN");
      fetchRolesAndUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete role");
    }
  };

  // Users assigned to active role
  const assignedUsers = adminUsers.filter((u) => u.role === activeRole?.slug);

  return (
    <div className="admin-roles-page__section-68faf1b">
      {/* Page Header */}
      <div className="admin-roles-page__layout-2f3f023">
        <div>
          <h2 className="admin-heading">Role-Based Access Control (RBAC)</h2>
          <p className="admin-roles-page__body-text-8bb7c82 admin-desc">
            Action-based governance matrix enforcing authorized capabilities and custom role profiles across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="admin-roles-page__action-1aa2174 admin-btn-action"
        >
          <span className="admin-roles-page__text-c2676ec">+</span>
          <span>Create Custom Role</span>
        </button>
      </div>

      {/* Main Mode Tabs: Matrix vs Assignments */}
      <div className="admin-roles-page__layout-6b11e1e">
        <button
          type="button"
          onClick={() => setActiveTab("matrix")}
          className={`admin-roles-page__action-76f997f ${
            activeTab === "matrix"
              ? "admin-roles-page__action-ac51cef"
              : "admin-roles-page__action-6ddd241"
          }`}
        >
          RBAC Permission Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("assignments")}
          className={`admin-roles-page__action-fefe12f ${
            activeTab === "assignments"
              ? "admin-roles-page__action-ac51cef"
              : "admin-roles-page__action-6ddd241"
          }`}
        >
          <span>Role User Assignments</span>
          <span className="admin-roles-page__badge-8ec7f01">
            {adminUsers.length}
          </span>
        </button>
      </div>

      {/* Role Selection Pill Bar */}
      <div className="admin-roles-page__layout-c4d7e71">
        {roles.map((r) => {
          const count = adminUsers.filter((u) => u.role === r.slug).length;
          const isActive = activeRoleSlug === r.slug;
          return (
            <button
              key={r.slug}
              type="button"
              onClick={() => setActiveRoleSlug(r.slug)}
              className={`admin-roles-page__action-a4e0119 ${
                isActive
                  ? "admin-roles-page__action-c496e5e"
                  : "admin-roles-page__action-6e1d799"
              }`}
            >
              <span>{r.name}</span>
              <span
                className={`admin-roles-page__badge-5bcd4e8 ${
                  isActive
                    ? "admin-roles-page__text-7ff2b3e"
                    : "admin-roles-page__text-9bcbc36"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Role Meta Card with Actions */}
      {activeRole && (
        <div className="admin-roles-page__layout-67d1f69 admin-card">
          <div className="admin-roles-page__section-d1e0028">
            <div className="admin-roles-page__layout-47ff136">
              <span className="admin-roles-page__text-68b0278">
                {activeRole.name}
              </span>
              <span className="admin-roles-page__text-d0cc2ab">
                {activeRole.slug}
              </span>
              {activeRole.is_system ? (
                <span className="admin-roles-page__text-518585c">
                  SYSTEM CORE
                </span>
              ) : (
                <span className="admin-roles-page__text-e941aee">
                  CUSTOM ROLE
                </span>
              )}
            </div>
            <p className="admin-roles-page__body-text-9bee60e">
              {activeRole.description || "Custom operational role profile configured for the MohallaShop marketplace."}
            </p>
          </div>

          <div className="admin-roles-page__layout-354e7a7">
            <div className="admin-roles-page__section-6b85393">
              Granted Actions:{" "}
              <strong className="admin-roles-page__strong-5544819">
                {activeRole.slug === "SUPER_ADMIN"
                  ? "ALL CAPABILITIES"
                  : activeRole.permissions?.length ?? 0}
              </strong>
            </div>

            {/* Edit Permissions Button */}
            {activeRole.slug !== "SUPER_ADMIN" && (
              <button
                type="button"
                onClick={() => handleOpenEditModal(activeRole)}
                className="admin-roles-page__action-e8f6e83"
              >
                ✏️ Edit Permissions
              </button>
            )}

            {/* Delete Custom Role Button */}
            {!activeRole.is_system && (
              <button
                type="button"
                onClick={() => handleDeleteRole(activeRole.slug)}
                className="admin-roles-page__action-30ba441"
              >
                🗑️ Delete Role
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW 1: DYNAMIC PERMISSION MATRIX TABLE */}
      {activeTab === "matrix" && (
        <div className="admin-roles-page__section-46e705f admin-card">
          {loading ? (
            <div className="admin-roles-page__section-dc31bcd">Loading permission definitions...</div>
          ) : (
            <div className="admin-roles-page__section-31ffb8a">
              <table className="admin-roles-page__table-9478676">
                <thead>
                  <tr className="admin-roles-page__row-c6fb58b">
                    <th className="admin-roles-page__column-heading-50704e5">Functional Module</th>
                    <th className="admin-roles-page__column-heading-6a87f6c">Action Key</th>
                    <th className="admin-roles-page__column-heading-5fe7cda">Description</th>
                    <th className="admin-roles-page__column-heading-27d6235">Authorization Status</th>
                  </tr>
                </thead>
                <tbody className="admin-roles-page__tbody-d1d4daf">
                  {PERMISSION_MODULES.flatMap((mod) =>
                    mod.actions.map((act, actIdx) => {
                      const hasAccess =
                        activeRole?.slug === "SUPER_ADMIN" ||
                        activeRole?.permissions?.includes(act.key);

                      return (
                        <tr
                          key={act.key}
                          className="admin-roles-page__row-ef8c34f"
                        >
                          {actIdx === 0 && (
                            <td
                              rowSpan={mod.actions.length}
                              className="admin-roles-page__cell-b228629"
                            >
                              <div className="admin-roles-page__section-9d70068">{mod.name}</div>
                            </td>
                          )}
                          <td className="admin-roles-page__cell-6f140a5">
                            {act.key}
                          </td>
                          <td className="admin-roles-page__cell-e3b2885">
                            {act.description}
                          </td>
                          <td className="admin-roles-page__cell-7d6a16b">
                            {hasAccess ? (
                              <span className="admin-roles-page__badge-e27fc05">
                                ✓
                              </span>
                            ) : (
                              <span className="admin-roles-page__badge-2051ed2">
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
      )}

      {/* VIEW 2: ROLE USER ASSIGNMENTS */}
      {activeTab === "assignments" && (
        <div className="admin-roles-page__section-46e705f admin-card">
          <div className="admin-roles-page__layout-cd5dd0b">
            <div>
              <h3 className="admin-roles-page__heading-b00393f">
                Administrators Assigned to {activeRole?.name}
              </h3>
              <p className="admin-roles-page__body-text-9e44e7d">
                Staff members currently provisioned with {activeRole?.slug} governance credentials.
              </p>
            </div>
            <span className="admin-roles-page__badge-e706587">
              {assignedUsers.length} Active Accounts
            </span>
          </div>

          {assignedUsers.length === 0 ? (
            <div className="admin-roles-page__section-f8fa2e1">
              No administrator accounts are currently assigned to this role.
            </div>
          ) : (
            <div className="admin-roles-page__section-31ffb8a">
              <table className="admin-roles-page__table-9478676">
                <thead>
                  <tr className="admin-roles-page__row-c6fb58b">
                    <th className="admin-roles-page__column-heading-5fe7cda">Administrator</th>
                    <th className="admin-roles-page__column-heading-5fe7cda">Username</th>
                    <th className="admin-roles-page__column-heading-5fe7cda">Email</th>
                    <th className="admin-roles-page__column-heading-5fe7cda">Status</th>
                    <th className="admin-roles-page__column-heading-5fe7cda">Last Login</th>
                  </tr>
                </thead>
                <tbody className="admin-roles-page__tbody-d1d4daf">
                  {assignedUsers.map((u) => (
                    <tr key={u.id} className="admin-roles-page__row-e33b79e">
                      <td className="admin-roles-page__cell-30bcee6">{u.name}</td>
                      <td className="admin-roles-page__cell-3e27f0c">@{u.username}</td>
                      <td className="admin-roles-page__cell-4030b2a">{u.email}</td>
                      <td className="admin-roles-page__cell-a99bbe4">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="admin-roles-page__cell-e4deba9">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PORTAL-BASED FULLY CENTERED POPUP MODAL (CREATE / EDIT ROLE)
          Guaranteed middle-of-screen alignment via createPortal
          ───────────────────────────────────────────────────────────── */}
      {showRoleModal &&
        createPortal(
          <div
            className="admin-roles-page__layout-0032f46"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Dialog Card */}
            <div
              className="admin-roles-page__layout-8f9b640"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="admin-roles-page__layout-e5dabcf">
                <div>
                  <h3 className="admin-roles-page__heading-2d367df">
                    {isEditing ? `Edit Role: ${modalRoleName}` : "Create New Custom Role"}
                  </h3>
                  <p className="admin-roles-page__body-text-a22c6c2">
                    Configure granular functional permissions across the marketplace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="admin-roles-page__action-c7e8363"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Modal Scrollable Form Body */}
              <form onSubmit={handleSubmitRole} className="admin-roles-page__form-f57215d">
                {/* Role Details */}
                <div className="admin-roles-page__layout-788d7ff">
                  <div>
                    <label className="admin-roles-page__field-label-fab2473">
                      Role Display Name *
                    </label>
                    <input
                      type="text"
                      value={modalRoleName}
                      onChange={(e) => {
                        setModalRoleName(e.target.value);
                        if (!isEditing && !modalRoleSlug) {
                          setModalRoleSlug(
                            e.target.value.toUpperCase().replace(/\s+/g, "_").replace(/[^A-Z0-9_]/g, "")
                          );
                        }
                      }}
                      required
                      placeholder="e.g. Regional Operations Lead"
                      className="admin-roles-page__field-b1404b6"
                    />
                  </div>

                  <div>
                    <label className="admin-roles-page__field-label-fab2473">
                      System Identifier Slug *
                    </label>
                    <input
                      type="text"
                      value={modalRoleSlug}
                      onChange={(e) => setModalRoleSlug(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
                      disabled={isEditing}
                      required
                      placeholder="e.g. REGIONAL_OPS_LEAD"
                      className="admin-roles-page__field-2547f77"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-roles-page__field-label-fab2473">
                    Role Description
                  </label>
                  <input
                    type="text"
                    value={modalRoleDescription}
                    onChange={(e) => setModalRoleDescription(e.target.value)}
                    placeholder="Brief description of this role's operational scope..."
                    className="admin-roles-page__field-b1404b6"
                  />
                </div>

                {/* Permissions Selector Header */}
                <div className="admin-roles-page__layout-02ee6d6">
                  <div>
                    <label className="admin-roles-page__field-label-4f206e2">
                      Assigned Capabilities ({modalSelectedPermissions.length} selected)
                    </label>
                    <span className="admin-roles-page__text-28f40ae">
                      Check each action this role is authorized to execute.
                    </span>
                  </div>
                  <div className="admin-roles-page__layout-bd361ac">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="admin-roles-page__action-fd9aee4"
                    >
                      Select All
                    </button>
                    <span className="admin-roles-page__text-cb52cc1">|</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="admin-roles-page__action-f1afbdf"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Grouped Permission Checkboxes */}
                <div className="admin-roles-page__section-c9ffe43">
                  {PERMISSION_MODULES.map((mod) => (
                    <div
                      key={mod.module}
                      className="admin-roles-page__panel-2ec9077"
                    >
                      <div className="admin-roles-page__layout-6c4e6e3">
                        <span>{mod.name}</span>
                        <span className="admin-roles-page__text-457e052">
                          {mod.actions.filter((a) => modalSelectedPermissions.includes(a.key)).length} /{" "}
                          {mod.actions.length}
                        </span>
                      </div>

                      <div className="admin-roles-page__layout-37a3f4d">
                        {mod.actions.map((act) => {
                          const isChecked = modalSelectedPermissions.includes(act.key);
                          return (
                            <label
                              key={act.key}
                              className={`admin-roles-page__field-label-a549339 ${
                                isChecked
                                  ? "admin-roles-page__field-label-e8b63ec"
                                  : "admin-roles-page__field-label-2bcfd11"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePermission(act.key)}
                                className="admin-roles-page__field-a660706"
                              />
                              <div className="admin-roles-page__section-d1e0028">
                                <div className="admin-roles-page__section-ec5d33f">
                                  {act.name}
                                </div>
                                <div className="admin-roles-page__section-6016187">
                                  {act.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Modal Footer Controls */}
                <div className="admin-roles-page__layout-91feae4">
                  <button
                    type="button"
                    onClick={() => setShowRoleModal(false)}
                    className="admin-roles-page__action-3b72991"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="admin-roles-page__action-991a301"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="admin-roles-page__badge-86267b2" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{isEditing ? "Save Role Changes" : "Create Role"}</span>
                    )}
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

export default RolesPage;
