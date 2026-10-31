import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminCustomer } from "../types/admin";

export interface CustomersPageProps {
  initialCustomerId?: number;
  initialStatus?: string;
  initialView?: "directory" | "360";
  initialTab?: string;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({
  initialCustomerId,
  initialStatus,
  initialView,
  initialTab,
}) => {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Full-width Profile vs Drawer Mode
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(initialCustomerId || null);
  const [isFullProfileView, setIsFullProfileView] = useState<boolean>(Boolean(initialCustomerId || initialView === "360"));
  const [customerDetail, setCustomerDetail] = useState<{
    customer: AdminCustomer & { avg_order_value?: number; last_order_date?: string };
    addresses: any[];
    orders: any[];
    transactions?: any[];
    supportTickets?: any[];
    auditLogs?: any[];
    last_order?: any;
  } | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [activeProfileTab, setActiveProfileTab] = useState<"orders" | "transactions" | "addresses" | "support" | "audit" | "notes">(
    (initialTab as any) || "orders"
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Internal Notes State
  const [internalNotes, setInternalNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Confirm Dialog for Consequential Actions
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: "suspend" | "restore" | "flag" | "anonymize";
    requireReason: boolean;
    isDangerous: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    actionType: "suspend",
    requireReason: true,
    isDangerous: true,
  });

  // Edit Customer Modal State
  const [isEditCustomerModalOpen, setIsEditCustomerModalOpen] = useState(false);
  const [savingCustomerEdit, setSavingCustomerEdit] = useState(false);
  const [editCustomerForm, setEditCustomerForm] = useState({
    name: "",
    email: "",
    mobile: "",
    status: "active",
  });

  const handleOpenEditCustomer = (c: any) => {
    setEditCustomerForm({
      name: c.name || "",
      email: c.email || "",
      mobile: c.mobile || "",
      status: c.status || "active",
    });
    setIsEditCustomerModalOpen(true);
  };

  const handleSaveCustomerEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedCustomerId || customerDetail?.customer?.id;
    if (!targetId) return;
    setSavingCustomerEdit(true);
    try {
      const res = await adminApi.updateCustomer(targetId, editCustomerForm);
      if (res && res.success) {
        toast.success(`Customer "${editCustomerForm.name}" updated successfully!`);
        setIsEditCustomerModalOpen(false);
        openCustomerProfile(targetId);
        fetchCustomers();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update customer");
    } finally {
      setSavingCustomerEdit(false);
    }
  };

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
    } catch (err: any) {
      toast.error(err.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, statusFilter, page]);

  // Load customer details
  const openCustomerProfile = async (id: number, useDrawer = false) => {
    setSelectedCustomerId(id);
    setDetailLoading(true);
    if (useDrawer) {
      setDrawerOpen(true);
    } else {
      setIsFullProfileView(true);
    }
    try {
      const data = await adminApi.getCustomer(id);
      setCustomerDetail(data);
      setInternalNotes(data?.customer?.internal_notes || "");
    } catch (err: any) {
      toast.error(err.message || "Failed to load customer profile");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (initialCustomerId) {
      openCustomerProfile(initialCustomerId, false);
    }
  }, [initialCustomerId]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

  const promptStatusChange = (status: "suspend" | "restore" | "flag") => {
    if (!selectedCustomerId) return;
    const isDangerous = status === "suspend";
    const title =
      status === "suspend"
        ? "Suspend Customer Account"
        : status === "restore"
        ? "Restore Customer Account"
        : "Flag Customer for Review";
    const message =
      status === "suspend"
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
    if (!selectedCustomerId) return;
    setConfirmDialog({
      isOpen: true,
      title: "Anonymize Customer Data (GDPR / Privacy Request)",
      message: "This will permanently anonymize customer name, email, and phone number in accordance with privacy laws. This action is irreversible.",
      actionType: "anonymize",
      requireReason: true,
      isDangerous: true,
    });
  };

  const handleConfirmAction = async (reason?: string) => {
    if (!selectedCustomerId) return;
    try {
      if (confirmDialog.actionType === "anonymize") {
        await adminApi.customerPrivacyRequest(selectedCustomerId, "anonymize", reason);
        toast.success("Customer data successfully anonymized");
      } else {
        const nextStatus =
          confirmDialog.actionType === "suspend"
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
    } catch (err: any) {
      toast.error(err.message || "Action failed");
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedCustomerId) return;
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
    } catch (err: any) {
      toast.error(err.message || "Failed to save notes");
    } finally {
      setIsSavingNotes(false);
    }
  };

  const columns: Column<AdminCustomer>[] = [
    {
      key: "name",
      header: "Customer Name & Mobile",
      render: (c) => (
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
          <div className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-full-ac204 admin-background-purple-100-e4340 admin-dark-bg-purple-950-6dc8c admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-font-black-7fbb8 admin-font-size-xs-35909 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-shrink-0-012fb admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9">
            {c.name ? c.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">{c.name || "Customer"}</div>
            <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-mono-0e657 admin-margin-top-0-5-15e1b">{c.mobile}</div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (c) => <span className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">{c.email || "—"}</span>,
    },
    {
      key: "total_orders",
      header: "Orders",
      render: (c) => (
        <span className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-xs-35909 admin-font-bold-69450 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
          {c.total_orders ?? 0}
        </span>
      ),
    },
    {
      key: "total_spend",
      header: "Total Spend",
      render: (c) => (
        <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
          ₹{(c.total_spend ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "last_order_date",
      header: "Last Order",
      render: (c) => (
        <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-11px-d058c">
          {c.last_order_date ? new Date(c.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Never"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <StatusBadge status={c.status || "active"} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEditCustomer(c);
            }}
            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-100-34d54 admin-dark-hover-bg-slate-800-16ce4 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-300-35496 admin-cursor-pointer-34516"
          >
            ✏️ Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openCustomerProfile(c.id, false);
            }}
            className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-box-shadow-2xs-ea11c admin-transition-colors-ceb69 admin-cursor-pointer-34516"
          >
            Customer 360 →
          </button>
        </div>
      ),
    },
  ];

  const cust = customerDetail?.customer;
  const orders = customerDetail?.orders || [];
  const transactions = customerDetail?.transactions || [];
  const addresses = customerDetail?.addresses || [];
  const supportTickets = customerDetail?.supportTickets || [];
  const auditLogs = customerDetail?.auditLogs || [];
  const cleanMobile = cust?.mobile ? cust.mobile.replace(/\D/g, "") : "";

  const mobileCardRender = (c: any) => (
    <div className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
      <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
        <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12px-69cdf admin-leading-tight-e9fad admin-truncate-f283e">
            {c.name || "Unnamed Customer"}
          </div>
          <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b admin-truncate-f283e admin-leading-tight-e9fad">
            {c.mobile || "—"} · {c.email || "No email"}
          </div>
        </div>
        <StatusBadge status={c.status || "active"} size="sm" />
      </div>

      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
        <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
          Orders: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41 admin-font-bold-69450">{c.total_orders ?? 0}</strong>
          <span className="admin-margin-inline-1-0da48 admin-text-color-slate-300-02d45 admin-dark-text-slate-600-d8ef3">·</span>
          Spent: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41 admin-font-bold-69450">₹{(c.total_spend ?? 0).toLocaleString("en-IN")}</strong>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomerProfile(c.id, false);
          }}
          className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
        >
          Customer 360 →
        </button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────
  // RENDER: FULL-WIDTH CUSTOMER 360 COMMAND CENTER VIEW
  // ─────────────────────────────────────────────────────────────
  if (isFullProfileView && cust) {
    return (
      <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7 animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-3-1004c admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-3-5-56796 admin-sm-p-4-18845 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedCustomerId(null);
              }}
              className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-gap-1-5-58284 admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="admin-height-4-11e59 admin-width-px-47a69 admin-background-slate-200-5793d admin-dark-bg-slate-700-3423e admin-display-none-99d72 admin-sm-block-676c9" />
            <div>
              <div className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-uppercase-117ec admin-tracking-widest-08cc9">
                Customer 360 Dossier
              </div>
              <h1 className="admin-font-size-base-4ee73 admin-sm-text-lg-12f38 admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">
                {cust.name || "Customer Account"} <span className="admin-font-mono-0e657 admin-text-color-slate-400-8d44c admin-font-size-sm-fc747 admin-font-semibold-e83a7">#CUST-{cust.id}</span>
              </h1>
            </div>
          </div>

          {/* Quick Contact & Action Buttons */}
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-flex-wrap-1eb5c">
            <button
              type="button"
              onClick={() => handleOpenEditCustomer(cust)}
              className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-border-ca6bc admin-border-slate-300-35496 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-cursor-pointer-34516"
            >
              ✏️ Edit Customer
            </button>
            {cust.mobile && (
              <>
                <a
                  href={`tel:${cust.mobile}`}
                  className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-gap-1-5-58284 admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-hover-bg-emerald-100-8c8cc admin-transition-colors-ceb69"
                >
                  <span>📞</span> Call
                </a>
                <a
                  href={`https://wa.me/${cleanMobile.startsWith("91") ? cleanMobile : "91" + cleanMobile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-gap-1-5-58284 admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-500-1d40a admin-hover-bg-emerald-600-0e1b6 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-colors-ceb69"
                >
                  <span>💬</span> WhatsApp
                </a>
              </>
            )}

            {cust.status === "suspended" ? (
              <button
                type="button"
                onClick={() => promptStatusChange("restore")}
                className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Restore Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => promptStatusChange("suspend")}
                className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-800-b33ba admin-hover-bg-rose-100-c29b4 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Suspend Account
              </button>
            )}

            {cust.status !== "flagged" && (
              <button
                type="button"
                onClick={() => promptStatusChange("flag")}
                className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-800-a76b7 admin-hover-bg-amber-100-fab25 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Flag for Review
              </button>
            )}

            <button
              type="button"
              onClick={promptPrivacyRequest}
              className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-hover-bg-slate-200-70656 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              Anonymize PII
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(`Name: ${cust.name}\nMobile: ${cust.mobile}\nEmail: ${cust.email || "N/A"}`, "Customer info")}
              className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-hover-bg-purple-100-7d8ae admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              Copy Info
            </button>
          </div>
        </div>

        {/* Customer Identity Hero Card & KPI Metrics Grid */}
        <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-3-19d9b admin-gap-4-0c3bc">
          {/* Identity Card */}
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-vertical-space-3-5-9c6cd">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-5-ef22b">
              <div className="admin-width-14-7e74e admin-height-14-73a13 admin-border-radius-2xl-68f2d admin-background-gradient-to-br-39b2e admin-from-6c2bd9-d6b8c admin-to-ec4899-fbb0a admin-text-color-white-72a4c admin-font-black-7fbb8 admin-font-size-xl-d5c9b admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-shrink-0-012fb admin-box-shadow-md-febc3">
                {cust.name ? cust.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <h3 className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-base-4ee73 admin-truncate-f283e">{cust.name || "Customer"}</h3>
                  <StatusBadge status={cust.status || "active"} size="sm" />
                </div>
                <div className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-font-mono-0e657 admin-margin-top-0-5-15e1b">{cust.mobile || "—"}</div>
                <div className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-truncate-f283e">{cust.email || "No email on file"}</div>
              </div>
            </div>

            <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-77a2a admin-font-size-xs-35909">
              <div>
                <span className="admin-font-size-10px-1dc57 admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-display-block-0214b">Registered On</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                  {cust.created_at ? new Date(cust.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-display-block-0214b">Last Active</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                  {cust.last_order_date ? new Date(cust.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                </span>
              </div>
            </div>
          </div>

          {/* KPI Metrics - Spanning 2 Columns */}
          <div className="admin-lg-col-span-2-422d1 admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-sm-grid-cols-4-898c0 admin-gap-3-1004c">
            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace">
                Total Orders
              </span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                {cust.total_orders ?? 0}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-font-semibold-e83a7">
                {cust.total_orders ? "Fulfilled Checkouts" : "New Account"}
              </span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace">
                Lifetime Spend
              </span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                ₹{(cust.total_spend ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-semibold-e83a7">
                Gross Marketplace Value
              </span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace">
                Avg Order Value
              </span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                ₹{(cust.avg_order_value ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-medium-2689f">
                Per successful cart
              </span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace">
                Wallet Balance
              </span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-margin-block-1-93b32">
                ₹{cust.wallet_balance ?? 0}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-medium-2689f">
                Store Credit / Cashback
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-overflow-hidden-2cd02">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-inline-3-0e17f admin-padding-top-2-f46b6 admin-overflow-x-auto-1384f">
            {[
              { id: "orders", label: `Order History (${orders.length})`, icon: "🛍️" },
              { id: "transactions", label: `Payments & Refunds (${transactions.length})`, icon: "💳" },
              { id: "addresses", label: `Addresses on File (${addresses.length})`, icon: "📍" },
              { id: "support", label: `Support Tickets (${supportTickets.length})`, icon: "🎧" },
              { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: "📜" },
              { id: "notes", label: "Super Admin Notes", icon: "📝" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveProfileTab(tab.id as any)}
                className={`admin-padding-inline-4-f0fae admin-padding-block-2-5-e7ee5 admin-border-radius-t-lg-bc0d7 admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-whitespace-nowrap-e82ae admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a ${
                  activeProfileTab === tab.id
                    ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-50-bd181 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-border-b-2-65ac0 admin-border-6c2bd9-97982 admin-font-extrabold-0ce2a"
                    : "admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-hover-text-slate-900-82ef9 admin-dark-hover-text-white-48a4d"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Orders */}
          <div className="admin-padding-4-8e634 admin-sm-p-5-f704b">
            {activeProfileTab === "orders" && (
              <div className="admin-vertical-space-3-6ed54">
                {orders.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf">
                    <div className="admin-font-size-4xl-a9569 admin-margin-bottom-2-a77ed">📦</div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">No Orders Placed Yet</h4>
                    <p className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-margin-top-1-b6b02">
                      This customer has not completed any orders on MohallaShop yet.
                    </p>
                  </div>
                ) : (
                  <div className="admin-overflow-x-auto-1384f">
                    <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                      <thead>
                        <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10-5px-b486a admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Number</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Date</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Shop / Merchant</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Items</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Total Amount</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Payment</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                        {orders.map((ord: any) => (
                          <tr key={ord.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                              {ord.order_number || `#ORD-${ord.id}`}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426">
                              {new Date(ord.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                              {ord.shop_name || "Merchant Store"}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                              {ord.items?.length || 1} items
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                              ₹{ord.total}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-uppercase-117ec admin-font-bold-69450 admin-font-size-10px-1dc57 admin-text-color-slate-500-30426">
                              {ord.payment_method} · {ord.payment_status}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">
                              <StatusBadge status={ord.order_status} size="sm" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Transactions */}
            {activeProfileTab === "transactions" && (
              <div>
                {transactions.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf">
                    <div className="admin-font-size-4xl-a9569 admin-margin-bottom-2-a77ed">💳</div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">No Payment Transactions</h4>
                    <p className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-margin-top-1-b6b02">
                      No online payments or refund records found.
                    </p>
                  </div>
                ) : (
                  <div className="admin-overflow-x-auto-1384f">
                    <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                      <thead>
                        <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10-5px-b486a admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Txn Reference</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Ref</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Payment Gateway</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Amount</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Status</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                        {transactions.map((tx: any) => (
                          <tr key={tx.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                              {tx.transaction_id || `TXN-${tx.id * 8921}`}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                              {tx.order_number || `#${tx.order_id}`}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-uppercase-117ec admin-font-bold-69450 admin-font-size-10-5px-b486a admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                              {tx.payment_method || "COD"}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                              ₹{tx.amount}
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">
                              <StatusBadge status={tx.status} size="sm" />
                            </td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc admin-text-color-slate-400-8d44c">
                              {new Date(tx.created_at).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Saved Addresses */}
            {activeProfileTab === "addresses" && (
              <div>
                {addresses.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf">
                    <div className="admin-font-size-4xl-a9569 admin-margin-bottom-2-a77ed">📍</div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">No Saved Delivery Addresses</h4>
                    <p className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-margin-top-1-b6b02">
                      Customer has not added any addresses to their profile.
                    </p>
                  </div>
                ) : (
                  <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-2-e4d6f admin-lg-grid-cols-3-19d9b admin-gap-3-5-ef22b">
                    {addresses.map((a: any) => (
                      <div
                        key={a.id}
                        className="admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-2-6f7e0"
                      >
                        <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                          <span className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-font-size-xs-35909">
                            <span>🏷️</span>
                            <span>{a.tag || "Delivery Location"}</span>
                          </span>
                          {a.is_default === 1 && (
                            <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-emerald-700-cf2c3 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-7d329 admin-dark-text-emerald-300-97840 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8">
                              Primary Default
                            </span>
                          )}
                        </div>
                        <div className="admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-font-size-xs-35909 admin-leading-relaxed-6b189">
                          {a.house ? `${a.house}, ` : ""}{a.street ? `${a.street}, ` : ""}{a.area ? `${a.area}, ` : ""}{a.city} — {a.pincode}
                        </div>
                        {a.phone && (
                          <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-200-50-650f4 admin-dark-border-slate-800-2072c">
                            Receiver: {a.name || "Customer"} ({a.phone})
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Support */}
            {activeProfileTab === "support" && (
              <div className="admin-vertical-space-3-6ed54">
                {supportTickets.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf">
                    <div className="admin-font-size-4xl-a9569 admin-margin-bottom-2-a77ed">🎧</div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">No Support Inquiries</h4>
                    <p className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-margin-top-1-b6b02">
                      No support tickets or customer complaints reported.
                    </p>
                  </div>
                ) : (
                  supportTickets.map((st: any) => (
                    <div
                      key={st.id}
                      className="admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-2-6f7e0"
                    >
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                          <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909">{st.ticket_number}</span>
                          <span className="admin-font-bold-69450 admin-font-size-xs-35909 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{st.subject}</span>
                        </div>
                        <StatusBadge status={st.status} size="sm" />
                      </div>
                      <p className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-font-size-xs-35909">{st.message}</p>
                      {st.internal_notes && (
                        <div className="admin-padding-2-5-9fe52 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-purple-100-3620d admin-dark-border-purple-800-60-9b8d3 admin-font-size-xs-35909 admin-text-color-purple-900-15738 admin-dark-text-purple-200-bd1a3">
                          <strong>Admin Note:</strong> {st.internal_notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 5: Audit Log */}
            {activeProfileTab === "audit" && (
              <div className="admin-vertical-space-3-6ed54">
                {auditLogs.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf">
                    <div className="admin-font-size-4xl-a9569 admin-margin-bottom-2-a77ed">📜</div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-size-sm-fc747">No Audit Entries Recorded</h4>
                    <p className="admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-max-width-sm-2472e admin-margin-inline-auto-0e12d admin-margin-top-1-b6b02">
                      No administrative changes or security events logged for this customer.
                    </p>
                  </div>
                ) : (
                  auditLogs.map((log: any) => (
                    <div
                      key={log.id}
                      className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-1-da7c3"
                    >
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-xs-35909">
                        <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003">{log.action}</span>
                        <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c">
                          {new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        </span>
                      </div>
                      <div className="admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                        Admin: <strong>{log.admin_name}</strong> · Reason: {log.reason || "Operational action"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 6: Notes */}
            {activeProfileTab === "notes" && (
              <div className="admin-vertical-space-3-6ed54 admin-max-width-3xl-fa3f7">
                <div>
                  <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909">Internal Administrative Notes</h4>
                  <p className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-margin-top-0-5-15e1b">
                    Confidential remarks visible only to authorized internal staff and administrators.
                  </p>
                </div>
                <textarea
                  rows={5}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Record customer preferences, verification remarks, or fraud investigation notes..."
                  className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-3-eb6e8 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-focus-outline-none-55d04 admin-focus-ring-2-608dd admin-focus-ring-purple-600-7414a"
                />
                <button
                  type="button"
                  disabled={isSavingNotes}
                  onClick={handleSaveNotes}
                  className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
                >
                  {isSavingNotes ? "Saving..." : "Save Internal Note"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Edit Customer Modal */}
        {isEditCustomerModalOpen && (
          <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-md-9794a admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-font-size-xs-35909">
              <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">
                  Edit Customer Account Details
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditCustomerModalOpen(false)}
                  className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveCustomerEdit} className="admin-padding-4-8e634 admin-vertical-space-3-6ed54">
                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                    Customer Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editCustomerForm.name}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, name: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={editCustomerForm.mobile}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, mobile: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                  />
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editCustomerForm.email}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, email: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                    Account Status
                  </label>
                  <select
                    value={editCustomerForm.status}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, status: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="flagged">Flagged</option>
                  </select>
                </div>

                <div className="admin-display-flex-60fbb admin-justify-content-end-76ddb admin-gap-2-77a2a admin-padding-top-2-21151 admin-border-t-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                  <button
                    type="button"
                    onClick={() => setIsEditCustomerModalOpen(false)}
                    className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-text-color-slate-600-2d6fb admin-hover-bg-slate-100-34d54 admin-cursor-pointer-34516"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCustomerEdit}
                    className="admin-padding-inline-4-8e634 admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-background-purple-600-14313 admin-hover-bg-purple-700-a5fc0 admin-text-color-white-72a4c admin-font-bold-69450 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
                  >
                    {savingCustomerEdit ? "Saving..." : "Save Customer Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Confirmation Dialog */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
          onConfirm={handleConfirmAction}
          title={confirmDialog.title}
          message={confirmDialog.message}
          isDangerous={confirmDialog.isDangerous}
          requireReason={confirmDialog.requireReason}
          reasonPlaceholder="Mandatory operational justification for the audit trail..."
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: FULL-WIDTH CUSTOMER DIRECTORY TABLE VIEW
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Customer Directory & 360 Profiles</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Registered customer accounts, order histories, account status controls, and data privacy operations.
          </p>
        </div>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer by name, mobile, or email..."
        totalCount={total}
        itemLabel="customers"
        hasActiveFilters={search !== "" || statusFilter !== "all"}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("all");
          setPage(1);
        }}
        filters={[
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
        ]}
      />

      <DataTable
        columns={columns}
        data={customers}
        keyExtractor={(c) => c.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={(c) => openCustomerProfile(c.id, false)}
        mobileCardRender={mobileCardRender}
        emptyTitle="No customers found"
        emptyDescription="No customer accounts match your search parameters."
      />

      {/* Confirmation Dialog for Sensitive Actions */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDangerous={confirmDialog.isDangerous}
        requireReason={confirmDialog.requireReason}
        reasonPlaceholder="Mandatory operational justification for the audit trail..."
      />
    </div>
  );
};
