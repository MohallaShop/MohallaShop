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
          <div className="admin-delivery-page__section-57ab311">{z.name}</div>
          <div className="admin-delivery-page__section-fc187a7">
            {z.area}, {z.city} — <span className="admin-delivery-page__text-020e8c4">{z.pincode}</span>
          </div>
        </div>
      ),
    },
    {
      key: "delivery_fee",
      header: "Delivery Fee",
      render: (z) => <span className="admin-delivery-page__text-f94606c">₹{z.delivery_fee}</span>,
    },
    {
      key: "min_order",
      header: "Min Order",
      render: (z) => <span className="admin-delivery-page__text-3e3495e">₹{z.min_order}</span>,
    },
    {
      key: "estimated_time",
      header: "ETA SLA",
      render: (z) => (
        <span className="admin-delivery-page__badge-67a6bfd">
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
        <div className="admin-delivery-page__layout-c782862">
          <button
            onClick={() => handleOpenEditZone(z)}
            className="admin-delivery-page__action-bfa25e8"
          >
            Edit
          </button>
          <button
            onClick={() => handlePromptDeleteZone(z)}
            className="admin-delivery-page__action-4d2c03e"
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
        <div className="admin-delivery-page__layout-0e64940">
          <div className="admin-delivery-page__section-bb2940b">
            <div className="admin-delivery-page__badge-dc42915">
              {p.name ? p.name.charAt(0).toUpperCase() : "R"}
            </div>
            <span
              className={`admin-delivery-page__badge-04d8846 ${
                p.is_online ? "admin-delivery-page__text-9aac203" : "admin-delivery-page__text-649f3ea"
              }`}
            />
          </div>
          <div>
            <div className="admin-delivery-page__layout-ac14697">
              <span>{p.name}</span>
              {p.kyc_status === "approved" && <span title="KYC Approved" className="admin-delivery-page__text-c1642f8">✓</span>}
            </div>
            <div className="admin-delivery-page__section-cf820f4">{p.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "vehicle_type",
      header: "Vehicle & Index",
      render: (p) => (
        <div>
          <span className="admin-delivery-page__text-bb9fd1f">
            {p.vehicle_type}
          </span>
          {p.vehicle_number && (
            <div className="admin-delivery-page__section-806da7f">{p.vehicle_number}</div>
          )}
          {p.h3_index && (
            <div className="admin-delivery-page__section-2575e52">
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
          className={`admin-delivery-page__badge-20b2c96 ${
            p.kyc_status === "approved"
              ? "admin-delivery-page__text-1808070"
              : p.kyc_status === "rejected"
              ? "admin-delivery-page__text-bdb378d"
              : "admin-delivery-page__text-4f01540"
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
          <span className="admin-delivery-page__text-179633a">
            ★ {(p.rating || 4.9).toFixed(2)}
          </span>
          <div className="admin-delivery-page__section-9b2b749">
            {p.active_orders_count || 0} active / {p.completed_orders_count || 0} done
          </div>
        </div>
      ),
    },
    {
      key: "wallet_balance",
      header: "Wallet Balance",
      render: (p) => (
        <span className="admin-delivery-page__text-179633a">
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
        <div className="admin-delivery-page__layout-c782862">
          <button
            onClick={() => handleViewRiderDetails(p.id)}
            className="admin-delivery-page__action-bfa25e8"
          >
            Review Docs →
          </button>
          <button
            onClick={() => handleToggleSuspendRider(p.id, p.status)}
            className={`admin-delivery-page__action-ca7b0de ${
              p.status === "suspended"
                ? "admin-delivery-page__action-acc0b91"
                : "admin-delivery-page__action-76607a7"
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
    <div className="admin-delivery-page__section-74cc372">
      <div className="admin-delivery-page__layout-f81e2c6">
        <div>
          <h2 className="admin-heading">Delivery Fleet Operations & Partner Management</h2>
          <p className="admin-delivery-page__body-text-eac8861 admin-desc">
            Uber H3 location index matching, rider KYC verifications, manual and automatic order dispatches, and daily payouts.
          </p>
        </div>

        <div className="admin-delivery-page__layout-412a848">
          {activeTab === "zones" && (
            <button
              onClick={handleOpenCreateZone}
              className="admin-delivery-page__action-0d5324e admin-btn-action"
            >
              + Add Delivery Zone
            </button>
          )}
          {activeTab === "partners" && (
            <button
              onClick={handleOpenCreatePartner}
              className="admin-delivery-page__action-0d5324e admin-btn-action"
            >
              + Enrol Partner Directly
            </button>
          )}
        </div>
      </div>

      {/* Overview Metric Strip */}
      <div className="admin-delivery-page__layout-9958827">
        <div className="admin-delivery-page__section-62b1ccf admin-card">
          <span className="admin-delivery-page__text-b9f7be8">Total Fleet</span>
          <div className="admin-delivery-page__section-6b3516c">{partners.length}</div>
          <span className="admin-delivery-page__text-46d635f">{onlineCount} Online Now</span>
        </div>
        <div className="admin-delivery-page__section-62b1ccf admin-card">
          <span className="admin-delivery-page__text-b9f7be8">Pending KYC</span>
          <div className="admin-delivery-page__section-ddcc6ab">{pendingKycRiders.length}</div>
          <span className="admin-delivery-page__text-d89b252">Awaiting Review</span>
        </div>
        <div className="admin-delivery-page__section-62b1ccf admin-card">
          <span className="admin-delivery-page__text-b9f7be8">Live Deliveries</span>
          <div className="admin-delivery-page__section-52b71f8">{assignments.length}</div>
          <span className="admin-delivery-page__text-e74acda">In Transit / Ready</span>
        </div>
        <div className="admin-delivery-page__section-62b1ccf admin-card">
          <span className="admin-delivery-page__text-b9f7be8">Pending Payouts</span>
          <div className="admin-delivery-page__section-7b0a563">{payouts.filter((p) => p.status === "pending").length}</div>
          <span className="admin-delivery-page__text-d89b252">Withdrawal Requests</span>
        </div>
        <div className="admin-delivery-page__section-62b1ccf admin-card">
          <span className="admin-delivery-page__text-b9f7be8">Service Zones</span>
          <div className="admin-delivery-page__section-6b3516c">{zones.length}</div>
          <span className="admin-delivery-page__text-4912d06">Morena Hubs</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-delivery-page__layout-7cf2fee">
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
            className={`admin-delivery-page__action-737e1a3 ${
              activeTab === tab.id
                ? "admin-delivery-page__action-5221f8b"
                : "admin-delivery-page__action-dc56410"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: FLEET DIRECTORY */}
      {activeTab === "partners" && (
        <div className="admin-delivery-page__section-5539ba3">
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
        <div className="admin-delivery-page__section-5539ba3">
          {pendingKycRiders.length === 0 ? (
            <div className="admin-delivery-page__section-3fff139 admin-card">
              <div className="admin-delivery-page__section-ba8f088">🎉</div>
              <h4 className="admin-delivery-page__heading-5bca96f">All Rider KYCs Processed!</h4>
              <p className="admin-delivery-page__body-text-377ca18">There are no pending documents waiting for admin review right now.</p>
            </div>
          ) : (
            <div className="admin-delivery-page__layout-f087d66">
              {pendingKycRiders.map((rider) => (
                <div key={rider.id} className="admin-delivery-page__section-f97b21f admin-card">
                  <div className="admin-delivery-page__layout-b3eb810">
                    <div>
                      <h4 className="admin-delivery-page__heading-f1f0d74">{rider.name}</h4>
                      <p className="admin-delivery-page__body-text-f1615c5">+91 {rider.phone}</p>
                    </div>
                    <span className="admin-delivery-page__badge-86e0a61">
                      {rider.kyc_status}
                    </span>
                  </div>

                  <div className="admin-delivery-page__panel-27a19ff">
                    <p>Vehicle: <strong>{rider.vehicle_type?.toUpperCase()} ({rider.vehicle_number || "Not given"})</strong></p>
                    <p>Driving Licence: <strong>{rider.driving_license_number || "Not provided"}</strong></p>
                    <p>Payout Method: <strong>{rider.upi_id || rider.bank_account_number || "Not provided"}</strong></p>
                  </div>

                  <div className="admin-delivery-page__layout-f055bfa">
                    <button
                      onClick={() => handleViewRiderDetails(rider.id)}
                      className="admin-delivery-page__action-fc1fae2"
                    >
                      View Uploads
                    </button>
                    <button
                      onClick={() => handleApproveKyc(rider.id, rider.name)}
                      disabled={processingKycId === rider.id}
                      className="admin-delivery-page__action-9766e74"
                    >
                      {processingKycId === rider.id ? "Approving..." : "Approve ✓"}
                    </button>
                    <button
                      onClick={() => handleOpenRejectKycModal(rider.id)}
                      className="admin-delivery-page__action-0985520"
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
        <div className="admin-delivery-page__section-5539ba3">
          <div className="admin-delivery-page__section-51e4878 admin-card">
            {loadingAssignments ? (
              <div className="admin-delivery-page__section-a8574b2">Loading active dispatches...</div>
            ) : assignments.length === 0 ? (
              <div className="admin-delivery-page__section-3fff139">
                <div className="admin-delivery-page__section-ba8f088">🛵</div>
                <h4 className="admin-delivery-page__heading-56f8715">No Active Dispatches</h4>
                <p className="admin-delivery-page__body-text-78eb530">All orders fulfilled or no orders in transit.</p>
              </div>
            ) : (
              <div className="admin-delivery-page__section-fad1f42">
                <table className="admin-delivery-page__table-dfefcc1">
                  <thead>
                    <tr className="admin-delivery-page__row-884bb00">
                      <th className="admin-delivery-page__column-heading-63fc2f7">Order ID</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Merchant</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Customer & Phone</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Assigned Rider</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Delivery OTP</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Status</th>
                      <th className="admin-delivery-page__column-heading-2b6b213">Dispatch Action</th>
                    </tr>
                  </thead>
                  <tbody className="admin-delivery-page__tbody-03931f2">
                    {assignments.map((ord) => (
                      <tr key={ord.id} className="admin-delivery-page__row-ad46417">
                        <td className="admin-delivery-page__cell-4993d37">
                          {ord.order_number || `#${ord.id}`}
                        </td>
                        <td className="admin-delivery-page__cell-0b1e6f4">
                          {ord.shop_name}
                        </td>
                        <td className="admin-delivery-page__cell-a83d97f">
                          <div className="admin-delivery-page__section-b63981e">{ord.customer_name || "Customer"}</div>
                          <div className="admin-delivery-page__section-4c08efa">{ord.customer_phone || "—"}</div>
                        </td>
                        <td className="admin-delivery-page__cell-a83d97f">
                          {ord.rider_name ? (
                            <div>
                              <div className="admin-delivery-page__section-b63981e">{ord.rider_name}</div>
                              <div className="admin-delivery-page__section-4c08efa">{ord.rider_phone}</div>
                            </div>
                          ) : (
                            <span className="admin-delivery-page__text-8455b9f">Unassigned</span>
                          )}
                        </td>
                        <td className="admin-delivery-page__cell-4ebaf5a">
                          {ord.delivery_otp || "—"}
                        </td>
                        <td className="admin-delivery-page__cell-a83d97f">
                          <StatusBadge status={ord.delivery_status || ord.order_status} size="sm" />
                        </td>
                        <td className="admin-delivery-page__cell-63c6f5d">
                          <button
                            onClick={() => handleOpenDispatchModal(ord)}
                            className="admin-delivery-page__action-11b3fde"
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
        <div className="admin-delivery-page__section-5539ba3">
          <div className="admin-delivery-page__section-51e4878 admin-card">
            {loadingPayouts ? (
              <div className="admin-delivery-page__section-a8574b2">Loading payout records...</div>
            ) : payouts.length === 0 ? (
              <div className="admin-delivery-page__section-3fff139">
                <h4 className="admin-delivery-page__heading-56f8715">No Payout Requests</h4>
                <p className="admin-delivery-page__body-text-78eb530">No withdrawals requested by riders yet.</p>
              </div>
            ) : (
              <div className="admin-delivery-page__section-fad1f42">
                <table className="admin-delivery-page__table-dfefcc1">
                  <thead>
                    <tr className="admin-delivery-page__row-884bb00">
                      <th className="admin-delivery-page__column-heading-63fc2f7">Payout Reference</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Rider Details</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Amount</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Method & Account Snapshot</th>
                      <th className="admin-delivery-page__column-heading-63fc2f7">Status</th>
                      <th className="admin-delivery-page__column-heading-2b6b213">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="admin-delivery-page__tbody-03931f2">
                    {payouts.map((p) => (
                      <tr key={p.id} className="admin-delivery-page__row-ad46417">
                        <td className="admin-delivery-page__cell-3de0a4a">
                          {p.payout_number}
                        </td>
                        <td className="admin-delivery-page__cell-a83d97f">
                          <div className="admin-delivery-page__section-b63981e">{p.rider_name}</div>
                          <div className="admin-delivery-page__section-4c08efa">{p.rider_phone}</div>
                        </td>
                        <td className="admin-delivery-page__cell-7e5c9a3">
                          ₹{p.amount}
                        </td>
                        <td className="admin-delivery-page__cell-1b6d765">
                          {p.account_details_snapshot || p.method}
                        </td>
                        <td className="admin-delivery-page__cell-a83d97f">
                          <StatusBadge status={p.status} size="sm" />
                        </td>
                        <td className="admin-delivery-page__cell-63c6f5d">
                          {p.status === "pending" ? (
                            <button
                              onClick={() => handleOpenPayoutModal(p)}
                              className="admin-delivery-page__action-bfa25e8"
                            >
                              Process Transfer →
                            </button>
                          ) : (
                            <span className="admin-delivery-page__text-9e0aeea">Settled</span>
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
        <div className="admin-delivery-page__section-5539ba3">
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
        <div className="admin-delivery-page__layout-2ee9300">
          <div className="admin-delivery-page__panel-dc0d690">
            <h3 className="admin-delivery-page__heading-f1f0d74">Reject Rider KYC Application</h3>
            <p className="admin-delivery-page__body-text-d6fa3b3">Provide an exact reason so the partner can correct and resubmit valid documents:</p>
            <form onSubmit={handleConfirmRejectKyc} className="admin-delivery-page__form-342355c">
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Driving licence photo blurred. Please upload clear photo showing validity date."
                className="admin-delivery-page__field-120470a"
              />
              <div className="admin-delivery-page__layout-c33f7bc">
                <button
                  type="button"
                  onClick={() => setKycRejectModalOpen(false)}
                  className="admin-delivery-page__action-c812cd6"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-delivery-page__action-8be4c2c"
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
        widthClass="admin-delivery-page__drawer-width-a801d0a"
      >
        {loadingDetails ? (
          <div className="admin-delivery-page__section-a8574b2">Loading rider profile & documents...</div>
        ) : riderDetails?.rider ? (
          <div className="admin-delivery-page__section-572a5fe">
            {/* Header Details */}
            <div className="admin-delivery-page__panel-a82cae3">
              <div className="admin-delivery-page__layout-b3eb810">
                <div>
                  <h3 className="admin-delivery-page__heading-76a58d9">
                    {riderDetails.rider.name}
                  </h3>
                  <p className="admin-delivery-page__body-text-4043570">+91 {riderDetails.rider.phone}</p>
                </div>
                <div className="admin-delivery-page__layout-412a848">
                  <span
                    className={`admin-delivery-page__badge-7b4b8d5 ${
                      riderDetails.rider.kyc_status === "approved"
                        ? "admin-delivery-page__text-1808070"
                        : "admin-delivery-page__text-4f01540"
                    }`}
                  >
                    KYC: {riderDetails.rider.kyc_status}
                  </span>
                  <span
                    className={`admin-delivery-page__badge-7b4b8d5 ${
                      riderDetails.rider.is_online
                        ? "admin-delivery-page__text-b2aacb7"
                        : "admin-delivery-page__text-3eaea6c"
                    }`}
                  >
                    {riderDetails.rider.is_online ? "Online" : "Offline"}
                  </span>
                </div>
              </div>

              <div className="admin-delivery-page__layout-ae9ee9c">
                <div>
                  <span className="admin-delivery-page__text-745e966">Vehicle:</span>
                  <p className="admin-delivery-page__body-text-2a4784f">
                    {riderDetails.rider.vehicle_type} ({riderDetails.rider.vehicle_number || "None"})
                  </p>
                </div>
                <div>
                  <span className="admin-delivery-page__text-745e966">Wallet Balance:</span>
                  <p className="admin-delivery-page__body-text-36da377">
                    ₹{riderDetails.rider.wallet_balance || 0}
                  </p>
                </div>
                <div>
                  <span className="admin-delivery-page__text-745e966">Rating & Trips:</span>
                  <p className="admin-delivery-page__body-text-36da377">
                    ★ {riderDetails.rider.rating || 4.9} ({riderDetails.rider.completed_orders_count || 0} trips)
                  </p>
                </div>
              </div>
            </div>

            {/* KYC Documents Review */}
            <div>
              <h4 className="admin-delivery-page__heading-2e3cf5a">
                Uploaded Identity Proofs ({riderDetails.documents?.length || 0})
              </h4>
              {riderDetails.documents?.length === 0 ? (
                <p className="admin-delivery-page__body-text-c4a7402">No document uploads found for this partner.</p>
              ) : (
                <div className="admin-delivery-page__layout-3b60c4e">
                  {riderDetails.documents?.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="admin-delivery-page__panel-d34b331"
                    >
                      <div className="admin-delivery-page__layout-b3eb810">
                        <span className="admin-delivery-page__text-ebebbac">
                          {doc.doc_type?.replace(/_/g, " ")}
                        </span>
                        <span className="admin-delivery-page__text-6ccaec5">
                          {doc.status}
                        </span>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-delivery-page__link-e65f47b"
                      >
                        🔗 View Uploaded File
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="admin-delivery-page__layout-087c858">
              <button
                onClick={() => handleApproveKyc(riderDetails.rider.id, riderDetails.rider.name)}
                className="admin-delivery-page__action-2a0a7e2"
              >
                Approve KYC
              </button>
              <button
                onClick={() => handleOpenRejectKycModal(riderDetails.rider.id)}
                className="admin-delivery-page__action-4cc16d8"
              >
                Reject KYC
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* MODAL: H3 Proximity Order Dispatch */}
      {dispatchModalOpen && dispatchOrder && (
        <div className="admin-delivery-page__layout-2ee9300">
          <div className="admin-delivery-page__panel-81d3a96">
            <div className="admin-delivery-page__layout-6b07cab">
              <div>
                <h3 className="admin-delivery-page__heading-f1f0d74">
                  Dispatch Order #{dispatchOrder.order_number || dispatchOrder.id}
                </h3>
                <p className="admin-delivery-page__body-text-d6fa3b3">
                  Pickup: {dispatchOrder.shop_name} · Drop: {dispatchOrder.customer_name}
                </p>
              </div>
              <button onClick={() => setDispatchModalOpen(false)} className="admin-delivery-page__action-dc9be6d">
                ✕
              </button>
            </div>

            <div>
              <p className="admin-delivery-page__body-text-c11c579">
                Online Riders Ranked by H3 Hexagonal Proximity:
              </p>
              {loadingCandidates ? (
                <div className="admin-delivery-page__section-5782c26">Searching active GPS rings...</div>
              ) : availableCandidates.length === 0 ? (
                <div className="admin-delivery-page__section-8c477da">
                  No online KYC-approved riders found nearby in Morena.
                </div>
              ) : (
                <div className="admin-delivery-page__section-1cb981f">
                  {availableCandidates.map((c) => (
                    <div key={c.id} className="admin-delivery-page__layout-8ee6103">
                      <div>
                        <div className="admin-delivery-page__layout-5f4c36e">
                          <span className="admin-delivery-page__text-f94606c">{c.name}</span>
                          {c.inHexagonalCluster && (
                            <span className="admin-delivery-page__text-3bdb794">
                              H3 CLUSTER
                            </span>
                          )}
                        </div>
                        <p className="admin-delivery-page__body-text-262174d">
                          {c.distanceToPickupKm} km from store · ★ {c.rating} · {c.active_orders_count} orders active
                        </p>
                      </div>
                      <button
                        onClick={() => handleConfirmAssign(c.id, c.name)}
                        disabled={assigningRiderId === c.id}
                        className="admin-delivery-page__action-e45b1d5"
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
        <div className="admin-delivery-page__layout-2ee9300">
          <div className="admin-delivery-page__panel-403ab3b">
            <h3 className="admin-delivery-page__heading-f1f0d74">
              Process Payout #{selectedPayout.payout_number}
            </h3>
            <p className="admin-delivery-page__body-text-d6fa3b3">
              Rider: <strong>{selectedPayout.rider_name}</strong> · Amount: <strong>₹{selectedPayout.amount}</strong>
            </p>

            <div className="admin-delivery-page__section-5539ba3">
              <div>
                <label className="admin-delivery-page__field-label-67ae558">
                  Bank / IMPS Transaction Reference
                </label>
                <input
                  type="text"
                  value={payoutTxRef}
                  onChange={(e) => setPayoutTxRef(e.target.value)}
                  className="admin-delivery-page__field-f7fca0c"
                />
              </div>

              <div className="admin-delivery-page__layout-d1d7d9b">
                <button
                  onClick={() => handleConfirmPayoutAction("reject")}
                  className="admin-delivery-page__action-6f72572"
                >
                  Reject & Refund
                </button>
                <button
                  onClick={() => handleConfirmPayoutAction("complete")}
                  className="admin-delivery-page__action-8d85709"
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
        <div className="admin-delivery-page__layout-2ee9300">
          <div className="admin-delivery-page__panel-5e0e233">
            <div className="admin-delivery-page__layout-8576349">
              <h3 className="admin-delivery-page__heading-f1f0d74">
                {selectedZone ? "Edit Delivery Zone" : "Configure New Delivery Zone"}
              </h3>
              <button onClick={() => setZoneModalOpen(false)} className="admin-delivery-page__action-dc9be6d">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="admin-delivery-page__form-2707890">
              <div>
                <label className="admin-delivery-page__field-label-4783741">
                  Zone / Cluster Name *
                </label>
                <input
                  type="text"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  placeholder="e.g. Civil Lines & Collectorate"
                  className="admin-delivery-page__field-08e1ec0"
                />
              </div>

              <div className="admin-delivery-page__layout-3b60c4e">
                <div>
                  <label className="admin-delivery-page__field-label-4783741">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.pincode}
                    onChange={(e) => setZoneForm({ ...zoneForm, pincode: e.target.value })}
                    className="admin-delivery-page__field-f7fca0c"
                  />
                </div>
                <div>
                  <label className="admin-delivery-page__field-label-4783741">City *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.city}
                    onChange={(e) => setZoneForm({ ...zoneForm, city: e.target.value })}
                    className="admin-delivery-page__field-08e1ec0"
                  />
                </div>
              </div>

              <div>
                <label className="admin-delivery-page__field-label-4783741">Area Landmarks *</label>
                <input
                  type="text"
                  required
                  value={zoneForm.area}
                  onChange={(e) => setZoneForm({ ...zoneForm, area: e.target.value })}
                  className="admin-delivery-page__field-08e1ec0"
                />
              </div>

              <div className="admin-delivery-page__layout-4517f19">
                <div>
                  <label className="admin-delivery-page__field-label-4783741">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.delivery_fee}
                    onChange={(e) => setZoneForm({ ...zoneForm, delivery_fee: Number(e.target.value) })}
                    className="admin-delivery-page__field-08e1ec0"
                  />
                </div>
                <div>
                  <label className="admin-delivery-page__field-label-4783741">Min Order (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.min_order}
                    onChange={(e) => setZoneForm({ ...zoneForm, min_order: Number(e.target.value) })}
                    className="admin-delivery-page__field-08e1ec0"
                  />
                </div>
                <div>
                  <label className="admin-delivery-page__field-label-4783741">ETA SLA</label>
                  <input
                    type="text"
                    value={zoneForm.estimated_time}
                    onChange={(e) => setZoneForm({ ...zoneForm, estimated_time: e.target.value })}
                    className="admin-delivery-page__field-08e1ec0"
                  />
                </div>
              </div>

              <div className="admin-delivery-page__layout-b630788">
                <button type="button" onClick={() => setZoneModalOpen(false)} className="admin-delivery-page__action-1338988">
                  Cancel
                </button>
                <button type="submit" className="admin-delivery-page__action-ed2dfc1">
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Enrol Modal */}
      {partnerModalOpen && (
        <div className="admin-delivery-page__layout-2ee9300">
          <div className="admin-delivery-page__panel-a62c4c7">
            <div className="admin-delivery-page__layout-8576349">
              <h3 className="admin-delivery-page__heading-f1f0d74">
                {selectedPartner ? "Edit Partner Fleet Member" : "Enrol Delivery Partner Directly"}
              </h3>
              <button onClick={() => setPartnerModalOpen(false)} className="admin-delivery-page__action-dc9be6d">
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="admin-delivery-page__form-2707890">
              <div>
                <label className="admin-delivery-page__field-label-4783741">Rider Full Name *</label>
                <input
                  type="text"
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="admin-delivery-page__field-08e1ec0"
                />
              </div>

              <div>
                <label className="admin-delivery-page__field-label-4783741">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  required
                  value={partnerForm.phone}
                  onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                  placeholder="9826012345"
                  className="admin-delivery-page__field-f7fca0c"
                />
              </div>

              <div className="admin-delivery-page__layout-3b60c4e">
                <div>
                  <label className="admin-delivery-page__field-label-4783741">Vehicle Type</label>
                  <select
                    value={partnerForm.vehicle_type}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_type: e.target.value })}
                    className="admin-delivery-page__field-08e1ec0"
                  >
                    <option value="bike">Motorcycle</option>
                    <option value="scooter">Scooter</option>
                    <option value="ev">EV Two-Wheeler</option>
                    <option value="bicycle">Bicycle</option>
                  </select>
                </div>
                <div>
                  <label className="admin-delivery-page__field-label-4783741">Vehicle Number</label>
                  <input
                    type="text"
                    value={partnerForm.vehicle_number}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_number: e.target.value.toUpperCase() })}
                    placeholder="MP 06 AB 1234"
                    className="admin-delivery-page__field-f7fca0c"
                  />
                </div>
              </div>

              <div className="admin-delivery-page__layout-b630788">
                <button type="button" onClick={() => setPartnerModalOpen(false)} className="admin-delivery-page__action-1338988">
                  Cancel
                </button>
                <button type="submit" className="admin-delivery-page__action-ed2dfc1">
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
