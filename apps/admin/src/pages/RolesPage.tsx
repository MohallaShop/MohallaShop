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
    <div className="space-y-3 sm:space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Role-Based Access Control (RBAC)</h2>
          <p className="admin-desc mt-0.5">
            Action-based governance matrix enforcing authorized capabilities and custom role profiles across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="admin-btn-action bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 self-start sm:self-auto shrink-0"
        >
          <span className="text-sm leading-none">+</span>
          <span>Create Custom Role</span>
        </button>
      </div>

      {/* Main Mode Tabs: Matrix vs Assignments */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-0.5">
        <button
          type="button"
          onClick={() => setActiveTab("matrix")}
          className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "matrix"
              ? "border-[#6C2BD9] text-[#6C2BD9] dark:text-purple-400 font-bold"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          RBAC Permission Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("assignments")}
          className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "assignments"
              ? "border-[#6C2BD9] text-[#6C2BD9] dark:text-purple-400 font-bold"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <span>Role User Assignments</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300">
            {adminUsers.length}
          </span>
        </button>
      </div>

      {/* Role Selection Pill Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
        {roles.map((r) => {
          const count = adminUsers.filter((u) => u.role === r.slug).length;
          const isActive = activeRoleSlug === r.slug;
          return (
            <button
              key={r.slug}
              type="button"
              onClick={() => setActiveRoleSlug(r.slug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#6C2BD9] text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <span>{r.name}</span>
              <span
                className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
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
        <div className="admin-card p-4 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#131B2E]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                {activeRole.name}
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                {activeRole.slug}
              </span>
              {activeRole.is_system ? (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  SYSTEM CORE
                </span>
              ) : (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  CUSTOM ROLE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {activeRole.description || "Custom operational role profile configured for the MohallaShop marketplace."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <div className="text-xs text-slate-600 dark:text-slate-300 pr-2 border-r border-slate-200 dark:border-slate-700 hidden sm:block">
              Granted Actions:{" "}
              <strong className="text-slate-900 dark:text-white font-bold">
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
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                ✏️ Edit Permissions
              </button>
            )}

            {/* Delete Custom Role Button */}
            {!activeRole.is_system && (
              <button
                type="button"
                onClick={() => handleDeleteRole(activeRole.slug)}
                className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold transition-colors cursor-pointer border border-rose-200 dark:border-rose-900"
              >
                🗑️ Delete Role
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW 1: DYNAMIC PERMISSION MATRIX TABLE */}
      {activeTab === "matrix" && (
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
                        <tr
                          key={act.key}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {actIdx === 0 && (
                            <td
                              rowSpan={mod.actions.length}
                              className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white border-r border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 align-top text-[11px]"
                            >
                              <div className="sticky top-14">{mod.name}</div>
                            </td>
                          )}
                          <td className="px-3.5 py-2 font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                            {act.key}
                          </td>
                          <td className="px-3.5 py-2 text-slate-500 dark:text-slate-400 text-[11px]">
                            {act.description}
                          </td>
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
      )}

      {/* VIEW 2: ROLE USER ASSIGNMENTS */}
      {activeTab === "assignments" && (
        <div className="admin-card overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Administrators Assigned to {activeRole?.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Staff members currently provisioned with {activeRole?.slug} governance credentials.
              </p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-[#6C2BD9] dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              {assignedUsers.length} Active Accounts
            </span>
          </div>

          {assignedUsers.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No administrator accounts are currently assigned to this role.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Administrator</th>
                    <th className="px-3.5 py-2.5">Username</th>
                    <th className="px-3.5 py-2.5">Email</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {assignedUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{u.name}</td>
                      <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-300">@{u.username}</td>
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400">{u.email}</td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 text-[10px]">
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
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Dialog Card */}
            <div
              className="w-full max-w-xl bg-white dark:bg-[#131B2E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150 text-slate-900 dark:text-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#131B2E]">
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    {isEditing ? `Edit Role: ${modalRoleName}` : "Create New Custom Role"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Configure granular functional permissions across the marketplace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer text-sm"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Modal Scrollable Form Body */}
              <form onSubmit={handleSubmitRole} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
                {/* Role Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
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
                      className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-purple-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                      System Identifier Slug *
                    </label>
                    <input
                      type="text"
                      value={modalRoleSlug}
                      onChange={(e) => setModalRoleSlug(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
                      disabled={isEditing}
                      required
                      placeholder="e.g. REGIONAL_OPS_LEAD"
                      className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono text-[11px] focus:outline-none focus:ring-1 focus:ring-purple-600 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Role Description
                  </label>
                  <input
                    type="text"
                    value={modalRoleDescription}
                    onChange={(e) => setModalRoleDescription(e.target.value)}
                    placeholder="Brief description of this role's operational scope..."
                    className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                {/* Permissions Selector Header */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <label className="font-extrabold text-slate-900 dark:text-white text-xs block">
                      Assigned Capabilities ({modalSelectedPermissions.length} selected)
                    </label>
                    <span className="text-[10.5px] text-slate-500">
                      Check each action this role is authorized to execute.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Grouped Permission Checkboxes */}
                <div className="space-y-3 pt-1">
                  {PERMISSION_MODULES.map((mod) => (
                    <div
                      key={mod.module}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                    >
                      <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center justify-between">
                        <span>{mod.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {mod.actions.filter((a) => modalSelectedPermissions.includes(a.key)).length} /{" "}
                          {mod.actions.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {mod.actions.map((act) => {
                          const isChecked = modalSelectedPermissions.includes(act.key);
                          return (
                            <label
                              key={act.key}
                              className={`flex items-start gap-2 p-2 rounded-lg border transition-all cursor-pointer select-none ${
                                isChecked
                                  ? "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800"
                                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePermission(act.key)}
                                className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-slate-900 dark:text-white text-[11px]">
                                  {act.name}
                                </div>
                                <div className="text-[9.5px] text-slate-500 dark:text-slate-400 line-clamp-1">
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
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowRoleModal(false)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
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
