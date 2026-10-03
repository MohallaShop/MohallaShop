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
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 text-[#6C2BD9] dark:text-purple-300 font-black text-xs flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
            {c.name ? c.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{c.name || "Customer"}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">{c.mobile}</div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (c) => <span className="text-slate-600 dark:text-slate-300">{c.email || "—"}</span>,
    },
    {
      key: "total_orders",
      header: "Orders",
      render: (c) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
          {c.total_orders ?? 0}
        </span>
      ),
    },
    {
      key: "total_spend",
      header: "Total Spend",
      render: (c) => (
        <span className="font-bold text-slate-900 dark:text-white">
          ₹{(c.total_spend ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "last_order_date",
      header: "Last Order",
      render: (c) => (
        <span className="text-slate-500 dark:text-slate-400 text-[11px]">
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
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openCustomerProfile(c.id, false);
            }}
            className="px-3 py-1.5 text-xs font-bold bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg shadow-2xs transition-colors cursor-pointer"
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
    <div className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-bold text-slate-900 dark:text-white text-[12px] leading-tight truncate">
            {c.name || "Unnamed Customer"}
          </div>
          <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate leading-tight">
            {c.mobile || "—"} · {c.email || "No email"}
          </div>
        </div>
        <StatusBadge status={c.status || "active"} size="sm" />
      </div>

      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="text-slate-600 dark:text-slate-300">
          Orders: <strong className="text-slate-900 dark:text-slate-100 font-bold">{c.total_orders ?? 0}</strong>
          <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
          Spent: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{(c.total_spend ?? 0).toLocaleString("en-IN")}</strong>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomerProfile(c.id, false);
          }}
          className="text-[10px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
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
      <div className="space-y-4 w-full min-w-0 animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#131B2E] p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedCustomerId(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
            <div>
              <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                Customer 360 Dossier
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {cust.name || "Customer Account"} <span className="font-mono text-slate-400 text-sm font-semibold">#CUST-{cust.id}</span>
              </h1>
            </div>
          </div>

          {/* Quick Contact & Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {cust.mobile && (
              <>
                <a
                  href={`tel:${cust.mobile}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg font-bold text-xs hover:bg-emerald-100 transition-colors"
                >
                  <span>📞</span> Call
                </a>
                <a
                  href={`https://wa.me/${cleanMobile.startsWith("91") ? cleanMobile : "91" + cleanMobile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-bold text-xs transition-colors"
                >
                  <span>💬</span> WhatsApp
                </a>
              </>
            )}

            {cust.status === "suspended" ? (
              <button
                type="button"
                onClick={() => promptStatusChange("restore")}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer"
              >
                Restore Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => promptStatusChange("suspend")}
                className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 rounded-lg font-bold text-xs transition-colors cursor-pointer"
              >
                Suspend Account
              </button>
            )}

            {cust.status !== "flagged" && (
              <button
                type="button"
                onClick={() => promptStatusChange("flag")}
                className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 rounded-lg font-bold text-xs transition-colors cursor-pointer"
              >
                Flag for Review
              </button>
            )}

            <button
              type="button"
              onClick={promptPrivacyRequest}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Anonymize PII
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(`Name: ${cust.name}\nMobile: ${cust.mobile}\nEmail: ${cust.email || "N/A"}`, "Customer info")}
              className="px-3 py-1.5 bg-purple-50 dark:bg-purple-950/40 text-[#6C2BD9] dark:text-purple-300 rounded-lg font-bold text-xs hover:bg-purple-100 transition-colors cursor-pointer"
            >
              Copy Info
            </button>
          </div>
        </div>

        {/* Customer Identity Hero Card & KPI Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Identity Card */}
          <div className="bg-white dark:bg-[#131B2E] p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6C2BD9] to-[#EC4899] text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md">
                {cust.name ? cust.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base truncate">{cust.name || "Customer"}</h3>
                  <StatusBadge status={cust.status || "active"} size="sm" />
                </div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">{cust.mobile || "—"}</div>
                <div className="text-xs text-slate-500 truncate">{cust.email || "No email on file"}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Registered On</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {cust.created_at ? new Date(cust.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Last Active</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {cust.last_order_date ? new Date(cust.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                </span>
              </div>
            </div>
          </div>

          {/* KPI Metrics - Spanning 2 Columns */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Orders
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                {cust.total_orders ?? 0}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {cust.total_orders ? "Fulfilled Checkouts" : "New Account"}
              </span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Lifetime Spend
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                ₹{(cust.total_spend ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">
                Gross Marketplace Value
              </span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Avg Order Value
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white my-1">
                ₹{(cust.avg_order_value ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Per successful cart
              </span>
            </div>

            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
              <span className="text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Wallet Balance
              </span>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 my-1">
                ₹{cust.wallet_balance ?? 0}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Store Credit / Cashback
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="bg-white dark:bg-[#131B2E] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 px-3 pt-2 overflow-x-auto">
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

          {/* Tab 1: Orders */}
          <div className="p-4 sm:p-5">
            {activeProfileTab === "orders" && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="text-4xl mb-2">📦</div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Orders Placed Yet</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      This customer has not completed any orders on MohallaShop yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10.5px] font-bold text-slate-500 uppercase">
                          <th className="px-4 py-3">Order Number</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Shop / Merchant</th>
                          <th className="px-4 py-3">Items</th>
                          <th className="px-4 py-3">Total Amount</th>
                          <th className="px-4 py-3">Payment</th>
                          <th className="px-4 py-3">Order Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {orders.map((ord: any) => (
                          <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                              {ord.order_number || `#ORD-${ord.id}`}
                            </td>
                            <td className="px-4 py-3 text-slate-500">
                              {new Date(ord.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                              {ord.shop_name || "Merchant Store"}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                              {ord.items?.length || 1} items
                            </td>
                            <td className="px-4 py-3 font-black text-slate-900 dark:text-white">
                              ₹{ord.total}
                            </td>
                            <td className="px-4 py-3 uppercase font-bold text-[10px] text-slate-500">
                              {ord.payment_method} · {ord.payment_status}
                            </td>
                            <td className="px-4 py-3">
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
                  <div className="py-12 text-center">
                    <div className="text-4xl mb-2">💳</div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Payment Transactions</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      No online payments or refund records found.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[10.5px] font-bold text-slate-500 uppercase">
                          <th className="px-4 py-3">Txn Reference</th>
                          <th className="px-4 py-3">Order Ref</th>
                          <th className="px-4 py-3">Payment Gateway</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {transactions.map((tx: any) => (
                          <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                              {tx.transaction_id || `TXN-${tx.id * 8921}`}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                              {tx.order_number || `#${tx.order_id}`}
                            </td>
                            <td className="px-4 py-3 uppercase font-bold text-[10.5px] text-slate-600 dark:text-slate-300">
                              {tx.payment_method || "COD"}
                            </td>
                            <td className="px-4 py-3 font-black text-slate-900 dark:text-white">
                              ₹{tx.amount}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={tx.status} size="sm" />
                            </td>
                            <td className="px-4 py-3 text-right text-slate-400">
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
                  <div className="py-12 text-center">
                    <div className="text-4xl mb-2">📍</div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Saved Delivery Addresses</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      Customer has not added any addresses to their profile.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {addresses.map((a: any) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                      >
                        <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-xs">
                            <span>🏷️</span>
                            <span>{a.tag || "Delivery Location"}</span>
                          </span>
                          {a.is_default === 1 && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                              Primary Default
                            </span>
                          )}
                        </div>
                        <div className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                          {a.house ? `${a.house}, ` : ""}{a.street ? `${a.street}, ` : ""}{a.area ? `${a.area}, ` : ""}{a.city} — {a.pincode}
                        </div>
                        {a.phone && (
                          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/50 dark:border-slate-800">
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
              <div className="space-y-3">
                {supportTickets.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="text-4xl mb-2">🎧</div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Support Inquiries</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      No support tickets or customer complaints reported.
                    </p>
                  </div>
                ) : (
                  supportTickets.map((st: any) => (
                    <div
                      key={st.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">{st.ticket_number}</span>
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{st.subject}</span>
                        </div>
                        <StatusBadge status={st.status} size="sm" />
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">{st.message}</p>
                      {st.internal_notes && (
                        <div className="p-2.5 bg-purple-50 dark:bg-purple-950/40 rounded-lg border border-purple-100 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-200">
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
              <div className="space-y-3">
                {auditLogs.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="text-4xl mb-2">📜</div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Audit Entries Recorded</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      No administrative changes or security events logged for this customer.
                    </p>
                  </div>
                ) : (
                  auditLogs.map((log: any) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-purple-700 dark:text-purple-300">{log.action}</span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        Admin: <strong>{log.admin_name}</strong> · Reason: {log.reason || "Operational action"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 6: Notes */}
            {activeProfileTab === "notes" && (
              <div className="space-y-3 max-w-3xl">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs">Internal Administrative Notes</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Confidential remarks visible only to authorized internal staff and administrators.
                  </p>
                </div>
                <textarea
                  rows={5}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Record customer preferences, verification remarks, or fraud investigation notes..."
                  className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <button
                  type="button"
                  disabled={isSavingNotes}
                  onClick={handleSaveNotes}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSavingNotes ? "Saving..." : "Save Internal Note"}
                </button>
              </div>
            )}
          </div>
        </div>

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
    <div className="space-y-4 w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Customer Directory & 360 Profiles</h2>
          <p className="admin-desc mt-0.5">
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
