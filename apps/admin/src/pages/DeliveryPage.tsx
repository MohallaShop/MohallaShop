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
          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">{z.name}</div>
          <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b">
            {z.area}, {z.city} — <span className="admin-font-mono-0e657 admin-font-semibold-e83a7">{z.pincode}</span>
          </div>
        </div>
      ),
    },
    {
      key: "delivery_fee",
      header: "Delivery Fee",
      render: (z) => <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{z.delivery_fee}</span>,
    },
    {
      key: "min_order",
      header: "Min Order",
      render: (z) => <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">₹{z.min_order}</span>,
    },
    {
      key: "estimated_time",
      header: "ETA SLA",
      render: (z) => (
        <span className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9">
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
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
          <button
            onClick={() => handleOpenEditZone(z)}
            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-07389 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9 admin-cursor-pointer-34516"
          >
            Edit
          </button>
          <button
            onClick={() => handlePromptDeleteZone(z)}
            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-40-f5e6f admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-800-b33ba admin-cursor-pointer-34516"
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
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
          <div className="admin-relative-d8997">
            <div className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-full-ac204 admin-background-emerald-100-4d874 admin-dark-bg-emerald-950-7d329 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-font-black-7fbb8 admin-font-size-xs-35909 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-shrink-0-012fb admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8">
              {p.name ? p.name.charAt(0).toUpperCase() : "R"}
            </div>
            <span
              className={`admin-absolute-da4db admin-bottom-0-5-f40d3 admin-right-0-5-4c15f admin-width-2-5-65075 admin-height-2-5-9b3d0 admin-border-radius-full-ac204 admin-border-ca6bc admin-border-white-2fe59 admin-dark-border-slate-900-09ee5 ${
                p.is_online ? "admin-background-emerald-500-1d40a" : "admin-background-slate-400-d0cd9"
              }`}
            />
          </div>
          <div>
            <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
              <span>{p.name}</span>
              {p.kyc_status === "approved" && <span title="KYC Approved" className="admin-text-color-emerald-500-ab398">✓</span>}
            </div>
            <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-mono-0e657 admin-margin-top-0-5-15e1b">{p.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "vehicle_type",
      header: "Vehicle & Index",
      render: (p) => (
        <div>
          <span className="admin-capitalize-d01a3 admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
            {p.vehicle_type}
          </span>
          {p.vehicle_number && (
            <div className="admin-font-size-11px-d058c admin-font-mono-0e657 admin-text-color-slate-500-30426">{p.vehicle_number}</div>
          )}
          {p.h3_index && (
            <div className="admin-font-size-9px-e0988 admin-font-mono-0e657 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27">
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
          className={`admin-display-inline-block-bb0c4 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec ${
            p.kyc_status === "approved"
              ? "admin-background-emerald-500-10-9acc1 admin-text-color-emerald-600-22f3f"
              : p.kyc_status === "rejected"
              ? "admin-background-red-500-10-b5ae5 admin-text-color-red-600-421d4"
              : "admin-background-amber-500-10-c6ce0 admin-text-color-amber-600-47d65"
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
          <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
            ★ {(p.rating || 4.9).toFixed(2)}
          </span>
          <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426">
            {p.active_orders_count || 0} active / {p.completed_orders_count || 0} done
          </div>
        </div>
      ),
    },
    {
      key: "wallet_balance",
      header: "Wallet Balance",
      render: (p) => (
        <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909">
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
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
          <button
            onClick={() => handleOpenEditPartner(p)}
            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-100-34d54 admin-dark-hover-bg-slate-800-16ce4 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-300-35496 admin-cursor-pointer-34516"
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => handleViewRiderDetails(p.id)}
            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-07389 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9 admin-cursor-pointer-34516"
          >
            Review Docs →
          </button>
          <button
            onClick={() => handleToggleSuspendRider(p.id, p.status)}
            className={`admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-border-radius-07389 admin-border-ca6bc admin-cursor-pointer-34516 ${
              p.status === "suspended"
                ? "admin-text-color-emerald-600-22f3f admin-border-emerald-300-66f42 admin-hover-bg-emerald-50-8d177"
                : "admin-text-color-rose-600-595fc admin-border-rose-300-3b7f9 admin-hover-bg-rose-50-85cfc"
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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Delivery Fleet Operations & Partner Management</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Uber H3 location index matching, rider KYC verifications, manual and automatic order dispatches, and daily payouts.
          </p>
        </div>

        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
          {activeTab === "zones" && (
            <button
              onClick={handleOpenCreateZone}
              className="admin-btn-action admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b"
            >
              + Add Delivery Zone
            </button>
          )}
          {activeTab === "partners" && (
            <button
              onClick={handleOpenCreatePartner}
              className="admin-btn-action admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b"
            >
              + Enrol Partner Directly
            </button>
          )}
        </div>
      </div>

      {/* Overview Metric Strip */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-sm-grid-cols-5-022b0 admin-gap-2-5-7e9a2">
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">Total Fleet</span>
          <div className="admin-font-size-xl-d5c9b admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-1-b6b02">{partners.length}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-semibold-e83a7">{onlineCount} Online Now</span>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">Pending KYC</span>
          <div className="admin-font-size-xl-d5c9b admin-font-black-7fbb8 admin-text-color-amber-500-1dd48 admin-margin-top-1-b6b02">{pendingKycRiders.length}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-font-medium-2689f">Awaiting Review</span>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">Live Deliveries</span>
          <div className="admin-font-size-xl-d5c9b admin-font-black-7fbb8 admin-text-color-blue-600-4c3a8 admin-dark-text-blue-400-dd9ba admin-margin-top-1-b6b02">{assignments.length}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-font-medium-2689f">In Transit / Ready</span>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">Pending Payouts</span>
          <div className="admin-font-size-xl-d5c9b admin-font-black-7fbb8 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-margin-top-1-b6b02">{payouts.filter((p) => p.status === "pending").length}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-font-medium-2689f">Withdrawal Requests</span>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">Service Zones</span>
          <div className="admin-font-size-xl-d5c9b admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-1-b6b02">{zones.length}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-emerald-600-22f3f admin-font-semibold-e83a7">Morena Hubs</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-top-1-6b7d6 admin-overflow-x-auto-1384f">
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
            className={`admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-border-radius-t-lg-bc0d7 admin-font-extrabold-0ce2a admin-font-size-xs-35909 admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-shrink-0-012fb ${
              activeTab === tab.id
                ? "admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-400-a7f27 admin-border-t-2-bee68 admin-border-6c2bd9-97982 admin-box-shadow-2xs-ea11c"
                : "admin-text-color-slate-500-30426 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-slate-200-7f6c8"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: FLEET DIRECTORY */}
      {activeTab === "partners" && (
        <div className="admin-vertical-space-3-6ed54">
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
        <div className="admin-vertical-space-3-6ed54">
          {pendingKycRiders.length === 0 ? (
            <div className="admin-card admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
              <div className="admin-font-size-3xl-751fb admin-margin-bottom-2-a77ed">🎉</div>
              <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">All Rider KYCs Processed!</h4>
              <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-margin-top-1-b6b02">There are no pending documents waiting for admin review right now.</p>
            </div>
          ) : (
            <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-2-e4d6f admin-gap-3-1004c">
              {pendingKycRiders.map((rider) => (
                <div key={rider.id} className="admin-card admin-padding-4-8e634 admin-vertical-space-3-6ed54">
                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                    <div>
                      <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{rider.name}</h4>
                      <p className="admin-font-size-11px-d058c admin-font-mono-0e657 admin-text-color-slate-500-30426">+91 {rider.phone}</p>
                    </div>
                    <span className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-background-amber-500-10-c6ce0 admin-text-color-amber-600-47d65 admin-uppercase-117ec">
                      {rider.kyc_status}
                    </span>
                  </div>

                  <div className="admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-vertical-space-1-da7c3 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-50-5bc0d admin-padding-2-5-9fe52 admin-border-radius-xl-a217b">
                    <p>Vehicle: <strong>{rider.vehicle_type?.toUpperCase()} ({rider.vehicle_number || "Not given"})</strong></p>
                    <p>Driving Licence: <strong>{rider.driving_license_number || "Not provided"}</strong></p>
                    <p>Payout Method: <strong>{rider.upi_id || rider.bank_account_number || "Not provided"}</strong></p>
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-padding-top-1-6b7d6">
                    <button
                      onClick={() => handleViewRiderDetails(rider.id)}
                      className="admin-width-1-3-c76f9 admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-border-radius-xl-a217b admin-hover-bg-purple-100-7d8ae"
                    >
                      View Uploads
                    </button>
                    <button
                      onClick={() => handleApproveKyc(rider.id, rider.name)}
                      disabled={processingKycId === rider.id}
                      className="admin-width-1-3-c76f9 admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-white-72a4c admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-500-26f1f admin-border-radius-xl-a217b admin-box-shadow-xs-cef5b"
                    >
                      {processingKycId === rider.id ? "Approving..." : "Approve ✓"}
                    </button>
                    <button
                      onClick={() => handleOpenRejectKycModal(rider.id)}
                      className="admin-width-1-3-c76f9 admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-border-radius-xl-a217b admin-hover-bg-rose-100-c29b4"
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
        <div className="admin-vertical-space-3-6ed54">
          <div className="admin-card admin-overflow-hidden-2cd02">
            {loadingAssignments ? (
              <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading active dispatches...</div>
            ) : assignments.length === 0 ? (
              <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
                <div className="admin-font-size-3xl-751fb admin-margin-bottom-2-a77ed">🛵</div>
                <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-xs-35909">No Active Dispatches</h4>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-margin-top-1-b6b02">All orders fulfilled or no orders in transit.</p>
              </div>
            ) : (
              <div className="admin-overflow-x-auto-1384f">
                <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                  <thead>
                    <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Order ID</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Merchant</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Customer & Phone</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Assigned Rider</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Delivery OTP</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Dispatch Action</th>
                    </tr>
                  </thead>
                  <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                    {assignments.map((ord) => (
                      <tr key={ord.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-11px-d058c">
                          {ord.order_number || `#${ord.id}`}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
                          {ord.shop_name}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{ord.customer_name || "Customer"}</div>
                          <div className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-text-color-slate-500-30426">{ord.customer_phone || "—"}</div>
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                          {ord.rider_name ? (
                            <div>
                              <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{ord.rider_name}</div>
                              <div className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-text-color-slate-500-30426">{ord.rider_phone}</div>
                            </div>
                          ) : (
                            <span className="admin-text-color-amber-600-47d65 admin-font-bold-69450 admin-font-size-11px-d058c">Unassigned</span>
                          )}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27">
                          {ord.delivery_otp || "—"}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                          <StatusBadge status={ord.delivery_status || ord.order_status} size="sm" />
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                          <button
                            onClick={() => handleOpenDispatchModal(ord)}
                            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-300-66f42 admin-dark-border-emerald-800-1e2c8 admin-cursor-pointer-34516"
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
        <div className="admin-vertical-space-3-6ed54">
          <div className="admin-card admin-overflow-hidden-2cd02">
            {loadingPayouts ? (
              <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading payout records...</div>
            ) : payouts.length === 0 ? (
              <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-xs-35909">No Payout Requests</h4>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-margin-top-1-b6b02">No withdrawals requested by riders yet.</p>
              </div>
            ) : (
              <div className="admin-overflow-x-auto-1384f">
                <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                  <thead>
                    <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Payout Reference</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Rider Details</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Amount</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Method & Account Snapshot</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                      <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                    {payouts.map((p) => (
                      <tr key={p.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                          {p.payout_number}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{p.rider_name}</div>
                          <div className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-text-color-slate-500-30426">{p.rider_phone}</div>
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                          ₹{p.amount}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-font-size-11px-d058c admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-max-width-xs-3acf6 admin-truncate-f283e">
                          {p.account_details_snapshot || p.method}
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                          <StatusBadge status={p.status} size="sm" />
                        </td>
                        <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                          {p.status === "pending" ? (
                            <button
                              onClick={() => handleOpenPayoutModal(p)}
                              className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-07389 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9 admin-cursor-pointer-34516"
                            >
                              Process Transfer →
                            </button>
                          ) : (
                            <span className="admin-text-color-slate-400-8d44c admin-font-size-11px-d058c">Settled</span>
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
        <div className="admin-vertical-space-3-6ed54">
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
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-md-9794a admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-padding-5-c07e5 admin-font-size-xs-35909 admin-vertical-space-3-6ed54">
            <h3 className="admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Reject Rider KYC Application</h3>
            <p className="admin-text-color-slate-500-30426">Provide an exact reason so the partner can correct and resubmit valid documents:</p>
            <form onSubmit={handleConfirmRejectKyc} className="admin-vertical-space-3-6ed54">
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Driving licence photo blurred. Please upload clear photo showing validity date."
                className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-focus-outline-none-55d04 admin-focus-ring-2-608dd admin-focus-ring-purple-600-7414a"
              />
              <div className="admin-display-flex-60fbb admin-gap-2-77a2a admin-justify-content-end-77c08">
                <button
                  type="button"
                  onClick={() => setKycRejectModalOpen(false)}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-border-ca6bc admin-text-color-slate-600-2d6fb admin-font-bold-69450"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-rose-600-25f65 admin-text-color-white-72a4c admin-font-bold-69450"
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
        panelSize="wide"
      >
        {loadingDetails ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading rider profile & documents...</div>
        ) : riderDetails?.rider ? (
          <div className="admin-vertical-space-5-b43b4 admin-font-size-xs-35909">
            {/* Header Details */}
            <div className="admin-padding-4-8e634 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-border-radius-2xl-68f2d admin-vertical-space-2-6f7e0">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                <div>
                  <h3 className="admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-base-4ee73">
                    {riderDetails.rider.name}
                  </h3>
                  <p className="admin-font-mono-0e657 admin-text-color-slate-500-30426">+91 {riderDetails.rider.phone}</p>
                </div>
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <span
                    className={`admin-padding-inline-2-5-0b914 admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec ${
                      riderDetails.rider.kyc_status === "approved"
                        ? "admin-background-emerald-500-10-9acc1 admin-text-color-emerald-600-22f3f"
                        : "admin-background-amber-500-10-c6ce0 admin-text-color-amber-600-47d65"
                    }`}
                  >
                    KYC: {riderDetails.rider.kyc_status}
                  </span>
                  <span
                    className={`admin-padding-inline-2-5-0b914 admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec ${
                      riderDetails.rider.is_online
                        ? "admin-background-emerald-500-1d40a admin-text-color-white-72a4c"
                        : "admin-background-slate-200-5793d admin-dark-bg-slate-700-3423e admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110"
                    }`}
                  >
                    {riderDetails.rider.is_online ? "Online" : "Offline"}
                  </span>
                </div>
              </div>

              <div className="admin-display-grid-f3c54 admin-grid-cols-3-be2e8 admin-gap-2-77a2a admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-font-size-11px-d058c">
                <div>
                  <span className="admin-text-color-slate-400-8d44c">Vehicle:</span>
                  <p className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec">
                    {riderDetails.rider.vehicle_type} ({riderDetails.rider.vehicle_number || "None"})
                  </p>
                </div>
                <div>
                  <span className="admin-text-color-slate-400-8d44c">Wallet Balance:</span>
                  <p className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                    ₹{riderDetails.rider.wallet_balance || 0}
                  </p>
                </div>
                <div>
                  <span className="admin-text-color-slate-400-8d44c">Rating & Trips:</span>
                  <p className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                    ★ {riderDetails.rider.rating || 4.9} ({riderDetails.rider.completed_orders_count || 0} trips)
                  </p>
                </div>
              </div>
            </div>

            {/* KYC Documents Review */}
            <div>
              <h4 className="admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-bottom-2-a77ed">
                Uploaded Identity Proofs ({riderDetails.documents?.length || 0})
              </h4>
              {riderDetails.documents?.length === 0 ? (
                <p className="admin-text-color-slate-400-8d44c admin-italic-90665">No document uploads found for this partner.</p>
              ) : (
                <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-5-7e9a2">
                  {riderDetails.documents?.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="admin-padding-3-eb6e8 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-xl-a217b admin-background-white-5e10c admin-dark-bg-slate-900-f2a0c admin-vertical-space-1-5-5a250"
                    >
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                        <span className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-capitalize-d01a3">
                          {doc.doc_type?.replace(/_/g, " ")}
                        </span>
                        <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-text-color-purple-600-14313">
                          {doc.status}
                        </span>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-font-size-11px-d058c admin-text-color-purple-600-14313 admin-hover-underline-f673f admin-display-block-0214b admin-truncate-f283e"
                      >
                        🔗 View Uploaded File
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="admin-display-flex-60fbb admin-gap-2-77a2a admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c">
              <button
                onClick={() => handleApproveKyc(riderDetails.rider.id, riderDetails.rider.name)}
                className="admin-width-1-2-b7ce0 admin-padding-block-2-5-e7ee5 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-500-26f1f admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-box-shadow-md-febc3"
              >
                Approve KYC
              </button>
              <button
                onClick={() => handleOpenRejectKycModal(riderDetails.rider.id)}
                className="admin-width-1-2-b7ce0 admin-padding-block-2-5-e7ee5 admin-background-rose-600-25f65 admin-hover-bg-rose-500-f8acc admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-box-shadow-md-febc3"
              >
                Reject KYC
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* MODAL: H3 Proximity Order Dispatch */}
      {dispatchModalOpen && dispatchOrder && (
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-lg-61998 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-padding-5-c07e5 admin-font-size-xs-35909 admin-vertical-space-3-6ed54">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-border-b-65fdb admin-padding-bottom-2-f4cc5">
              <div>
                <h3 className="admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  Dispatch Order #{dispatchOrder.order_number || dispatchOrder.id}
                </h3>
                <p className="admin-text-color-slate-500-30426">
                  Pickup: {dispatchOrder.shop_name} · Drop: {dispatchOrder.customer_name}
                </p>
              </div>
              <button onClick={() => setDispatchModalOpen(false)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>

            <div>
              <p className="admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-5-d7c13">
                Online Riders Ranked by H3 Hexagonal Proximity:
              </p>
              {loadingCandidates ? (
                <div className="admin-padding-6-0478c admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c">Searching active GPS rings...</div>
              ) : availableCandidates.length === 0 ? (
                <div className="admin-padding-6-0478c admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c admin-italic-90665">
                  No online KYC-approved riders found nearby in Morena.
                </div>
              ) : (
                <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18 admin-max-height-60-67d7e admin-overflow-y-auto-92bf8">
                  {availableCandidates.map((c) => (
                    <div key={c.id} className="admin-padding-block-2-5-e7ee5 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                      <div>
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                          <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{c.name}</span>
                          {c.inHexagonalCluster && (
                            <span className="admin-background-purple-100-e4340 admin-text-color-purple-700-afc96 admin-font-size-9px-e0988 admin-font-black-7fbb8 admin-padding-inline-1-5-45d82 admin-border-radius-07389">
                              H3 CLUSTER
                            </span>
                          )}
                        </div>
                        <p className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426">
                          {c.distanceToPickupKm} km from store · ★ {c.rating} · {c.active_orders_count} orders active
                        </p>
                      </div>
                      <button
                        onClick={() => handleConfirmAssign(c.id, c.name)}
                        disabled={assigningRiderId === c.id}
                        className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-500-26f1f admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-lg-5f22e admin-font-size-xs-35909"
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
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-sm-2472e admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-padding-5-c07e5 admin-font-size-xs-35909 admin-vertical-space-3-6ed54">
            <h3 className="admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
              Process Payout #{selectedPayout.payout_number}
            </h3>
            <p className="admin-text-color-slate-500-30426">
              Rider: <strong>{selectedPayout.rider_name}</strong> · Amount: <strong>₹{selectedPayout.amount}</strong>
            </p>

            <div className="admin-vertical-space-3-6ed54">
              <div>
                <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-margin-bottom-1-65281">
                  Bank / IMPS Transaction Reference
                </label>
                <input
                  type="text"
                  value={payoutTxRef}
                  onChange={(e) => setPayoutTxRef(e.target.value)}
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                />
              </div>

              <div className="admin-display-flex-60fbb admin-gap-2-77a2a admin-padding-top-2-f46b6">
                <button
                  onClick={() => handleConfirmPayoutAction("reject")}
                  className="admin-width-1-2-b7ce0 admin-padding-block-2-03b4d admin-background-rose-600-25f65 admin-hover-bg-rose-500-f8acc admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-xl-a217b admin-font-size-xs-35909"
                >
                  Reject & Refund
                </button>
                <button
                  onClick={() => handleConfirmPayoutAction("complete")}
                  className="admin-width-1-2-b7ce0 admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-500-26f1f admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-xl-a217b admin-font-size-xs-35909"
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
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-lg-61998 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-font-size-xs-35909">
            <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">
                {selectedZone ? "Edit Delivery Zone" : "Configure New Delivery Zone"}
              </h3>
              <button onClick={() => setZoneModalOpen(false)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="admin-padding-4-8e634 admin-vertical-space-3-6ed54">
              <div>
                <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                  Zone / Cluster Name *
                </label>
                <input
                  type="text"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  placeholder="e.g. Civil Lines & Collectorate"
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                />
              </div>

              <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-5-7e9a2">
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.pincode}
                    onChange={(e) => setZoneForm({ ...zoneForm, pincode: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">City *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.city}
                    onChange={(e) => setZoneForm({ ...zoneForm, city: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Area Landmarks *</label>
                <input
                  type="text"
                  required
                  value={zoneForm.area}
                  onChange={(e) => setZoneForm({ ...zoneForm, area: e.target.value })}
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                />
              </div>

              <div className="admin-display-grid-f3c54 admin-grid-cols-3-be2e8 admin-gap-2-5-7e9a2">
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.delivery_fee}
                    onChange={(e) => setZoneForm({ ...zoneForm, delivery_fee: Number(e.target.value) })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Min Order (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.min_order}
                    onChange={(e) => setZoneForm({ ...zoneForm, min_order: Number(e.target.value) })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">ETA SLA</label>
                  <input
                    type="text"
                    value={zoneForm.estimated_time}
                    onChange={(e) => setZoneForm({ ...zoneForm, estimated_time: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>
              </div>

              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                <button type="button" onClick={() => setZoneModalOpen(false)} className="admin-padding-inline-3-5-e0d9c admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-border-ca6bc admin-text-color-slate-600-2d6fb admin-font-bold-69450">
                  Cancel
                </button>
                <button type="submit" className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-font-bold-69450 admin-box-shadow-xs-cef5b">
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Enrol Modal */}
      {partnerModalOpen && (
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-md-9794a admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-font-size-xs-35909">
            <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">
                {selectedPartner ? "Edit Partner Fleet Member" : "Enrol Delivery Partner Directly"}
              </h3>
              <button onClick={() => setPartnerModalOpen(false)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="admin-padding-4-8e634 admin-vertical-space-3-6ed54">
              <div>
                <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Rider Full Name *</label>
                <input
                  type="text"
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                />
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  required
                  value={partnerForm.phone}
                  onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                  placeholder="9826012345"
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                />
              </div>

              <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-5-7e9a2">
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Vehicle Type</label>
                  <select
                    value={partnerForm.vehicle_type}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_type: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  >
                    <option value="bike">Motorcycle</option>
                    <option value="scooter">Scooter</option>
                    <option value="ev">EV Two-Wheeler</option>
                    <option value="bicycle">Bicycle</option>
                  </select>
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">Vehicle Number</label>
                  <input
                    type="text"
                    value={partnerForm.vehicle_number}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_number: e.target.value.toUpperCase() })}
                    placeholder="MP 06 AB 1234"
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                  />
                </div>
              </div>

              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                <button type="button" onClick={() => setPartnerModalOpen(false)} className="admin-padding-inline-3-5-e0d9c admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-border-ca6bc admin-text-color-slate-600-2d6fb admin-font-bold-69450">
                  Cancel
                </button>
                <button type="submit" className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-font-bold-69450 admin-box-shadow-xs-cef5b">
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
