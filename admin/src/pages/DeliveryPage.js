import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
export const DeliveryPage = ({ initialTab }) => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState(() => {
        if (["zones", "partners", "kyc", "assignments", "payouts"].includes(initialTab || "")) {
            return initialTab;
        }
        return "partners";
    });
    // Delivery Zones State
    const [zones, setZones] = useState([]);
    const [loadingZones, setLoadingZones] = useState(true);
    const [zoneSearch, setZoneSearch] = useState("");
    const [selectedZone, setSelectedZone] = useState(null);
    const [zoneModalOpen, setZoneModalOpen] = useState(false);
    // Delivery Partners State
    const [partners, setPartners] = useState([]);
    const [loadingPartners, setLoadingPartners] = useState(true);
    const [partnerSearch, setPartnerSearch] = useState("");
    const [selectedPartner, setSelectedPartner] = useState(null);
    const [partnerModalOpen, setPartnerModalOpen] = useState(false);
    // Active Assignments State
    const [assignments, setAssignments] = useState([]);
    const [loadingAssignments, setLoadingAssignments] = useState(true);
    // Rider KYC Queue State
    const [kycRejectModalOpen, setKycRejectModalOpen] = useState(false);
    const [rejectingRiderId, setRejectingRiderId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [processingKycId, setProcessingKycId] = useState(null);
    // Detailed Rider View Drawer
    const [riderDrawerOpen, setRiderDrawerOpen] = useState(false);
    const [riderDetails, setRiderDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);
    // Dispatch & Proximity Assignment Modal
    const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
    const [dispatchOrder, setDispatchOrder] = useState(null);
    const [availableCandidates, setAvailableCandidates] = useState([]);
    const [loadingCandidates, setLoadingCandidates] = useState(false);
    const [assigningRiderId, setAssigningRiderId] = useState(null);
    // Rider Payouts State
    const [payouts, setPayouts] = useState([]);
    const [loadingPayouts, setLoadingPayouts] = useState(true);
    const [payoutActionModalOpen, setPayoutActionModalOpen] = useState(false);
    const [selectedPayout, setSelectedPayout] = useState(null);
    const [payoutTxRef, setPayoutTxRef] = useState("");
    const [payoutRejectReason, setPayoutRejectReason] = useState("");
    // Zone Form State
    const [zoneForm, setZoneForm] = useState({
        name: "",
        pincode: "476001",
        area: "",
        city: "Morena",
        state: "Madhya Pradesh",
        delivery_fee: 20,
        min_order: 99,
        estimated_time: "15-30 mins",
        is_active: 1,
    });
    // Partner Form State
    const [partnerForm, setPartnerForm] = useState({
        name: "",
        phone: "",
        vehicle_type: "bike",
        vehicle_number: "",
        status: "active",
    });
    // Confirm delete dialog
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: "",
        message: "",
    });
    const fetchZones = async () => {
        setLoadingZones(true);
        try {
            const res = await adminApi.getDeliveryZones();
            if (res && res.zones) {
                setZones(res.zones);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load delivery zones");
        }
        finally {
            setLoadingZones(false);
        }
    };
    const fetchPartners = async () => {
        setLoadingPartners(true);
        try {
            const res = await adminApi.getDeliveryPartners();
            if (res && (res.riders || res.partners)) {
                setPartners(res.riders || res.partners);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load delivery partners");
        }
        finally {
            setLoadingPartners(false);
        }
    };
    const fetchAssignments = async () => {
        setLoadingAssignments(true);
        try {
            const res = await adminApi.getDeliveryAssignments();
            if (res && res.activeDeliveries) {
                setAssignments(res.activeDeliveries);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load active assignments");
        }
        finally {
            setLoadingAssignments(false);
        }
    };
    const fetchPayouts = async () => {
        setLoadingPayouts(true);
        try {
            const res = await adminApi.getRiderPayouts();
            if (res && res.payouts) {
                setPayouts(res.payouts);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load rider payouts");
        }
        finally {
            setLoadingPayouts(false);
        }
    };
    useEffect(() => {
        fetchZones();
        fetchPartners();
        fetchAssignments();
        fetchPayouts();
    }, []);
    // Zone Handlers
    const handleOpenCreateZone = () => {
        setSelectedZone(null);
        setZoneForm({
            name: "",
            pincode: "476001",
            area: "",
            city: "Morena",
            state: "Madhya Pradesh",
            delivery_fee: 20,
            min_order: 99,
            estimated_time: "15-30 mins",
            is_active: 1,
        });
        setZoneModalOpen(true);
    };
    const handleOpenEditZone = (z) => {
        setSelectedZone(z);
        setZoneForm({
            name: z.name,
            pincode: z.pincode,
            area: z.area,
            city: z.city,
            state: z.state,
            delivery_fee: z.delivery_fee,
            min_order: z.min_order,
            estimated_time: z.estimated_time,
            is_active: z.is_active,
        });
        setZoneModalOpen(true);
    };
    const handleSaveZone = async (e) => {
        e.preventDefault();
        if (!zoneForm.name.trim() || !zoneForm.area.trim())
            return;
        try {
            if (selectedZone) {
                await adminApi.updateDeliveryZone(selectedZone.id, zoneForm);
                toast.success(`Delivery zone "${zoneForm.name}" updated`);
            }
            else {
                await adminApi.createDeliveryZone(zoneForm);
                toast.success(`Delivery zone "${zoneForm.name}" configured`);
            }
            setZoneModalOpen(false);
            fetchZones();
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    const handlePromptDeleteZone = (z) => {
        setConfirmDialog({
            isOpen: true,
            title: `Delete Zone "${z.name}"`,
            message: `Are you sure you want to remove delivery coverage for ${z.name} (${z.pincode})?`,
            zoneId: z.id,
        });
    };
    const handleConfirmDeleteZone = async () => {
        if (!confirmDialog.zoneId)
            return;
        try {
            await adminApi.deleteDeliveryZone(confirmDialog.zoneId);
            toast.success("Delivery zone removed");
            setConfirmDialog({ isOpen: false, title: "", message: "" });
            fetchZones();
        }
        catch (err) {
            toast.error(err.message || "Failed to remove zone");
        }
    };
    // Partner Handlers
    const handleOpenCreatePartner = () => {
        setSelectedPartner(null);
        setPartnerForm({
            name: "",
            phone: "",
            vehicle_type: "bike",
            vehicle_number: "",
            status: "active",
        });
        setPartnerModalOpen(true);
    };
    const handleOpenEditPartner = (p) => {
        setSelectedPartner(p);
        setPartnerForm({
            name: p.name,
            phone: p.phone,
            vehicle_type: p.vehicle_type,
            vehicle_number: p.vehicle_number || "",
            status: p.status,
        });
        setPartnerModalOpen(true);
    };
    const handleSavePartner = async (e) => {
        e.preventDefault();
        if (!partnerForm.name.trim() || !partnerForm.phone.trim())
            return;
        try {
            if (selectedPartner) {
                await adminApi.updateDeliveryPartner(selectedPartner.id, partnerForm);
                toast.success(`Delivery partner "${partnerForm.name}" updated`);
            }
            else {
                await adminApi.createDeliveryPartner(partnerForm);
                toast.success(`Delivery partner "${partnerForm.name}" enrolled`);
            }
            setPartnerModalOpen(false);
            fetchPartners();
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    // Rider KYC Approval / Rejection Handlers
    const handleApproveKyc = async (riderId, riderName) => {
        setProcessingKycId(riderId);
        try {
            const res = await adminApi.updateRiderKyc(riderId, "approve");
            if (res && res.success) {
                toast.success(`KYC Approved for ${riderName}! Rider can now accept deliveries.`);
                fetchPartners();
                if (selectedPartner?.id === riderId) {
                    handleViewRiderDetails(riderId);
                }
            }
            else {
                toast.error(res?.error || "Failed to approve KYC");
            }
        }
        catch (err) {
            toast.error(err.message || "KYC approval failed");
        }
        finally {
            setProcessingKycId(null);
        }
    };
    const handleOpenRejectKycModal = (riderId) => {
        setRejectingRiderId(riderId);
        setRejectionReason("");
        setKycRejectModalOpen(true);
    };
    const handleConfirmRejectKyc = async (e) => {
        e.preventDefault();
        if (!rejectingRiderId || !rejectionReason.trim())
            return;
        try {
            const res = await adminApi.updateRiderKyc(rejectingRiderId, "reject", rejectionReason.trim());
            if (res && res.success) {
                toast.success("Rider KYC marked as rejected. Rider notified to resubmit.");
                setKycRejectModalOpen(false);
                fetchPartners();
            }
            else {
                toast.error(res?.error || "Rejection failed");
            }
        }
        catch (err) {
            toast.error(err.message || "Error rejecting KYC");
        }
    };
    // View Rider Drawer Details
    const handleViewRiderDetails = async (riderId) => {
        setRiderDrawerOpen(true);
        setLoadingDetails(true);
        try {
            const res = await adminApi.getRiderDetails(riderId);
            if (res && (res.rider || res.success)) {
                setRiderDetails(res);
            }
        }
        catch (err) {
            toast.error("Failed to load rider details.");
        }
        finally {
            setLoadingDetails(false);
        }
    };
    // Toggle Suspend / Activate
    const handleToggleSuspendRider = async (riderId, currentStatus) => {
        const targetStatus = currentStatus === "suspended" ? "active" : "suspended";
        try {
            await adminApi.updateRiderStatus(riderId, targetStatus);
            toast.success(`Rider status set to ${targetStatus}`);
            fetchPartners();
            if (riderDrawerOpen)
                handleViewRiderDetails(riderId);
        }
        catch (err) {
            toast.error("Failed to change rider status");
        }
    };
    // Open Proximity Dispatch Modal
    const handleOpenDispatchModal = async (order) => {
        setDispatchOrder(order);
        setDispatchModalOpen(true);
        setLoadingCandidates(true);
        try {
            const res = await adminApi.getAvailableRidersForOrder(order.id);
            if (res && res.availableRiders) {
                setAvailableCandidates(res.availableRiders);
            }
        }
        catch (err) {
            toast.error("Failed to fetch available riders.");
        }
        finally {
            setLoadingCandidates(false);
        }
    };
    // Assign Order To Selected Candidate
    const handleConfirmAssign = async (riderId, riderName) => {
        if (!dispatchOrder)
            return;
        setAssigningRiderId(riderId);
        try {
            const res = await adminApi.assignOrderToRider(dispatchOrder.id, riderId, "Admin manual dispatch");
            if (res && res.success) {
                toast.success(`Order assigned to ${riderName}! OTP: ${res.deliveryOtp}`);
                setDispatchModalOpen(false);
                fetchAssignments();
                fetchPartners();
            }
            else {
                toast.error(res?.error || "Assignment failed");
            }
        }
        catch (err) {
            toast.error(err.message || "Assignment failed");
        }
        finally {
            setAssigningRiderId(null);
        }
    };
    // Process Payout Handlers
    const handleOpenPayoutModal = (payout) => {
        setSelectedPayout(payout);
        setPayoutTxRef(`IMPS-${Date.now().toString().slice(-8)}`);
        setPayoutRejectReason("");
        setPayoutActionModalOpen(true);
    };
    const handleConfirmPayoutAction = async (action) => {
        if (!selectedPayout)
            return;
        try {
            const res = await adminApi.processRiderPayout(selectedPayout.id, action, payoutTxRef, action === "reject" ? payoutRejectReason : undefined);
            if (res && res.success) {
                toast.success(res.message);
                setPayoutActionModalOpen(false);
                fetchPayouts();
            }
            else {
                toast.error(res?.error || "Payout processing failed");
            }
        }
        catch (err) {
            toast.error(err.message || "Payout action error");
        }
    };
    // Filtered lists
    const filteredZones = zones.filter((z) => z.name.toLowerCase().includes(zoneSearch.toLowerCase()) ||
        z.area.toLowerCase().includes(zoneSearch.toLowerCase()) ||
        z.pincode.includes(zoneSearch));
    const filteredPartners = partners.filter((p) => p.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        p.phone.includes(partnerSearch) ||
        (p.vehicle_number || "").toLowerCase().includes(partnerSearch.toLowerCase()));
    const pendingKycRiders = partners.filter((p) => p.kyc_status === "under_review" || p.kyc_status === "pending");
    // Table Columns
    const zoneColumns = [
        {
            key: "name",
            header: "Zone & Locality",
            render: (z) => (_jsxs("div", { children: [_jsx("div", { className: "admin-delivery-page__section-57ab311", children: z.name }), _jsxs("div", { className: "admin-delivery-page__section-fc187a7", children: [z.area, ", ", z.city, " \u2014 ", _jsx("span", { className: "admin-delivery-page__text-020e8c4", children: z.pincode })] })] })),
        },
        {
            key: "delivery_fee",
            header: "Delivery Fee",
            render: (z) => _jsxs("span", { className: "admin-delivery-page__text-f94606c", children: ["\u20B9", z.delivery_fee] }),
        },
        {
            key: "min_order",
            header: "Min Order",
            render: (z) => _jsxs("span", { className: "admin-delivery-page__text-3e3495e", children: ["\u20B9", z.min_order] }),
        },
        {
            key: "estimated_time",
            header: "ETA SLA",
            render: (z) => (_jsxs("span", { className: "admin-delivery-page__badge-67a6bfd", children: ["\u23F1\uFE0F ", z.estimated_time] })),
        },
        {
            key: "is_active",
            header: "Status",
            render: (z) => _jsx(StatusBadge, { status: z.is_active ? "active" : "inactive", size: "sm" }),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (z) => (_jsxs("div", { className: "admin-delivery-page__layout-c782862", children: [_jsx("button", { onClick: () => handleOpenEditZone(z), className: "admin-delivery-page__action-bfa25e8", children: "Edit" }), _jsx("button", { onClick: () => handlePromptDeleteZone(z), className: "admin-delivery-page__action-4d2c03e", children: "Delete" })] })),
        },
    ];
    const partnerColumns = [
        {
            key: "name",
            header: "Rider Name & Phone",
            render: (p) => (_jsxs("div", { className: "admin-delivery-page__layout-0e64940", children: [_jsxs("div", { className: "admin-delivery-page__section-bb2940b", children: [_jsx("div", { className: "admin-delivery-page__badge-dc42915", children: p.name ? p.name.charAt(0).toUpperCase() : "R" }), _jsx("span", { className: `admin-delivery-page__badge-04d8846 ${p.is_online ? "admin-delivery-page__text-9aac203" : "admin-delivery-page__text-649f3ea"}` })] }), _jsxs("div", { children: [_jsxs("div", { className: "admin-delivery-page__layout-ac14697", children: [_jsx("span", { children: p.name }), p.kyc_status === "approved" && _jsx("span", { title: "KYC Approved", className: "admin-delivery-page__text-c1642f8", children: "\u2713" })] }), _jsx("div", { className: "admin-delivery-page__section-cf820f4", children: p.phone })] })] })),
        },
        {
            key: "vehicle_type",
            header: "Vehicle & Index",
            render: (p) => (_jsxs("div", { children: [_jsx("span", { className: "admin-delivery-page__text-bb9fd1f", children: p.vehicle_type }), p.vehicle_number && (_jsx("div", { className: "admin-delivery-page__section-806da7f", children: p.vehicle_number })), p.h3_index && (_jsxs("div", { className: "admin-delivery-page__section-2575e52", children: ["H3: ", p.h3_index.slice(0, 10), "\u2026"] }))] })),
        },
        {
            key: "kyc_status",
            header: "KYC Status",
            render: (p) => (_jsx("span", { className: `admin-delivery-page__badge-20b2c96 ${p.kyc_status === "approved"
                    ? "admin-delivery-page__text-1808070"
                    : p.kyc_status === "rejected"
                        ? "admin-delivery-page__text-bdb378d"
                        : "admin-delivery-page__text-4f01540"}`, children: p.kyc_status || "pending" })),
        },
        {
            key: "active_orders_count",
            header: "Trips & Rating",
            render: (p) => (_jsxs("div", { children: [_jsxs("span", { className: "admin-delivery-page__text-179633a", children: ["\u2605 ", (p.rating || 4.9).toFixed(2)] }), _jsxs("div", { className: "admin-delivery-page__section-9b2b749", children: [p.active_orders_count || 0, " active / ", p.completed_orders_count || 0, " done"] })] })),
        },
        {
            key: "wallet_balance",
            header: "Wallet Balance",
            render: (p) => (_jsxs("span", { className: "admin-delivery-page__text-179633a", children: ["\u20B9", p.wallet_balance || 0] })),
        },
        {
            key: "status",
            header: "Account State",
            render: (p) => _jsx(StatusBadge, { status: p.status, size: "sm" }),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (p) => (_jsxs("div", { className: "admin-delivery-page__layout-c782862", children: [_jsx("button", { onClick: () => handleViewRiderDetails(p.id), className: "admin-delivery-page__action-bfa25e8", children: "Review Docs \u2192" }), _jsx("button", { onClick: () => handleToggleSuspendRider(p.id, p.status), className: `admin-delivery-page__action-ca7b0de ${p.status === "suspended"
                            ? "admin-delivery-page__action-acc0b91"
                            : "admin-delivery-page__action-76607a7"}`, children: p.status === "suspended" ? "Unsuspend" : "Suspend" })] })),
        },
    ];
    const onlineCount = partners.filter((p) => p.is_online).length;
    return (_jsxs("div", { className: "admin-delivery-page__section-74cc372", children: [_jsxs("div", { className: "admin-delivery-page__layout-f81e2c6", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Delivery Fleet Operations & Partner Management" }), _jsx("p", { className: "admin-delivery-page__body-text-eac8861 admin-desc", children: "Uber H3 location index matching, rider KYC verifications, manual and automatic order dispatches, and daily payouts." })] }), _jsxs("div", { className: "admin-delivery-page__layout-412a848", children: [activeTab === "zones" && (_jsx("button", { onClick: handleOpenCreateZone, className: "admin-delivery-page__action-0d5324e admin-btn-action", children: "+ Add Delivery Zone" })), activeTab === "partners" && (_jsx("button", { onClick: handleOpenCreatePartner, className: "admin-delivery-page__action-0d5324e admin-btn-action", children: "+ Enrol Partner Directly" }))] })] }), _jsxs("div", { className: "admin-delivery-page__layout-9958827", children: [_jsxs("div", { className: "admin-delivery-page__section-62b1ccf admin-card", children: [_jsx("span", { className: "admin-delivery-page__text-b9f7be8", children: "Total Fleet" }), _jsx("div", { className: "admin-delivery-page__section-6b3516c", children: partners.length }), _jsxs("span", { className: "admin-delivery-page__text-46d635f", children: [onlineCount, " Online Now"] })] }), _jsxs("div", { className: "admin-delivery-page__section-62b1ccf admin-card", children: [_jsx("span", { className: "admin-delivery-page__text-b9f7be8", children: "Pending KYC" }), _jsx("div", { className: "admin-delivery-page__section-ddcc6ab", children: pendingKycRiders.length }), _jsx("span", { className: "admin-delivery-page__text-d89b252", children: "Awaiting Review" })] }), _jsxs("div", { className: "admin-delivery-page__section-62b1ccf admin-card", children: [_jsx("span", { className: "admin-delivery-page__text-b9f7be8", children: "Live Deliveries" }), _jsx("div", { className: "admin-delivery-page__section-52b71f8", children: assignments.length }), _jsx("span", { className: "admin-delivery-page__text-e74acda", children: "In Transit / Ready" })] }), _jsxs("div", { className: "admin-delivery-page__section-62b1ccf admin-card", children: [_jsx("span", { className: "admin-delivery-page__text-b9f7be8", children: "Pending Payouts" }), _jsx("div", { className: "admin-delivery-page__section-7b0a563", children: payouts.filter((p) => p.status === "pending").length }), _jsx("span", { className: "admin-delivery-page__text-d89b252", children: "Withdrawal Requests" })] }), _jsxs("div", { className: "admin-delivery-page__section-62b1ccf admin-card", children: [_jsx("span", { className: "admin-delivery-page__text-b9f7be8", children: "Service Zones" }), _jsx("div", { className: "admin-delivery-page__section-6b3516c", children: zones.length }), _jsx("span", { className: "admin-delivery-page__text-4912d06", children: "Morena Hubs" })] })] }), _jsx("div", { className: "admin-delivery-page__layout-7cf2fee", children: [
                    { id: "partners", label: `Delivery Fleet (${partners.length})`, icon: "🛵" },
                    { id: "kyc", label: `KYC Approvals (${pendingKycRiders.length})`, icon: "📋" },
                    { id: "assignments", label: `Live Dispatches (${assignments.length})`, icon: "📦" },
                    { id: "payouts", label: `Rider Payouts (${payouts.length})`, icon: "💳" },
                    { id: "zones", label: `Service Zones (${zones.length})`, icon: "🗺️" },
                ].map((tab) => (_jsxs("button", { type: "button", onClick: () => setActiveTab(tab.id), className: `admin-delivery-page__action-737e1a3 ${activeTab === tab.id
                        ? "admin-delivery-page__action-5221f8b"
                        : "admin-delivery-page__action-dc56410"}`, children: [_jsx("span", { children: tab.icon }), _jsx("span", { children: tab.label })] }, tab.id))) }), activeTab === "partners" && (_jsxs("div", { className: "admin-delivery-page__section-5539ba3", children: [_jsx(FilterBar, { searchQuery: partnerSearch, onSearchChange: setPartnerSearch, searchPlaceholder: "Search fleet partners by name, mobile, vehicle number...", totalCount: filteredPartners.length, itemLabel: "riders", hasActiveFilters: partnerSearch !== "", onClearFilters: () => setPartnerSearch("") }), _jsx(DataTable, { columns: partnerColumns, data: filteredPartners, keyExtractor: (p) => p.id, loading: loadingPartners, currentPage: 1, totalPages: 1, totalItems: filteredPartners.length, onPageChange: () => { }, emptyTitle: "No delivery partners registered", emptyDescription: "Enrol local delivery partners and riders to handle fast hyperlocal fulfillment." })] })), activeTab === "kyc" && (_jsx("div", { className: "admin-delivery-page__section-5539ba3", children: pendingKycRiders.length === 0 ? (_jsxs("div", { className: "admin-delivery-page__section-3fff139 admin-card", children: [_jsx("div", { className: "admin-delivery-page__section-ba8f088", children: "\uD83C\uDF89" }), _jsx("h4", { className: "admin-delivery-page__heading-5bca96f", children: "All Rider KYCs Processed!" }), _jsx("p", { className: "admin-delivery-page__body-text-377ca18", children: "There are no pending documents waiting for admin review right now." })] })) : (_jsx("div", { className: "admin-delivery-page__layout-f087d66", children: pendingKycRiders.map((rider) => (_jsxs("div", { className: "admin-delivery-page__section-f97b21f admin-card", children: [_jsxs("div", { className: "admin-delivery-page__layout-b3eb810", children: [_jsxs("div", { children: [_jsx("h4", { className: "admin-delivery-page__heading-f1f0d74", children: rider.name }), _jsxs("p", { className: "admin-delivery-page__body-text-f1615c5", children: ["+91 ", rider.phone] })] }), _jsx("span", { className: "admin-delivery-page__badge-86e0a61", children: rider.kyc_status })] }), _jsxs("div", { className: "admin-delivery-page__panel-27a19ff", children: [_jsxs("p", { children: ["Vehicle: ", _jsxs("strong", { children: [rider.vehicle_type?.toUpperCase(), " (", rider.vehicle_number || "Not given", ")"] })] }), _jsxs("p", { children: ["Driving Licence: ", _jsx("strong", { children: rider.driving_license_number || "Not provided" })] }), _jsxs("p", { children: ["Payout Method: ", _jsx("strong", { children: rider.upi_id || rider.bank_account_number || "Not provided" })] })] }), _jsxs("div", { className: "admin-delivery-page__layout-f055bfa", children: [_jsx("button", { onClick: () => handleViewRiderDetails(rider.id), className: "admin-delivery-page__action-fc1fae2", children: "View Uploads" }), _jsx("button", { onClick: () => handleApproveKyc(rider.id, rider.name), disabled: processingKycId === rider.id, className: "admin-delivery-page__action-9766e74", children: processingKycId === rider.id ? "Approving..." : "Approve ✓" }), _jsx("button", { onClick: () => handleOpenRejectKycModal(rider.id), className: "admin-delivery-page__action-0985520", children: "Reject \u2715" })] })] }, rider.id))) })) })), activeTab === "assignments" && (_jsx("div", { className: "admin-delivery-page__section-5539ba3", children: _jsx("div", { className: "admin-delivery-page__section-51e4878 admin-card", children: loadingAssignments ? (_jsx("div", { className: "admin-delivery-page__section-a8574b2", children: "Loading active dispatches..." })) : assignments.length === 0 ? (_jsxs("div", { className: "admin-delivery-page__section-3fff139", children: [_jsx("div", { className: "admin-delivery-page__section-ba8f088", children: "\uD83D\uDEF5" }), _jsx("h4", { className: "admin-delivery-page__heading-56f8715", children: "No Active Dispatches" }), _jsx("p", { className: "admin-delivery-page__body-text-78eb530", children: "All orders fulfilled or no orders in transit." })] })) : (_jsx("div", { className: "admin-delivery-page__section-fad1f42", children: _jsxs("table", { className: "admin-delivery-page__table-dfefcc1", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-delivery-page__row-884bb00", children: [_jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Order ID" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Merchant" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Customer & Phone" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Assigned Rider" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Delivery OTP" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Status" }), _jsx("th", { className: "admin-delivery-page__column-heading-2b6b213", children: "Dispatch Action" })] }) }), _jsx("tbody", { className: "admin-delivery-page__tbody-03931f2", children: assignments.map((ord) => (_jsxs("tr", { className: "admin-delivery-page__row-ad46417", children: [_jsx("td", { className: "admin-delivery-page__cell-4993d37", children: ord.order_number || `#${ord.id}` }), _jsx("td", { className: "admin-delivery-page__cell-0b1e6f4", children: ord.shop_name }), _jsxs("td", { className: "admin-delivery-page__cell-a83d97f", children: [_jsx("div", { className: "admin-delivery-page__section-b63981e", children: ord.customer_name || "Customer" }), _jsx("div", { className: "admin-delivery-page__section-4c08efa", children: ord.customer_phone || "—" })] }), _jsx("td", { className: "admin-delivery-page__cell-a83d97f", children: ord.rider_name ? (_jsxs("div", { children: [_jsx("div", { className: "admin-delivery-page__section-b63981e", children: ord.rider_name }), _jsx("div", { className: "admin-delivery-page__section-4c08efa", children: ord.rider_phone })] })) : (_jsx("span", { className: "admin-delivery-page__text-8455b9f", children: "Unassigned" })) }), _jsx("td", { className: "admin-delivery-page__cell-4ebaf5a", children: ord.delivery_otp || "—" }), _jsx("td", { className: "admin-delivery-page__cell-a83d97f", children: _jsx(StatusBadge, { status: ord.delivery_status || ord.order_status, size: "sm" }) }), _jsx("td", { className: "admin-delivery-page__cell-63c6f5d", children: _jsx("button", { onClick: () => handleOpenDispatchModal(ord), className: "admin-delivery-page__action-11b3fde", children: ord.rider_name ? "Reassign →" : "Assign Rider →" }) })] }, ord.id))) })] }) })) }) })), activeTab === "payouts" && (_jsx("div", { className: "admin-delivery-page__section-5539ba3", children: _jsx("div", { className: "admin-delivery-page__section-51e4878 admin-card", children: loadingPayouts ? (_jsx("div", { className: "admin-delivery-page__section-a8574b2", children: "Loading payout records..." })) : payouts.length === 0 ? (_jsxs("div", { className: "admin-delivery-page__section-3fff139", children: [_jsx("h4", { className: "admin-delivery-page__heading-56f8715", children: "No Payout Requests" }), _jsx("p", { className: "admin-delivery-page__body-text-78eb530", children: "No withdrawals requested by riders yet." })] })) : (_jsx("div", { className: "admin-delivery-page__section-fad1f42", children: _jsxs("table", { className: "admin-delivery-page__table-dfefcc1", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-delivery-page__row-884bb00", children: [_jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Payout Reference" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Rider Details" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Amount" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Method & Account Snapshot" }), _jsx("th", { className: "admin-delivery-page__column-heading-63fc2f7", children: "Status" }), _jsx("th", { className: "admin-delivery-page__column-heading-2b6b213", children: "Actions" })] }) }), _jsx("tbody", { className: "admin-delivery-page__tbody-03931f2", children: payouts.map((p) => (_jsxs("tr", { className: "admin-delivery-page__row-ad46417", children: [_jsx("td", { className: "admin-delivery-page__cell-3de0a4a", children: p.payout_number }), _jsxs("td", { className: "admin-delivery-page__cell-a83d97f", children: [_jsx("div", { className: "admin-delivery-page__section-b63981e", children: p.rider_name }), _jsx("div", { className: "admin-delivery-page__section-4c08efa", children: p.rider_phone })] }), _jsxs("td", { className: "admin-delivery-page__cell-7e5c9a3", children: ["\u20B9", p.amount] }), _jsx("td", { className: "admin-delivery-page__cell-1b6d765", children: p.account_details_snapshot || p.method }), _jsx("td", { className: "admin-delivery-page__cell-a83d97f", children: _jsx(StatusBadge, { status: p.status, size: "sm" }) }), _jsx("td", { className: "admin-delivery-page__cell-63c6f5d", children: p.status === "pending" ? (_jsx("button", { onClick: () => handleOpenPayoutModal(p), className: "admin-delivery-page__action-bfa25e8", children: "Process Transfer \u2192" })) : (_jsx("span", { className: "admin-delivery-page__text-9e0aeea", children: "Settled" })) })] }, p.id))) })] }) })) }) })), activeTab === "zones" && (_jsxs("div", { className: "admin-delivery-page__section-5539ba3", children: [_jsx(FilterBar, { searchQuery: zoneSearch, onSearchChange: setZoneSearch, searchPlaceholder: "Search delivery zones by area, name, or pincode...", totalCount: filteredZones.length, itemLabel: "zones", hasActiveFilters: zoneSearch !== "", onClearFilters: () => setZoneSearch("") }), _jsx(DataTable, { columns: zoneColumns, data: filteredZones, keyExtractor: (z) => z.id, loading: loadingZones, currentPage: 1, totalPages: 1, totalItems: filteredZones.length, onPageChange: () => { }, emptyTitle: "No delivery zones configured", emptyDescription: "Configure hyper-local serviceable delivery zones for your platform." })] })), kycRejectModalOpen && (_jsx("div", { className: "admin-delivery-page__layout-2ee9300", children: _jsxs("div", { className: "admin-delivery-page__panel-dc0d690", children: [_jsx("h3", { className: "admin-delivery-page__heading-f1f0d74", children: "Reject Rider KYC Application" }), _jsx("p", { className: "admin-delivery-page__body-text-d6fa3b3", children: "Provide an exact reason so the partner can correct and resubmit valid documents:" }), _jsxs("form", { onSubmit: handleConfirmRejectKyc, className: "admin-delivery-page__form-342355c", children: [_jsx("textarea", { required: true, rows: 3, value: rejectionReason, onChange: (e) => setRejectionReason(e.target.value), placeholder: "e.g. Driving licence photo blurred. Please upload clear photo showing validity date.", className: "admin-delivery-page__field-120470a" }), _jsxs("div", { className: "admin-delivery-page__layout-c33f7bc", children: [_jsx("button", { type: "button", onClick: () => setKycRejectModalOpen(false), className: "admin-delivery-page__action-c812cd6", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-delivery-page__action-8be4c2c", children: "Confirm Rejection" })] })] })] }) })), _jsx(Drawer, { isOpen: riderDrawerOpen, onClose: () => setRiderDrawerOpen(false), title: "Delivery Partner Fleet Dossier", widthClass: "admin-delivery-page__drawer-width-a801d0a", children: loadingDetails ? (_jsx("div", { className: "admin-delivery-page__section-a8574b2", children: "Loading rider profile & documents..." })) : riderDetails?.rider ? (_jsxs("div", { className: "admin-delivery-page__section-572a5fe", children: [_jsxs("div", { className: "admin-delivery-page__panel-a82cae3", children: [_jsxs("div", { className: "admin-delivery-page__layout-b3eb810", children: [_jsxs("div", { children: [_jsx("h3", { className: "admin-delivery-page__heading-76a58d9", children: riderDetails.rider.name }), _jsxs("p", { className: "admin-delivery-page__body-text-4043570", children: ["+91 ", riderDetails.rider.phone] })] }), _jsxs("div", { className: "admin-delivery-page__layout-412a848", children: [_jsxs("span", { className: `admin-delivery-page__badge-7b4b8d5 ${riderDetails.rider.kyc_status === "approved"
                                                        ? "admin-delivery-page__text-1808070"
                                                        : "admin-delivery-page__text-4f01540"}`, children: ["KYC: ", riderDetails.rider.kyc_status] }), _jsx("span", { className: `admin-delivery-page__badge-7b4b8d5 ${riderDetails.rider.is_online
                                                        ? "admin-delivery-page__text-b2aacb7"
                                                        : "admin-delivery-page__text-3eaea6c"}`, children: riderDetails.rider.is_online ? "Online" : "Offline" })] })] }), _jsxs("div", { className: "admin-delivery-page__layout-ae9ee9c", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-delivery-page__text-745e966", children: "Vehicle:" }), _jsxs("p", { className: "admin-delivery-page__body-text-2a4784f", children: [riderDetails.rider.vehicle_type, " (", riderDetails.rider.vehicle_number || "None", ")"] })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-delivery-page__text-745e966", children: "Wallet Balance:" }), _jsxs("p", { className: "admin-delivery-page__body-text-36da377", children: ["\u20B9", riderDetails.rider.wallet_balance || 0] })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-delivery-page__text-745e966", children: "Rating & Trips:" }), _jsxs("p", { className: "admin-delivery-page__body-text-36da377", children: ["\u2605 ", riderDetails.rider.rating || 4.9, " (", riderDetails.rider.completed_orders_count || 0, " trips)"] })] })] })] }), _jsxs("div", { children: [_jsxs("h4", { className: "admin-delivery-page__heading-2e3cf5a", children: ["Uploaded Identity Proofs (", riderDetails.documents?.length || 0, ")"] }), riderDetails.documents?.length === 0 ? (_jsx("p", { className: "admin-delivery-page__body-text-c4a7402", children: "No document uploads found for this partner." })) : (_jsx("div", { className: "admin-delivery-page__layout-3b60c4e", children: riderDetails.documents?.map((doc) => (_jsxs("div", { className: "admin-delivery-page__panel-d34b331", children: [_jsxs("div", { className: "admin-delivery-page__layout-b3eb810", children: [_jsx("span", { className: "admin-delivery-page__text-ebebbac", children: doc.doc_type?.replace(/_/g, " ") }), _jsx("span", { className: "admin-delivery-page__text-6ccaec5", children: doc.status })] }), _jsx("a", { href: doc.file_url, target: "_blank", rel: "noopener noreferrer", className: "admin-delivery-page__link-e65f47b", children: "\uD83D\uDD17 View Uploaded File" })] }, doc.id))) }))] }), _jsxs("div", { className: "admin-delivery-page__layout-087c858", children: [_jsx("button", { onClick: () => handleApproveKyc(riderDetails.rider.id, riderDetails.rider.name), className: "admin-delivery-page__action-2a0a7e2", children: "Approve KYC" }), _jsx("button", { onClick: () => handleOpenRejectKycModal(riderDetails.rider.id), className: "admin-delivery-page__action-4cc16d8", children: "Reject KYC" })] })] })) : null }), dispatchModalOpen && dispatchOrder && (_jsx("div", { className: "admin-delivery-page__layout-2ee9300", children: _jsxs("div", { className: "admin-delivery-page__panel-81d3a96", children: [_jsxs("div", { className: "admin-delivery-page__layout-6b07cab", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-delivery-page__heading-f1f0d74", children: ["Dispatch Order #", dispatchOrder.order_number || dispatchOrder.id] }), _jsxs("p", { className: "admin-delivery-page__body-text-d6fa3b3", children: ["Pickup: ", dispatchOrder.shop_name, " \u00B7 Drop: ", dispatchOrder.customer_name] })] }), _jsx("button", { onClick: () => setDispatchModalOpen(false), className: "admin-delivery-page__action-dc9be6d", children: "\u2715" })] }), _jsxs("div", { children: [_jsx("p", { className: "admin-delivery-page__body-text-c11c579", children: "Online Riders Ranked by H3 Hexagonal Proximity:" }), loadingCandidates ? (_jsx("div", { className: "admin-delivery-page__section-5782c26", children: "Searching active GPS rings..." })) : availableCandidates.length === 0 ? (_jsx("div", { className: "admin-delivery-page__section-8c477da", children: "No online KYC-approved riders found nearby in Morena." })) : (_jsx("div", { className: "admin-delivery-page__section-1cb981f", children: availableCandidates.map((c) => (_jsxs("div", { className: "admin-delivery-page__layout-8ee6103", children: [_jsxs("div", { children: [_jsxs("div", { className: "admin-delivery-page__layout-5f4c36e", children: [_jsx("span", { className: "admin-delivery-page__text-f94606c", children: c.name }), c.inHexagonalCluster && (_jsx("span", { className: "admin-delivery-page__text-3bdb794", children: "H3 CLUSTER" }))] }), _jsxs("p", { className: "admin-delivery-page__body-text-262174d", children: [c.distanceToPickupKm, " km from store \u00B7 \u2605 ", c.rating, " \u00B7 ", c.active_orders_count, " orders active"] })] }), _jsx("button", { onClick: () => handleConfirmAssign(c.id, c.name), disabled: assigningRiderId === c.id, className: "admin-delivery-page__action-e45b1d5", children: assigningRiderId === c.id ? "Assigning..." : "Assign Order" })] }, c.id))) }))] })] }) })), payoutActionModalOpen && selectedPayout && (_jsx("div", { className: "admin-delivery-page__layout-2ee9300", children: _jsxs("div", { className: "admin-delivery-page__panel-403ab3b", children: [_jsxs("h3", { className: "admin-delivery-page__heading-f1f0d74", children: ["Process Payout #", selectedPayout.payout_number] }), _jsxs("p", { className: "admin-delivery-page__body-text-d6fa3b3", children: ["Rider: ", _jsx("strong", { children: selectedPayout.rider_name }), " \u00B7 Amount: ", _jsxs("strong", { children: ["\u20B9", selectedPayout.amount] })] }), _jsxs("div", { className: "admin-delivery-page__section-5539ba3", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-67ae558", children: "Bank / IMPS Transaction Reference" }), _jsx("input", { type: "text", value: payoutTxRef, onChange: (e) => setPayoutTxRef(e.target.value), className: "admin-delivery-page__field-f7fca0c" })] }), _jsxs("div", { className: "admin-delivery-page__layout-d1d7d9b", children: [_jsx("button", { onClick: () => handleConfirmPayoutAction("reject"), className: "admin-delivery-page__action-6f72572", children: "Reject & Refund" }), _jsx("button", { onClick: () => handleConfirmPayoutAction("complete"), className: "admin-delivery-page__action-8d85709", children: "Mark Completed" })] })] })] }) })), zoneModalOpen && (_jsx("div", { className: "admin-delivery-page__layout-2ee9300", children: _jsxs("div", { className: "admin-delivery-page__panel-5e0e233", children: [_jsxs("div", { className: "admin-delivery-page__layout-8576349", children: [_jsx("h3", { className: "admin-delivery-page__heading-f1f0d74", children: selectedZone ? "Edit Delivery Zone" : "Configure New Delivery Zone" }), _jsx("button", { onClick: () => setZoneModalOpen(false), className: "admin-delivery-page__action-dc9be6d", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSaveZone, className: "admin-delivery-page__form-2707890", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Zone / Cluster Name *" }), _jsx("input", { type: "text", required: true, value: zoneForm.name, onChange: (e) => setZoneForm({ ...zoneForm, name: e.target.value }), placeholder: "e.g. Civil Lines & Collectorate", className: "admin-delivery-page__field-08e1ec0" })] }), _jsxs("div", { className: "admin-delivery-page__layout-3b60c4e", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Pincode *" }), _jsx("input", { type: "text", required: true, value: zoneForm.pincode, onChange: (e) => setZoneForm({ ...zoneForm, pincode: e.target.value }), className: "admin-delivery-page__field-f7fca0c" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "City *" }), _jsx("input", { type: "text", required: true, value: zoneForm.city, onChange: (e) => setZoneForm({ ...zoneForm, city: e.target.value }), className: "admin-delivery-page__field-08e1ec0" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Area Landmarks *" }), _jsx("input", { type: "text", required: true, value: zoneForm.area, onChange: (e) => setZoneForm({ ...zoneForm, area: e.target.value }), className: "admin-delivery-page__field-08e1ec0" })] }), _jsxs("div", { className: "admin-delivery-page__layout-4517f19", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Delivery Fee (\u20B9)" }), _jsx("input", { type: "number", value: zoneForm.delivery_fee, onChange: (e) => setZoneForm({ ...zoneForm, delivery_fee: Number(e.target.value) }), className: "admin-delivery-page__field-08e1ec0" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Min Order (\u20B9)" }), _jsx("input", { type: "number", value: zoneForm.min_order, onChange: (e) => setZoneForm({ ...zoneForm, min_order: Number(e.target.value) }), className: "admin-delivery-page__field-08e1ec0" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "ETA SLA" }), _jsx("input", { type: "text", value: zoneForm.estimated_time, onChange: (e) => setZoneForm({ ...zoneForm, estimated_time: e.target.value }), className: "admin-delivery-page__field-08e1ec0" })] })] }), _jsxs("div", { className: "admin-delivery-page__layout-b630788", children: [_jsx("button", { type: "button", onClick: () => setZoneModalOpen(false), className: "admin-delivery-page__action-1338988", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-delivery-page__action-ed2dfc1", children: "Save Zone" })] })] })] }) })), partnerModalOpen && (_jsx("div", { className: "admin-delivery-page__layout-2ee9300", children: _jsxs("div", { className: "admin-delivery-page__panel-a62c4c7", children: [_jsxs("div", { className: "admin-delivery-page__layout-8576349", children: [_jsx("h3", { className: "admin-delivery-page__heading-f1f0d74", children: selectedPartner ? "Edit Partner Fleet Member" : "Enrol Delivery Partner Directly" }), _jsx("button", { onClick: () => setPartnerModalOpen(false), className: "admin-delivery-page__action-dc9be6d", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSavePartner, className: "admin-delivery-page__form-2707890", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Rider Full Name *" }), _jsx("input", { type: "text", required: true, value: partnerForm.name, onChange: (e) => setPartnerForm({ ...partnerForm, name: e.target.value }), placeholder: "e.g. Ramesh Kumar", className: "admin-delivery-page__field-08e1ec0" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Mobile Number (10 digits) *" }), _jsx("input", { type: "tel", required: true, value: partnerForm.phone, onChange: (e) => setPartnerForm({ ...partnerForm, phone: e.target.value }), placeholder: "9826012345", className: "admin-delivery-page__field-f7fca0c" })] }), _jsxs("div", { className: "admin-delivery-page__layout-3b60c4e", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Vehicle Type" }), _jsxs("select", { value: partnerForm.vehicle_type, onChange: (e) => setPartnerForm({ ...partnerForm, vehicle_type: e.target.value }), className: "admin-delivery-page__field-08e1ec0", children: [_jsx("option", { value: "bike", children: "Motorcycle" }), _jsx("option", { value: "scooter", children: "Scooter" }), _jsx("option", { value: "ev", children: "EV Two-Wheeler" }), _jsx("option", { value: "bicycle", children: "Bicycle" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-delivery-page__field-label-4783741", children: "Vehicle Number" }), _jsx("input", { type: "text", value: partnerForm.vehicle_number, onChange: (e) => setPartnerForm({ ...partnerForm, vehicle_number: e.target.value.toUpperCase() }), placeholder: "MP 06 AB 1234", className: "admin-delivery-page__field-f7fca0c" })] })] }), _jsxs("div", { className: "admin-delivery-page__layout-b630788", children: [_jsx("button", { type: "button", onClick: () => setPartnerModalOpen(false), className: "admin-delivery-page__action-1338988", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-delivery-page__action-ed2dfc1", children: "Save Partner" })] })] })] }) })), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, title: confirmDialog.title, message: confirmDialog.message, onConfirm: handleConfirmDeleteZone, onCancel: () => setConfirmDialog({ isOpen: false, title: "", message: "" }) })] }));
};
