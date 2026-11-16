import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
export const CustomersPage = ({ initialCustomerId, initialStatus, initialView, initialTab, }) => {
    const { toast } = useToast();
    const [customers, setCustomers] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    const [page, setPage] = useState(1);
    const limit = 15;
    // Full-width Profile vs Drawer Mode
    const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomerId || null);
    const [isFullProfileView, setIsFullProfileView] = useState(Boolean(initialCustomerId || initialView === "360"));
    const [customerDetail, setCustomerDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [activeProfileTab, setActiveProfileTab] = useState(initialTab || "orders");
    const [drawerOpen, setDrawerOpen] = useState(false);
    // Internal Notes State
    const [internalNotes, setInternalNotes] = useState("");
    const [isSavingNotes, setIsSavingNotes] = useState(false);
    // Confirm Dialog for Consequential Actions
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: "",
        message: "",
        actionType: "suspend",
        requireReason: true,
        isDangerous: true,
    });
    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getCustomers({ search, status: statusFilter, page, limit });
            if (res) {
                setCustomers(res.customers || []);
                setTotal(res.total || 0);
                // If 360 view requested without specific ID, default to first customer
                if (initialView === "360" && !selectedCustomerId && res.customers && res.customers.length > 0) {
                    openCustomerProfile(res.customers[0].id);
                }
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load customers");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchCustomers();
    }, [search, statusFilter, page]);
    // Load customer details
    const openCustomerProfile = async (id, useDrawer = false) => {
        setSelectedCustomerId(id);
        setDetailLoading(true);
        if (useDrawer) {
            setDrawerOpen(true);
        }
        else {
            setIsFullProfileView(true);
        }
        try {
            const data = await adminApi.getCustomer(id);
            setCustomerDetail(data);
            setInternalNotes(data?.customer?.internal_notes || "");
        }
        catch (err) {
            toast.error(err.message || "Failed to load customer profile");
        }
        finally {
            setDetailLoading(false);
        }
    };
    useEffect(() => {
        if (initialCustomerId) {
            openCustomerProfile(initialCustomerId, false);
        }
    }, [initialCustomerId]);
    const copyToClipboard = (text, label) => {
        navigator.clipboard?.writeText(text);
        toast.success(`Copied ${label} to clipboard`);
    };
    const promptStatusChange = (status) => {
        if (!selectedCustomerId)
            return;
        const isDangerous = status === "suspend";
        const title = status === "suspend"
            ? "Suspend Customer Account"
            : status === "restore"
                ? "Restore Customer Account"
                : "Flag Customer for Review";
        const message = status === "suspend"
            ? "Are you sure you want to suspend this customer account? The customer will be restricted from placing new orders."
            : status === "restore"
                ? "Are you sure you want to restore this customer account to active status?"
                : "Flag this account for operational monitoring. Please specify an investigation reason.";
        setConfirmDialog({
            isOpen: true,
            title,
            message,
            actionType: status,
            requireReason: status !== "restore",
            isDangerous,
        });
    };
    const promptPrivacyRequest = () => {
        if (!selectedCustomerId)
            return;
        setConfirmDialog({
            isOpen: true,
            title: "Anonymize Customer Data (GDPR / Privacy Request)",
            message: "This will permanently anonymize customer name, email, and phone number in accordance with privacy laws. This action is irreversible.",
            actionType: "anonymize",
            requireReason: true,
            isDangerous: true,
        });
    };
    const handleConfirmAction = async (reason) => {
        if (!selectedCustomerId)
            return;
        try {
            if (confirmDialog.actionType === "anonymize") {
                await adminApi.customerPrivacyRequest(selectedCustomerId, "anonymize", reason);
                toast.success("Customer data successfully anonymized");
            }
            else {
                const nextStatus = confirmDialog.actionType === "suspend"
                    ? "suspended"
                    : confirmDialog.actionType === "restore"
                        ? "active"
                        : "flagged";
                await adminApi.updateCustomerStatus(selectedCustomerId, nextStatus, reason);
                toast.success(`Customer marked as ${nextStatus}`);
            }
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            // Refresh current customer view & table
            await openCustomerProfile(selectedCustomerId, drawerOpen);
            fetchCustomers();
        }
        catch (err) {
            toast.error(err.message || "Action failed");
        }
    };
    const handleSaveNotes = async () => {
        if (!selectedCustomerId)
            return;
        setIsSavingNotes(true);
        try {
            await adminApi.updateCustomerNotes(selectedCustomerId, internalNotes);
            toast.success("Internal notes saved");
            if (customerDetail?.customer) {
                setCustomerDetail({
                    ...customerDetail,
                    customer: { ...customerDetail.customer, internal_notes: internalNotes },
                });
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to save notes");
        }
        finally {
            setIsSavingNotes(false);
        }
    };
    const columns = [
        {
            key: "name",
            header: "Customer Name & Mobile",
            render: (c) => (_jsxs("div", { className: "admin-customers-page__layout-b0ed426", children: [_jsx("div", { className: "admin-customers-page__badge-c395132", children: c.name ? c.name.charAt(0).toUpperCase() : "U" }), _jsxs("div", { children: [_jsx("div", { className: "admin-customers-page__section-b28f030", children: c.name || "Customer" }), _jsx("div", { className: "admin-customers-page__section-12dc339", children: c.mobile })] })] })),
        },
        {
            key: "email",
            header: "Email",
            render: (c) => _jsx("span", { className: "admin-customers-page__text-5b0b5a3", children: c.email || "—" }),
        },
        {
            key: "total_orders",
            header: "Orders",
            render: (c) => (_jsx("span", { className: "admin-customers-page__badge-50e5582", children: c.total_orders ?? 0 })),
        },
        {
            key: "total_spend",
            header: "Total Spend",
            render: (c) => (_jsxs("span", { className: "admin-customers-page__text-bda7d97", children: ["\u20B9", (c.total_spend ?? 0).toLocaleString("en-IN")] })),
        },
        {
            key: "last_order_date",
            header: "Last Order",
            render: (c) => (_jsx("span", { className: "admin-customers-page__text-38dadf2", children: c.last_order_date ? new Date(c.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Never" })),
        },
        {
            key: "status",
            header: "Status",
            render: (c) => _jsx(StatusBadge, { status: c.status || "active", size: "sm" }),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (c) => (_jsx("div", { className: "admin-customers-page__layout-6be4493", children: _jsx("button", { onClick: (e) => {
                        e.stopPropagation();
                        openCustomerProfile(c.id, false);
                    }, className: "admin-customers-page__action-8925743", children: "Customer 360 \u2192" }) })),
        },
    ];
    const cust = customerDetail?.customer;
    const orders = customerDetail?.orders || [];
    const transactions = customerDetail?.transactions || [];
    const addresses = customerDetail?.addresses || [];
    const supportTickets = customerDetail?.supportTickets || [];
    const auditLogs = customerDetail?.auditLogs || [];
    const cleanMobile = cust?.mobile ? cust.mobile.replace(/\D/g, "") : "";
    const mobileCardRender = (c) => (_jsxs("div", { className: "admin-customers-page__section-f687903", children: [_jsxs("div", { className: "admin-customers-page__layout-08d4edf", children: [_jsxs("div", { className: "admin-customers-page__section-672e8f2", children: [_jsx("div", { className: "admin-customers-page__section-cecf293", children: c.name || "Unnamed Customer" }), _jsxs("div", { className: "admin-customers-page__section-a435c81", children: [c.mobile || "—", " \u00B7 ", c.email || "No email"] })] }), _jsx(StatusBadge, { status: c.status || "active", size: "sm" })] }), _jsxs("div", { className: "admin-customers-page__layout-ae6ec50", children: [_jsxs("div", { className: "admin-customers-page__section-08a88d1", children: ["Orders: ", _jsx("strong", { className: "admin-customers-page__strong-935f6f1", children: c.total_orders ?? 0 }), _jsx("span", { className: "admin-customers-page__text-cc9f208", children: "\u00B7" }), "Spent: ", _jsxs("strong", { className: "admin-customers-page__strong-935f6f1", children: ["\u20B9", (c.total_spend ?? 0).toLocaleString("en-IN")] })] }), _jsx("button", { onClick: (e) => {
                            e.stopPropagation();
                            openCustomerProfile(c.id, false);
                        }, className: "admin-customers-page__action-c3abe42", children: "Customer 360 \u2192" })] })] }));
    // ─────────────────────────────────────────────────────────────
    // RENDER: FULL-WIDTH CUSTOMER 360 COMMAND CENTER VIEW
    // ─────────────────────────────────────────────────────────────
    if (isFullProfileView && cust) {
        return (_jsxs("div", { className: "admin-customers-page__section-743504f animate-page-fade", children: [_jsxs("div", { className: "admin-customers-page__layout-8b93c1a", children: [_jsxs("div", { className: "admin-customers-page__layout-c290128", children: [_jsxs("button", { type: "button", onClick: () => {
                                        setIsFullProfileView(false);
                                        setSelectedCustomerId(null);
                                    }, className: "admin-customers-page__action-11ca57f", children: [_jsx("span", { children: "\u2190" }), _jsx("span", { children: "Back to Directory" })] }), _jsx("div", { className: "admin-customers-page__section-8bef002" }), _jsxs("div", { children: [_jsx("div", { className: "admin-customers-page__section-fc7954c", children: "Customer 360 Dossier" }), _jsxs("h1", { className: "admin-customers-page__heading-dd10ce3", children: [cust.name || "Customer Account", " ", _jsxs("span", { className: "admin-customers-page__text-f51b58d", children: ["#CUST-", cust.id] })] })] })] }), _jsxs("div", { className: "admin-customers-page__layout-f9dc1e8", children: [cust.mobile && (_jsxs(_Fragment, { children: [_jsxs("a", { href: `tel:${cust.mobile}`, className: "admin-customers-page__link-35e92ae", children: [_jsx("span", { children: "\uD83D\uDCDE" }), " Call"] }), _jsxs("a", { href: `https://wa.me/${cleanMobile.startsWith("91") ? cleanMobile : "91" + cleanMobile}`, target: "_blank", rel: "noreferrer", className: "admin-customers-page__link-fa6dc18", children: [_jsx("span", { children: "\uD83D\uDCAC" }), " WhatsApp"] })] })), cust.status === "suspended" ? (_jsx("button", { type: "button", onClick: () => promptStatusChange("restore"), className: "admin-customers-page__action-883efac", children: "Restore Account" })) : (_jsx("button", { type: "button", onClick: () => promptStatusChange("suspend"), className: "admin-customers-page__action-ef2675a", children: "Suspend Account" })), cust.status !== "flagged" && (_jsx("button", { type: "button", onClick: () => promptStatusChange("flag"), className: "admin-customers-page__action-6244e58", children: "Flag for Review" })), _jsx("button", { type: "button", onClick: promptPrivacyRequest, className: "admin-customers-page__action-fd603dd", children: "Anonymize PII" }), _jsx("button", { type: "button", onClick: () => copyToClipboard(`Name: ${cust.name}\nMobile: ${cust.mobile}\nEmail: ${cust.email || "N/A"}`, "Customer info"), className: "admin-customers-page__action-ff3bf8f", children: "Copy Info" })] })] }), _jsxs("div", { className: "admin-customers-page__layout-c81b492", children: [_jsxs("div", { className: "admin-customers-page__panel-579eadb", children: [_jsxs("div", { className: "admin-customers-page__layout-0f0945e", children: [_jsx("div", { className: "admin-customers-page__layout-41679f8", children: cust.name ? cust.name.charAt(0).toUpperCase() : "U" }), _jsxs("div", { className: "admin-customers-page__section-672e8f2", children: [_jsxs("div", { className: "admin-customers-page__layout-7bbce07", children: [_jsx("h3", { className: "admin-customers-page__heading-157fe6d", children: cust.name || "Customer" }), _jsx(StatusBadge, { status: cust.status || "active", size: "sm" })] }), _jsx("div", { className: "admin-customers-page__section-7cf0f56", children: cust.mobile || "—" }), _jsx("div", { className: "admin-customers-page__section-9a2d2c9", children: cust.email || "No email on file" })] })] }), _jsxs("div", { className: "admin-customers-page__layout-b9955f8", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-customers-page__text-f789802", children: "Registered On" }), _jsx("span", { className: "admin-customers-page__text-b5dabc8", children: cust.created_at ? new Date(cust.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-customers-page__text-f789802", children: "Last Active" }), _jsx("span", { className: "admin-customers-page__text-b5dabc8", children: cust.last_order_date ? new Date(cust.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Recent" })] })] })] }), _jsxs("div", { className: "admin-customers-page__layout-5c46496", children: [_jsxs("div", { className: "admin-customers-page__layout-e67b2a2", children: [_jsx("span", { className: "admin-customers-page__text-f420cb4", children: "Total Orders" }), _jsx("div", { className: "admin-customers-page__section-dc30d1d", children: cust.total_orders ?? 0 }), _jsx("span", { className: "admin-customers-page__text-54771da", children: cust.total_orders ? "Fulfilled Checkouts" : "New Account" })] }), _jsxs("div", { className: "admin-customers-page__layout-e67b2a2", children: [_jsx("span", { className: "admin-customers-page__text-f420cb4", children: "Lifetime Spend" }), _jsxs("div", { className: "admin-customers-page__section-dc30d1d", children: ["\u20B9", (cust.total_spend ?? 0).toLocaleString("en-IN")] }), _jsx("span", { className: "admin-customers-page__text-f10a46c", children: "Gross Marketplace Value" })] }), _jsxs("div", { className: "admin-customers-page__layout-e67b2a2", children: [_jsx("span", { className: "admin-customers-page__text-f420cb4", children: "Avg Order Value" }), _jsxs("div", { className: "admin-customers-page__section-dc30d1d", children: ["\u20B9", (cust.avg_order_value ?? 0).toLocaleString("en-IN")] }), _jsx("span", { className: "admin-customers-page__text-b19b8e4", children: "Per successful cart" })] }), _jsxs("div", { className: "admin-customers-page__layout-e67b2a2", children: [_jsx("span", { className: "admin-customers-page__text-f420cb4", children: "Wallet Balance" }), _jsxs("div", { className: "admin-customers-page__section-031ecfc", children: ["\u20B9", cust.wallet_balance ?? 0] }), _jsx("span", { className: "admin-customers-page__text-b19b8e4", children: "Store Credit / Cashback" })] })] })] }), _jsxs("div", { className: "admin-customers-page__panel-4a76a42", children: [_jsx("div", { className: "admin-customers-page__layout-1838aaa", children: [
                                { id: "orders", label: `Order History (${orders.length})`, icon: "🛍️" },
                                { id: "transactions", label: `Payments & Refunds (${transactions.length})`, icon: "💳" },
                                { id: "addresses", label: `Addresses on File (${addresses.length})`, icon: "📍" },
                                { id: "support", label: `Support Tickets (${supportTickets.length})`, icon: "🎧" },
                                { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: "📜" },
                                { id: "notes", label: "Super Admin Notes", icon: "📝" },
                            ].map((tab) => (_jsxs("button", { type: "button", onClick: () => setActiveProfileTab(tab.id), className: `admin-customers-page__action-b41e734 ${activeProfileTab === tab.id
                                    ? "admin-customers-page__action-977755d"
                                    : "admin-customers-page__action-2fd76b0"}`, children: [_jsx("span", { children: tab.icon }), _jsx("span", { children: tab.label })] }, tab.id))) }), _jsxs("div", { className: "admin-customers-page__section-2138b46", children: [activeProfileTab === "orders" && (_jsx("div", { className: "admin-customers-page__section-38d274f", children: orders.length === 0 ? (_jsxs("div", { className: "admin-customers-page__section-940df75", children: [_jsx("div", { className: "admin-customers-page__section-54074f1", children: "\uD83D\uDCE6" }), _jsx("h4", { className: "admin-customers-page__heading-3dd0298", children: "No Orders Placed Yet" }), _jsx("p", { className: "admin-customers-page__body-text-accc01e", children: "This customer has not completed any orders on MohallaShop yet." })] })) : (_jsx("div", { className: "admin-customers-page__section-3b4347e", children: _jsxs("table", { className: "admin-customers-page__table-05aa598", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-customers-page__row-115eb13", children: [_jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Order Number" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Date" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Shop / Merchant" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Items" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Total Amount" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Payment" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Order Status" })] }) }), _jsx("tbody", { className: "admin-customers-page__tbody-6fd71e3", children: orders.map((ord) => (_jsxs("tr", { className: "admin-customers-page__row-5e18820", children: [_jsx("td", { className: "admin-customers-page__cell-9bc90a5", children: ord.order_number || `#ORD-${ord.id}` }), _jsx("td", { className: "admin-customers-page__cell-663e53b", children: new Date(ord.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) }), _jsx("td", { className: "admin-customers-page__cell-0b2f623", children: ord.shop_name || "Merchant Store" }), _jsxs("td", { className: "admin-customers-page__cell-5fea21b", children: [ord.items?.length || 1, " items"] }), _jsxs("td", { className: "admin-customers-page__cell-609dd3c", children: ["\u20B9", ord.total] }), _jsxs("td", { className: "admin-customers-page__cell-3f48e74", children: [ord.payment_method, " \u00B7 ", ord.payment_status] }), _jsx("td", { className: "admin-customers-page__cell-4358b3e", children: _jsx(StatusBadge, { status: ord.order_status, size: "sm" }) })] }, ord.id))) })] }) })) })), activeProfileTab === "transactions" && (_jsx("div", { children: transactions.length === 0 ? (_jsxs("div", { className: "admin-customers-page__section-940df75", children: [_jsx("div", { className: "admin-customers-page__section-54074f1", children: "\uD83D\uDCB3" }), _jsx("h4", { className: "admin-customers-page__heading-3dd0298", children: "No Payment Transactions" }), _jsx("p", { className: "admin-customers-page__body-text-accc01e", children: "No online payments or refund records found." })] })) : (_jsx("div", { className: "admin-customers-page__section-3b4347e", children: _jsxs("table", { className: "admin-customers-page__table-05aa598", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-customers-page__row-115eb13", children: [_jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Txn Reference" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Order Ref" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Payment Gateway" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Amount" }), _jsx("th", { className: "admin-customers-page__column-heading-73fd01c", children: "Status" }), _jsx("th", { className: "admin-customers-page__column-heading-a4ddb5d", children: "Timestamp" })] }) }), _jsx("tbody", { className: "admin-customers-page__tbody-6fd71e3", children: transactions.map((tx) => (_jsxs("tr", { className: "admin-customers-page__row-398e8aa", children: [_jsx("td", { className: "admin-customers-page__cell-9bc90a5", children: tx.transaction_id || `TXN-${tx.id * 8921}` }), _jsx("td", { className: "admin-customers-page__cell-cdeb676", children: tx.order_number || `#${tx.order_id}` }), _jsx("td", { className: "admin-customers-page__cell-a8dd517", children: tx.payment_method || "COD" }), _jsxs("td", { className: "admin-customers-page__cell-609dd3c", children: ["\u20B9", tx.amount] }), _jsx("td", { className: "admin-customers-page__cell-4358b3e", children: _jsx(StatusBadge, { status: tx.status, size: "sm" }) }), _jsx("td", { className: "admin-customers-page__cell-acad4ea", children: new Date(tx.created_at).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) })] }, tx.id))) })] }) })) })), activeProfileTab === "addresses" && (_jsx("div", { children: addresses.length === 0 ? (_jsxs("div", { className: "admin-customers-page__section-940df75", children: [_jsx("div", { className: "admin-customers-page__section-54074f1", children: "\uD83D\uDCCD" }), _jsx("h4", { className: "admin-customers-page__heading-3dd0298", children: "No Saved Delivery Addresses" }), _jsx("p", { className: "admin-customers-page__body-text-accc01e", children: "Customer has not added any addresses to their profile." })] })) : (_jsx("div", { className: "admin-customers-page__layout-f905837", children: addresses.map((a) => (_jsxs("div", { className: "admin-customers-page__panel-ff2a8fb", children: [_jsxs("div", { className: "admin-customers-page__layout-de50fb4", children: [_jsxs("span", { className: "admin-customers-page__text-b2adb56", children: [_jsx("span", { children: "\uD83C\uDFF7\uFE0F" }), _jsx("span", { children: a.tag || "Delivery Location" })] }), a.is_default === 1 && (_jsx("span", { className: "admin-customers-page__badge-4d7292b", children: "Primary Default" }))] }), _jsxs("div", { className: "admin-customers-page__section-312d5d4", children: [a.house ? `${a.house}, ` : "", a.street ? `${a.street}, ` : "", a.area ? `${a.area}, ` : "", a.city, " \u2014 ", a.pincode] }), a.phone && (_jsxs("div", { className: "admin-customers-page__section-9037618", children: ["Receiver: ", a.name || "Customer", " (", a.phone, ")"] }))] }, a.id))) })) })), activeProfileTab === "support" && (_jsx("div", { className: "admin-customers-page__section-38d274f", children: supportTickets.length === 0 ? (_jsxs("div", { className: "admin-customers-page__section-940df75", children: [_jsx("div", { className: "admin-customers-page__section-54074f1", children: "\uD83C\uDFA7" }), _jsx("h4", { className: "admin-customers-page__heading-3dd0298", children: "No Support Inquiries" }), _jsx("p", { className: "admin-customers-page__body-text-accc01e", children: "No support tickets or customer complaints reported." })] })) : (supportTickets.map((st) => (_jsxs("div", { className: "admin-customers-page__panel-ff2a8fb", children: [_jsxs("div", { className: "admin-customers-page__layout-30fa009", children: [_jsxs("div", { className: "admin-customers-page__layout-7bbce07", children: [_jsx("span", { className: "admin-customers-page__text-af2b75b", children: st.ticket_number }), _jsx("span", { className: "admin-customers-page__text-080bd2f", children: st.subject })] }), _jsx(StatusBadge, { status: st.status, size: "sm" })] }), _jsx("p", { className: "admin-customers-page__body-text-35c2efe", children: st.message }), st.internal_notes && (_jsxs("div", { className: "admin-customers-page__panel-c1e6117", children: [_jsx("strong", { children: "Admin Note:" }), " ", st.internal_notes] }))] }, st.id)))) })), activeProfileTab === "audit" && (_jsx("div", { className: "admin-customers-page__section-38d274f", children: auditLogs.length === 0 ? (_jsxs("div", { className: "admin-customers-page__section-940df75", children: [_jsx("div", { className: "admin-customers-page__section-54074f1", children: "\uD83D\uDCDC" }), _jsx("h4", { className: "admin-customers-page__heading-3dd0298", children: "No Audit Entries Recorded" }), _jsx("p", { className: "admin-customers-page__body-text-accc01e", children: "No administrative changes or security events logged for this customer." })] })) : (auditLogs.map((log) => (_jsxs("div", { className: "admin-customers-page__panel-9d226a9", children: [_jsxs("div", { className: "admin-customers-page__layout-55745bf", children: [_jsx("span", { className: "admin-customers-page__text-19e5d47", children: log.action }), _jsx("span", { className: "admin-customers-page__text-0f09c48", children: new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) })] }), _jsxs("div", { className: "admin-customers-page__section-704891d", children: ["Admin: ", _jsx("strong", { children: log.admin_name }), " \u00B7 Reason: ", log.reason || "Operational action"] })] }, log.id)))) })), activeProfileTab === "notes" && (_jsxs("div", { className: "admin-customers-page__section-a0417d6", children: [_jsxs("div", { children: [_jsx("h4", { className: "admin-customers-page__heading-05a547d", children: "Internal Administrative Notes" }), _jsx("p", { className: "admin-customers-page__body-text-a541484", children: "Confidential remarks visible only to authorized internal staff and administrators." })] }), _jsx("textarea", { rows: 5, value: internalNotes, onChange: (e) => setInternalNotes(e.target.value), placeholder: "Record customer preferences, verification remarks, or fraud investigation notes...", className: "admin-customers-page__field-33565c8" }), _jsx("button", { type: "button", disabled: isSavingNotes, onClick: handleSaveNotes, className: "admin-customers-page__action-41fe7d9", children: isSavingNotes ? "Saving..." : "Save Internal Note" })] }))] })] }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })), onConfirm: handleConfirmAction, title: confirmDialog.title, message: confirmDialog.message, isDangerous: confirmDialog.isDangerous, requireReason: confirmDialog.requireReason, reasonPlaceholder: "Mandatory operational justification for the audit trail..." })] }));
    }
    // ─────────────────────────────────────────────────────────────
    // RENDER: FULL-WIDTH CUSTOMER DIRECTORY TABLE VIEW
    // ─────────────────────────────────────────────────────────────
    return (_jsxs("div", { className: "admin-customers-page__section-743504f", children: [_jsx("div", { className: "admin-customers-page__layout-af6b2b9", children: _jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Customer Directory & 360 Profiles" }), _jsx("p", { className: "admin-customers-page__body-text-102cbba admin-desc", children: "Registered customer accounts, order histories, account status controls, and data privacy operations." })] }) }), _jsx(FilterBar, { searchQuery: search, onSearchChange: setSearch, searchPlaceholder: "Search customer by name, mobile, or email...", totalCount: total, itemLabel: "customers", hasActiveFilters: search !== "" || statusFilter !== "all", onClearFilters: () => {
                    setSearch("");
                    setStatusFilter("all");
                    setPage(1);
                }, filters: [
                    {
                        key: "status",
                        label: "Account Status",
                        value: statusFilter,
                        onChange: (v) => {
                            setStatusFilter(v);
                            setPage(1);
                        },
                        options: [
                            { label: "All Statuses", value: "all" },
                            { label: "Active", value: "active" },
                            { label: "Suspended", value: "suspended" },
                            { label: "Flagged", value: "flagged" },
                        ],
                    },
                ] }), _jsx(DataTable, { columns: columns, data: customers, keyExtractor: (c) => c.id, loading: loading, currentPage: page, totalPages: Math.ceil(total / limit), totalItems: total, onPageChange: setPage, onRowClick: (c) => openCustomerProfile(c.id, false), mobileCardRender: mobileCardRender, emptyTitle: "No customers found", emptyDescription: "No customer accounts match your search parameters." }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })), onConfirm: handleConfirmAction, title: confirmDialog.title, message: confirmDialog.message, isDangerous: confirmDialog.isDangerous, requireReason: confirmDialog.requireReason, reasonPlaceholder: "Mandatory operational justification for the audit trail..." })] }));
};
