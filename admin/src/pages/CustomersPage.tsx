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
    customer: AdminCustomer;
    addresses: any[];
    orders: any[];
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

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
    try {
      const data = await adminApi.getCustomer(id);
      setCustomerDetail(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load customer profile");
    } finally {
      setDetailLoading(false);
    }
  };

  const columns: Column<AdminCustomer>[] = [
    {
      key: "name",
      header: "Customer Name & Mobile",
      render: (c) => (
        <div>
          <div className="font-bold text-slate-900">{c.name}</div>
          <div className="text-[11px] text-slate-500 font-mono">{c.mobile}</div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (c) => <span className="text-slate-600">{c.email || "—"}</span>,
    },
    {
      key: "total_orders",
      header: "Orders",
      render: (c) => <span className="font-semibold text-slate-800">{c.total_orders ?? 0}</span>,
    },
    {
      key: "total_spend",
      header: "Total Spend",
      render: (c) => (
        <span className="font-bold text-slate-900">
          ₹{(c.total_spend ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "last_order_date",
      header: "Last Order",
      render: (c) => (
        <span className="text-slate-500 text-[11px]">
          {c.last_order_date ? new Date(c.last_order_date).toLocaleDateString() : "Never"}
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
          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200 transition-colors cursor-pointer"
        >
          View Profile
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Customer Directory</h2>
        <p className="text-xs text-slate-500 mt-0.5">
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
        emptyTitle="No customers found"
        emptyDescription="No customer accounts match your search parameters."
      />

      {/* Customer Detail Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={customerDetail?.customer?.name || "Customer Profile"}
        subtitle={`Member since ${new Date(customerDetail?.customer?.created_at || Date.now()).toLocaleDateString()}`}
        badge={<StatusBadge status="active" />}
      >
        {detailLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading customer history...</div>
        ) : customerDetail?.customer ? (
          <div className="space-y-4 text-xs">
            {/* Summary KPI */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Orders</span>
                <div className="text-lg font-bold text-slate-900 mt-1">{customerDetail.customer.total_orders}</div>
              </div>
              <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Lifetime Spend</span>
                <div className="text-lg font-bold text-slate-900 mt-1">₹{customerDetail.customer.total_spend}</div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2">
                Account Details
              </h4>
              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <span className="text-slate-400 text-[11px] block">Full Name</span>
                  <span className="font-semibold text-slate-900">{customerDetail.customer.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Mobile</span>
                  <span className="font-mono text-slate-900">{customerDetail.customer.mobile}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 text-[11px] block">Email</span>
                  <span className="text-slate-800">{customerDetail.customer.email || "—"}</span>
                </div>
              </div>
            </div>

            {/* Saved Addresses */}
            {customerDetail.addresses && customerDetail.addresses.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2 mb-2">
                  Saved Delivery Addresses ({customerDetail.addresses.length})
                </h4>
                <div className="space-y-2">
                  {customerDetail.addresses.map((a) => (
                    <div key={a.id} className="p-2.5 rounded bg-slate-50 border border-slate-100 text-slate-700">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>{a.tag || "Address"}</span>
                        {a.is_default === 1 && (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[11px]">
                        {a.house}, {a.street}, {a.area}, {a.city} - {a.pincode}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Past Orders */}
            {customerDetail.orders && customerDetail.orders.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2 mb-2">
                  Order History ({customerDetail.orders.length})
                </h4>
                <div className="divide-y divide-slate-100">
                  {customerDetail.orders.map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-mono font-bold text-slate-900">{o.order_number}</div>
                        <div className="text-[11px] text-slate-500">{o.shop_name} · {new Date(o.created_at).toLocaleDateString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">₹{o.total}</div>
                        <StatusBadge status={o.order_status} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Drawer>
    </div>
  );
};
