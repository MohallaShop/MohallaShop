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
  const [activeTab, setActiveTab] = useState<"zones" | "partners" | "assignments">(() => {
    if (initialTab === "partners" || initialTab === "assignments" || initialTab === "zones") return initialTab;
    return "zones";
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
  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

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
    status: "active" as "active" | "inactive" | "on_break",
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
      if (res && res.partners) {
        setPartners(res.partners);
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

  useEffect(() => {
    fetchZones();
    fetchPartners();
    fetchAssignments();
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

  // Filtered zones
  const filteredZones = zones.filter(
    (z) =>
      z.name.toLowerCase().includes(zoneSearch.toLowerCase()) ||
      z.area.toLowerCase().includes(zoneSearch.toLowerCase()) ||
      z.pincode.includes(zoneSearch)
  );

  // Filtered partners
  const filteredPartners = partners.filter(
    (p) =>
      p.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      p.phone.includes(partnerSearch) ||
      (p.vehicle_number || "").toLowerCase().includes(partnerSearch.toLowerCase())
  );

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
      render: (z) => (
        <span className="font-bold text-slate-900 dark:text-white">
          ₹{z.delivery_fee}
        </span>
      ),
    },
    {
      key: "min_order",
      header: "Min Order",
      render: (z) => (
        <span className="font-medium text-slate-700 dark:text-slate-300">
          ₹{z.min_order}
        </span>
      ),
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
      header: "Partner Name & Contact",
      render: (p) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
            {p.name ? p.name.charAt(0).toUpperCase() : "R"}
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{p.name}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">{p.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "vehicle_type",
      header: "Vehicle Details",
      render: (p) => (
        <div>
          <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">{p.vehicle_type}</span>
          {p.vehicle_number && (
            <div className="text-[11px] font-mono text-slate-500 mt-0.5">{p.vehicle_number}</div>
          )}
        </div>
      ),
    },
    {
      key: "active_orders_count",
      header: "Active Orders",
      render: (p) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
          {p.active_orders_count} assigned
        </span>
      ),
    },
    {
      key: "status",
      header: "Availability",
      render: (p) => <StatusBadge status={p.status} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <button
          onClick={() => handleOpenEditPartner(p)}
          className="px-2.5 py-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded border border-purple-200 dark:border-purple-800 cursor-pointer"
        >
          Manage →
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Delivery, Service Areas & Fleet Operations</h2>
          <p className="admin-desc mt-0.5">
            Hyperlocal delivery coverage, pincode zones, fees, delivery SLAs, and delivery partner fleet dispatch.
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
              + Enrol Delivery Partner
            </button>
          )}
        </div>
      </div>

      {/* Overview Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Serviceable Zones</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{zones.length}</div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Active Coverage</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Fleet Partners</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{partners.length}</div>
          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">Riders Onboarded</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Live Deliveries</span>
          <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">{assignments.length}</div>
          <span className="text-[10px] text-slate-400 font-medium">Orders in transit</span>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Base Delivery Fee</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">₹15 – ₹25</div>
          <span className="text-[10px] text-slate-400 font-medium">Hyperlocal SLA</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pt-1">
        {[
          { id: "zones", label: `Service Zones (${zones.length})`, icon: "🗺️" },
          { id: "partners", label: `Delivery Fleet (${partners.length})`, icon: "🛵" },
          { id: "assignments", label: `Active Dispatches (${assignments.length})`, icon: "📦" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-t-lg font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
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

      {/* TAB 1: SERVICE ZONES */}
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

      {/* TAB 2: DELIVERY FLEET */}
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

      {/* TAB 3: ACTIVE DISPATCHES */}
      {activeTab === "assignments" && (
        <div className="space-y-3">
          <div className="admin-card overflow-hidden">
            {loadingAssignments ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading active dispatches...</div>
            ) : assignments.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                <div className="text-3xl mb-2">🛵</div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Active Dispatches</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  All placed orders have been fulfilled or no orders are currently out for delivery.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10px] font-bold text-slate-500 uppercase">
                      <th className="px-3.5 py-2.5">Order ID</th>
                      <th className="px-3.5 py-2.5">Merchant</th>
                      <th className="px-3.5 py-2.5">Customer & Phone</th>
                      <th className="px-3.5 py-2.5">Total Amount</th>
                      <th className="px-3.5 py-2.5">Order Status</th>
                      <th className="px-3.5 py-2.5 text-right">Placed Time</th>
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
                        <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">
                          ₹{ord.total}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge status={ord.order_status} size="sm" />
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-[11px] text-slate-400">
                          {new Date(ord.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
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

      {/* Zone Create / Edit Modal */}
      {zoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                {selectedZone ? "Edit Delivery Zone" : "Configure New Delivery Zone"}
              </h3>
              <button
                onClick={() => setZoneModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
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
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Locality / Area *
                  </label>
                  <input
                    type="text"
                    required
                    value={zoneForm.area}
                    onChange={(e) => setZoneForm({ ...zoneForm, area: e.target.value })}
                    placeholder="e.g. Civil Lines"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={zoneForm.pincode}
                    onChange={(e) => setZoneForm({ ...zoneForm, pincode: e.target.value })}
                    placeholder="476001"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={zoneForm.delivery_fee}
                    onChange={(e) => setZoneForm({ ...zoneForm, delivery_fee: Number(e.target.value) })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={zoneForm.min_order}
                    onChange={(e) => setZoneForm({ ...zoneForm, min_order: Number(e.target.value) })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ETA Window
                  </label>
                  <input
                    type="text"
                    value={zoneForm.estimated_time}
                    onChange={(e) => setZoneForm({ ...zoneForm, estimated_time: e.target.value })}
                    placeholder="15-25 mins"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setZoneModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Create / Edit Modal */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#131B2E] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                {selectedPartner ? "Manage Delivery Partner" : "Enrol New Delivery Partner"}
              </h3>
              <button
                onClick={() => setPartnerModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Rider Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  placeholder="e.g. Rajesh Kushwah"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={partnerForm.phone}
                  onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                  placeholder="+91 98260 12345"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={partnerForm.vehicle_type}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_type: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="bike">Motorcycle / Bike</option>
                    <option value="scooter">Electric Scooter</option>
                    <option value="cycle">Bicycle</option>
                    <option value="auto">Auto / E-Rickshaw</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Vehicle Reg Number
                  </label>
                  <input
                    type="text"
                    value={partnerForm.vehicle_number}
                    onChange={(e) => setPartnerForm({ ...partnerForm, vehicle_number: e.target.value })}
                    placeholder="MP-06-EA-1234"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Availability Status
                </label>
                <select
                  value={partnerForm.status}
                  onChange={(e) => setPartnerForm({ ...partnerForm, status: e.target.value as any })}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  <option value="active">Active & Available for Dispatch</option>
                  <option value="on_break">On Break / Offline</option>
                  <option value="inactive">Inactive / Suspended</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onCancel={() => setConfirmDialog({ isOpen: false, title: "", message: "" })}
        onConfirm={handleConfirmDeleteZone}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDangerous={true}
        requireReason={false}
      />
    </div>
  );
};
