import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
export const SellersPage = ({ initialSellerId, initialStatus, initialTab }) => {
    const { toast } = useToast();
    const [sellers, setSellers] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [page, setPage] = useState(1);
    const limit = 12;
    // Selected Seller for Full Profile View
    const [selectedSellerId, setSelectedSellerId] = useState(initialSellerId || null);
    const [isFullProfileView, setIsFullProfileView] = useState(Boolean(initialSellerId));
    const [sellerDetail, setSellerDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [activeProfileTab, setActiveProfileTab] = useState(initialTab || "kyc");
    // Sensitive Action Confirmation Dialog
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: "",
        message: "",
        actionType: "approve",
        requireReason: false,
        isDangerous: false,
    });
    const fetchSellers = async () => {
        setLoading(true);
        try {
            let queryStatus = statusFilter;
            if (statusFilter === "pending_kyc" || statusFilter === "under_review" || statusFilter === "pending_app") {
                queryStatus = "pending";
            }
            const res = await adminApi.getSellers({
                search,
                status: queryStatus,
                category: categoryFilter,
                page,
                limit,
            });
            if (res) {
                setSellers(res.sellers || []);
                setTotal(res.total || 0);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load sellers");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchSellers();
    }, [search, statusFilter, categoryFilter, page]);
    // Load details if a seller is opened
    const openSellerProfile = async (id) => {
        setSelectedSellerId(id);
        setIsFullProfileView(true);
        setDetailLoading(true);
        try {
            const data = await adminApi.getSeller(id);
            setSellerDetail(data);
        }
        catch (err) {
            toast.error(err.message || "Failed to load seller details");
        }
        finally {
            setDetailLoading(false);
        }
    };
    useEffect(() => {
        if (initialSellerId) {
            openSellerProfile(initialSellerId);
        }
    }, [initialSellerId]);
    // Handle action triggers
    const promptSellerStatusChange = (status) => {
        const isDangerous = ["rejected", "suspended"].includes(status);
        const requireReason = ["rejected", "suspended", "changes_requested"].includes(status);
        let title = `Update Seller Status to ${status.toUpperCase()}`;
        let message = `Are you sure you want to change the operational status of this seller to ${status}?`;
        if (status === "approved" || status === "active") {
            title = status === "active" ? "Reactivate Seller & Store" : "Approve Seller & Store";
            message = "This will reactivate/approve the merchant store and make it available in the central database and customer marketplace.";
        }
        else if (status === "rejected") {
            title = "Reject Seller Application";
            message = "This will reject the seller registration. A clear explanation is required.";
        }
        else if (status === "suspended") {
            title = "Suspend Seller Store";
            message = "This will suspend active store operations. Open orders, customer dispute records, and payout balances will be preserved for fulfillment and reconciliation.";
        }
        setConfirmDialog({
            isOpen: true,
            title,
            message,
            actionType: status,
            targetId: selectedSellerId || undefined,
            requireReason,
            isDangerous,
        });
    };
    const promptDocStatusChange = (docId, status) => {
        const isDangerous = status === "rejected";
        const requireReason = ["rejected", "replacement_requested"].includes(status);
        setConfirmDialog({
            isOpen: true,
            title: `Update Document Status: ${status.replace("_", " ").toUpperCase()}`,
            message: `Set document status to ${status}. ${requireReason ? "Please provide a reason for the merchant." : ""}`,
            actionType: status === "approved" ? "doc_approve" : status === "rejected" ? "doc_reject" : "doc_replacement",
            targetId: selectedSellerId || undefined,
            docId,
            requireReason,
            isDangerous,
        });
    };
    const handleConfirmAction = async (reason) => {
        const { actionType, targetId, docId } = confirmDialog;
        if (!targetId)
            return;
        try {
            if (["approved", "rejected", "changes_requested", "suspended", "active"].includes(actionType)) {
                const res = await adminApi.updateSellerStatus(targetId, actionType, reason);
                toast.success(res.message || "Seller status updated successfully");
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
                await openSellerProfile(targetId);
                fetchSellers();
            }
            else if (docId) {
                let docStatus = "approved";
                if (actionType === "doc_reject")
                    docStatus = "rejected";
                if (actionType === "doc_replacement")
                    docStatus = "replacement_requested";
                const res = await adminApi.updateSellerDocStatus(targetId, docId, docStatus, reason);
                toast.success(res.message || "Document status updated");
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
                await openSellerProfile(targetId);
            }
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    const columns = [
        {
            key: "store_name",
            header: "Store & Owner",
            render: (s) => (_jsxs("div", { children: [_jsx("div", { className: "admin-sellers-page__section-d9598f6", children: s.store_name }), _jsxs("div", { className: "admin-sellers-page__section-ae1b2eb", children: [s.full_name, " \u00B7 ", s.mobile] })] })),
        },
        {
            key: "category",
            header: "Category",
            render: (s) => _jsx("span", { className: "admin-sellers-page__text-7f6a80e", children: s.category || "Grocery" }),
        },
        {
            key: "status",
            header: "Status",
            render: (s) => _jsx(StatusBadge, { status: s.status, size: "sm" }),
        },
        {
            key: "products_count",
            header: "Products",
            render: (s) => _jsx("span", { className: "admin-sellers-page__text-65f2102", children: s.products_count ?? 0 }),
        },
        {
            key: "total_sales",
            header: "Sales GMV",
            render: (s) => (_jsxs("span", { className: "admin-sellers-page__text-69e08ab", children: ["\u20B9", (s.total_sales ?? 0).toLocaleString("en-IN")] })),
        },
        {
            key: "documents",
            header: "KYC Compliance",
            render: (s) => (_jsx("div", { className: "admin-sellers-page__layout-76127c0", children: _jsxs("span", { className: `admin-sellers-page__badge-80bb599 ${(s.approved_docs ?? 0) === (s.total_docs ?? 0) && (s.total_docs ?? 0) > 0
                        ? "admin-sellers-page__text-74c1dc9"
                        : "admin-sellers-page__text-a925473"}`, children: [s.approved_docs ?? 0, "/", s.total_docs ?? 0, " verified"] }) })),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (s) => (_jsx("button", { onClick: (e) => {
                    e.stopPropagation();
                    openSellerProfile(s.id);
                }, className: "admin-sellers-page__action-8f00010", children: "Seller 360 \u2192" })),
        },
    ];
    const mobileCardRender = (s) => (_jsxs("div", { className: "admin-sellers-page__section-3607dd7", children: [_jsxs("div", { className: "admin-sellers-page__layout-c76cfe0", children: [_jsxs("div", { className: "admin-sellers-page__section-5a2da13", children: [_jsx("h4", { className: "admin-sellers-page__heading-ef536d8", children: s.store_name }), _jsxs("div", { className: "admin-sellers-page__section-68f6e72", children: [s.full_name, " \u00B7 ", s.mobile] })] }), _jsx(StatusBadge, { status: s.status, size: "sm" })] }), _jsxs("div", { className: "admin-sellers-page__layout-3abd009", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-ffd9142", children: "Category" }), _jsx("span", { className: "admin-sellers-page__text-893b2b5", children: s.category })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-264c1db", children: "Products" }), _jsx("span", { className: "admin-sellers-page__text-c19717e", children: s.products_count ?? 0 })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-264c1db", children: "Sales" }), _jsxs("span", { className: "admin-sellers-page__text-c19717e", children: ["\u20B9", (s.total_sales ?? 0).toLocaleString("en-IN")] })] })] }), _jsxs("div", { className: "admin-sellers-page__layout-0ff1070", children: [_jsxs("span", { className: "admin-sellers-page__text-c44c4a1", children: ["Docs: ", s.approved_docs ?? 0, "/", s.total_docs ?? 0, " verified"] }), _jsx("button", { onClick: () => openSellerProfile(s.id), className: "admin-sellers-page__action-6fd662b", children: "Seller 360 \u2192" })] })] }));
    // ─────────────────────────────────────────────────────────────
    // RENDER: FULL-WIDTH SELLER 360 COMMAND CENTER VIEW
    // ─────────────────────────────────────────────────────────────
    if (isFullProfileView && sellerDetail?.seller) {
        const s = sellerDetail.seller;
        const docs = sellerDetail.documents || [];
        const products = sellerDetail.products || [];
        const recentOrders = sellerDetail.recentOrders || [];
        const auditLogs = sellerDetail.auditLogs || [];
        return (_jsxs("div", { className: "admin-sellers-page__section-2b01b46 animate-page-fade", children: [_jsxs("div", { className: "admin-sellers-page__layout-29a9cfa", children: [_jsxs("div", { className: "admin-sellers-page__layout-d16557b", children: [_jsxs("button", { type: "button", onClick: () => {
                                        setIsFullProfileView(false);
                                        setSelectedSellerId(null);
                                    }, className: "admin-sellers-page__action-83f0ca2", children: [_jsx("span", { children: "\u2190" }), _jsx("span", { children: "Back to Directory" })] }), _jsx("div", { className: "admin-sellers-page__section-ec88beb" }), _jsxs("div", { children: [_jsx("div", { className: "admin-sellers-page__section-93c7228", children: "Seller 360 Dossier & KYC Verification" }), _jsxs("h1", { className: "admin-sellers-page__heading-8d318c7", children: [s.store_name, " ", _jsxs("span", { className: "admin-sellers-page__text-d1d0211", children: ["#SELLER-", s.id] })] })] })] }), _jsxs("div", { className: "admin-sellers-page__layout-79e9c61", children: [s.status !== "approved" && (_jsx("button", { type: "button", onClick: () => promptSellerStatusChange("approved"), className: "admin-sellers-page__action-8b4caa6", children: "\u2713 Approve Seller & Store" })), s.status !== "changes_requested" && s.status !== "approved" && (_jsx("button", { type: "button", onClick: () => promptSellerStatusChange("changes_requested"), className: "admin-sellers-page__action-91317b7", children: "Request Corrections" })), s.status !== "rejected" && s.status !== "approved" && (_jsx("button", { type: "button", onClick: () => promptSellerStatusChange("rejected"), className: "admin-sellers-page__action-6a6efa7", children: "Reject Application" })), s.status === "approved" && (_jsx("button", { type: "button", onClick: () => promptSellerStatusChange("suspended"), className: "admin-sellers-page__action-d4d09f4", children: "Suspend Store Operations" })), s.status === "suspended" && (_jsx("button", { type: "button", onClick: () => promptSellerStatusChange("active"), className: "admin-sellers-page__action-902568b", children: "Reactivate Store" }))] })] }), s.rejection_reason && (_jsxs("div", { className: "admin-sellers-page__panel-1ee582f", children: [_jsx("div", { className: "admin-sellers-page__section-7bf098f", children: "Administrative Notice / Reason on Record:" }), _jsx("div", { className: "admin-sellers-page__section-023b914", children: s.rejection_reason })] })), _jsxs("div", { className: "admin-sellers-page__layout-da90cc4", children: [_jsxs("div", { className: "admin-sellers-page__panel-2ec2786", children: [_jsxs("div", { className: "admin-sellers-page__layout-1e8ce5a", children: [_jsx("div", { className: "admin-sellers-page__layout-0eee808", children: s.store_name ? s.store_name.charAt(0).toUpperCase() : "S" }), _jsxs("div", { className: "admin-sellers-page__section-5a2da13", children: [_jsxs("div", { className: "admin-sellers-page__layout-8275d69", children: [_jsx("h3", { className: "admin-sellers-page__heading-e316b86", children: s.store_name }), _jsx(StatusBadge, { status: s.status, size: "sm" })] }), _jsxs("div", { className: "admin-sellers-page__section-eddf542", children: [s.full_name, " \u00B7 ", s.mobile] }), _jsx("div", { className: "admin-sellers-page__section-9c31c79", children: s.email || "No email on record" })] })] }), _jsxs("div", { className: "admin-sellers-page__section-c95e339", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-803b428", children: "Store Location" }), _jsxs("span", { className: "admin-sellers-page__text-a92a276", children: [s.address ? `${s.address}, ` : "", s.city, ", ", s.state, " - ", s.pincode] })] }), _jsxs("div", { className: "admin-sellers-page__layout-31702c5", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-803b428", children: "Category" }), _jsx("span", { className: "admin-sellers-page__text-ceab581", children: s.category || "Grocery" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-803b428", children: "Operating Hours" }), _jsxs("span", { className: "admin-sellers-page__text-65f2102", children: [s.open_time, " - ", s.close_time] })] })] })] })] }), _jsxs("div", { className: "admin-sellers-page__layout-008fc3e", children: [_jsxs("div", { className: "admin-sellers-page__layout-5a3a558", children: [_jsx("span", { className: "admin-sellers-page__text-46cd62b", children: "Total Sales GMV" }), _jsxs("div", { className: "admin-sellers-page__section-f61bc49", children: ["\u20B9", (s.total_sales ?? 0).toLocaleString("en-IN")] }), _jsx("span", { className: "admin-sellers-page__text-859f7e9", children: "Gross Fulfilled" })] }), _jsxs("div", { className: "admin-sellers-page__layout-5a3a558", children: [_jsx("span", { className: "admin-sellers-page__text-46cd62b", children: "Active Products" }), _jsx("div", { className: "admin-sellers-page__section-f61bc49", children: s.products_count ?? 0 }), _jsx("span", { className: "admin-sellers-page__text-aca3226", children: "Catalog Listings" })] }), _jsxs("div", { className: "admin-sellers-page__layout-5a3a558", children: [_jsx("span", { className: "admin-sellers-page__text-46cd62b", children: "KYC Compliance" }), _jsxs("div", { className: "admin-sellers-page__section-f61bc49", children: [s.approved_docs ?? 0, "/", s.total_docs ?? 0] }), _jsx("span", { className: "admin-sellers-page__text-06fea4c", children: "Docs Verified" })] }), _jsxs("div", { className: "admin-sellers-page__layout-5a3a558", children: [_jsx("span", { className: "admin-sellers-page__text-46cd62b", children: "Min Order Value" }), _jsxs("div", { className: "admin-sellers-page__section-f61bc49", children: ["\u20B9", s.min_order_amount || 99] }), _jsx("span", { className: "admin-sellers-page__text-c6bbb92", children: "Per checkout" })] })] })] }), _jsxs("div", { className: "admin-sellers-page__panel-d2f0dae", children: [_jsx("div", { className: "admin-sellers-page__layout-c9710ce", children: [
                                { id: "kyc", label: `KYC & Compliance Docs (${docs.length})`, icon: "📑" },
                                { id: "bank", label: "Bank & Tax Identifiers", icon: "🏦" },
                                { id: "products", label: `Catalog & Products (${products.length})`, icon: "📦" },
                                { id: "orders", label: `Recent Orders (${recentOrders.length})`, icon: "🛍️" },
                                { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: "📜" },
                            ].map((tab) => (_jsxs("button", { type: "button", onClick: () => setActiveProfileTab(tab.id), className: `admin-sellers-page__action-b5a6da4 ${activeProfileTab === tab.id
                                    ? "admin-sellers-page__action-ac7fde4"
                                    : "admin-sellers-page__action-24b3da5"}`, children: [_jsx("span", { children: tab.icon }), _jsx("span", { children: tab.label })] }, tab.id))) }), _jsxs("div", { className: "admin-sellers-page__section-1439bd3", children: [activeProfileTab === "kyc" && (_jsxs("div", { className: "admin-sellers-page__section-1d70cdf", children: [_jsxs("div", { className: "admin-sellers-page__layout-946cc28", children: [_jsxs("div", { children: [_jsx("h4", { className: "admin-sellers-page__heading-2a869a5", children: "Merchant KYC Verification Dossier" }), _jsx("p", { className: "admin-sellers-page__body-text-e18fedb", children: "Verify merchant identity, business registration, GSTIN, and banking proofs. Mandatory reason required for rejections." })] }), _jsxs("span", { className: "admin-sellers-page__text-0d94e72", children: [docs.filter((d) => d.status === "approved").length, " of ", docs.length, " Approved"] })] }), docs.length === 0 ? (_jsx("div", { className: "admin-sellers-page__section-67e52b5", children: "No documents uploaded by merchant yet." })) : (_jsx("div", { className: "admin-sellers-page__layout-8eae8c6", children: docs.map((doc) => (_jsxs("div", { className: "admin-sellers-page__panel-000c787", children: [_jsxs("div", { className: "admin-sellers-page__layout-27324ec", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-sellers-page__text-4aa5e43", children: doc.doc_type }), _jsx("span", { className: "admin-sellers-page__text-fd6447b", children: doc.file_name })] }), _jsx(StatusBadge, { status: doc.status, size: "sm" })] }), doc.file_url && (_jsx("div", { className: "admin-sellers-page__layout-5d32835", children: _jsxs("a", { href: doc.file_url, target: "_blank", rel: "noreferrer", className: "admin-sellers-page__link-82a75fb", children: [_jsx("span", { children: "\uD83D\uDD0D" }), " View Document File"] }) })), doc.rejection_reason && (_jsxs("div", { className: "admin-sellers-page__panel-138a1b3", children: [_jsx("strong", { children: "Feedback:" }), " ", doc.rejection_reason] })), _jsxs("div", { className: "admin-sellers-page__layout-d38252e", children: [doc.status !== "approved" && (_jsx("button", { type: "button", onClick: () => promptDocStatusChange(doc.id, "approved"), className: "admin-sellers-page__action-0984ae6", children: "\u2713 Verify Document" })), _jsx("button", { type: "button", onClick: () => promptDocStatusChange(doc.id, "replacement_requested"), className: "admin-sellers-page__action-58e29c0", children: "Request Correction" }), _jsx("button", { type: "button", onClick: () => promptDocStatusChange(doc.id, "rejected"), className: "admin-sellers-page__action-bde65f9", children: "Reject" })] })] }, doc.id))) }))] })), activeProfileTab === "bank" && (_jsx("div", { className: "admin-sellers-page__section-fec8807", children: _jsxs("div", { className: "admin-sellers-page__layout-3ec093a", children: [_jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "Bank Name" }), _jsx("span", { className: "admin-sellers-page__text-3ceb14a", children: s.bank_name || "—" })] }), _jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "Account Number" }), _jsx("span", { className: "admin-sellers-page__text-32bdcb2", children: s.account_number || "—" })] }), _jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "IFSC Code" }), _jsx("span", { className: "admin-sellers-page__text-32bdcb2", children: s.ifsc_code || "—" })] }), _jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "UPI ID" }), _jsx("span", { className: "admin-sellers-page__text-32bdcb2", children: s.upi_id || "—" })] }), _jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "GSTIN" }), _jsx("span", { className: "admin-sellers-page__text-32bdcb2", children: s.gstin || "—" })] }), _jsxs("div", { className: "admin-sellers-page__panel-94b56e4", children: [_jsx("span", { className: "admin-sellers-page__text-a6191ff", children: "PAN Number" }), _jsx("span", { className: "admin-sellers-page__text-32bdcb2", children: s.pan_number || "—" })] })] }) })), activeProfileTab === "products" && (_jsx("div", { children: products.length === 0 ? (_jsx("div", { className: "admin-sellers-page__section-67e52b5", children: "No products cataloged under this store yet." })) : (_jsx("div", { className: "admin-sellers-page__section-cf4c82b", children: _jsxs("table", { className: "admin-sellers-page__table-b5c0992", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-sellers-page__row-25aebf2", children: [_jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Product Name" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Price" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Stock Quantity" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Category" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Listing Status" })] }) }), _jsx("tbody", { className: "admin-sellers-page__tbody-6c26c58", children: products.map((p) => (_jsxs("tr", { className: "admin-sellers-page__row-2fb32c5", children: [_jsx("td", { className: "admin-sellers-page__cell-0efbc3f", children: p.name }), _jsxs("td", { className: "admin-sellers-page__cell-88b78bd", children: ["\u20B9", p.price] }), _jsx("td", { className: "admin-sellers-page__cell-72d5175", children: p.stock }), _jsx("td", { className: "admin-sellers-page__cell-39e5bbb", children: p.category }), _jsx("td", { className: "admin-sellers-page__cell-031a162", children: _jsx(StatusBadge, { status: p.status || "published", size: "sm" }) })] }, p.id))) })] }) })) })), activeProfileTab === "orders" && (_jsx("div", { children: recentOrders.length === 0 ? (_jsx("div", { className: "admin-sellers-page__section-67e52b5", children: "No orders fulfilled by this merchant yet." })) : (_jsx("div", { className: "admin-sellers-page__section-cf4c82b", children: _jsxs("table", { className: "admin-sellers-page__table-b5c0992", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-sellers-page__row-25aebf2", children: [_jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Order Number" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Date" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Total Amount" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Payment" }), _jsx("th", { className: "admin-sellers-page__column-heading-51efba3", children: "Status" })] }) }), _jsx("tbody", { className: "admin-sellers-page__tbody-6c26c58", children: recentOrders.map((o) => (_jsxs("tr", { className: "admin-sellers-page__row-2fb32c5", children: [_jsx("td", { className: "admin-sellers-page__cell-88b78bd", children: o.order_number }), _jsx("td", { className: "admin-sellers-page__cell-39e5bbb", children: new Date(o.created_at).toLocaleString() }), _jsxs("td", { className: "admin-sellers-page__cell-0efbc3f", children: ["\u20B9", o.total] }), _jsxs("td", { className: "admin-sellers-page__cell-5a9f424", children: [o.payment_method, " \u00B7 ", o.payment_status] }), _jsx("td", { className: "admin-sellers-page__cell-031a162", children: _jsx(StatusBadge, { status: o.order_status, size: "sm" }) })] }, o.id))) })] }) })) })), activeProfileTab === "audit" && (_jsx("div", { className: "admin-sellers-page__section-5dce499", children: auditLogs.length === 0 ? (_jsx("div", { className: "admin-sellers-page__section-67e52b5", children: "No administrative audit records logged for this seller." })) : (auditLogs.map((log) => (_jsxs("div", { className: "admin-sellers-page__panel-6d7724b", children: [_jsxs("div", { className: "admin-sellers-page__layout-27324ec", children: [_jsx("span", { className: "admin-sellers-page__text-ceab581", children: log.action }), _jsx("span", { className: "admin-sellers-page__text-a1cd645", children: new Date(log.created_at).toLocaleString() })] }), _jsxs("div", { className: "admin-sellers-page__section-d934619", children: ["Admin: ", _jsx("strong", { children: log.admin_name }), " \u00B7 Reason: ", log.reason || "Operational review"] })] }, log.id)))) }))] })] }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, title: confirmDialog.title, message: confirmDialog.message, isDangerous: confirmDialog.isDangerous, requireReason: confirmDialog.requireReason, onConfirm: handleConfirmAction, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })) })] }));
    }
    // ─────────────────────────────────────────────────────────────
    // RENDER: FULL-WIDTH SELLERS DIRECTORY TABLE VIEW
    // ─────────────────────────────────────────────────────────────
    return (_jsxs("div", { className: "admin-sellers-page__section-2b01b46", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Seller Management & KYC Verification" }), _jsx("p", { className: "admin-sellers-page__body-text-db06b14 admin-desc", children: "Merchant store approvals, compliance verification, GSTIN checks, and operational controls." })] }), _jsx(FilterBar, { searchQuery: search, onSearchChange: setSearch, searchPlaceholder: "Search by store, owner name, phone, or email...", totalCount: total, itemLabel: "merchants", hasActiveFilters: search !== "" || statusFilter !== "all" || categoryFilter !== "all", onClearFilters: () => {
                    setSearch("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                    setPage(1);
                }, filters: [
                    {
                        key: "status",
                        label: "Status",
                        value: statusFilter,
                        onChange: (val) => {
                            setStatusFilter(val);
                            setPage(1);
                        },
                        options: [
                            { label: "All Statuses", value: "all" },
                            { label: "Pending KYC / Verification", value: "pending_kyc" },
                            { label: "Pending Approvals", value: "pending" },
                            { label: "Under Review", value: "under_review" },
                            { label: "Approved Sellers", value: "approved" },
                            { label: "Changes Requested", value: "changes_requested" },
                            { label: "Rejected Applications", value: "rejected" },
                            { label: "Suspended Sellers", value: "suspended" },
                        ],
                    },
                    {
                        key: "category",
                        label: "Category",
                        value: categoryFilter,
                        onChange: (val) => {
                            setCategoryFilter(val);
                            setPage(1);
                        },
                        options: [
                            { label: "All Categories", value: "all" },
                            { label: "Grocery & Staples", value: "Grocery" },
                            { label: "Snacks & Packaged Food", value: "Snacks & Packaged Food" },
                            { label: "Pharmacy & Wellness", value: "Pharmacy" },
                            { label: "Dairy & Bakery", value: "Dairy & Bakery" },
                        ],
                    },
                ] }), _jsx(DataTable, { columns: columns, data: sellers, keyExtractor: (s) => s.id, loading: loading, currentPage: page, totalPages: Math.ceil(total / limit), totalItems: total, onPageChange: setPage, onRowClick: (s) => openSellerProfile(s.id), mobileCardRender: mobileCardRender, emptyTitle: "No merchants found", emptyDescription: "No registered sellers match the current filters or query." }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, title: confirmDialog.title, message: confirmDialog.message, isDangerous: confirmDialog.isDangerous, requireReason: confirmDialog.requireReason, onConfirm: handleConfirmAction, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })) })] }));
};
