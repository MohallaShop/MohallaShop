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
          <div className="admin-sellers-page__section-d9598f6">{s.store_name}</div>
          <div className="admin-sellers-page__section-ae1b2eb">{s.full_name} · {s.mobile}</div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (s) => <span className="admin-sellers-page__text-7f6a80e">{s.category || "Grocery"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.status} size="sm" />,
    },
    {
      key: "products_count",
      header: "Products",
      render: (s) => <span className="admin-sellers-page__text-65f2102">{s.products_count ?? 0}</span>,
    },
    {
      key: "total_sales",
      header: "Sales GMV",
      render: (s) => (
        <span className="admin-sellers-page__text-69e08ab">
          ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "documents",
      header: "KYC Compliance",
      render: (s) => (
        <div className="admin-sellers-page__layout-76127c0">
          <span className={`admin-sellers-page__badge-80bb599 ${
            (s.approved_docs ?? 0) === (s.total_docs ?? 0) && (s.total_docs ?? 0) > 0
              ? "admin-sellers-page__text-74c1dc9"
              : "admin-sellers-page__text-a925473"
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
          className="admin-sellers-page__action-8f00010"
        >
          Seller 360 →
        </button>
      ),
    },
  ];

  const mobileCardRender = (s: AdminSeller) => (
    <div className="admin-sellers-page__section-3607dd7">
      <div className="admin-sellers-page__layout-c76cfe0">
        <div className="admin-sellers-page__section-5a2da13">
          <h4 className="admin-sellers-page__heading-ef536d8">{s.store_name}</h4>
          <div className="admin-sellers-page__section-68f6e72">{s.full_name} · {s.mobile}</div>
        </div>
        <StatusBadge status={s.status} size="sm" />
      </div>

      <div className="admin-sellers-page__layout-3abd009">
        <div>
          <span className="admin-sellers-page__text-ffd9142">Category</span>
          <span className="admin-sellers-page__text-893b2b5">{s.category}</span>
        </div>
        <div>
          <span className="admin-sellers-page__text-264c1db">Products</span>
          <span className="admin-sellers-page__text-c19717e">{s.products_count ?? 0}</span>
        </div>
        <div>
          <span className="admin-sellers-page__text-264c1db">Sales</span>
          <span className="admin-sellers-page__text-c19717e">₹{(s.total_sales ?? 0).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="admin-sellers-page__layout-0ff1070">
        <span className="admin-sellers-page__text-c44c4a1">
          Docs: {s.approved_docs ?? 0}/{s.total_docs ?? 0} verified
        </span>
        <button
          onClick={() => openSellerProfile(s.id)}
          className="admin-sellers-page__action-6fd662b"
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
      <div className="admin-sellers-page__section-2b01b46 animate-page-fade">
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="admin-sellers-page__layout-29a9cfa">
          <div className="admin-sellers-page__layout-d16557b">
            <button
              type="button"
              onClick={() => {
                setIsFullProfileView(false);
                setSelectedSellerId(null);
              }}
              className="admin-sellers-page__action-83f0ca2"
            >
              <span>←</span>
              <span>Back to Directory</span>
            </button>
            <div className="admin-sellers-page__section-ec88beb" />
            <div>
              <div className="admin-sellers-page__section-93c7228">
                Seller 360 Dossier & KYC Verification
              </div>
              <h1 className="admin-sellers-page__heading-8d318c7">
                {s.store_name} <span className="admin-sellers-page__text-d1d0211">#SELLER-{s.id}</span>
              </h1>
            </div>
          </div>

          {/* Action Controls */}
          <div className="admin-sellers-page__layout-79e9c61">
            {s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("approved")}
                className="admin-sellers-page__action-8b4caa6"
              >
                ✓ Approve Seller & Store
              </button>
            )}
            {s.status !== "changes_requested" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("changes_requested")}
                className="admin-sellers-page__action-91317b7"
              >
                Request Corrections
              </button>
            )}
            {s.status !== "rejected" && s.status !== "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("rejected")}
                className="admin-sellers-page__action-6a6efa7"
              >
                Reject Application
              </button>
            )}
            {s.status === "approved" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("suspended")}
                className="admin-sellers-page__action-d4d09f4"
              >
                Suspend Store Operations
              </button>
            )}
            {s.status === "suspended" && (
              <button
                type="button"
                onClick={() => promptSellerStatusChange("active")}
                className="admin-sellers-page__action-902568b"
              >
                Reactivate Store
              </button>
            )}
          </div>
        </div>

        {/* Rejection / Note Notice */}
        {s.rejection_reason && (
          <div className="admin-sellers-page__panel-1ee582f">
            <div className="admin-sellers-page__section-7bf098f">Administrative Notice / Reason on Record:</div>
            <div className="admin-sellers-page__section-023b914">{s.rejection_reason}</div>
          </div>
        )}

        {/* Seller Hero Card & KPI Metrics */}
        <div className="admin-sellers-page__layout-da90cc4">
          {/* Identity Card */}
          <div className="admin-sellers-page__panel-2ec2786">
            <div className="admin-sellers-page__layout-1e8ce5a">
              <div className="admin-sellers-page__layout-0eee808">
                {s.store_name ? s.store_name.charAt(0).toUpperCase() : "S"}
              </div>
              <div className="admin-sellers-page__section-5a2da13">
                <div className="admin-sellers-page__layout-8275d69">
                  <h3 className="admin-sellers-page__heading-e316b86">{s.store_name}</h3>
                  <StatusBadge status={s.status} size="sm" />
                </div>
                <div className="admin-sellers-page__section-eddf542">{s.full_name} · {s.mobile}</div>
                <div className="admin-sellers-page__section-9c31c79">{s.email || "No email on record"}</div>
              </div>
            </div>

            <div className="admin-sellers-page__section-c95e339">
              <div>
                <span className="admin-sellers-page__text-803b428">Store Location</span>
                <span className="admin-sellers-page__text-a92a276">
                  {s.address ? `${s.address}, ` : ""}{s.city}, {s.state} - {s.pincode}
                </span>
              </div>
              <div className="admin-sellers-page__layout-31702c5">
                <div>
                  <span className="admin-sellers-page__text-803b428">Category</span>
                  <span className="admin-sellers-page__text-ceab581">{s.category || "Grocery"}</span>
                </div>
                <div>
                  <span className="admin-sellers-page__text-803b428">Operating Hours</span>
                  <span className="admin-sellers-page__text-65f2102">{s.open_time} - {s.close_time}</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Metrics */}
          <div className="admin-sellers-page__layout-008fc3e">
            <div className="admin-sellers-page__layout-5a3a558">
              <span className="admin-sellers-page__text-46cd62b">Total Sales GMV</span>
              <div className="admin-sellers-page__section-f61bc49">
                ₹{(s.total_sales ?? 0).toLocaleString("en-IN")}
              </div>
              <span className="admin-sellers-page__text-859f7e9">Gross Fulfilled</span>
            </div>

            <div className="admin-sellers-page__layout-5a3a558">
              <span className="admin-sellers-page__text-46cd62b">Active Products</span>
              <div className="admin-sellers-page__section-f61bc49">
                {s.products_count ?? 0}
              </div>
              <span className="admin-sellers-page__text-aca3226">Catalog Listings</span>
            </div>

            <div className="admin-sellers-page__layout-5a3a558">
              <span className="admin-sellers-page__text-46cd62b">KYC Compliance</span>
              <div className="admin-sellers-page__section-f61bc49">
                {s.approved_docs ?? 0}/{s.total_docs ?? 0}
              </div>
              <span className="admin-sellers-page__text-06fea4c">Docs Verified</span>
            </div>

            <div className="admin-sellers-page__layout-5a3a558">
              <span className="admin-sellers-page__text-46cd62b">Min Order Value</span>
              <div className="admin-sellers-page__section-f61bc49">
                ₹{s.min_order_amount || 99}
              </div>
              <span className="admin-sellers-page__text-c6bbb92">Per checkout</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="admin-sellers-page__panel-d2f0dae">
          <div className="admin-sellers-page__layout-c9710ce">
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
                className={`admin-sellers-page__action-b5a6da4 ${
                  activeProfileTab === tab.id
                    ? "admin-sellers-page__action-ac7fde4"
                    : "admin-sellers-page__action-24b3da5"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="admin-sellers-page__section-1439bd3">
            {/* Tab 1: KYC Documents & Review */}
            {activeProfileTab === "kyc" && (
              <div className="admin-sellers-page__section-1d70cdf">
                <div className="admin-sellers-page__layout-946cc28">
                  <div>
                    <h4 className="admin-sellers-page__heading-2a869a5">
                      Merchant KYC Verification Dossier
                    </h4>
                    <p className="admin-sellers-page__body-text-e18fedb">
                      Verify merchant identity, business registration, GSTIN, and banking proofs. Mandatory reason required for rejections.
                    </p>
                  </div>
                  <span className="admin-sellers-page__text-0d94e72">
                    {docs.filter((d) => d.status === "approved").length} of {docs.length} Approved
                  </span>
                </div>

                {docs.length === 0 ? (
                  <div className="admin-sellers-page__section-67e52b5">
                    No documents uploaded by merchant yet.
                  </div>
                ) : (
                  <div className="admin-sellers-page__layout-8eae8c6">
                    {docs.map((doc) => (
                      <div
                        key={doc.id}
                        className="admin-sellers-page__panel-000c787"
                      >
                        <div className="admin-sellers-page__layout-27324ec">
                          <div>
                            <span className="admin-sellers-page__text-4aa5e43">{doc.doc_type}</span>
                            <span className="admin-sellers-page__text-fd6447b">{doc.file_name}</span>
                          </div>
                          <StatusBadge status={doc.status} size="sm" />
                        </div>

                        {doc.file_url && (
                          <div className="admin-sellers-page__layout-5d32835">
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="admin-sellers-page__link-82a75fb"
                            >
                              <span>🔍</span> View Document File
                            </a>
                          </div>
                        )}

                        {doc.rejection_reason && (
                          <div className="admin-sellers-page__panel-138a1b3">
                            <strong>Feedback:</strong> {doc.rejection_reason}
                          </div>
                        )}

                        <div className="admin-sellers-page__layout-d38252e">
                          {doc.status !== "approved" && (
                            <button
                              type="button"
                              onClick={() => promptDocStatusChange(doc.id, "approved")}
                              className="admin-sellers-page__action-0984ae6"
                            >
                              ✓ Verify Document
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "replacement_requested")}
                            className="admin-sellers-page__action-58e29c0"
                          >
                            Request Correction
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDocStatusChange(doc.id, "rejected")}
                            className="admin-sellers-page__action-bde65f9"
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
              <div className="admin-sellers-page__section-fec8807">
                <div className="admin-sellers-page__layout-3ec093a">
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">Bank Name</span>
                    <span className="admin-sellers-page__text-3ceb14a">{s.bank_name || "—"}</span>
                  </div>
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">Account Number</span>
                    <span className="admin-sellers-page__text-32bdcb2">{s.account_number || "—"}</span>
                  </div>
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">IFSC Code</span>
                    <span className="admin-sellers-page__text-32bdcb2">{s.ifsc_code || "—"}</span>
                  </div>
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">UPI ID</span>
                    <span className="admin-sellers-page__text-32bdcb2">{s.upi_id || "—"}</span>
                  </div>
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">GSTIN</span>
                    <span className="admin-sellers-page__text-32bdcb2">{s.gstin || "—"}</span>
                  </div>
                  <div className="admin-sellers-page__panel-94b56e4">
                    <span className="admin-sellers-page__text-a6191ff">PAN Number</span>
                    <span className="admin-sellers-page__text-32bdcb2">{s.pan_number || "—"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Products */}
            {activeProfileTab === "products" && (
              <div>
                {products.length === 0 ? (
                  <div className="admin-sellers-page__section-67e52b5">
                    No products cataloged under this store yet.
                  </div>
                ) : (
                  <div className="admin-sellers-page__section-cf4c82b">
                    <table className="admin-sellers-page__table-b5c0992">
                      <thead>
                        <tr className="admin-sellers-page__row-25aebf2">
                          <th className="admin-sellers-page__column-heading-51efba3">Product Name</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Price</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Stock Quantity</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Category</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Listing Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-sellers-page__tbody-6c26c58">
                        {products.map((p) => (
                          <tr key={p.id} className="admin-sellers-page__row-2fb32c5">
                            <td className="admin-sellers-page__cell-0efbc3f">{p.name}</td>
                            <td className="admin-sellers-page__cell-88b78bd">₹{p.price}</td>
                            <td className="admin-sellers-page__cell-72d5175">{p.stock}</td>
                            <td className="admin-sellers-page__cell-39e5bbb">{p.category}</td>
                            <td className="admin-sellers-page__cell-031a162"><StatusBadge status={p.status || "published"} size="sm" /></td>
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
                  <div className="admin-sellers-page__section-67e52b5">
                    No orders fulfilled by this merchant yet.
                  </div>
                ) : (
                  <div className="admin-sellers-page__section-cf4c82b">
                    <table className="admin-sellers-page__table-b5c0992">
                      <thead>
                        <tr className="admin-sellers-page__row-25aebf2">
                          <th className="admin-sellers-page__column-heading-51efba3">Order Number</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Date</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Total Amount</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Payment</th>
                          <th className="admin-sellers-page__column-heading-51efba3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="admin-sellers-page__tbody-6c26c58">
                        {recentOrders.map((o) => (
                          <tr key={o.id} className="admin-sellers-page__row-2fb32c5">
                            <td className="admin-sellers-page__cell-88b78bd">{o.order_number}</td>
                            <td className="admin-sellers-page__cell-39e5bbb">{new Date(o.created_at).toLocaleString()}</td>
                            <td className="admin-sellers-page__cell-0efbc3f">₹{o.total}</td>
                            <td className="admin-sellers-page__cell-5a9f424">{o.payment_method} · {o.payment_status}</td>
                            <td className="admin-sellers-page__cell-031a162"><StatusBadge status={o.order_status} size="sm" /></td>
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
              <div className="admin-sellers-page__section-5dce499">
                {auditLogs.length === 0 ? (
                  <div className="admin-sellers-page__section-67e52b5">
                    No administrative audit records logged for this seller.
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="admin-sellers-page__panel-6d7724b">
                      <div className="admin-sellers-page__layout-27324ec">
                        <span className="admin-sellers-page__text-ceab581">{log.action}</span>
                        <span className="admin-sellers-page__text-a1cd645">{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <div className="admin-sellers-page__section-d934619">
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
    <div className="admin-sellers-page__section-2b01b46">
      <div>
        <h2 className="admin-heading">Seller Management & KYC Verification</h2>
        <p className="admin-sellers-page__body-text-db06b14 admin-desc">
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
