import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
import { AdminCustomer } from "../types/admin";

export const CustomersPage: React.FC = () => {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Selected Customer for Detail Drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerDetail, setCustomerDetail] = useState<{
    customer: AdminCustomer & { avg_order_value?: number; last_order_date?: string };
    addresses: any[];
    orders: any[];
    transactions?: any[];
    last_order?: any;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"orders" | "transactions" | "addresses">("orders");

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCustomers({ search, page, limit });
      if (res) {
        setCustomers(res.customers || []);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, page]);

  const openCustomerDetail = async (id: number) => {
    setSelectedCustomerId(id);
    setDrawerOpen(true);
    setDetailLoading(true);
    setDrawerTab("orders");
    try {
      const data = await adminApi.getCustomer(id);
      setCustomerDetail(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load customer profile");
    } finally {
      setDetailLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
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
      render: () => <StatusBadge status="active" size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomerDetail(c.id);
          }}
          className="px-3 py-1.5 text-xs font-bold text-[#6C2BD9] dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg border border-purple-200 dark:border-purple-800 transition-colors cursor-pointer"
        >
          View Profile →
        </button>
      ),
    },
  ];

  const cust = customerDetail?.customer;
  const orders = customerDetail?.orders || [];
  const transactions = customerDetail?.transactions || [];
  const addresses = customerDetail?.addresses || [];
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
        <StatusBadge status="active" size="sm" />
      </div>

      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="text-slate-600 dark:text-slate-300">
          Orders: <strong className="text-slate-900 dark:text-slate-100 font-bold">{c.orders_count ?? 0}</strong>
          <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
          Spent: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{(c.total_spent ?? 0).toLocaleString("en-IN")}</strong>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomerDetail(c.id);
          }}
          className="text-[9.5px] font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
        >
          Profile →
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Customer Directory</h2>
        <p className="admin-desc mt-0.5">
          Registered customer accounts, lifetime order frequencies, and address history.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer by name, mobile, or email..."
        totalCount={total}
        itemLabel="customers"
        hasActiveFilters={search !== ""}
        onClearFilters={() => {
          setSearch("");
          setPage(1);
        }}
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
        onRowClick={(c) => openCustomerDetail(c.id)}
        mobileCardRender={mobileCardRender}
        emptyTitle="No customers found"
        emptyDescription="No customer accounts match your search parameters."
      />

      {/* Super Admin Customer Detail Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        widthClass="max-w-2xl"
        title={cust?.name ? `${cust.name}` : "Customer Profile"}
        subtitle={`ID: #CUST-${cust?.id || "—"} · Member since ${cust?.created_at ? new Date(cust.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—"}`}
        badge={<StatusBadge status="active" />}
      >
        {detailLoading ? (
          <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
            <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto mb-3" />
            Loading complete customer history & transactions...
          </div>
        ) : cust ? (
          <div className="space-y-4 text-xs">
            {/* 1. Super Admin Quick Action Strip */}
            <div className="flex items-center gap-2 flex-wrap bg-white dark:bg-[#131B2E] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              {cust.mobile && (
                <>
                  <a
                    href={`tel:${cust.mobile}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg font-bold text-[11px] hover:bg-emerald-100 transition-colors"
                  >
                    <span>📞</span> Call
                  </a>
                  <a
                    href={`https://wa.me/${cleanMobile.startsWith("91") ? cleanMobile : "91" + cleanMobile}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-bold text-[11px] transition-colors"
                  >
                    <span>💬</span> WhatsApp
                  </a>
                </>
              )}
              {cust.email && (
                <a
                  href={`mailto:${cust.email}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-950/40 text-[#6C2BD9] dark:text-purple-300 rounded-lg font-bold text-[11px] hover:bg-purple-100 transition-colors"
                >
                  <span>✉️</span> Email
                </a>
              )}
              <button
                type="button"
                onClick={() => copyToClipboard(`Name: ${cust.name}\nMobile: ${cust.mobile}\nEmail: ${cust.email || "N/A"}`, "Customer info")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-[11px] hover:bg-slate-200 transition-colors ml-auto cursor-pointer"
              >
                <span>📋</span> Copy Info
              </button>
            </div>

            {/* 2. Super Admin Metric KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white dark:bg-[#131B2E] p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Orders</span>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {cust.total_orders ?? 0}
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  {cust.total_orders ? "Fulfilled" : "No orders yet"}
                </span>
              </div>

              <div className="bg-white dark:bg-[#131B2E] p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Lifetime Spend</span>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  ₹{(cust.total_spend ?? 0).toLocaleString("en-IN")}
                </div>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                  Gross Value
                </span>
              </div>

              <div className="bg-white dark:bg-[#131B2E] p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Avg Order Value</span>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  ₹{(cust.avg_order_value ?? 0).toLocaleString("en-IN")}
                </div>
                <span className="text-[10px] text-slate-400 font-medium">Per checkout</span>
              </div>

              <div className="bg-white dark:bg-[#131B2E] p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Last Order</span>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-2 truncate">
                  {cust.last_order_date
                    ? new Date(cust.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
                    : "No orders"}
                </div>
                <span className="text-[10px] text-slate-400 font-medium">
                  {cust.last_order_date ? "Recent activity" : "Awaiting order"}
                </span>
              </div>
            </div>

            {/* 3. Account Overview Card */}
            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <span>👤</span>
                  <span>Super Admin Account Overview</span>
                </h4>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Verified Customer
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase block mb-0.5">Full Name</span>
                  <span className="font-bold text-slate-900 dark:text-white text-xs">{cust.name || "—"}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase block mb-0.5">Mobile Number</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">{cust.mobile || "—"}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase block mb-0.5">Email Address</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-xs break-all">{cust.email || "Not specified"}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase block mb-0.5">Platform Registration</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-xs">
                    {cust.created_at ? new Date(cust.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Tab Navigation Strip */}
            <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pt-1">
              <button
                type="button"
                onClick={() => setDrawerTab("orders")}
                className={`px-3.5 py-2 rounded-t-lg font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  drawerTab === "orders"
                    ? "bg-white dark:bg-[#131B2E] text-[#6C2BD9] dark:text-purple-400 border-t-2 border-[#6C2BD9] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <span>🛍️</span>
                <span>Orders History</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950 text-[#6C2BD9] dark:text-purple-300 rounded-full font-bold">
                  {orders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerTab("transactions")}
                className={`px-3.5 py-2 rounded-t-lg font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  drawerTab === "transactions"
                    ? "bg-white dark:bg-[#131B2E] text-[#6C2BD9] dark:text-purple-400 border-t-2 border-[#6C2BD9] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <span>💳</span>
                <span>Transactions</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950 text-[#6C2BD9] dark:text-purple-300 rounded-full font-bold">
                  {transactions.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerTab("addresses")}
                className={`px-3.5 py-2 rounded-t-lg font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  drawerTab === "addresses"
                    ? "bg-white dark:bg-[#131B2E] text-[#6C2BD9] dark:text-purple-400 border-t-2 border-[#6C2BD9] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <span>📍</span>
                <span>Saved Addresses</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950 text-[#6C2BD9] dark:text-purple-300 rounded-full font-bold">
                  {addresses.length}
                </span>
              </button>
            </div>

            {/* 5. TAB 1: ORDER HISTORY */}
            {drawerTab === "orders" && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <div className="bg-white dark:bg-[#131B2E] p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-3xl mb-2">🛍️</div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Orders Placed Yet</h5>
                    <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1">
                      This customer has registered an account but has not completed any orders on MohallaShop yet.
                    </p>
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white dark:bg-[#131B2E] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                        <div>
                          <div className="font-mono font-extrabold text-slate-900 dark:text-white text-xs">
                            {ord.order_number}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            🏪 {ord.shop_name} · {new Date(ord.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-slate-900 dark:text-white text-sm">₹{ord.total}</div>
                          <div className="flex items-center gap-1 mt-0.5 justify-end">
                            <StatusBadge status={ord.order_status} size="sm" />
                          </div>
                        </div>
                      </div>

                      {/* Item Pills */}
                      {ord.items && ord.items.length > 0 && (
                        <div className="space-y-1 bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Items Ordered ({ord.items.length})
                          </span>
                          <div className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
                            {ord.items.map((item: any) => (
                              <div key={item.id} className="py-1 flex items-center justify-between text-[11px]">
                                <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[70%]">
                                  {item.product_name} <strong className="text-slate-400 font-bold">× {item.quantity}</strong>
                                </span>
                                <span className="font-bold text-slate-900 dark:text-white">₹{item.total || item.price * item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                        <span>Payment: <strong className="text-slate-700 dark:text-slate-300 uppercase">{ord.payment_method}</strong> ({ord.payment_status})</span>
                        <span>Delivery: <strong className="text-slate-700 dark:text-slate-300 capitalize">{ord.delivery_status}</strong></span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 6. TAB 2: TRANSACTIONS HISTORY */}
            {drawerTab === "transactions" && (
              <div className="space-y-3">
                {transactions.length === 0 ? (
                  <div className="bg-white dark:bg-[#131B2E] p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-3xl mb-2">💳</div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Payment Transactions</h5>
                    <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1">
                      No monetary settlements or payment logs exist for this customer yet.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-[#131B2E] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                            <th className="px-3.5 py-2.5">Txn ID</th>
                            <th className="px-3.5 py-2.5">Order</th>
                            <th className="px-3.5 py-2.5">Store</th>
                            <th className="px-3.5 py-2.5">Mode</th>
                            <th className="px-3.5 py-2.5">Amount</th>
                            <th className="px-3.5 py-2.5">Status</th>
                            <th className="px-3.5 py-2.5 text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {transactions.map((tx: any) => (
                            <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                              <td className="px-3.5 py-2.5 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                                {tx.transaction_id || `TXN-${tx.id * 7821}`}
                              </td>
                              <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 dark:text-white">
                                {tx.order_number || `#${tx.order_id}`}
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300 font-medium">
                                {tx.shop_name || "—"}
                              </td>
                              <td className="px-3.5 py-2.5 uppercase font-bold text-slate-700 dark:text-slate-300 text-[10px]">
                                {tx.payment_method || tx.order_payment_method || "COD"}
                              </td>
                              <td className="px-3.5 py-2.5 font-black text-slate-900 dark:text-white">
                                ₹{tx.amount}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <StatusBadge status={tx.status} size="sm" />
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-[11px] text-slate-500 dark:text-slate-400">
                                {new Date(tx.created_at).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. TAB 3: SAVED ADDRESSES */}
            {drawerTab === "addresses" && (
              <div className="space-y-3">
                {addresses.length === 0 ? (
                  <div className="bg-white dark:bg-[#131B2E] p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-3xl mb-2">📍</div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs">No Saved Addresses</h5>
                    <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1">
                      Customer has not added any delivery locations to their address book.
                    </p>
                  </div>
                ) : (
                  addresses.map((a: any) => (
                    <div
                      key={a.id}
                      className="bg-white dark:bg-[#131B2E] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs">
                          <span>🏷️</span>
                          <span>{a.tag || "Delivery Address"}</span>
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
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ) : null}
      </Drawer>
    </div>
  );
};
