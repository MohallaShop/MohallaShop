import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminSeller, SellerDocument } from "../types/admin";

export interface SellersPageProps {
  initialSellerId?: number;
  initialStatus?: string;
}

export const SellersPage: React.FC<SellersPageProps> = ({ initialSellerId, initialStatus }) => {
  const { toast } = useToast();
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 12;

  // Selected Seller for Detail Drawer
  const [selectedSellerId, setSelectedSellerId] = useState<number | null>(initialSellerId || null);
  const [sellerDetail, setSellerDetail] = useState<{
    seller: AdminSeller;
    documents: SellerDocument[];
    products: any[];
    recentOrders: any[];
    auditLogs: any[];
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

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
      const res = await adminApi.getSellers({
        search,
        status: statusFilter,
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
  const openSellerDetail = async (id: number) => {
    setSelectedSellerId(id);
    setDrawerOpen(true);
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
      openSellerDetail(initialSellerId);
    }
  }, [initialSellerId]);

  // Handle action triggers
  const promptSellerStatusChange = (status: "approved" | "rejected" | "changes_requested" | "suspended" | "active") => {
    const isDangerous = ["rejected", "suspended"].includes(status);
    const requireReason = ["rejected", "suspended", "changes_requested"].includes(status);
    let title = `Update Seller Status to ${status.toUpperCase()}`;
    let message = `Are you sure you want to change the operational status of this seller to ${status}?`;

    if (status === "approved") {
      title = "Approve Seller & Store";
      message = "This will approve the merchant store and make it available in the central database and customer marketplace.";
    } else if (status === "rejected") {
      title = "Reject Seller Application";
      message = "This will reject the seller registration. A clear explanation is required.";
    } else if (status === "suspended") {
      title = "Suspend Seller Store";
      message = "This will immediately halt all store operations on the platform. Mandatory reason required.";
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
        // Refresh detail & list
        await openSellerDetail(targetId);
        fetchSellers();
      } else if (docId) {
        let docStatus = "approved";
        if (actionType === "doc_reject") docStatus = "rejected";
        if (actionType === "doc_replacement") docStatus = "replacement_requested";

        const res = await adminApi.updateSellerDocStatus(targetId, docId, docStatus, reason);
        toast.success(res.message || "Document status updated");
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        await openSellerDetail(targetId);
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
          <div className="font-bold text-slate-900">{s.store_name}</div>
          <div className="text-[11px] text-slate-500">{s.full_name} · {s.mobile}</div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (s) => <span className="font-medium text-slate-700">{s.category || "Grocery"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.status} size="sm" />,
    },
    {
      key: "products_count",
      header: "Products",
      render: (s) => <span className="font-medium text-slate-800">{s.products_count ?? 0}</span>,
    },
    {
      key: "orders_count",
      header: "Orders",
      render: (s) => <span className="font-medium text-slate-800">{s.orders_count ?? 0}</span>,
    },
    {
      key: "total_sales",
      header: "Gross Sales",
      render: (s) => (
        <span className="font-bold text-slate-900">
          ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "verification",
      header: "Documents",
      render: (s) => {
        const approved = s.approved_docs ?? 0;
        const totalDocs = s.total_docs ?? 0;
        return (
          <div className="flex items-center gap-1.5">
            <span
              className={`text-xs font-semibold ${
                approved === totalDocs && totalDocs > 0 ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {approved}/{totalDocs}
            </span>
            <span className="text-[11px] text-slate-400">verified</span>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (s) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openSellerDetail(s.id);
          }}
          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200 transition-colors cursor-pointer"
        >
          Review
        </button>
      ),
    },
  ];

  const mobileCardRender = (s: AdminSeller) => (
    <div className="p-2.5 sm:p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-slate-900 dark:text-white text-[12.5px] leading-tight truncate">{s.store_name}</h4>
          <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{s.full_name} · {s.mobile}</div>
        </div>
        <StatusBadge status={s.status} size="sm" />
      </div>

      <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-50 dark:bg-slate-800/60 rounded-md text-[10px]">
        <div className="min-w-0">
          <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block truncate">Category</span>
          <span className="font-medium text-slate-800 dark:text-slate-200 truncate block text-[10px]">{s.category}</span>
        </div>
        <div>
          <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Products</span>
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[10.5px]">{s.products_count ?? 0}</span>
        </div>
        <div>
          <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Sales</span>
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[10.5px]">₹{(s.total_sales ?? 0).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[9.5px] text-slate-500 dark:text-slate-400">
          Docs: {s.approved_docs ?? 0}/{s.total_docs ?? 0} verified
        </span>
        <button
          onClick={() => openSellerDetail(s.id)}
          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold transition-colors cursor-pointer"
        >
          Inspect Seller →
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="admin-heading">Seller Management</h2>
          <p className="admin-desc mt-0.5">
            Merchant store approvals, compliance verification, and operational controls.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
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
              { label: "Pending", value: "pending" },
              { label: "Under Review", value: "under_review" },
              { label: "Approved", value: "approved" },
              { label: "Changes Requested", value: "changes_requested" },
              { label: "Rejected", value: "rejected" },
              { label: "Suspended", value: "suspended" },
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
              { label: "Electronics", value: "Electronics" },
            ],
          },
        ]}
      />

      {/* Table & Mobile Cards */}
      <DataTable
        columns={columns}
        data={sellers}
        keyExtractor={(s) => s.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={(s) => openSellerDetail(s.id)}
        mobileCardRender={mobileCardRender}
        emptyTitle="No sellers found"
        emptyDescription="No registered sellers match your search query or selected filters."
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("all");
          setCategoryFilter("all");
        }}
      />

      {/* ── SELLER DETAIL & DOCUMENT VERIFICATION DRAWER ── */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={sellerDetail?.seller?.store_name || "Seller Inspection"}
        subtitle={`Registered by ${sellerDetail?.seller?.full_name || "Merchant"} (${sellerDetail?.seller?.mobile})`}
        badge={<StatusBadge status={sellerDetail?.seller?.status || "pending"} />}
        widthClass="max-w-2xl"
        footer={
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {sellerDetail?.seller?.status !== "approved" && (
              <button
                onClick={() => promptSellerStatusChange("approved")}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                ✓ Approve Seller
              </button>
            )}
            {sellerDetail?.seller?.status !== "changes_requested" && sellerDetail?.seller?.status !== "approved" && (
              <button
                onClick={() => promptSellerStatusChange("changes_requested")}
                className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-md text-xs font-bold transition-colors cursor-pointer"
              >
                Request Changes
              </button>
            )}
            {sellerDetail?.seller?.status !== "rejected" && sellerDetail?.seller?.status !== "approved" && (
              <button
                onClick={() => promptSellerStatusChange("rejected")}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md text-xs font-bold transition-colors cursor-pointer"
              >
                Reject Application
              </button>
            )}
            {sellerDetail?.seller?.status === "approved" && (
              <button
                onClick={() => promptSellerStatusChange("suspended")}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Suspend Store
              </button>
            )}
            {sellerDetail?.seller?.status === "suspended" && (
              <button
                onClick={() => promptSellerStatusChange("active")}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-colors cursor-pointer"
              >
                Reactivate Store
              </button>
            )}
          </div>
        }
      >
        {detailLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading seller profile...</div>
        ) : sellerDetail?.seller ? (
          <div className="space-y-5 text-xs">
            {/* Status notice if changes or rejection reason exists */}
            {sellerDetail.seller.rejection_reason && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                <div className="font-bold text-[11px] uppercase tracking-wider">Administrative Note / Reason:</div>
                <div className="mt-1">{sellerDetail.seller.rejection_reason}</div>
              </div>
            )}

            {/* 1. Business & Store Overview */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2.5">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                Store Information
              </h4>
              <div className="grid grid-cols-2 gap-3 text-slate-700">
                <div>
                  <span className="text-slate-400 text-[11px] block">Store Name</span>
                  <span className="font-bold text-slate-900">{sellerDetail.seller.store_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Category</span>
                  <span className="font-semibold text-slate-800">{sellerDetail.seller.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Mobile Number</span>
                  <span className="font-mono text-slate-900">{sellerDetail.seller.mobile}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Email</span>
                  <span className="text-slate-800">{sellerDetail.seller.email || "—"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 text-[11px] block">Store Address</span>
                  <span className="text-slate-800">
                    {sellerDetail.seller.address}, {sellerDetail.seller.city}, {sellerDetail.seller.state} - {sellerDetail.seller.pincode}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Operating Hours</span>
                  <span className="text-slate-800">{sellerDetail.seller.open_time} - {sellerDetail.seller.close_time}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Min Order Amount</span>
                  <span className="font-semibold text-slate-900">₹{sellerDetail.seller.min_order_amount || 99}</span>
                </div>
              </div>
            </div>

            {/* 2. Bank & Payout Details */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2.5">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                Settlement & Tax Identifiers
              </h4>
              <div className="grid grid-cols-2 gap-3 text-slate-700">
                <div>
                  <span className="text-slate-400 text-[11px] block">Bank Name</span>
                  <span className="font-semibold text-slate-900">{sellerDetail.seller.bank_name || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Account Number</span>
                  <span className="font-mono text-slate-900">{sellerDetail.seller.account_number || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">IFSC Code</span>
                  <span className="font-mono text-slate-900">{sellerDetail.seller.ifsc_code || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">UPI ID</span>
                  <span className="font-mono text-slate-900">{sellerDetail.seller.upi_id || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">GSTIN</span>
                  <span className="font-mono font-semibold text-slate-900">{sellerDetail.seller.gstin || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">PAN Card Number</span>
                  <span className="font-mono font-semibold text-slate-900">{sellerDetail.seller.pan_number || "—"}</span>
                </div>
              </div>
            </div>

            {/* 3. Document Verification Checklist */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Compliance Documents ({sellerDetail.documents?.length || 0})
                </h4>
                <span className="text-[11px] text-slate-400">Strict verification required</span>
              </div>

              {sellerDetail.documents && sellerDetail.documents.length > 0 ? (
                <div className="space-y-2.5">
                  {sellerDetail.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-900 uppercase">{doc.doc_type}</span>
                          <span className="text-slate-500 ml-2 text-[11px]">{doc.file_name}</span>
                        </div>
                        <StatusBadge status={doc.status} size="sm" />
                      </div>

                      {doc.rejection_reason && (
                        <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded border border-rose-100">
                          <strong>Reason:</strong> {doc.rejection_reason}
                        </div>
                      )}

                      {/* Document Action Buttons */}
                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/60">
                        <button
                          type="button"
                          onClick={() => promptDocStatusChange(doc.id, "approved")}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 bg-white rounded border border-emerald-300 transition-colors cursor-pointer"
                        >
                          ✓ Verify Document
                        </button>
                        <button
                          type="button"
                          onClick={() => promptDocStatusChange(doc.id, "replacement_requested")}
                          className="px-2.5 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-50 bg-white rounded border border-amber-300 transition-colors cursor-pointer"
                        >
                          Request Replacement
                        </button>
                        <button
                          type="button"
                          onClick={() => promptDocStatusChange(doc.id, "rejected")}
                          className="px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 bg-white rounded border border-rose-300 transition-colors cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400">
                  No documents uploaded by merchant yet.
                </div>
              )}
            </div>

            {/* 4. Audit History */}
            {sellerDetail.auditLogs && sellerDetail.auditLogs.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                  Admin Decision Audit Trail
                </h4>
                <div className="divide-y divide-slate-100">
                  {sellerDetail.auditLogs.map((log) => (
                    <div key={log.id} className="py-2 text-[11px]">
                      <div className="font-semibold text-slate-800">
                        {log.admin_name} — {log.action}
                      </div>
                      {log.reason && <div className="text-slate-500 italic mt-0.5">&ldquo;{log.reason}&rdquo;</div>}
                      <div className="text-slate-400 mt-0.5">{new Date(log.created_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Drawer>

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
};
