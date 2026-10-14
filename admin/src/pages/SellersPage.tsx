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
          <div className="font-bold text-slate-900 dark:text-white leading-tight">{s.store_name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s.full_name} · {s.mobile}</div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (s) => <span className="font-medium text-slate-700 dark:text-slate-300">{s.category || "Grocery"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.status} size="sm" />,
    },
    {
      key: "products_count",
      header: "Products",
      render: (s) => <span className="font-medium text-slate-800 dark:text-slate-200">{s.products_count ?? 0}</span>,
    },
    {
      key: "total_sales",
      header: "Sales GMV",
      render: (s) => (
        <span className="font-bold text-slate-900 dark:text-white">
          ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "documents",
      header: "KYC Compliance",
      render: (s) => (
        <div className="flex items-center gap-1.5">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
            (s.approved_docs ?? 0) === (s.total_docs ?? 0) && (s.total_docs ?? 0) > 0
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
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
          className="px-3 py-1.5 text-xs font-bold bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg shadow-2xs transition-colors cursor-pointer"
        >
          Seller 360 →
        </button>
      ),
    },
  ];

  const mobileCardRender = (s: AdminSeller) => (
    <div className="p-3 space-y-2 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-slate-900 dark:text-white text-[12.5px] leading-tight truncate">{s.store_name}</h4>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{s.full_name} · {s.mobile}</div>
        </div>
        <StatusBadge status={s.status} size="sm" />
      </div>

      <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-[10px]">
        <div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-semibold block truncate">Category</span>
          <span className="font-medium text-slate-800 dark:text-slate-200 truncate block">{s.category}</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Products</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">{s.products_count ?? 0}</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Sales</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">₹{(s.total_sales ?? 0).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          Docs: {s.approved_docs ?? 0}/{s.total_docs ?? 0} verified
        </span>
        <button
          onClick={() => openSellerProfile(s.id)}
          className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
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
      <div className="space-y-4 w-full min-w-0 animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#131B2E] p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedSellerId(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
            <div>
              <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                Seller 360 Dossier & KYC Verification
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {s.store_name} <span className="font-mono text-slate-400 text-sm font-semibold">#SELLER-{s.id}</span>
              </h1>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("approved")}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                ✓ Approve Seller & Store
              </button>
            )}
            {s.status !== "changes_requested" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("changes_requested")}
                className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Request Corrections
              </button>
            )}
            {s.status !== "rejected" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("rejected")}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Reject Application
              </button>
            )}
            {s.status === "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("suspended")}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Suspend Store Operations
              </button>
            )}
            {s.status === "suspended" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("active")}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Reactivate Store
              </button>
            )}
          </div>
        </div>

        {/* Rejection / Note Notice */}
        {s.rejection_reason && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs">
            <div className="font-bold uppercase tracking-wider text-[11px]">Administrative Notice / Reason on Record:</div>
            <div className="mt-1">{s.rejection_reason}</div>
          </div>
        )}

        {/* Seller Hero Card & KPI Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Identity Card */}
          <div className="bg-white dark:bg-[#131B2E] p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6C2BD9] to-[#EC4899] text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md">
                {s.store_name ? s.store_name.charAt(0).toUpperCase() : "S"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base truncate">{s.store_name}</h3>
                  <StatusBadge status={s.status} size="sm" />
                </div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">{s.full_name} · {s.mobile}</div>
                <div className="text-xs text-slate-500 truncate">{s.email || "No email on record"}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Store Location</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {s.address ? `${s.address}, ` : ""}{s.city}, {s.state} - {s.pincode}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Category</span>
                  <span className="font-bold text-purple-700 dark:text-purple-300">{s.category || "Grocery"}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Operating Hours</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{s.open_time} - {s.close_time}</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Metrics */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider">Total Sales GMV</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Gross Fulfilled</span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider">Active Products</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                {s.products_count ?? 0}
              </div>
              <span className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">Catalog Listings</span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider">KYC Compliance</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                {s.approved_docs ?? 0}/{s.total_docs ?? 0}
              </div>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">Docs Verified</span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider">Min Order Value</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                ₹{s.min_order_amount || 99}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Per checkout</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="bg-white dark:bg-[#131B2E] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 px-3 pt-2 overflow-x-auto">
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
                className={`px-4 py-2.5 rounded-t-lg font-bold text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  activeProfileTab === tab.id
                    ? "bg-purple-50 dark:bg-purple-950/50 text-[#6C2BD9] dark:text-purple-300 border-b-2 border-[#6C2BD9] font-extrabold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5">
            {/* Tab 1: KYC Documents & Review */}
            {activeProfileTab === "kyc" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                      Merchant KYC Verification Dossier
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Verify merchant identity, business registration, GSTIN, and banking proofs. Mandatory reason required for rejections.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
                    {docs.filter((d) => d.status === "approved").length} of {docs.length} Approved
                  </span>
                </div>

                {docs.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    No documents uploaded by merchant yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {docs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white uppercase text-xs">{doc.doc_type}</span>
                            <span className="text-slate-500 dark:text-slate-400 ml-2 text-[11px] font-mono">{doc.file_name}</span>
                          </div>
                          <StatusBadge status={doc.status} size="sm" />
                        </div>

                        {doc.file_url && (
                          <div className="flex items-center gap-2 text-xs">
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-purple-600 dark:text-purple-400 font-bold hover:bg-purple-50 transition-colors"
                            >
                              <span>🔍</span> View Document File
                            </a>
                          </div>
                        )}

                        {doc.rejection_reason && (
                          <div className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-lg border border-rose-200 dark:border-rose-800">
                            <strong>Feedback:</strong> {doc.rejection_reason}
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                          {doc.status !== "approved" && (
                            <button
                              type="button"
                              onClick={() => promptDocStatusChange(doc.id, "approved")}
                              className="px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 bg-white dark:bg-slate-800 rounded-lg border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer"
                            >
                              ✓ Verify Document
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "replacement_requested")}
                            className="px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 bg-white dark:bg-slate-800 rounded-lg border border-amber-300 dark:border-amber-800 transition-colors cursor-pointer"
                          >
                            Request Correction
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "rejected")}
                            className="px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 bg-white dark:bg-slate-800 rounded-lg border border-rose-300 dark:border-rose-800 transition-colors cursor-pointer"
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
              <div className="space-y-4 max-w-3xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">Bank Name</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{s.bank_name || "—"}</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">Account Number</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{s.account_number || "—"}</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">IFSC Code</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{s.ifsc_code || "—"}</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">UPI ID</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{s.upi_id || "—"}</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">GSTIN</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{s.gstin || "—"}</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">PAN Number</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{s.pan_number || "—"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Products */}
            {activeProfileTab === "products" && (
              <div>
                {products.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    No products cataloged under this store yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10px] font-bold text-slate-500 uppercase">
                          <th className="px-4 py-3">Product Name</th>
                          <th className="px-4 py-3">Price</th>
                          <th className="px-4 py-3">Stock Quantity</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Listing Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{p.name}</td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">₹{p.price}</td>
                            <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{p.stock}</td>
                            <td className="px-4 py-3 text-slate-500">{p.category}</td>
                            <td className="px-4 py-3"><StatusBadge status={p.status || "published"} size="sm" /></td>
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
                  <div className="py-12 text-center text-slate-400 text-xs">
                    No orders fulfilled by this merchant yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10px] font-bold text-slate-500 uppercase">
                          <th className="px-4 py-3">Order Number</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Total Amount</th>
                          <th className="px-4 py-3">Payment</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">{o.order_number}</td>
                            <td className="px-4 py-3 text-slate-500">{new Date(o.created_at).toLocaleString()}</td>
                            <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">₹{o.total}</td>
                            <td className="px-4 py-3 uppercase text-[10px]">{o.payment_method} · {o.payment_status}</td>
                            <td className="px-4 py-3"><StatusBadge status={o.order_status} size="sm" /></td>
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
              <div className="space-y-3">
                {auditLogs.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    No administrative audit records logged for this seller.
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-700 dark:text-purple-300">{log.action}</span>
                        <span className="text-[11px] text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">
                        Admin: <strong>{log.admin_name}</strong> · Reason: {log.reason || "Operational review"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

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
    <div className="space-y-4 w-full min-w-0">
      <div>
        <h2 className="admin-heading">Seller Management & KYC Verification</h2>
        <p className="admin-desc mt-0.5">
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
