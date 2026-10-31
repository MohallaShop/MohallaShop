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
        <div className="admin-customers-page__layout-b0ed426">
          <div className="admin-customers-page__badge-c395132">
            {c.name ? c.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <div className="admin-customers-page__section-b28f030">{c.name || "Customer"}</div>
            <div className="admin-customers-page__section-12dc339">{c.mobile}</div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (c) => <span className="admin-customers-page__text-5b0b5a3">{c.email || "—"}</span>,
    },
    {
      key: "total_orders",
      header: "Orders",
      render: (c) => (
        <span className="admin-customers-page__badge-50e5582">
          {c.total_orders ?? 0}
        </span>
      ),
    },
    {
      key: "total_spend",
      header: "Total Spend",
      render: (c) => (
        <span className="admin-customers-page__text-bda7d97">
          ₹{(c.total_spend ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "last_order_date",
      header: "Last Order",
      render: (c) => (
        <span className="admin-customers-page__text-38dadf2">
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
        <div className="admin-customers-page__layout-6be4493">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openCustomerProfile(c.id, false);
            }}
            className="admin-customers-page__action-8925743"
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
    <div className="admin-customers-page__section-f687903">
      <div className="admin-customers-page__layout-08d4edf">
        <div className="admin-customers-page__section-672e8f2">
          <div className="admin-customers-page__section-cecf293">
            {c.name || "Unnamed Customer"}
          </div>
          <div className="admin-customers-page__section-a435c81">
            {c.mobile || "—"} · {c.email || "No email"}
          </div>
        </div>
        <StatusBadge status={c.status || "active"} size="sm" />
      </div>

      <div className="admin-customers-page__layout-ae6ec50">
        <div className="admin-customers-page__section-08a88d1">
          Orders: <strong className="admin-customers-page__strong-935f6f1">{c.total_orders ?? 0}</strong>
          <span className="admin-customers-page__text-cc9f208">·</span>
          Spent: <strong className="admin-customers-page__strong-935f6f1">₹{(c.total_spend ?? 0).toLocaleString("en-IN")}</strong>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomerProfile(c.id, false);
          }}
          className="admin-customers-page__action-c3abe42"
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
      <div className="admin-customers-page__section-743504f animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="admin-customers-page__layout-8b93c1a">
          <div className="admin-customers-page__layout-c290128">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedCustomerId(null);
              }}
              className="admin-customers-page__action-11ca57f"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="admin-customers-page__section-8bef002" />
            <div>
              <div className="admin-customers-page__section-fc7954c">
                Customer 360 Dossier
              </div>
              <h1 className="admin-customers-page__heading-dd10ce3">
                {cust.name || "Customer Account"} <span className="admin-customers-page__text-f51b58d">#CUST-{cust.id}</span>
              </h1>
            </div>
          </div>

          {/* Quick Contact & Action Buttons */}
          <div className="admin-customers-page__layout-f9dc1e8">
            {cust.mobile && (
              <>
                <a
                  href={`tel:${cust.mobile}`}
                  className="admin-customers-page__link-35e92ae"
                >
                  <span>📞</span> Call
                </a>
                <a
                  href={`https://wa.me/${cleanMobile.startsWith("91") ? cleanMobile : "91" + cleanMobile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-customers-page__link-fa6dc18"
                >
                  <span>💬</span> WhatsApp
                </a>
              </>
            )}

            {cust.status === "suspended" ? (
              <button
                type="button"
                onClick={() => promptStatusChange("restore")}
                className="admin-customers-page__action-883efac"
              >
                Restore Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => promptStatusChange("suspend")}
                className="admin-customers-page__action-ef2675a"
              >
                Suspend Account
              </button>
            )}

            {cust.status !== "flagged" && (
              <button
                type="button"
                onClick={() => promptStatusChange("flag")}
                className="admin-customers-page__action-6244e58"
              >
                Flag for Review
              </button>
            )}

            <button
              type="button"
              onClick={promptPrivacyRequest}
              className="admin-customers-page__action-fd603dd"
            >
              Anonymize PII
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(`Name: ${cust.name}\nMobile: ${cust.mobile}\nEmail: ${cust.email || "N/A"}`, "Customer info")}
              className="admin-customers-page__action-ff3bf8f"
            >
              Copy Info
            </button>
          </div>
        </div>

        {/* Customer Identity Hero Card & KPI Metrics Grid */}
        <div className="admin-customers-page__layout-c81b492">
          {/* Identity Card */}
          <div className="admin-customers-page__panel-579eadb">
            <div className="admin-customers-page__layout-0f0945e">
              <div className="admin-customers-page__layout-41679f8">
                {cust.name ? cust.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="admin-customers-page__section-672e8f2">
                <div className="admin-customers-page__layout-7bbce07">
                  <h3 className="admin-customers-page__heading-157fe6d">{cust.name || "Customer"}</h3>
                  <StatusBadge status={cust.status || "active"} size="sm" />
                </div>
                <div className="admin-customers-page__section-7cf0f56">{cust.mobile || "—"}</div>
                <div className="admin-customers-page__section-9a2d2c9">{cust.email || "No email on file"}</div>
              </div>
            </div>

            <div className="admin-customers-page__layout-b9955f8">
              <div>
                <span className="admin-customers-page__text-f789802">Registered On</span>
                <span className="admin-customers-page__text-b5dabc8">
                  {cust.created_at ? new Date(cust.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </span>
              </div>
              <div>
                <span className="admin-customers-page__text-f789802">Last Active</span>
                <span className="admin-customers-page__text-b5dabc8">
                  {cust.last_order_date ? new Date(cust.last_order_date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                </span>
              </div>
            </div>
          </div>

          {/* KPI Metrics - Spanning 2 Columns */}
          <div className="admin-customers-page__layout-5c46496">
            <div className="admin-customers-page__layout-e67b2a2">
              <span className="admin-customers-page__text-f420cb4">
                Total Orders
              </span>
              <div className="admin-customers-page__section-dc30d1d">
                {cust.total_orders ?? 0}
              </div>
              <span className="admin-customers-page__text-54771da">
                {cust.total_orders ? "Fulfilled Checkouts" : "New Account"}
              </span>
            </div>

            <div className="admin-customers-page__layout-e67b2a2">
              <span className="admin-customers-page__text-f420cb4">
                Lifetime Spend
              </span>
              <div className="admin-customers-page__section-dc30d1d">
                ₹{(cust.total_spend ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-customers-page__text-f10a46c">
                Gross Marketplace Value
              </span>
            </div>

            <div className="admin-customers-page__layout-e67b2a2">
              <span className="admin-customers-page__text-f420cb4">
                Avg Order Value
              </span>
              <div className="admin-customers-page__section-dc30d1d">
                ₹{(cust.avg_order_value ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-customers-page__text-b19b8e4">
                Per successful cart
              </span>
            </div>

            <div className="admin-customers-page__layout-e67b2a2">
              <span className="admin-customers-page__text-f420cb4">
                Wallet Balance
              </span>
              <div className="admin-customers-page__section-031ecfc">
                ₹{cust.wallet_balance ?? 0}
              </div>
              <span className="admin-customers-page__text-b19b8e4">
                Store Credit / Cashback
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="admin-customers-page__panel-4a76a42">
          <div className="admin-customers-page__layout-1838aaa">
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
                className={`admin-customers-page__action-b41e734 ${
                  activeProfileTab === tab.id
                    ? "admin-customers-page__action-977755d"
                    : "admin-customers-page__action-2fd76b0"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Orders */}
          <div className="admin-customers-page__section-2138b46">
            {activeProfileTab === "orders" && (
              <div className="admin-customers-page__section-38d274f">
                {orders.length === 0 ? (
                  <div className="admin-customers-page__section-940df75">
                    <div className="admin-customers-page__section-54074f1">📦</div>
                    <h4 className="admin-customers-page__heading-3dd0298">No Orders Placed Yet</h4>
                    <p className="admin-customers-page__body-text-accc01e">
                      This customer has not completed any orders on MohallaShop yet.
                    </p>
                  </div>
                ) : (
                  <div className="admin-customers-page__section-3b4347e">
                    <table className="admin-customers-page__table-05aa598">
                      <thead>
                        <tr className="admin-customers-page__row-115eb13">
                          <th className="admin-customers-page__column-heading-73fd01c">Order Number</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Date</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Shop / Merchant</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Items</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Total Amount</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Payment</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Order Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-customers-page__tbody-6fd71e3">
                        {orders.map((ord: any) => (
                          <tr key={ord.id} className="admin-customers-page__row-5e18820">
                            <td className="admin-customers-page__cell-9bc90a5">
                              {ord.order_number || `#ORD-${ord.id}`}
                            </td>
                            <td className="admin-customers-page__cell-663e53b">
                              {new Date(ord.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                            </td>
                            <td className="admin-customers-page__cell-0b2f623">
                              {ord.shop_name || "Merchant Store"}
                            </td>
                            <td className="admin-customers-page__cell-5fea21b">
                              {ord.items?.length || 1} items
                            </td>
                            <td className="admin-customers-page__cell-609dd3c">
                              ₹{ord.total}
                            </td>
                            <td className="admin-customers-page__cell-3f48e74">
                              {ord.payment_method} · {ord.payment_status}
                            </td>
                            <td className="admin-customers-page__cell-4358b3e">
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
                  <div className="admin-customers-page__section-940df75">
                    <div className="admin-customers-page__section-54074f1">💳</div>
                    <h4 className="admin-customers-page__heading-3dd0298">No Payment Transactions</h4>
                    <p className="admin-customers-page__body-text-accc01e">
                      No online payments or refund records found.
                    </p>
                  </div>
                ) : (
                  <div className="admin-customers-page__section-3b4347e">
                    <table className="admin-customers-page__table-05aa598">
                      <thead>
                        <tr className="admin-customers-page__row-115eb13">
                          <th className="admin-customers-page__column-heading-73fd01c">Txn Reference</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Order Ref</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Payment Gateway</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Amount</th>
                          <th className="admin-customers-page__column-heading-73fd01c">Status</th>
                          <th className="admin-customers-page__column-heading-a4ddb5d">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="admin-customers-page__tbody-6fd71e3">
                        {transactions.map((tx: any) => (
                          <tr key={tx.id} className="admin-customers-page__row-398e8aa">
                            <td className="admin-customers-page__cell-9bc90a5">
                              {tx.transaction_id || `TXN-${tx.id * 8921}`}
                            </td>
                            <td className="admin-customers-page__cell-cdeb676">
                              {tx.order_number || `#${tx.order_id}`}
                            </td>
                            <td className="admin-customers-page__cell-a8dd517">
                              {tx.payment_method || "COD"}
                            </td>
                            <td className="admin-customers-page__cell-609dd3c">
                              ₹{tx.amount}
                            </td>
                            <td className="admin-customers-page__cell-4358b3e">
                              <StatusBadge status={tx.status} size="sm" />
                            </td>
                            <td className="admin-customers-page__cell-acad4ea">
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
                  <div className="admin-customers-page__section-940df75">
                    <div className="admin-customers-page__section-54074f1">📍</div>
                    <h4 className="admin-customers-page__heading-3dd0298">No Saved Delivery Addresses</h4>
                    <p className="admin-customers-page__body-text-accc01e">
                      Customer has not added any addresses to their profile.
                    </p>
                  </div>
                ) : (
                  <div className="admin-customers-page__layout-f905837">
                    {addresses.map((a: any) => (
                      <div
                        key={a.id}
                        className="admin-customers-page__panel-ff2a8fb"
                      >
                        <div className="admin-customers-page__layout-de50fb4">
                          <span className="admin-customers-page__text-b2adb56">
                            <span>🏷️</span>
                            <span>{a.tag || "Delivery Location"}</span>
                          </span>
                          {a.is_default === 1 && (
                            <span className="admin-customers-page__badge-4d7292b">
                              Primary Default
                            </span>
                          )}
                        </div>
                        <div className="admin-customers-page__section-312d5d4">
                          {a.house ? `${a.house}, ` : ""}{a.street ? `${a.street}, ` : ""}{a.area ? `${a.area}, ` : ""}{a.city} — {a.pincode}
                        </div>
                        {a.phone && (
                          <div className="admin-customers-page__section-9037618">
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
              <div className="admin-customers-page__section-38d274f">
                {supportTickets.length === 0 ? (
                  <div className="admin-customers-page__section-940df75">
                    <div className="admin-customers-page__section-54074f1">🎧</div>
                    <h4 className="admin-customers-page__heading-3dd0298">No Support Inquiries</h4>
                    <p className="admin-customers-page__body-text-accc01e">
                      No support tickets or customer complaints reported.
                    </p>
                  </div>
                ) : (
                  supportTickets.map((st: any) => (
                    <div
                      key={st.id}
                      className="admin-customers-page__panel-ff2a8fb"
                    >
                      <div className="admin-customers-page__layout-30fa009">
                        <div className="admin-customers-page__layout-7bbce07">
                          <span className="admin-customers-page__text-af2b75b">{st.ticket_number}</span>
                          <span className="admin-customers-page__text-080bd2f">{st.subject}</span>
                        </div>
                        <StatusBadge status={st.status} size="sm" />
                      </div>
                      <p className="admin-customers-page__body-text-35c2efe">{st.message}</p>
                      {st.internal_notes && (
                        <div className="admin-customers-page__panel-c1e6117">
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
              <div className="admin-customers-page__section-38d274f">
                {auditLogs.length === 0 ? (
                  <div className="admin-customers-page__section-940df75">
                    <div className="admin-customers-page__section-54074f1">📜</div>
                    <h4 className="admin-customers-page__heading-3dd0298">No Audit Entries Recorded</h4>
                    <p className="admin-customers-page__body-text-accc01e">
                      No administrative changes or security events logged for this customer.
                    </p>
                  </div>
                ) : (
                  auditLogs.map((log: any) => (
                    <div
                      key={log.id}
                      className="admin-customers-page__panel-9d226a9"
                    >
                      <div className="admin-customers-page__layout-55745bf">
                        <span className="admin-customers-page__text-19e5d47">{log.action}</span>
                        <span className="admin-customers-page__text-0f09c48">
                          {new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        </span>
                      </div>
                      <div className="admin-customers-page__section-704891d">
                        Admin: <strong>{log.admin_name}</strong> · Reason: {log.reason || "Operational action"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 6: Notes */}
            {activeProfileTab === "notes" && (
              <div className="admin-customers-page__section-a0417d6">
                <div>
                  <h4 className="admin-customers-page__heading-05a547d">Internal Administrative Notes</h4>
                  <p className="admin-customers-page__body-text-a541484">
                    Confidential remarks visible only to authorized internal staff and administrators.
                  </p>
                </div>
                <textarea
                  rows={5}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Record customer preferences, verification remarks, or fraud investigation notes..."
                  className="admin-customers-page__field-33565c8"
                />
                <button
                  type="button"
                  disabled={isSavingNotes}
                  onClick={handleSaveNotes}
                  className="admin-customers-page__action-41fe7d9"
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
    <div className="admin-customers-page__section-743504f">
      <div className="admin-customers-page__layout-af6b2b9">
        <div>
          <h2 className="admin-heading">Customer Directory & 360 Profiles</h2>
          <p className="admin-customers-page__body-text-102cbba admin-desc">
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
