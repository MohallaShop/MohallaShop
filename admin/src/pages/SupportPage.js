import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
export const SupportPage = ({ initialStatus }) => {
    const { toast } = useToast();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    // Selected Ticket for Drawer
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [newStatus, setNewStatus] = useState("open");
    const [newNotes, setNewNotes] = useState("");
    const fetchTickets = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getSupportTickets();
            if (res && res.tickets) {
                setTickets(res.tickets);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load support tickets");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchTickets();
    }, []);
    const handleOpenTicket = (t) => {
        setSelectedTicket(t);
        setNewStatus(t.status);
        setNewNotes(t.internal_notes || "");
        setDrawerOpen(true);
    };
    const handleSaveTicket = async () => {
        if (!selectedTicket)
            return;
        try {
            await adminApi.updateSupportTicket(selectedTicket.id, {
                status: newStatus,
                internal_notes: newNotes,
            });
            toast.success("Ticket updated successfully");
            setDrawerOpen(false);
            fetchTickets();
        }
        catch (err) {
            toast.error(err.message || "Failed to update ticket");
        }
    };
    return (_jsxs("div", { className: "admin-support-page__section-b10d3e2", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Support & Escalations Center" }), _jsx("p", { className: "admin-support-page__body-text-1719cf3 admin-desc", children: "Merchant and customer inquiry handling, verification queries, dispute resolution, and operational notes." })] }), _jsx("div", { className: "admin-support-page__section-06a6ff7 admin-card", children: loading ? (_jsx("div", { className: "admin-support-page__section-03c4d28", children: "Loading support tickets..." })) : tickets.length === 0 ? (_jsx("div", { className: "admin-support-page__section-819d844", children: "No open support tickets." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-support-page__section-14f1b04", children: tickets.map((t) => (_jsxs("div", { onClick: () => handleOpenTicket(t), className: "admin-support-page__section-848b39f", children: [_jsxs("div", { className: "admin-support-page__layout-1767a07", children: [_jsxs("div", { className: "admin-support-page__section-91cd4a9", children: [_jsxs("div", { className: "admin-support-page__layout-47d27d2", children: [_jsx("span", { className: "admin-support-page__text-9e940e3", children: t.ticket_number }), _jsx("span", { className: `admin-support-page__text-a8d7c54 ${t.priority === "critical"
                                                                    ? "admin-support-page__text-1ebc780"
                                                                    : t.priority === "high"
                                                                        ? "admin-support-page__text-90936cf"
                                                                        : "admin-support-page__text-56cc8c1"}`, children: t.priority })] }), _jsxs("div", { className: "admin-support-page__section-2f0084e", children: [t.requester_name, " \u00B7 ", _jsx("span", { className: "admin-support-page__text-cc35a22", children: t.requester_type })] })] }), _jsx(StatusBadge, { status: t.status, size: "sm" })] }), _jsx("p", { className: "admin-support-page__body-text-88e7502", children: t.subject }), _jsxs("div", { className: "admin-support-page__layout-6fa141f", children: [_jsx("span", { className: "admin-support-page__text-360ec53", children: new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) }), _jsx("button", { onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleOpenTicket(t);
                                                }, className: "admin-support-page__action-146a862", children: "Resolve \u2192" })] })] }, t.id))) }), _jsx("div", { className: "admin-support-page__section-457515b", children: _jsxs("table", { className: "admin-support-page__table-8ca3651", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-support-page__row-c099f56", children: [_jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Ticket ID" }), _jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Requester" }), _jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Subject" }), _jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Priority" }), _jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Status" }), _jsx("th", { className: "admin-support-page__column-heading-1a86512", children: "Created" }), _jsx("th", { className: "admin-support-page__column-heading-2531705", children: "Actions" })] }) }), _jsx("tbody", { className: "admin-support-page__tbody-d45ccff", children: tickets.map((t) => (_jsxs("tr", { onClick: () => handleOpenTicket(t), className: "admin-support-page__row-73658cf", children: [_jsx("td", { className: "admin-support-page__cell-17891e2", children: t.ticket_number }), _jsxs("td", { className: "admin-support-page__cell-75c93b8", children: [_jsx("div", { className: "admin-support-page__section-0483905", children: t.requester_name }), _jsx("div", { className: "admin-support-page__section-c4f1ac2", children: t.requester_type })] }), _jsx("td", { className: "admin-support-page__cell-4867401", children: t.subject }), _jsx("td", { className: "admin-support-page__cell-75c93b8", children: _jsx("span", { className: `admin-support-page__text-f4f9788 ${t.priority === "critical"
                                                            ? "admin-support-page__text-1ebc780"
                                                            : t.priority === "high"
                                                                ? "admin-support-page__text-90936cf"
                                                                : "admin-support-page__text-56cc8c1"}`, children: t.priority }) }), _jsx("td", { className: "admin-support-page__cell-75c93b8", children: _jsx(StatusBadge, { status: t.status, size: "sm" }) }), _jsx("td", { className: "admin-support-page__cell-f3695e0", children: new Date(t.created_at).toLocaleDateString() }), _jsx("td", { className: "admin-support-page__cell-1d5252c", children: _jsx("button", { onClick: (e) => {
                                                            e.stopPropagation();
                                                            handleOpenTicket(t);
                                                        }, className: "admin-support-page__action-d506144", children: "Resolve" }) })] }, t.id))) })] }) })] })) }), _jsx(Drawer, { isOpen: drawerOpen, onClose: () => setDrawerOpen(false), title: selectedTicket?.ticket_number || "Support Ticket", subtitle: `From ${selectedTicket?.requester_name} (${selectedTicket?.requester_type})`, badge: _jsx(StatusBadge, { status: selectedTicket?.status || "open" }), widthClass: "admin-support-page__drawer-width-558c36a", footer: _jsxs("div", { className: "admin-support-page__layout-c5290c6", children: [_jsx("button", { onClick: () => setDrawerOpen(false), className: "admin-support-page__action-2a45e4a", children: "Cancel" }), _jsx("button", { onClick: handleSaveTicket, className: "admin-support-page__action-7c35117", children: "Save Resolution Note" })] }), children: selectedTicket && (_jsxs("div", { className: "admin-support-page__section-f93ae7c", children: [_jsxs("div", { className: "admin-support-page__panel-445b2c6", children: [_jsx("h4", { className: "admin-support-page__heading-9c36c1c", children: selectedTicket.subject }), _jsx("p", { className: "admin-support-page__body-text-09e1191", children: selectedTicket.message }), _jsxs("div", { className: "admin-support-page__section-2c382c4", children: ["Contact: ", _jsx("strong", { children: selectedTicket.requester_contact || "Registered profile" })] })] }), _jsxs("div", { className: "admin-support-page__panel-2daad8d", children: [_jsx("h4", { className: "admin-support-page__heading-9e12ee8", children: "Resolution Controls" }), _jsxs("div", { children: [_jsx("label", { className: "admin-support-page__field-label-58bb17c", children: "Update Ticket Status" }), _jsxs("select", { value: newStatus, onChange: (e) => setNewStatus(e.target.value), className: "admin-support-page__field-6df880c", children: [_jsx("option", { value: "open", children: "Open" }), _jsx("option", { value: "in_progress", children: "In Progress" }), _jsx("option", { value: "waiting", children: "Waiting on User" }), _jsx("option", { value: "resolved", children: "Resolved" }), _jsx("option", { value: "closed", children: "Closed" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-support-page__field-label-58bb17c", children: "Internal Administrative Note" }), _jsx("textarea", { rows: 3, value: newNotes, onChange: (e) => setNewNotes(e.target.value), placeholder: "Document the resolution or instructions given...", className: "admin-support-page__field-fc88699" })] })] })] })) })] }));
};
