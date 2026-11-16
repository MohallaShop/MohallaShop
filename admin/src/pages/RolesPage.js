import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { adminApi } from "../lib/adminApi";
import { PERMISSION_MODULES } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
import { StatusBadge } from "../components/StatusBadge";
export const RolesPage = ({ initialTab, initialAction }) => {
    const { toast } = useToast();
    const [roles, setRoles] = useState([]);
    const [adminUsers, setAdminUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeRoleSlug, setActiveRoleSlug] = useState("SUPER_ADMIN");
    const [activeTab, setActiveTab] = useState(initialTab === "assignments" ? "assignments" : "matrix");
    // Modal State for Create / Edit Role
    const [showRoleModal, setShowRoleModal] = useState(initialAction === "create");
    const [isEditing, setIsEditing] = useState(false);
    const [modalRoleName, setModalRoleName] = useState("");
    const [modalRoleSlug, setModalRoleSlug] = useState("");
    const [modalRoleDescription, setModalRoleDescription] = useState("");
    const [modalSelectedPermissions, setModalSelectedPermissions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Delete Confirmation State
    const [deletingRoleSlug, setDeletingRoleSlug] = useState(null);
    const fetchRolesAndUsers = async () => {
        setLoading(true);
        try {
            const [rolesRes, usersRes] = await Promise.all([
                adminApi.getRoles(),
                adminApi.getAdminUsers(),
            ]);
            if (rolesRes && rolesRes.roles) {
                setRoles(rolesRes.roles);
                if (!rolesRes.roles.some((r) => r.slug === activeRoleSlug) && rolesRes.roles.length > 0) {
                    setActiveRoleSlug(rolesRes.roles[0].slug);
                }
            }
            if (usersRes && usersRes.users) {
                setAdminUsers(usersRes.users);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load roles and administrators");
        }
        finally {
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
    const handleOpenEditModal = (roleToEdit) => {
        setIsEditing(true);
        setModalRoleName(roleToEdit.name);
        setModalRoleSlug(roleToEdit.slug);
        setModalRoleDescription(roleToEdit.description || "");
        setModalSelectedPermissions([...(roleToEdit.permissions || [])]);
        setShowRoleModal(true);
    };
    // Toggle Single Permission
    const togglePermission = (key) => {
        setModalSelectedPermissions((prev) => prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]);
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
    const handleSubmitRole = async (e) => {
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
            }
            else {
                const slug = modalRoleSlug.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_") ||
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
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    // Handle Delete Role
    const handleDeleteRole = async (slug) => {
        if (!confirm(`Are you sure you want to delete role '${slug}'? This cannot be undone.`))
            return;
        try {
            await adminApi.deleteRole(slug);
            toast.success(`Role '${slug}' deleted successfully`);
            setActiveRoleSlug("SUPER_ADMIN");
            fetchRolesAndUsers();
        }
        catch (err) {
            toast.error(err.message || "Failed to delete role");
        }
    };
    // Users assigned to active role
    const assignedUsers = adminUsers.filter((u) => u.role === activeRole?.slug);
    return (_jsxs("div", { className: "admin-roles-page__section-68faf1b", children: [_jsxs("div", { className: "admin-roles-page__layout-2f3f023", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Role-Based Access Control (RBAC)" }), _jsx("p", { className: "admin-roles-page__body-text-8bb7c82 admin-desc", children: "Action-based governance matrix enforcing authorized capabilities and custom role profiles across the platform." })] }), _jsxs("button", { type: "button", onClick: handleOpenCreateModal, className: "admin-roles-page__action-1aa2174 admin-btn-action", children: [_jsx("span", { className: "admin-roles-page__text-c2676ec", children: "+" }), _jsx("span", { children: "Create Custom Role" })] })] }), _jsxs("div", { className: "admin-roles-page__layout-6b11e1e", children: [_jsx("button", { type: "button", onClick: () => setActiveTab("matrix"), className: `admin-roles-page__action-76f997f ${activeTab === "matrix"
                            ? "admin-roles-page__action-ac51cef"
                            : "admin-roles-page__action-6ddd241"}`, children: "RBAC Permission Matrix" }), _jsxs("button", { type: "button", onClick: () => setActiveTab("assignments"), className: `admin-roles-page__action-fefe12f ${activeTab === "assignments"
                            ? "admin-roles-page__action-ac51cef"
                            : "admin-roles-page__action-6ddd241"}`, children: [_jsx("span", { children: "Role User Assignments" }), _jsx("span", { className: "admin-roles-page__badge-8ec7f01", children: adminUsers.length })] })] }), _jsx("div", { className: "admin-roles-page__layout-c4d7e71", children: roles.map((r) => {
                    const count = adminUsers.filter((u) => u.role === r.slug).length;
                    const isActive = activeRoleSlug === r.slug;
                    return (_jsxs("button", { type: "button", onClick: () => setActiveRoleSlug(r.slug), className: `admin-roles-page__action-a4e0119 ${isActive
                            ? "admin-roles-page__action-c496e5e"
                            : "admin-roles-page__action-6e1d799"}`, children: [_jsx("span", { children: r.name }), _jsx("span", { className: `admin-roles-page__badge-5bcd4e8 ${isActive
                                    ? "admin-roles-page__text-7ff2b3e"
                                    : "admin-roles-page__text-9bcbc36"}`, children: count })] }, r.slug));
                }) }), activeRole && (_jsxs("div", { className: "admin-roles-page__layout-67d1f69 admin-card", children: [_jsxs("div", { className: "admin-roles-page__section-d1e0028", children: [_jsxs("div", { className: "admin-roles-page__layout-47ff136", children: [_jsx("span", { className: "admin-roles-page__text-68b0278", children: activeRole.name }), _jsx("span", { className: "admin-roles-page__text-d0cc2ab", children: activeRole.slug }), activeRole.is_system ? (_jsx("span", { className: "admin-roles-page__text-518585c", children: "SYSTEM CORE" })) : (_jsx("span", { className: "admin-roles-page__text-e941aee", children: "CUSTOM ROLE" }))] }), _jsx("p", { className: "admin-roles-page__body-text-9bee60e", children: activeRole.description || "Custom operational role profile configured for the MohallaShop marketplace." })] }), _jsxs("div", { className: "admin-roles-page__layout-354e7a7", children: [_jsxs("div", { className: "admin-roles-page__section-6b85393", children: ["Granted Actions:", " ", _jsx("strong", { className: "admin-roles-page__strong-5544819", children: activeRole.slug === "SUPER_ADMIN"
                                            ? "ALL CAPABILITIES"
                                            : activeRole.permissions?.length ?? 0 })] }), activeRole.slug !== "SUPER_ADMIN" && (_jsx("button", { type: "button", onClick: () => handleOpenEditModal(activeRole), className: "admin-roles-page__action-e8f6e83", children: "\u270F\uFE0F Edit Permissions" })), !activeRole.is_system && (_jsx("button", { type: "button", onClick: () => handleDeleteRole(activeRole.slug), className: "admin-roles-page__action-30ba441", children: "\uD83D\uDDD1\uFE0F Delete Role" }))] })] })), activeTab === "matrix" && (_jsx("div", { className: "admin-roles-page__section-46e705f admin-card", children: loading ? (_jsx("div", { className: "admin-roles-page__section-dc31bcd", children: "Loading permission definitions..." })) : (_jsx("div", { className: "admin-roles-page__section-31ffb8a", children: _jsxs("table", { className: "admin-roles-page__table-9478676", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-roles-page__row-c6fb58b", children: [_jsx("th", { className: "admin-roles-page__column-heading-50704e5", children: "Functional Module" }), _jsx("th", { className: "admin-roles-page__column-heading-6a87f6c", children: "Action Key" }), _jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Description" }), _jsx("th", { className: "admin-roles-page__column-heading-27d6235", children: "Authorization Status" })] }) }), _jsx("tbody", { className: "admin-roles-page__tbody-d1d4daf", children: PERMISSION_MODULES.flatMap((mod) => mod.actions.map((act, actIdx) => {
                                    const hasAccess = activeRole?.slug === "SUPER_ADMIN" ||
                                        activeRole?.permissions?.includes(act.key);
                                    return (_jsxs("tr", { className: "admin-roles-page__row-ef8c34f", children: [actIdx === 0 && (_jsx("td", { rowSpan: mod.actions.length, className: "admin-roles-page__cell-b228629", children: _jsx("div", { className: "admin-roles-page__section-9d70068", children: mod.name }) })), _jsx("td", { className: "admin-roles-page__cell-6f140a5", children: act.key }), _jsx("td", { className: "admin-roles-page__cell-e3b2885", children: act.description }), _jsx("td", { className: "admin-roles-page__cell-7d6a16b", children: hasAccess ? (_jsx("span", { className: "admin-roles-page__badge-e27fc05", children: "\u2713" })) : (_jsx("span", { className: "admin-roles-page__badge-2051ed2", children: "\u2014" })) })] }, act.key));
                                })) })] }) })) })), activeTab === "assignments" && (_jsxs("div", { className: "admin-roles-page__section-46e705f admin-card", children: [_jsxs("div", { className: "admin-roles-page__layout-cd5dd0b", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-roles-page__heading-b00393f", children: ["Administrators Assigned to ", activeRole?.name] }), _jsxs("p", { className: "admin-roles-page__body-text-9e44e7d", children: ["Staff members currently provisioned with ", activeRole?.slug, " governance credentials."] })] }), _jsxs("span", { className: "admin-roles-page__badge-e706587", children: [assignedUsers.length, " Active Accounts"] })] }), assignedUsers.length === 0 ? (_jsx("div", { className: "admin-roles-page__section-f8fa2e1", children: "No administrator accounts are currently assigned to this role." })) : (_jsx("div", { className: "admin-roles-page__section-31ffb8a", children: _jsxs("table", { className: "admin-roles-page__table-9478676", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-roles-page__row-c6fb58b", children: [_jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Administrator" }), _jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Username" }), _jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Email" }), _jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Status" }), _jsx("th", { className: "admin-roles-page__column-heading-5fe7cda", children: "Last Login" })] }) }), _jsx("tbody", { className: "admin-roles-page__tbody-d1d4daf", children: assignedUsers.map((u) => (_jsxs("tr", { className: "admin-roles-page__row-e33b79e", children: [_jsx("td", { className: "admin-roles-page__cell-30bcee6", children: u.name }), _jsxs("td", { className: "admin-roles-page__cell-3e27f0c", children: ["@", u.username] }), _jsx("td", { className: "admin-roles-page__cell-4030b2a", children: u.email }), _jsx("td", { className: "admin-roles-page__cell-a99bbe4", children: _jsx(StatusBadge, { status: u.status, size: "sm" }) }), _jsx("td", { className: "admin-roles-page__cell-e4deba9", children: u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never" })] }, u.id))) })] }) }))] })), showRoleModal &&
                createPortal(_jsx("div", { className: "admin-roles-page__layout-0032f46", role: "dialog", "aria-modal": "true", children: _jsxs("div", { className: "admin-roles-page__layout-8f9b640", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "admin-roles-page__layout-e5dabcf", children: [_jsxs("div", { children: [_jsx("h3", { className: "admin-roles-page__heading-2d367df", children: isEditing ? `Edit Role: ${modalRoleName}` : "Create New Custom Role" }), _jsx("p", { className: "admin-roles-page__body-text-a22c6c2", children: "Configure granular functional permissions across the marketplace." })] }), _jsx("button", { type: "button", onClick: () => setShowRoleModal(false), className: "admin-roles-page__action-c7e8363", "aria-label": "Close modal", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSubmitRole, className: "admin-roles-page__form-f57215d", children: [_jsxs("div", { className: "admin-roles-page__layout-788d7ff", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-roles-page__field-label-fab2473", children: "Role Display Name *" }), _jsx("input", { type: "text", value: modalRoleName, onChange: (e) => {
                                                            setModalRoleName(e.target.value);
                                                            if (!isEditing && !modalRoleSlug) {
                                                                setModalRoleSlug(e.target.value.toUpperCase().replace(/\s+/g, "_").replace(/[^A-Z0-9_]/g, ""));
                                                            }
                                                        }, required: true, placeholder: "e.g. Regional Operations Lead", className: "admin-roles-page__field-b1404b6" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-roles-page__field-label-fab2473", children: "System Identifier Slug *" }), _jsx("input", { type: "text", value: modalRoleSlug, onChange: (e) => setModalRoleSlug(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_")), disabled: isEditing, required: true, placeholder: "e.g. REGIONAL_OPS_LEAD", className: "admin-roles-page__field-2547f77" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-roles-page__field-label-fab2473", children: "Role Description" }), _jsx("input", { type: "text", value: modalRoleDescription, onChange: (e) => setModalRoleDescription(e.target.value), placeholder: "Brief description of this role's operational scope...", className: "admin-roles-page__field-b1404b6" })] }), _jsxs("div", { className: "admin-roles-page__layout-02ee6d6", children: [_jsxs("div", { children: [_jsxs("label", { className: "admin-roles-page__field-label-4f206e2", children: ["Assigned Capabilities (", modalSelectedPermissions.length, " selected)"] }), _jsx("span", { className: "admin-roles-page__text-28f40ae", children: "Check each action this role is authorized to execute." })] }), _jsxs("div", { className: "admin-roles-page__layout-bd361ac", children: [_jsx("button", { type: "button", onClick: handleSelectAll, className: "admin-roles-page__action-fd9aee4", children: "Select All" }), _jsx("span", { className: "admin-roles-page__text-cb52cc1", children: "|" }), _jsx("button", { type: "button", onClick: handleClearAll, className: "admin-roles-page__action-f1afbdf", children: "Clear All" })] })] }), _jsx("div", { className: "admin-roles-page__section-c9ffe43", children: PERMISSION_MODULES.map((mod) => (_jsxs("div", { className: "admin-roles-page__panel-2ec9077", children: [_jsxs("div", { className: "admin-roles-page__layout-6c4e6e3", children: [_jsx("span", { children: mod.name }), _jsxs("span", { className: "admin-roles-page__text-457e052", children: [mod.actions.filter((a) => modalSelectedPermissions.includes(a.key)).length, " /", " ", mod.actions.length] })] }), _jsx("div", { className: "admin-roles-page__layout-37a3f4d", children: mod.actions.map((act) => {
                                                        const isChecked = modalSelectedPermissions.includes(act.key);
                                                        return (_jsxs("label", { className: `admin-roles-page__field-label-a549339 ${isChecked
                                                                ? "admin-roles-page__field-label-e8b63ec"
                                                                : "admin-roles-page__field-label-2bcfd11"}`, children: [_jsx("input", { type: "checkbox", checked: isChecked, onChange: () => togglePermission(act.key), className: "admin-roles-page__field-a660706" }), _jsxs("div", { className: "admin-roles-page__section-d1e0028", children: [_jsx("div", { className: "admin-roles-page__section-ec5d33f", children: act.name }), _jsx("div", { className: "admin-roles-page__section-6016187", children: act.description })] })] }, act.key));
                                                    }) })] }, mod.module))) }), _jsxs("div", { className: "admin-roles-page__layout-91feae4", children: [_jsx("button", { type: "button", onClick: () => setShowRoleModal(false), className: "admin-roles-page__action-3b72991", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isSubmitting, className: "admin-roles-page__action-991a301", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "admin-roles-page__badge-86267b2" }), _jsx("span", { children: "Saving..." })] })) : (_jsx("span", { children: isEditing ? "Save Role Changes" : "Create Role" })) })] })] })] }) }), document.body)] }));
};
export default RolesPage;
