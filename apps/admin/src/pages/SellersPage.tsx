import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminSeller, SellerDocument } from "../types/admin";

export interface SellersPageProps {
  initialSellerId?: number;
  initialStatus?: string;
  initialTab?: string;
}

export const SellersPage: React.FC<SellersPageProps> = ({ initialSellerId, initialStatus, initialTab }) => {
  const { toast } = useToast();
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 12;

  // Selected Seller for Full Profile View
  const [selectedSellerId, setSelectedSellerId] = useState<number | null>(initialSellerId || null);
  const [isFullProfileView, setIsFullProfileView] = useState<boolean>(Boolean(initialSellerId));
  const [sellerDetail, setSellerDetail] = useState<{
    seller: AdminSeller;
    documents: SellerDocument[];
    products: any[];
    recentOrders: any[];
    auditLogs: any[];
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeProfileTab, setActiveProfileTab] = useState<"kyc" | "bank" | "products" | "orders" | "audit">(
    (initialTab as any) || "kyc"
  );

  // Sensitive Action Confirmation Dialog
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: "approve" | "reject" | "changes_requested" | "suspend" | "reactivate" | "doc_approve" | "doc_reject" | "doc_replacement";
    targetId?: number;
    docId?: number;
    requireReason: boolean;
    isDangerous: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    actionType: "approve",
    requireReason: false,
    isDangerous: false,
  });

  // Edit Seller Details Modal State
  const [isEditSellerModalOpen, setIsEditSellerModalOpen] = useState(false);
  const [savingSellerEdit, setSavingSellerEdit] = useState(false);
  const [editSellerForm, setEditSellerForm] = useState({
    full_name: "",
    store_name: "",
    email: "",
    mobile: "",
    category: "",
    address: "",
    city: "Morena",
    pincode: "476001",
    commission_rate: 5.0,
  });

  const handleOpenEditSeller = (sellerToEdit: AdminSeller) => {
    setEditSellerForm({
      full_name: sellerToEdit.full_name || "",
      store_name: sellerToEdit.store_name || "",
      email: sellerToEdit.email || "",
      mobile: sellerToEdit.mobile || "",
      category: sellerToEdit.category || "Grocery & Staples",
      address: sellerToEdit.address || "",
      city: sellerToEdit.city || "Morena",
      pincode: sellerToEdit.pincode || "476001",
      commission_rate: sellerToEdit.commission_rate ?? 5.0,
    });
    setIsEditSellerModalOpen(true);
  };

  const handleSaveSellerEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedSellerId || sellerDetail?.seller?.id;
    if (!targetId) return;
    setSavingSellerEdit(true);
    try {
      const res = await adminApi.updateSeller(targetId, editSellerForm);
      if (res && res.success) {
        toast.success(`Seller details for "${editSellerForm.store_name}" updated successfully!`);
        setIsEditSellerModalOpen(false);
        openSellerProfile(targetId);
        fetchSellers();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update seller");
    } finally {
      setSavingSellerEdit(false);
    }
  };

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
    } catch (err: any) {
      toast.error(err.message || "Failed to load sellers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();
  }, [search, statusFilter, categoryFilter, page]);

  // Load details if a seller is opened
  const openSellerProfile = async (id: number) => {
    setSelectedSellerId(id);
    setIsFullProfileView(true);
    setDetailLoading(true);
    try {
      const data = await adminApi.getSeller(id);
      setSellerDetail(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load seller details");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (initialSellerId) {
      openSellerProfile(initialSellerId);
    }
  }, [initialSellerId]);

  // Handle action triggers
  const promptSellerStatusChange = (status: "approved" | "rejected" | "changes_requested" | "suspended" | "active") => {
    const isDangerous = ["rejected", "suspended"].includes(status);
    const requireReason = ["rejected", "suspended", "changes_requested"].includes(status);
    let title = `Update Seller Status to ${status.toUpperCase()}`;
    let message = `Are you sure you want to change the operational status of this seller to ${status}?`;

    if (status === "approved" || status === "active") {
      title = status === "active" ? "Reactivate Seller & Store" : "Approve Seller & Store";
      message = "This will reactivate/approve the merchant store and make it available in the central database and customer marketplace.";
    } else if (status === "rejected") {
      title = "Reject Seller Application";
      message = "This will reject the seller registration. A clear explanation is required.";
    } else if (status === "suspended") {
      title = "Suspend Seller Store";
      message = "This will suspend active store operations. Open orders, customer dispute records, and payout balances will be preserved for fulfillment and reconciliation.";
    }

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      actionType: status as any,
      targetId: selectedSellerId || undefined,
      requireReason,
      isDangerous,
    });
  };

  const promptDocStatusChange = (docId: number, status: "approved" | "rejected" | "replacement_requested") => {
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

  const handleConfirmAction = async (reason?: string) => {
    const { actionType, targetId, docId } = confirmDialog;
    if (!targetId) return;

    try {
      if (["approved", "rejected", "changes_requested", "suspended", "active"].includes(actionType)) {
        const res = await adminApi.updateSellerStatus(targetId, actionType, reason);
        toast.success(res.message || "Seller status updated successfully");
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        await openSellerProfile(targetId);
        fetchSellers();
      } else if (docId) {
        let docStatus = "approved";
        if (actionType === "doc_reject") docStatus = "rejected";
        if (actionType === "doc_replacement") docStatus = "replacement_requested";

        const res = await adminApi.updateSellerDocStatus(targetId, docId, docStatus, reason);
        toast.success(res.message || "Document status updated");
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        await openSellerProfile(targetId);
      }
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  const columns: Column<AdminSeller>[] = [
    {
      key: "store_name",
      header: "Store & Owner",
      render: (s) => (
        <div>
          <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">{s.store_name}</div>
          <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b">{s.full_name} · {s.mobile}</div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (s) => <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">{s.category || "Grocery"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.status} size="sm" />,
    },
    {
      key: "products_count",
      header: "Products",
      render: (s) => <span className="admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{s.products_count ?? 0}</span>,
    },
    {
      key: "total_sales",
      header: "Sales GMV",
      render: (s) => (
        <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
          ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "documents",
      header: "KYC Compliance",
      render: (s) => (
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
          <span className={`admin-display-inline-flex-52083 admin-align-items-center-3960f admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-font-size-10-5px-b486a admin-font-bold-69450 ${
            (s.approved_docs ?? 0) === (s.total_docs ?? 0) && (s.total_docs ?? 0) > 0
              ? "admin-background-emerald-100-4d874 admin-text-color-emerald-800-ad1a0 admin-dark-bg-emerald-950-7d329 admin-dark-text-emerald-300-97840"
              : "admin-background-amber-100-735dd admin-text-color-amber-800-5c623 admin-dark-bg-amber-950-14291 admin-dark-text-amber-300-c2f75"
          }`}>
            {s.approved_docs ?? 0}/{s.total_docs ?? 0} verified
          </span>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (s) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openSellerProfile(s.id);
          }}
          className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-box-shadow-2xs-ea11c admin-transition-colors-ceb69 admin-cursor-pointer-34516"
        >
          Seller 360 →
        </button>
      ),
    },
  ];

  const mobileCardRender = (s: AdminSeller) => (
    <div className="admin-padding-3-eb6e8 admin-vertical-space-2-6f7e0 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
      <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
        <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
          <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12-5px-827c1 admin-leading-tight-e9fad admin-truncate-f283e">{s.store_name}</h4>
          <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b admin-truncate-f283e">{s.full_name} · {s.mobile}</div>
        </div>
        <StatusBadge status={s.status} size="sm" />
      </div>

      <div className="admin-display-grid-f3c54 admin-grid-cols-3-be2e8 admin-gap-1-5-58284 admin-padding-2-7660b admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-border-radius-lg-5f22e admin-font-size-10px-1dc57">
        <div>
          <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b admin-truncate-f283e">Category</span>
          <span className="admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-truncate-f283e admin-display-block-0214b">{s.category}</span>
        </div>
        <div>
          <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Products</span>
          <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41">{s.products_count ?? 0}</span>
        </div>
        <div>
          <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Sales</span>
          <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41">₹{(s.total_sales ?? 0).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-top-1-6b7d6">
        <span className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
          Docs: {s.approved_docs ?? 0}/{s.total_docs ?? 0} verified
        </span>
        <button
          onClick={() => openSellerProfile(s.id)}
          className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
        >
          Seller 360 →
        </button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────
  // RENDER: FULL-WIDTH SELLER 360 COMMAND CENTER VIEW
  // ─────────────────────────────────────────────────────────────
  if (isFullProfileView && sellerDetail?.seller) {
    const s = sellerDetail.seller;
    const docs = sellerDetail.documents || [];
    const products = sellerDetail.products || [];
    const recentOrders = sellerDetail.recentOrders || [];
    const auditLogs = sellerDetail.auditLogs || [];

    return (
      <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7 animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-3-1004c admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-3-5-56796 admin-sm-p-4-18845 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedSellerId(null);
              }}
              className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-gap-1-5-58284 admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="admin-height-4-11e59 admin-width-px-47a69 admin-background-slate-200-5793d admin-dark-bg-slate-700-3423e admin-display-none-99d72 admin-sm-block-676c9" />
            <div>
              <div className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-uppercase-117ec admin-tracking-widest-08cc9">
                Seller 360 Dossier & KYC Verification
              </div>
              <h1 className="admin-font-size-base-4ee73 admin-sm-text-lg-12f38 admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">
                {s.store_name} <span className="admin-font-mono-0e657 admin-text-color-slate-400-8d44c admin-font-size-sm-fc747 admin-font-semibold-e83a7">#SELLER-{s.id}</span>
              </h1>
            </div>
          </div>

          {/* Action Controls */}
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-flex-wrap-1eb5c">
            <button
              type="button"
              onClick={() => handleOpenEditSeller(s)}
              className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-border-ca6bc admin-border-slate-300-35496 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            >
              ✏️ Edit Seller Details
            </button>
            {s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("approved")}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b"
              >
                ✓ Approve Seller & Store
              </button>
            )}
            {s.status !== "changes_requested" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("changes_requested")}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-amber-50-67d22 admin-hover-bg-amber-100-fab25 admin-text-color-amber-800-5c623 admin-border-ca6bc admin-border-amber-300-06f21 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Request Corrections
              </button>
            )}
            {s.status !== "rejected" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("rejected")}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-rose-50-0759a admin-hover-bg-rose-100-c29b4 admin-text-color-rose-700-b5442 admin-border-ca6bc admin-border-rose-200-959f4 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Reject Application
              </button>
            )}
            {s.status === "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("suspended")}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-rose-600-25f65 admin-hover-bg-rose-700-498fa admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b"
              >
                Suspend Store Operations
              </button>
            )}
            {s.status === "suspended" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("active")}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
              >
                Reactivate Store
              </button>
            )}
          </div>
        </div>

        {/* Rejection / Note Notice */}
        {s.rejection_reason && (
          <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-800-a76b7 admin-text-color-amber-900-67e74 admin-dark-text-amber-200-ee609 admin-font-size-xs-35909">
            <div className="admin-font-bold-69450 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">Administrative Notice / Reason on Record:</div>
            <div className="admin-margin-top-1-b6b02">{s.rejection_reason}</div>
          </div>
        )}

        {/* Seller Hero Card & KPI Metrics */}
        <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-3-19d9b admin-gap-4-0c3bc">
          {/* Identity Card */}
          <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-vertical-space-3-5-9c6cd">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-5-ef22b">
              <div className="admin-width-14-7e74e admin-height-14-73a13 admin-border-radius-2xl-68f2d admin-background-gradient-to-br-39b2e admin-from-6c2bd9-d6b8c admin-to-ec4899-fbb0a admin-text-color-white-72a4c admin-font-black-7fbb8 admin-font-size-xl-d5c9b admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-shrink-0-012fb admin-box-shadow-md-febc3">
                {s.store_name ? s.store_name.charAt(0).toUpperCase() : "S"}
              </div>
              <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <h3 className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-base-4ee73 admin-truncate-f283e">{s.store_name}</h3>
                  <StatusBadge status={s.status} size="sm" />
                </div>
                <div className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-font-mono-0e657 admin-margin-top-0-5-15e1b">{s.full_name} · {s.mobile}</div>
                <div className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-truncate-f283e">{s.email || "No email on record"}</div>
              </div>
            </div>

            <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-vertical-space-1-5-5a250 admin-font-size-xs-35909 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
              <div>
                <span className="admin-font-size-10px-1dc57 admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-display-block-0214b">Store Location</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  {s.address ? `${s.address}, ` : ""}{s.city}, {s.state} - {s.pincode}
                </span>
              </div>
              <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-77a2a admin-padding-top-1-6b7d6">
                <div>
                  <span className="admin-font-size-10px-1dc57 admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-display-block-0214b">Category</span>
                  <span className="admin-font-bold-69450 admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003">{s.category || "Grocery"}</span>
                </div>
                <div>
                  <span className="admin-font-size-10px-1dc57 admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-display-block-0214b">Operating Hours</span>
                  <span className="admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{s.open_time} - {s.close_time}</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Metrics */}
          <div className="admin-lg-col-span-2-422d1 admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-sm-grid-cols-4-898c0 admin-gap-3-1004c">
            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">Total Sales GMV</span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-font-semibold-e83a7">Gross Fulfilled</span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">Active Products</span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                {s.products_count ?? 0}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-semibold-e83a7">Catalog Listings</span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">KYC Compliance</span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                {s.approved_docs ?? 0}/{s.total_docs ?? 0}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-amber-600-47d65 admin-dark-text-amber-400-fd09e admin-font-semibold-e83a7">Docs Verified</span>
            </div>

            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
              <span className="admin-font-size-10-5px-b486a admin-font-extrabold-0ce2a admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-tracking-wider-09ace">Min Order Value</span>
              <div className="admin-font-size-2xl-3febe admin-font-black-7fbb8 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-block-1-93b32">
                ₹{s.min_order_amount || 99}
              </div>
              <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c admin-font-medium-2689f">Per checkout</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xs-ea11c admin-overflow-hidden-2cd02">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-inline-3-0e17f admin-padding-top-2-f46b6 admin-overflow-x-auto-1384f">
            {[
              { id: "kyc", label: `KYC & Compliance Docs (${docs.length})`, icon: "📑" },
              { id: "bank", label: "Bank & Tax Identifiers", icon: "🏦" },
              { id: "products", label: `Catalog & Products (${products.length})`, icon: "📦" },
              { id: "orders", label: `Recent Orders (${recentOrders.length})`, icon: "🛍️" },
              { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: "📜" },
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

          <div className="admin-padding-4-8e634 admin-sm-p-5-f704b">
            {/* Tab 1: KYC Documents & Review */}
            {activeProfileTab === "kyc" && (
              <div className="admin-vertical-space-4-3e7ce">
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-bottom-2-f4cc5 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                  <div>
                    <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-uppercase-117ec admin-tracking-wider-09ace">
                      Merchant KYC Verification Dossier
                    </h4>
                    <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">
                      Verify merchant identity, business registration, GSTIN, and banking proofs. Mandatory reason required for rejections.
                    </p>
                  </div>
                  <span className="admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27">
                    {docs.filter((d) => d.status === "approved").length} of {docs.length} Approved
                  </span>
                </div>

                {docs.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c admin-font-size-xs-35909">
                    No documents uploaded by merchant yet.
                  </div>
                ) : (
                  <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-2-e4d6f admin-gap-4-0c3bc">
                    {docs.map((doc) => (
                      <div
                        key={doc.id}
                        className="admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-3-6ed54"
                      >
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                          <div>
                            <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-font-size-xs-35909">{doc.doc_type}</span>
                            <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-left-2-c68af admin-font-size-11px-d058c admin-font-mono-0e657">{doc.file_name}</span>
                          </div>
                          <StatusBadge status={doc.status} size="sm" />
                        </div>

                        {doc.file_url && (
                          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-font-size-xs-35909">
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="admin-display-inline-flex-52083 admin-align-items-center-3960f admin-gap-1-5-58284 admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-bold-69450 admin-hover-bg-purple-50-7694d admin-transition-colors-ceb69"
                            >
                              <span>🔍</span> View Document File
                            </a>
                          </div>
                        )}

                        {doc.rejection_reason && (
                          <div className="admin-font-size-11px-d058c admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-800-b33ba">
                            <strong>Feedback:</strong> {doc.rejection_reason}
                          </div>
                        )}

                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-200-60-31108 admin-dark-border-slate-800-2072c">
                          {doc.status !== "approved" && (
                            <button
                              type="button"
                              onClick={() => promptDocStatusChange(doc.id, "approved")}
                              className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-50-ed8b9 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-emerald-300-66f42 admin-dark-border-emerald-800-1e2c8 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                            >
                              ✓ Verify Document
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "replacement_requested")}
                            className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-hover-bg-amber-50-3e162 admin-dark-hover-bg-amber-950-50-ffe5f admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-amber-300-06f21 admin-dark-border-amber-800-a76b7 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                          >
                            Request Correction
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "rejected")}
                            className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-50-2f506 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-rose-300-3b7f9 admin-dark-border-rose-800-b33ba admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Bank & Tax Identifiers */}
            {activeProfileTab === "bank" && (
              <div className="admin-vertical-space-4-3e7ce admin-max-width-3xl-fa3f7">
                <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-3-1004c admin-font-size-xs-35909">
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">Bank Name</span>
                    <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.bank_name || "—"}</span>
                  </div>
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">Account Number</span>
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.account_number || "—"}</span>
                  </div>
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">IFSC Code</span>
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.ifsc_code || "—"}</span>
                  </div>
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">UPI ID</span>
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.upi_id || "—"}</span>
                  </div>
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">GSTIN</span>
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.gstin || "—"}</span>
                  </div>
                  <div className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8">
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-0-5-166af">PAN Number</span>
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">{s.pan_number || "—"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Products */}
            {activeProfileTab === "products" && (
              <div>
                {products.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c admin-font-size-xs-35909">
                    No products cataloged under this store yet.
                  </div>
                ) : (
                  <div className="admin-overflow-x-auto-1384f">
                    <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                      <thead>
                        <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Product Name</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Price</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Stock Quantity</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Category</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Listing Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                        {products.map((p) => (
                          <tr key={p.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{p.name}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{p.price}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">{p.stock}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426">{p.category}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5"><StatusBadge status={p.status || "published"} size="sm" /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Orders */}
            {activeProfileTab === "orders" && (
              <div>
                {recentOrders.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c admin-font-size-xs-35909">
                    No orders fulfilled by this merchant yet.
                  </div>
                ) : (
                  <div className="admin-overflow-x-auto-1384f">
                    <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                      <thead>
                        <tr className="admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-75-3f7dd admin-dark-bg-slate-800-40-f7b29 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-slate-500-30426 admin-uppercase-117ec">
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Number</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Date</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Total Amount</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Payment</th>
                          <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                        {recentOrders.map((o) => (
                          <tr key={o.id} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{o.order_number}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426">{new Date(o.created_at).toLocaleString()}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{o.total}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-uppercase-117ec admin-font-size-10px-1dc57">{o.payment_method} · {o.payment_status}</td>
                            <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5"><StatusBadge status={o.order_status} size="sm" /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: Audit Trail */}
            {activeProfileTab === "audit" && (
              <div className="admin-vertical-space-3-6ed54">
                {auditLogs.length === 0 ? (
                  <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf admin-text-color-slate-400-8d44c admin-font-size-xs-35909">
                    No administrative audit records logged for this seller.
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="admin-padding-3-5-56796 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-1-da7c3 admin-font-size-xs-35909">
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                        <span className="admin-font-bold-69450 admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003">{log.action}</span>
                        <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c">{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                        Admin: <strong>{log.admin_name}</strong> · Reason: {log.reason || "Operational review"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Edit Seller Modal */}
        {isEditSellerModalOpen && (
          <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-950-60-d3538 admin-backdrop-blur-xs-1839a">
            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-width-full-6da6a admin-max-width-lg-a3294 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-font-size-xs-35909">
              <div className="admin-padding-4-8e634 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747">
                  Edit Seller Store & Owner Details
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditSellerModalOpen(false)}
                  className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveSellerEdit} className="admin-padding-4-8e634 admin-vertical-space-3-6ed54">
                <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-3-1004c">
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      Store Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editSellerForm.store_name}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, store_name: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      Owner Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editSellerForm.full_name}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, full_name: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                </div>

                <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-3-1004c">
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={editSellerForm.mobile}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, mobile: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-font-mono-0e657"
                    />
                  </div>
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={editSellerForm.email}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, email: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                    Store Physical Address
                  </label>
                  <input
                    type="text"
                    value={editSellerForm.address}
                    onChange={(e) => setEditSellerForm({ ...editSellerForm, address: e.target.value })}
                    className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                  />
                </div>

                <div className="admin-display-grid-f3c54 admin-grid-cols-3-6c70c admin-gap-3-1004c">
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      City
                    </label>
                    <input
                      type="text"
                      value={editSellerForm.city}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, city: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      PIN Code
                    </label>
                    <input
                      type="text"
                      value={editSellerForm.pincode}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, pincode: e.target.value })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                  <div>
                    <label className="admin-display-block-0214b admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-65281">
                      Commission (%)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="50"
                      value={editSellerForm.commission_rate}
                      onChange={(e) => setEditSellerForm({ ...editSellerForm, commission_rate: Number(e.target.value) })}
                      className="admin-width-full-6da6a admin-font-size-xs-35909 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c"
                    />
                  </div>
                </div>

                <div className="admin-display-flex-60fbb admin-justify-content-end-76ddb admin-gap-2-77a2a admin-padding-top-2-21151 admin-border-t-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                  <button
                    type="button"
                    onClick={() => setIsEditSellerModalOpen(false)}
                    className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-text-color-slate-600-2d6fb admin-hover-bg-slate-100-34d54 admin-cursor-pointer-34516"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSellerEdit}
                    className="admin-padding-inline-4-8e634 admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-background-purple-600-14313 admin-hover-bg-purple-700-a5fc0 admin-text-color-white-72a4c admin-font-bold-69450 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
                  >
                    {savingSellerEdit ? "Saving..." : "Save Seller Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Confirmation Dialog with Mandatory Reason */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          isDangerous={confirmDialog.isDangerous}
          requireReason={confirmDialog.requireReason}
          onConfirm={handleConfirmAction}
          onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: FULL-WIDTH SELLERS DIRECTORY TABLE VIEW
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7">
      <div>
        <h2 className="admin-heading">Seller Management & KYC Verification</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Merchant store approvals, compliance verification, GSTIN checks, and operational controls.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by store, owner name, phone, or email..."
        totalCount={total}
        itemLabel="merchants"
        hasActiveFilters={search !== "" || statusFilter !== "all" || categoryFilter !== "all"}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("all");
          setCategoryFilter("all");
          setPage(1);
        }}
        filters={[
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
        ]}
      />

      <DataTable
        columns={columns}
        data={sellers}
        keyExtractor={(s) => s.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={(s) => openSellerProfile(s.id)}
        mobileCardRender={mobileCardRender}
        emptyTitle="No merchants found"
        emptyDescription="No registered sellers match the current filters or query."
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDangerous={confirmDialog.isDangerous}
        requireReason={confirmDialog.requireReason}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
