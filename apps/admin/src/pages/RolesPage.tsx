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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      {/* Page Header */}
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Role-Based Access Control (RBAC)</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Action-based governance matrix enforcing authorized capabilities and custom role profiles across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="admin-btn-action admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-all-0fe7d admin-box-shadow-xs-cef5b admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-self-start-5aae0 admin-sm-self-auto-ad5c9 admin-shrink-0-012fb"
        >
          <span className="admin-font-size-sm-fc747 admin-leading-none-c2385">+</span>
          <span>Create Custom Role</span>
        </button>
      </div>

      {/* Main Mode Tabs: Matrix vs Assignments */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-bottom-0-5-f5fe4">
        <button
          type="button"
          onClick={() => setActiveTab("matrix")}
          className={`admin-padding-bottom-2-f4cc5 admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-b-2-65ac0 admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
            activeTab === "matrix"
              ? "admin-border-6c2bd9-97982 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-400-a7f27 admin-font-bold-69450"
              : "admin-border-transparent-521fa admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-slate-200-7f6c8"
          }`}
        >
          RBAC Permission Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("assignments")}
          className={`admin-padding-bottom-2-f4cc5 admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-b-2-65ac0 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 ${
            activeTab === "assignments"
              ? "admin-border-6c2bd9-97982 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-400-a7f27 admin-font-bold-69450"
              : "admin-border-transparent-521fa admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-slate-200-7f6c8"
          }`}
        >
          <span>Role User Assignments</span>
          <span className="admin-padding-inline-1-5-45d82 admin-border-radius-full-ac204 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
            {adminUsers.length}
          </span>
        </button>
      </div>

      {/* Role Selection Pill Bar */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-overflow-x-auto-1384f admin-padding-bottom-1-5-99269">
        {roles.map((r) => {
          const count = adminUsers.filter((u) => u.role === r.slug).length;
          const isActive = activeRoleSlug === r.slug;
          return (
            <button
              key={r.slug}
              type="button"
              onClick={() => setActiveRoleSlug(r.slug)}
              className={`admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-whitespace-nowrap-e82ae admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 ${
                isActive
                  ? "admin-background-6c2bd9-ccb16 admin-text-color-white-72a4c admin-box-shadow-xs-cef5b"
                  : "admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-700-dff06"
              }`}
            >
              <span>{r.name}</span>
              <span
                className={`admin-font-size-9-5px-0a1f8 admin-padding-inline-1-5-45d82 admin-border-radius-full-ac204 admin-font-mono-0e657 ${
                  isActive
                    ? "admin-background-white-20-2cf6f admin-text-color-white-72a4c"
                    : "admin-background-slate-100-34d54 admin-dark-bg-slate-700-3423e admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027"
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
        <div className="admin-card admin-padding-4-8e634 admin-sm-p-4-5-6d8ea admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-3-1004c admin-background-white-5e10c admin-dark-bg-131b2e-90728">
          <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-flex-wrap-1eb5c">
              <span className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747 admin-sm-text-base-9bcf4">
                {activeRole.name}
              </span>
              <span className="admin-font-mono-0e657 admin-font-size-10px-1dc57 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-md-421ac admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9">
                {activeRole.slug}
              </span>
              {activeRole.is_system ? (
                <span className="admin-font-size-9-5px-0a1f8 admin-font-bold-69450 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                  SYSTEM CORE
                </span>
              ) : (
                <span className="admin-font-size-9-5px-0a1f8 admin-font-bold-69450 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8">
                  CUSTOM ROLE
                </span>
              )}
            </div>
            <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-1-b6b02 admin-line-clamp-2-054cb">
              {activeRole.description || "Custom operational role profile configured for the MohallaShop marketplace."}
            </p>
          </div>

          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-shrink-0-012fb admin-flex-wrap-1eb5c admin-sm-flex-nowrap-3fd0f">
            <div className="admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-padding-right-2-aa2c1 admin-border-r-5ceb6 admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-display-none-99d72 admin-sm-block-676c9">
              Granted Actions:{" "}
              <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-bold-69450">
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
                className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7"
              >
                ✏️ Edit Permissions
              </button>
            )}

            {/* Delete Custom Role Button */}
            {!activeRole.is_system && (
              <button
                type="button"
                onClick={() => handleDeleteRole(activeRole.slug)}
                className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-hover-bg-rose-100-c29b4 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-61c9c"
              >
                🗑️ Delete Role
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW 1: DYNAMIC PERMISSION MATRIX TABLE */}
      {activeTab === "matrix" && (
        <div className="admin-card admin-overflow-hidden-2cd02">
          {loading ? (
            <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading permission definitions...</div>
          ) : (
            <div className="admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-width-1-4-9c98f">Functional Module</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-width-1-3-c76f9">Action Key</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Description</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-center-ca6bf">Authorization Status</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {PERMISSION_MODULES.flatMap((mod) =>
                    mod.actions.map((act, actIdx) => {
                      const hasAccess =
                        activeRole?.slug === "SUPER_ADMIN" ||
                        activeRole?.permissions?.includes(act.key);

                      return (
                        <tr
                          key={act.key}
                          className="admin-hover-bg-slate-50-60-ad3ee admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69"
                        >
                          {actIdx === 0 && (
                            <td
                              rowSpan={mod.actions.length}
                              className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-border-r-5ceb6 admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-background-slate-50-40-60d67 admin-dark-bg-slate-900-40-c50b8 admin-align-top-10e0e admin-font-size-11px-d058c"
                            >
                              <div className="admin-sticky-3e0fd admin-top-14-3cc09">{mod.name}</div>
                            </td>
                          )}
                          <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-font-mono-0e657 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-font-size-11px-d058c">
                            {act.key}
                          </td>
                          <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-11px-d058c">
                            {act.description}
                          </td>
                          <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-text-color-center-ca6bf">
                            {hasAccess ? (
                              <span className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-justify-content-center-86843 admin-width-5-72470 admin-height-5-cd0d9 admin-border-radius-full-ac204 admin-background-emerald-100-4d874 admin-dark-bg-emerald-950-60-c1216 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-font-bold-69450 admin-font-size-xs-35909">
                                ✓
                              </span>
                            ) : (
                              <span className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-justify-content-center-86843 admin-width-5-72470 admin-height-5-cd0d9 admin-border-radius-full-ac204 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-400-8d44c admin-font-size-xs-35909">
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
        <div className="admin-card admin-overflow-hidden-2cd02">
          <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
            <div>
              <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">
                Administrators Assigned to {activeRole?.name}
              </h3>
              <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                Staff members currently provisioned with {activeRole?.slug} governance credentials.
              </p>
            </div>
            <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9">
              {assignedUsers.length} Active Accounts
            </span>
          </div>

          {assignedUsers.length === 0 ? (
            <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
              No administrator accounts are currently assigned to this role.
            </div>
          ) : (
            <div className="admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Administrator</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Username</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Email</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Last Login</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {assignedUsers.map((u) => (
                    <tr key={u.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{u.name}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">@{u.username}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{u.email}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={u.status} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-10px-1dc57">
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
            className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-3-eb6e8 admin-sm-p-4-18845 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a animate-in fade-in admin-duration-150-233c0"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Dialog Card */}
            <div
              className="admin-width-full-6da6a admin-max-width-xl-9ef2b admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02 admin-display-flex-60fbb admin-flex-col-8ddde admin-max-height-90vh-b4168 animate-in zoom-in-95 admin-duration-150-233c0 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-shrink-0-012fb admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                <div>
                  <h3 className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-base-4ee73">
                    {isEditing ? `Edit Role: ${modalRoleName}` : "Create New Custom Role"}
                  </h3>
                  <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b">
                    Configure granular functional permissions across the marketplace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-500-30426 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-white-48a4d admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-font-size-sm-fc747"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Modal Scrollable Form Body */}
              <form onSubmit={handleSubmitRole} className="admin-flex-1-36e57 admin-overflow-y-auto-92bf8 admin-padding-4-8e634 admin-sm-p-5-f704b admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
                {/* Role Details */}
                <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-3-1004c">
                  <div>
                    <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">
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
                      className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                    />
                  </div>

                  <div>
                    <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">
                      System Identifier Slug *
                    </label>
                    <input
                      type="text"
                      value={modalRoleSlug}
                      onChange={(e) => setModalRoleSlug(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
                      disabled={isEditing}
                      required
                      placeholder="e.g. REGIONAL_OPS_LEAD"
                      className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-mono-0e657 admin-font-size-11px-d058c admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a admin-disabled-opacity-60-d463b"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">
                    Role Description
                  </label>
                  <input
                    type="text"
                    value={modalRoleDescription}
                    onChange={(e) => setModalRoleDescription(e.target.value)}
                    placeholder="Brief description of this role's operational scope..."
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>

                {/* Permissions Selector Header */}
                <div className="admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                  <div>
                    <label className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-display-block-0214b">
                      Assigned Capabilities ({modalSelectedPermissions.length} selected)
                    </label>
                    <span className="admin-font-size-10-5px-b486a admin-text-color-slate-500-30426">
                      Check each action this role is authorized to execute.
                    </span>
                  </div>
                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
                    >
                      Select All
                    </button>
                    <span className="admin-text-color-slate-300-02d45 admin-dark-text-slate-700-4be7c">|</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-500-30426 admin-hover-text-slate-700-eb53d admin-dark-hover-text-slate-300-ed779 admin-cursor-pointer-34516"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Grouped Permission Checkboxes */}
                <div className="admin-vertical-space-3-6ed54 admin-padding-top-1-6b7d6">
                  {PERMISSION_MODULES.map((mod) => (
                    <div
                      key={mod.module}
                      className="admin-padding-3-eb6e8 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-2-6f7e0"
                    >
                      <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                        <span>{mod.name}</span>
                        <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-font-mono-0e657">
                          {mod.actions.filter((a) => modalSelectedPermissions.includes(a.key)).length} /{" "}
                          {mod.actions.length}
                        </span>
                      </div>

                      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-2-77a2a admin-padding-top-1-6b7d6">
                        {mod.actions.map((act) => {
                          const isChecked = modalSelectedPermissions.includes(act.key);
                          return (
                            <label
                              key={act.key}
                              className={`admin-display-flex-60fbb admin-align-items-start-60541 admin-gap-2-77a2a admin-padding-2-7660b admin-border-radius-lg-5f22e admin-border-ca6bc admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-select-none-7f691 ${
                                isChecked
                                  ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9"
                                  : "admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-hover-border-slate-300-26275"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePermission(act.key)}
                                className="admin-margin-top-0-5-15e1b admin-border-radius-07389 admin-text-color-purple-600-14313 admin-focus-ring-purple-500-92e70 admin-shrink-0-012fb"
                              />
                              <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                                <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-11px-d058c">
                                  {act.name}
                                </div>
                                <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-line-clamp-1-f50e2">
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
                <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a admin-shrink-0-012fb">
                  <button
                    type="button"
                    onClick={() => setShowRoleModal(false)}
                    className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-border-radius-lg-5f22e admin-font-semibold-e83a7 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="admin-padding-inline-5-d139d admin-padding-block-2-03b4d admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-box-shadow-xs-cef5b admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="admin-width-3-9cea0 admin-height-3-6a60c admin-border-radius-full-ac204 admin-border-2-65935 admin-border-white-2fe59 admin-border-t-transparent-30ac6 admin-animate-spin-afbdd" />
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
