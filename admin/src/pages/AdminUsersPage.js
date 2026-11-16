import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { ROLE_LABELS } from "../lib/permissions";
import { useToast } from "../context/ToastContext";
export const AdminUsersPage = ({ initialAction }) => {
    const { toast } = useToast();
    const [users, setUsers] = useState([]);
    const [rolesList, setRolesList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(initialAction === "create");
    // Form states
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [role, setRole] = useState("OPERATIONS_ADMIN");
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
                setRolesList(rRes.roles.map((r) => ({ slug: r.slug, name: r.name })));
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load admin users");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchUsers();
    }, []);
    const handleCreate = async (e) => {
        e.preventDefault();
        if (!username.trim() || !email.trim() || !password || !name.trim())
            return;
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
        }
        catch (err) {
            toast.error(err.message || "Failed to create admin user");
        }
    };
    const handleToggleStatus = async (u) => {
        const nextStatus = u.status === "active" ? "suspended" : "active";
        if (!confirm(`Are you sure you want to change ${u.name}'s status to ${nextStatus}?`))
            return;
        try {
            await adminApi.updateAdminUser(u.id, { status: nextStatus });
            toast.success(`User marked as ${nextStatus}`);
            fetchUsers();
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    return (_jsxs("div", { className: "admin-admin-users-page__section-1060b16", children: [_jsxs("div", { className: "admin-admin-users-page__layout-4535d0b", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Internal Admin User Management" }), _jsx("p", { className: "admin-admin-users-page__body-text-53f6e2a admin-desc", children: "Internal administrator provisioning and RBAC assignments. (Public admin registration is strictly disabled)." })] }), _jsx("button", { onClick: () => setShowCreateModal(true), className: "admin-admin-users-page__action-6348c40 admin-btn-action", children: "+ Provision Admin User" })] }), _jsx("div", { className: "admin-admin-users-page__section-018080a admin-card", children: loading ? (_jsx("div", { className: "admin-admin-users-page__section-2639137", children: "Loading administrators..." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-admin-users-page__section-fbf4c41", children: users.map((u) => (_jsxs("div", { className: "admin-admin-users-page__section-1faebfe", children: [_jsxs("div", { className: "admin-admin-users-page__layout-1644f34", children: [_jsxs("div", { className: "admin-admin-users-page__section-d3e1311", children: [_jsx("div", { className: "admin-admin-users-page__section-8d2f550", children: u.name }), _jsxs("div", { className: "admin-admin-users-page__section-9f4fa9f", children: [u.email, " \u00B7 ", _jsxs("span", { className: "admin-admin-users-page__text-f046618", children: ["@", u.username] })] })] }), _jsx(StatusBadge, { status: u.status, size: "sm" })] }), _jsxs("div", { className: "admin-admin-users-page__layout-5806594", children: [_jsx("span", { className: "admin-admin-users-page__text-56c6db4", children: ROLE_LABELS[u.role] || u.role }), u.username !== "admin" && (_jsx("button", { onClick: () => handleToggleStatus(u), className: `admin-admin-users-page__action-3dfb0ac ${u.status === "active"
                                                    ? "admin-admin-users-page__action-2b1a3ac"
                                                    : "admin-admin-users-page__action-6332ecf"}`, children: u.status === "active" ? "Suspend" : "Reactivate" }))] })] }, u.id))) }), _jsx("div", { className: "admin-admin-users-page__section-d56b3de", children: _jsxs("table", { className: "admin-admin-users-page__table-7283dde", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-admin-users-page__row-a25b0e4", children: [_jsx("th", { className: "admin-admin-users-page__column-heading-a36d2d4", children: "Administrator" }), _jsx("th", { className: "admin-admin-users-page__column-heading-a36d2d4", children: "Username" }), _jsx("th", { className: "admin-admin-users-page__column-heading-a36d2d4", children: "System Role" }), _jsx("th", { className: "admin-admin-users-page__column-heading-a36d2d4", children: "Status" }), _jsx("th", { className: "admin-admin-users-page__column-heading-a36d2d4", children: "Last Login" }), _jsx("th", { className: "admin-admin-users-page__column-heading-91b1ff1", children: "Actions" })] }) }), _jsx("tbody", { className: "admin-admin-users-page__tbody-906f731", children: users.map((u) => (_jsxs("tr", { className: "admin-admin-users-page__row-e349dba", children: [_jsxs("td", { className: "admin-admin-users-page__cell-5932287", children: [_jsx("div", { className: "admin-admin-users-page__section-4bc2cce", children: u.name }), _jsx("div", { className: "admin-admin-users-page__section-8cc2228", children: u.email })] }), _jsxs("td", { className: "admin-admin-users-page__cell-8b21719", children: ["@", u.username] }), _jsx("td", { className: "admin-admin-users-page__cell-5932287", children: _jsx("span", { className: "admin-admin-users-page__text-a371144", children: ROLE_LABELS[u.role] || u.role }) }), _jsx("td", { className: "admin-admin-users-page__cell-5932287", children: _jsx(StatusBadge, { status: u.status, size: "sm" }) }), _jsx("td", { className: "admin-admin-users-page__cell-ba68f89", children: u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never" }), _jsx("td", { className: "admin-admin-users-page__cell-498cb1b", children: u.username !== "admin" && (_jsx("button", { onClick: () => handleToggleStatus(u), className: `admin-admin-users-page__action-a9279e8 ${u.status === "active"
                                                            ? "admin-admin-users-page__action-35b7a80"
                                                            : "admin-admin-users-page__action-5d21969"}`, children: u.status === "active" ? "Suspend" : "Reactivate" })) })] }, u.id))) })] }) })] })) }), showCreateModal &&
                createPortal(_jsx("div", { className: "admin-admin-users-page__layout-e93d623", role: "dialog", "aria-modal": "true", children: _jsxs("div", { className: "admin-admin-users-page__panel-5fdb6b9", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "admin-admin-users-page__layout-bde24cc", children: [_jsxs("div", { children: [_jsx("h3", { className: "admin-admin-users-page__heading-67fb48b", children: "Provision New Administrator" }), _jsx("p", { className: "admin-admin-users-page__body-text-bc5a131", children: "Internal authorization and credential setup." })] }), _jsx("button", { type: "button", onClick: () => setShowCreateModal(false), className: "admin-admin-users-page__action-0a981e9", "aria-label": "Close modal", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleCreate, className: "admin-admin-users-page__form-b589d11", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-admin-users-page__field-label-5e2c2be", children: "Full Name *" }), _jsx("input", { type: "text", value: name, onChange: (e) => setName(e.target.value), required: true, placeholder: "e.g. Rahul Sharma", className: "admin-admin-users-page__field-38fd681" })] }), _jsxs("div", { className: "admin-admin-users-page__layout-671d137", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-admin-users-page__field-label-5e2c2be", children: "Username *" }), _jsx("input", { type: "text", value: username, onChange: (e) => setUsername(e.target.value), required: true, placeholder: "e.g. rahul_admin", className: "admin-admin-users-page__field-734e8f0" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-admin-users-page__field-label-5e2c2be", children: "Assigned Role *" }), _jsx("select", { value: role, onChange: (e) => setRole(e.target.value), className: "admin-admin-users-page__field-95a61d6", children: rolesList.length > 0 ? (rolesList.map((r) => (_jsx("option", { value: r.slug, children: r.name }, r.slug)))) : (Object.entries(ROLE_LABELS).map(([k, v]) => (_jsx("option", { value: k, children: v }, k)))) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-admin-users-page__field-label-5e2c2be", children: "Work Email *" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true, placeholder: "rahul@mohallashop.in", className: "admin-admin-users-page__field-38fd681" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-admin-users-page__field-label-5e2c2be", children: "Temporary Password *" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "admin-admin-users-page__field-920e261" })] }), _jsxs("div", { className: "admin-admin-users-page__layout-ed3cdfb", children: [_jsx("button", { type: "button", onClick: () => setShowCreateModal(false), className: "admin-admin-users-page__action-8f77683", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-admin-users-page__action-cf8829d", children: "Create Admin Account" })] })] })] }) }), document.body)] }));
};
