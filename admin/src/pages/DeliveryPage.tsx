import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { DeliveryZone, DeliveryPartner, DeliveryAssignment } from "../types/admin";

export interface DeliveryPageProps {
  initialTab?: string;
  initialStatus?: string;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({ initialTab }) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"zones" | "partners" | "kyc" | "assignments" | "payouts">(() => {
    if (["zones", "partners", "kyc", "assignments", "payouts"].includes(initialTab || "")) {
      return initialTab as any;
    }
    return "partners";
  });

  // Delivery Zones State
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loadingZones, setLoadingZones] = useState(true);
  const [zoneSearch, setZoneSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState<DeliveryZone | null>(null);
  const [zoneModalOpen, setZoneModalOpen] = useState(false);

  // Delivery Partners State
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(true);
  const [partnerSearch, setPartnerSearch] = useState("");
  const [selectedPartner, setSelectedPartner] = useState<DeliveryPartner | null>(null);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  // Active Assignments State
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  // Rider KYC Queue State
  const [kycRejectModalOpen, setKycRejectModalOpen] = useState(false);
  const [rejectingRiderId, setRejectingRiderId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processingKycId, setProcessingKycId] = useState<number | null>(null);

  // Detailed Rider View Drawer
  const [riderDrawerOpen, setRiderDrawerOpen] = useState(false);
  const [riderDetails, setRiderDetails] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Dispatch & Proximity Assignment Modal
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchOrder, setDispatchOrder] = useState<any | null>(null);
  const [availableCandidates, setAvailableCandidates] = useState<any[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [assigningRiderId, setAssigningRiderId] = useState<number | null>(null);

  // Rider Payouts State
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loadingPayouts, setLoadingPayouts] = useState(true);
  const [payoutActionModalOpen, setPayoutActionModalOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<any | null>(null);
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
    status: "active" as "active" | "inactive" | "on_break" | "suspended",
  });

  // Confirm delete dialog
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    zoneId?: number;
  }>({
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
    } catch (err: any) {
      toast.error(err.message || "Failed to load delivery zones");
    } finally {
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
    } catch (err: any) {
      toast.error(err.message || "Failed to load delivery partners");
    } finally {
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
    } catch (err: any) {
      toast.error(err.message || "Failed to load active assignments");
    } finally {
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
    } catch (err: any) {
      toast.error(err.message || "Failed to load rider payouts");
    } finally {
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

  const handleOpenEditZone = (z: DeliveryZone) => {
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

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneForm.name.trim() || !zoneForm.area.trim()) return;

    try {
      if (selectedZone) {
        await adminApi.updateDeliveryZone(selectedZone.id, zoneForm);
        toast.success(`Delivery zone "${zoneForm.name}" updated`);
      } else {
        await adminApi.createDeliveryZone(zoneForm);
        toast.success(`Delivery zone "${zoneForm.name}" configured`);
      }
      setZoneModalOpen(false);
      fetchZones();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handlePromptDeleteZone = (z: DeliveryZone) => {
    setConfirmDialog({
      isOpen: true,
      title: `Delete Zone "${z.name}"`,
      message: `Are you sure you want to remove delivery coverage for ${z.name} (${z.pincode})?`,
      zoneId: z.id,
    });
  };

  const handleConfirmDeleteZone = async () => {
    if (!confirmDialog.zoneId) return;
    try {
      await adminApi.deleteDeliveryZone(confirmDialog.zoneId);
      toast.success("Delivery zone removed");
      setConfirmDialog({ isOpen: false, title: "", message: "" });
      fetchZones();
    } catch (err: any) {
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

  const handleOpenEditPartner = (p: DeliveryPartner) => {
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

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerForm.name.trim() || !partnerForm.phone.trim()) return;

    try {
      if (selectedPartner) {
        await adminApi.updateDeliveryPartner(selectedPartner.id, partnerForm);
        toast.success(`Delivery partner "${partnerForm.name}" updated`);
      } else {
        await adminApi.createDeliveryPartner(partnerForm);
        toast.success(`Delivery partner "${partnerForm.name}" enrolled`);
      }
      setPartnerModalOpen(false);
      fetchPartners();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  // Rider KYC Approval / Rejection Handlers
  const handleApproveKyc = async (riderId: number, riderName: string) => {
    setProcessingKycId(riderId);
    try {
      const res = await adminApi.updateRiderKyc(riderId, "approve");
      if (res && res.success) {
        toast.success(`KYC Approved for ${riderName}! Rider can now accept deliveries.`);
        fetchPartners();
        if (selectedPartner?.id === riderId) {
          handleViewRiderDetails(riderId);
        }
      } else {
        toast.error(res?.error || "Failed to approve KYC");
      }
    } catch (err: any) {
      toast.error(err.message || "KYC approval failed");
    } finally {
      setProcessingKycId(null);
    }
  };

  const handleOpenRejectKycModal = (riderId: number) => {
    setRejectingRiderId(riderId);
    setRejectionReason("");
    setKycRejectModalOpen(true);
  };

  const handleConfirmRejectKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingRiderId || !rejectionReason.trim()) return;

    try {
      const res = await adminApi.updateRiderKyc(rejectingRiderId, "reject", rejectionReason.trim());
      if (res && res.success) {
        toast.success("Rider KYC marked as rejected. Rider notified to resubmit.");
        setKycRejectModalOpen(false);
        fetchPartners();
      } else {
        toast.error(res?.error || "Rejection failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Error rejecting KYC");
    }
  };

  // View Rider Drawer Details
  const handleViewRiderDetails = async (riderId: number) => {
    setRiderDrawerOpen(true);
    setLoadingDetails(true);
    try {
      const res = await adminApi.getRiderDetails(riderId);
      if (res && (res.rider || (res as any).success)) {
        setRiderDetails(res);
      }
    } catch (err: any) {
      toast.error("Failed to load rider details.");
    } finally {
      setLoadingDetails(false);
    }
  };

  // Toggle Suspend / Activate
  const handleToggleSuspendRider = async (riderId: number, currentStatus: string) => {
    const targetStatus = currentStatus === "suspended" ? "active" : "suspended";
    try {
      await adminApi.updateRiderStatus(riderId, targetStatus);
      toast.success(`Rider status set to ${targetStatus}`);
      fetchPartners();
      if (riderDrawerOpen) handleViewRiderDetails(riderId);
    } catch (err: any) {
      toast.error("Failed to change rider status");
    }
  };

  // Open Proximity Dispatch Modal
  const handleOpenDispatchModal = async (order: any) => {
    setDispatchOrder(order);
    setDispatchModalOpen(true);
    setLoadingCandidates(true);
    try {
      const res = await adminApi.getAvailableRidersForOrder(order.id);
      if (res && res.availableRiders) {
        setAvailableCandidates(res.availableRiders);
      }
    } catch (err: any) {
      toast.error("Failed to fetch available riders.");
    } finally {
      setLoadingCandidates(false);
    }
  };

  // Assign Order To Selected Candidate
  const handleConfirmAssign = async (riderId: number, riderName: string) => {
    if (!dispatchOrder) return;
    setAssigningRiderId(riderId);
    try {
      const res = await adminApi.assignOrderToRider(dispatchOrder.id, riderId, "Admin manual dispatch");
      if (res && res.success) {
        toast.success(`Order assigned to ${riderName}! OTP: ${res.deliveryOtp}`);
        setDispatchModalOpen(false);
        fetchAssignments();
        fetchPartners();
      } else {
        toast.error(res?.error || "Assignment failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Assignment failed");
    } finally {
      setAssigningRiderId(null);
    }
  };

  // Process Payout Handlers
  const handleOpenPayoutModal = (payout: any) => {
    setSelectedPayout(payout);
    setPayoutTxRef(`IMPS-${Date.now().toString().slice(-8)}`);
    setPayoutRejectReason("");
    setPayoutActionModalOpen(true);
  };

  const handleConfirmPayoutAction = async (action: "complete" | "reject") => {
    if (!selectedPayout) return;
    try {
      const res = await adminApi.processRiderPayout(
        selectedPayout.id,
        action,
        payoutTxRef,
        action === "reject" ? payoutRejectReason : undefined
      );
      if (res && res.success) {
        toast.success(res.message);
        setPayoutActionModalOpen(false);
        fetchPayouts();
      } else {
        toast.error(res?.error || "Payout processing failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Payout action error");
    }
  };

  // Filtered lists
  const filteredZones = zones.filter(
    (z) =>
      z.name.toLowerCase().includes(zoneSearch.toLowerCase()) ||
      z.area.toLowerCase().includes(zoneSearch.toLowerCase()) ||
      z.pincode.includes(zoneSearch)
  );

  const filteredPartners = partners.filter(
    (p) =>
      p.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      p.phone.includes(partnerSearch) ||
      (p.vehicle_number || "").toLowerCase().includes(partnerSearch.toLowerCase())
  );

  const pendingKycRiders = partners.filter(
    (p) => p.kyc_status === "under_review" || p.kyc_status === "pending"
  );

  // Table Columns
  const zoneColumns: Column<DeliveryZone>[] = [
    {
      key: "name",
      header: "Zone & Locality",
      render: (z) => (
        <div>
          <div className="font-bold text-slate-900 dark:text-white leading-tight">{z.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {z.area}, {z.city} — <span className="font-mono font-semibold">{z.pincode}</span>
          </div>
        </div>
      ),
    },
    {
      key: "delivery_fee",
      header: "Delivery Fee",
      render: (z) => <span className="font-bold text-slate-900 dark:text-white">₹{z.delivery_fee}</span>,
    },
    {
      key: "min_order",
      header: "Min Order",
      render: (z) => <span className="font-medium text-slate-700 dark:text-slate-300">₹{z.min_order}</span>,
    },
    {
      key: "estimated_time",
      header: "ETA SLA",
      render: (z) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/40 text-[#6C2BD9] dark:text-purple-300 border border-purple-200 dark:border-purple-800">
          ⏱️ {z.estimated_time}
        </span>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      render: (z) => <StatusBadge status={z.is_active ? "active" : "inactive"} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (z) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenEditZone(z)}
            className="px-2.5 py-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded border border-purple-200 dark:border-purple-800 cursor-pointer"
          >
            Edit
          </button>
          <button
            onClick={() => handlePromptDeleteZone(z)}
            className="px-2.5 py-1 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded border border-rose-200 dark:border-rose-800 cursor-pointer"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const partnerColumns: Column<DeliveryPartner>[] = [
    {
      key: "name",
      header: "Rider Name & Phone",
      render: (p) => (
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
              {p.name ? p.name.charAt(0).toUpperCase() : "R"}
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white dark:border-slate-900 ${
                p.is_online ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
              <span>{p.name}</span>
              {p.kyc_status === "approved" && <span title="KYC Approved" className="text-emerald-500">✓</span>}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">{p.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "vehicle_type",
      header: "Vehicle & Index",
      render: (p) => (
        <div>
          <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">
            {p.vehicle_type}
          </span>
          {p.vehicle_number && (
            <div className="text-[11px] font-mono text-slate-500">{p.vehicle_number}</div>
          )}
          {p.h3_index && (
            <div className="text-[9px] font-mono text-purple-600 dark:text-purple-400">
              H3: {p.h3_index.slice(0, 10)}…
            </div>
          )}
        </div>
      ),
    },
    {
      key: "kyc_status",
      header: "KYC Status",
      render: (p) => (
        <span
          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
            p.kyc_status === "approved"
              ? "bg-emerald-500/10 text-emerald-600"
              : p.kyc_status === "rejected"
              ? "bg-red-500/10 text-red-600"
              : "bg-amber-500/10 text-amber-600"
          }`}
        >
          {p.kyc_status || "pending"}
        </span>
      ),
    },
    {
      key: "active_orders_count",
      header: "Trips & Rating",
      render: (p) => (
        <div>
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            ★ {(p.rating || 4.9).toFixed(2)}
          </span>
          <div className="text-[10px] text-slate-500">
            {p.active_orders_count || 0} active / {p.completed_orders_count || 0} done
          </div>
        </div>
      ),
    },
    {
      key: "wallet_balance",
      header: "Wallet Balance",
      render: (p) => (
        <span className="font-bold text-slate-900 dark:text-white text-xs">
          ₹{p.wallet_balance || 0}
        </span>
      ),
    },
    {
      key: "status",
      header: "Account State",
      render: (p) => <StatusBadge status={p.status} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleViewRiderDetails(p.id)}
            className="px-2.5 py-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded border border-purple-200 dark:border-purple-800 cursor-pointer"
          >
            Review Docs →
          </button>
          <button
            onClick={() => handleToggleSuspendRider(p.id, p.status)}
            className={`px-2 py-1 text-xs font-bold rounded border cursor-pointer ${
              p.status === "suspended"
                ? "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                : "text-rose-600 border-rose-300 hover:bg-rose-50"
            }`}
          >
            {p.status === "suspended" ? "Unsuspend" : "Suspend"}
          </button>
        </div>
      ),
    },
  ];

  const onlineCount = partners.filter((p) => p.is_online).length;

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Delivery Fleet Operations & Partner Management</h2>
          <p className="admin-desc mt-0.5">
            Uber H3 location index matching, rider KYC verifications, manual and automatic order dispatches, and daily payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "zones" && (
            <button
              onClick={handleOpenCreateZone}
              className="admin-btn-action bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer shadow-xs"
            >
              + Add Delivery Zone
            </button>
          )}
          {activeTab === "partners" && (
            <button
              onClick={handleOpenCreatePartner}
              className="admin-btn-action bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer shadow-xs"
            >
              + Enrol Partner Directly
            </button>
          )}
        </div>
      </div>

      {/* Overview Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Fleet</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{partners.length}</div>
          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">{onlineCount} Online Now</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Pending KYC</span>
          <div className="text-xl font-black text-amber-500 mt-1">{pendingKycRiders.length}</div>
          <span className="text-[10px] text-slate-500 font-medium">Awaiting Review</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Live Deliveries</span>
          <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">{assignments.length}</div>
          <span className="text-[10px] text-slate-400 font-medium">In Transit / Ready</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Pending Payouts</span>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{payouts.filter((p) => p.status === "pending").length}</div>
          <span className="text-[10px] text-slate-500 font-medium">Withdrawal Requests</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Service Zones</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{zones.length}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">Morena Hubs</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pt-1 overflow-x-auto">
        {[
          { id: "partners", label: `Delivery Fleet (${partners.length})`, icon: "🛵" },
          { id: "kyc", label: `KYC Approvals (${pendingKycRiders.length})`, icon: "📋" },
          { id: "assignments", label: `Live Dispatches (${assignments.length})`, icon: "📦" },
          { id: "payouts", label: `Rider Payouts (${payouts.length})`, icon: "💳" },
          { id: "zones", label: `Service Zones (${zones.length})`, icon: "🗺️" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-t-lg font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === tab.id
                ? "bg-white dark:bg-[#131B2E] text-[#6C2BD9] dark:text-purple-400 border-t-2 border-[#6C2BD9] shadow-2xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: FLEET DIRECTORY */}
      {activeTab === "partners" && (
        <div className="space-y-3">
          <FilterBar
            searchQuery={partnerSearch}
            onSearchChange={setPartnerSearch}
            searchPlaceholder="Search fleet partners by name, mobile, vehicle number..."
            totalCount={filteredPartners.length}
            itemLabel="riders"
            hasActiveFilters={partnerSearch !== ""}
            onClearFilters={() => setPartnerSearch("")}
          />

          <DataTable
            columns={partnerColumns}
            data={filteredPartners}
            keyExtractor={(p) => p.id}
            loading={loadingPartners}
            currentPage={1}
            totalPages={1}
            totalItems={filteredPartners.length}
            onPageChange={() => {}}
            emptyTitle="No delivery partners registered"
            emptyDescription="Enrol local delivery partners and riders to handle fast hyperlocal fulfillment."
          />
        </div>
      )}

      {/* TAB 2: PENDING KYC QUEUE */}
      {activeTab === "kyc" && (
        <div className="space-y-3">
          {pendingKycRiders.length === 0 ? (
            <div className="admin-card p-12 text-center text-xs text-slate-400">
              <div className="text-3xl mb-2">🎉</div>
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">All Rider KYCs Processed!</h4>
              <p className="text-[11px] text-slate-500 mt-1">There are no pending documents waiting for admin review right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingKycRiders.map((rider) => (
                <div key={rider.id} className="admin-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">{rider.name}</h4>
                      <p className="text-[11px] font-mono text-slate-500">+91 {rider.phone}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 uppercase">
                      {rider.kyc_status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                    <p>Vehicle: <strong>{rider.vehicle_type?.toUpperCase()} ({rider.vehicle_number || "Not given"})</strong></p>
                    <p>Driving Licence: <strong>{rider.driving_license_number || "Not provided"}</strong></p>
                    <p>Payout Method: <strong>{rider.upi_id || rider.bank_account_number || "Not provided"}</strong></p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleViewRiderDetails(rider.id)}
                      className="w-1/3 py-2 text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 rounded-xl hover:bg-purple-100"
                    >
                      View Uploads
                    </button>
                    <button
                      onClick={() => handleApproveKyc(rider.id, rider.name)}
                      disabled={processingKycId === rider.id}
                      className="w-1/3 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs"
                    >
                      {processingKycId === rider.id ? "Approving..." : "Approve ✓"}
                    </button>
                    <button
                      onClick={() => handleOpenRejectKycModal(rider.id)}
                      className="w-1/3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 rounded-xl hover:bg-rose-100"
                    >
                      Reject ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LIVE DISPATCHES & PROXIMITY ASSIGNMENT */}
      {activeTab === "assignments" && (
        <div className="space-y-3">
          <div className="admin-card overflow-hidden">
            {loadingAssignments ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading active dispatches...</div>
            ) : assignments.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                <div className="text-3xl mb-2">🛵</div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Active Dispatches</h4>
                <p className="text-[11px] text-slate-400 mt-1">All orders fulfilled or no orders in transit.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10px] font-bold text-slate-500 uppercase">
                      <th className="px-3.5 py-2.5">Order ID</th>
                      <th className="px-3.5 py-2.5">Merchant</th>
                      <th className="px-3.5 py-2.5">Customer & Phone</th>
                      <th className="px-3.5 py-2.5">Assigned Rider</th>
                      <th className="px-3.5 py-2.5">Delivery OTP</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5 text-right">Dispatch Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {assignments.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 dark:text-white text-[11px]">
                          {ord.order_number || `#${ord.id}`}
                        </td>
                        <td className="px-3.5 py-2.5 font-medium text-slate-700 dark:text-slate-300">
                          {ord.shop_name}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">{ord.customer_name || "Customer"}</div>
                          <div className="text-[10px] font-mono text-slate-500">{ord.customer_phone || "—"}</div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          {ord.rider_name ? (
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">{ord.rider_name}</div>
                              <div className="text-[10px] font-mono text-slate-500">{ord.rider_phone}</div>
                            </div>
                          ) : (
                            <span className="text-amber-600 font-bold text-[11px]">Unassigned</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono font-bold text-purple-600 dark:text-purple-400">
                          {ord.delivery_otp || "—"}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge status={ord.delivery_status || ord.order_status} size="sm" />
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <button
                            onClick={() => handleOpenDispatchModal(ord)}
                            className="px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-300 dark:border-emerald-800 cursor-pointer"
                          >
                            {ord.rider_name ? "Reassign →" : "Assign Rider →"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: RIDER PAYOUTS QUEUE */}
      {activeTab === "payouts" && (
        <div className="space-y-3">
          <div className="admin-card overflow-hidden">
            {loadingPayouts ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading payout records...</div>
            ) : payouts.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Payout Requests</h4>
                <p className="text-[11px] text-slate-400 mt-1">No withdrawals requested by riders yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10px] font-bold text-slate-500 uppercase">
                      <th className="px-3.5 py-2.5">Payout Reference</th>
                      <th className="px-3.5 py-2.5">Rider Details</th>
                      <th className="px-3.5 py-2.5">Amount</th>
                      <th className="px-3.5 py-2.5">Method & Account Snapshot</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {payouts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 dark:text-white">
                          {p.payout_number}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">{p.rider_name}</div>
                          <div className="text-[10px] font-mono text-slate-500">{p.rider_phone}</div>
                        </td>
                        <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">
                          ₹{p.amount}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-400 max-w-xs truncate">
                          {p.account_details_snapshot || p.method}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge status={p.status} size="sm" />
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          {p.status === "pending" ? (
                            <button
                              onClick={() => handleOpenPayoutModal(p)}
                              className="px-2.5 py-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded border border-purple-200 dark:border-purple-800 cursor-pointer"
                            >
                              Process Transfer →
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: SERVICE ZONES */}
      {activeTab === "zones" && (
        <div className="space-y-3">
          <FilterBar
            searchQuery={zoneSearch}
            onSearchChange={setZoneSearch}
            searchPlaceholder="Search delivery zones by area, name, or pincode..."
            totalCount={filteredZones.length}
            itemLabel="zones"
            hasActiveFilters={zoneSearch !== ""}
            onClearFilters={() => setZoneSearch("")}
          />

          <DataTable
            columns={zoneColumns}
            data={filteredZones}
            keyExtractor={(z) => z.id}
            loading={loadingZones}
            currentPage={1}
            totalPages={1}
            totalItems={filteredZones.length}
            onPageChange={() => {}}
            emptyTitle="No delivery zones configured"
            emptyDescription="Configure hyper-local serviceable delivery zones for your platform."
          />
        </div>
      )}

      {/* MODAL: Reject Rider KYC with mandatory reason */}
      {kycRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 text-xs space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Reject Rider KYC Application</h3>
            <p className="text-slate-500">Provide an exact reason so the partner can correct and resubmit valid documents:</p>
            <form onSubmit={handleConfirmRejectKyc} className="space-y-3">
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Driving licence photo blurred. Please upload clear photo showing validity date."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setKycRejectModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER: Comprehensive Rider Profile, Documents & Audit Log */}
      <Drawer
        isOpen={riderDrawerOpen}
        onClose={() => setRiderDrawerOpen(false)}
        title="Delivery Partner Fleet Dossier"
        widthClass="max-w-3xl"
      >
        {loadingDetails ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading rider profile & documents...</div>
        ) : riderDetails?.rider ? (
          <div className="space-y-5 text-xs">
            {/* Header Details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    {riderDetails.rider.name}
                  </h3>
                  <p className="font-mono text-slate-500">+91 {riderDetails.rider.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      riderDetails.rider.kyc_status === "approved"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    KYC: {riderDetails.rider.kyc_status}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      riderDetails.rider.is_online
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {riderDetails.rider.is_online ? "Online" : "Offline"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px]">
                <div>
                  <span className="text-slate-400">Vehicle:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 uppercase">
                    {riderDetails.rider.vehicle_type} ({riderDetails.rider.vehicle_number || "None"})
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Wallet Balance:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{riderDetails.rider.wallet_balance || 0}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Rating & Trips:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    ★ {riderDetails.rider.rating || 4.9} ({riderDetails.rider.completed_orders_count || 0} trips)
                  </p>
                </div>
              </div>
            </div>

            {/* KYC Documents Review */}
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2">
                Uploaded Identity Proofs ({riderDetails.documents?.length || 0})
              </h4>
              {riderDetails.documents?.length === 0 ? (
                <p className="text-slate-400 italic">No document uploads found for this partner.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {riderDetails.documents?.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200 capitalize">
                          {doc.doc_type?.replace(/_/g, " ")}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-purple-600">
                          {doc.status}
                        </span>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-purple-600 hover:underline block truncate"
                      >
                        🔗 View Uploaded File
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => handleApproveKyc(riderDetails.rider.id, riderDetails.rider.name)}
                className="w-1/2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Approve KYC
              </button>
              <button
                onClick={() => handleOpenRejectKycModal(riderDetails.rider.id)}
                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Reject KYC
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* MODAL: H3 Proximity Order Dispatch */}
      {dispatchModalOpen && dispatchOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 text-xs space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Dispatch Order #{dispatchOrder.order_number || dispatchOrder.id}
                </h3>
                <p className="text-slate-500">
                  Pickup: {dispatchOrder.shop_name} · Drop: {dispatchOrder.customer_name}
                </p>
              </div>
              <button onClick={() => setDispatchModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <div>
              <p className="font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Online Riders Ranked by H3 Hexagonal Proximity:
              </p>
              {loadingCandidates ? (
                <div className="p-6 text-center text-slate-400">Searching active GPS rings...</div>
              ) : availableCandidates.length === 0 ? (
                <div className="p-6 text-center text-slate-400 italic">
                  No online KYC-approved riders found nearby in Morena.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                  {availableCandidates.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 dark:text-white">{c.name}</span>
                          {c.inHexagonalCluster && (
                            <span className="bg-purple-100 text-purple-700 text-[9px] font-black px-1.5 py-0.2 rounded">
                              H3 CLUSTER
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500">
                          {c.distanceToPickupKm} km from store · ★ {c.rating} · {c.active_orders_count} orders active
                        </p>
                      </div>
                      <button
                        onClick={() => handleConfirmAssign(c.id, c.name)}
                        disabled={assigningRiderId === c.id}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs"
                      >
                        {assigningRiderId === c.id ? "Assigning..." : "Assign Order"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Process Payout */}
      {payoutActionModalOpen && selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 text-xs space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Process Payout #{selectedPayout.payout_number}
            </h3>
            <p className="text-slate-500">
              Rider: <strong>{selectedPayout.rider_name}</strong> · Amount: <strong>₹{selectedPayout.amount}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Bank / IMPS Transaction Reference
                </label>
                <input
                  type="text"
                  value={payoutTxRef}
                  onChange={(e) => setPayoutTxRef(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleConfirmPayoutAction("reject")}
                  className="w-1/2 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs"
                >
                  Reject & Refund
                </button>
                <button
                  onClick={() => handleConfirmPayoutAction("complete")}
                  className="w-1/2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs"
                >
                  Mark Completed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zone Create / Edit Modal */}
      {zoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                {selectedZone ? "Edit Delivery Zone" : "Configure New Delivery Zone"}
              </h3>
              <button onClick={() => setZoneModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Zone / Cluster Name *
                </label>
                <input
                  type="text"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  placeholder="e.g. Civil Lines & Collectorate"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.pincode}
                    onChange={(e) => setZoneForm({ ...zoneForm, pincode: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.city}
                    onChange={(e) => setZoneForm({ ...zoneForm, city: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Area Landmarks *</label>
                <input
                  type="text"
                  required
                  value={zoneForm.area}
                  onChange={(e) => setZoneForm({ ...zoneForm, area: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.delivery_fee}
                    onChange={(e) => setZoneForm({ ...zoneForm, delivery_fee: Number(e.target.value) })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.min_order}
                    onChange={(e) => setZoneForm({ ...zoneForm, min_order: Number(e.target.value) })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">ETA SLA</label>
                  <input
                    type="text"
                    value={zoneForm.estimated_time}
                    onChange={(e) => setZoneForm({ ...zoneForm, estimated_time: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setZoneModalOpen(false)} className="px-3.5 py-1.5 rounded-lg border text-slate-600 font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold shadow-xs">
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Enrol Modal */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                {selectedPartner ? "Edit Partner Fleet Member" : "Enrol Delivery Partner Directly"}
              </h3>
              <button onClick={() => setPartnerModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Rider Full Name *</label>
                <input
                  type="text"
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  required
                  value={partnerForm.phone}
                  onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                  placeholder="9826012345"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Vehicle Type</label>
                  <select
                    value={partnerForm.vehicle_type}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_type: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="bike">Motorcycle</option>
                    <option value="scooter">Scooter</option>
                    <option value="ev">EV Two-Wheeler</option>
                    <option value="bicycle">Bicycle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={partnerForm.vehicle_number}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_number: e.target.value.toUpperCase() })}
                    placeholder="MP 06 AB 1234"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setPartnerModalOpen(false)} className="px-3.5 py-1.5 rounded-lg border text-slate-600 font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold shadow-xs">
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={handleConfirmDeleteZone}
        onCancel={() => setConfirmDialog({ isOpen: false, title: "", message: "" })}
      />
    </div>
  );
};
