import React, { useState } from "react";
import type { SellerOrder, SellerCustomer } from "@/types/seller";

interface SellerCustomersProps {
  orders?: SellerOrder[];
  shopId?: number;
}

export const SellerCustomers: React.FC<SellerCustomersProps> = ({ orders = [] }) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedCustomer, setSelectedCustomer] = useState<SellerCustomer | null>(null);

  const safeOrders = Array.isArray(orders) ? orders : [];

  // Aggregate customers from real orders
  const customerMap = new Map<string, SellerCustomer>();

  safeOrders.forEach((o) => {
    const key = o.customer_name || `Customer #${o.user_id || o.id}`;
    if (!customerMap.has(key)) {
      customerMap.set(key, {
        id: o.user_id || o.id,
        name: key,
        phone: o.customer_phone ? `+91 ******${o.customer_phone.slice(-4)}` : undefined,
        orders_count: 0,
        total_spent: 0,
        last_order_date: o.created_at || "Recent",
        status: "new",
        recent_orders: [],
      });
    }

    const c = customerMap.get(key)!;
    c.orders_count += 1;
    c.total_spent += o.total || 0;
    c.recent_orders?.push(o);
    if (c.orders_count >= 5) c.status = "vip";
    else if (c.orders_count >= 2) c.status = "regular";
    else c.status = "new";
  });

  const customers = Array.from(customerMap.values());

  const filtered = customers.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 w-full max-w-[1560px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Customer Management ({customers.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            View repeat neighborhood buyers, purchase history and order frequencies.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] text-[#64748B]">Total Customers</span>
          <div className="text-2xl font-black font-display text-[#1E1B4B] mt-0.5">{customers.length}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] text-[#64748B]">Regular Buyers</span>
          <div className="text-2xl font-black font-display text-[#5B21F5] mt-0.5">
            {customers.filter((c) => c.status === "regular" || c.status === "vip").length}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] text-[#64748B]">VIP Customers</span>
          <div className="text-2xl font-black font-display text-[#5B21F5] mt-0.5">
            {customers.filter((c) => c.status === "vip").length}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] text-[#64748B]">Avg. Spend / Customer</span>
          <div className="text-2xl font-black font-display text-[#D97706] mt-0.5">
            ₹{customers.length ? Math.round(customers.reduce((acc, c) => acc + c.total_spent, 0) / customers.length) : 0}
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
        >
          <option value="all">All Customer Types</option>
          <option value="vip">⭐ VIP Buyers (5+ Orders)</option>
          <option value="regular">🔄 Regular Buyers (2+ Orders)</option>
          <option value="new">🌱 New Customers (1 Order)</option>
        </select>
      </div>

      {/* Customers Table / Cards */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2E8F0] shadow-xs">
          <div className="text-3xl mb-2">👥</div>
          <h3 className="font-bold text-sm text-[#1E1B4B]">No customers found</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1">
            Customer profiles will be automatically created here when orders are placed.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Orders Count</th>
                  <th className="py-3.5 px-4">Total Purchase</th>
                  <th className="py-3.5 px-4">Last Order</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((c) => (
                  <tr key={c.name} className="hover:bg-[#F8FAFC]/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs flex items-center justify-center shrink-0">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-[#1E1B4B]">{c.name}</div>
                          {c.phone && <div className="text-[10px] text-[#64748B]">{c.phone}</div>}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-bold text-[#1E1B4B]">
                      {c.orders_count} {c.orders_count === 1 ? "order" : "orders"}
                    </td>

                    <td className="py-3 px-4 font-black text-[#5B21F5]">
                      ₹{c.total_spent.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-[#64748B]">
                      {c.last_order_date}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === "vip"
                            ? "bg-[#EDE9FE] text-[#5B21F5]"
                            : c.status === "regular"
                            ? "bg-[#EDE9FE] text-[#4C1D95]"
                            : "bg-[#F1F5F9] text-[#64748B]"
                        }`}
                      >
                        {c.status === "vip" ? "⭐ VIP" : c.status === "regular" ? "Regular" : "New"}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="px-3 py-1 rounded-xl bg-[#F8FAFC] hover:bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs border border-[#E2E8F0] transition-colors cursor-pointer"
                      >
                        History →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Detail History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E2E8F0] p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] font-bold text-sm flex items-center justify-center">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#1E1B4B]">{selectedCustomer.name}</h3>
                  <div className="text-[11px] text-[#64748B]">
                    {selectedCustomer.orders_count} orders · Total spent: ₹{selectedCustomer.total_spent.toLocaleString()}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-1 text-xs">
              <div className="font-bold text-xs text-[#1E1B4B]">Order History</div>
              {selectedCustomer.recent_orders?.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono font-bold text-[#1E1B4B]">{ord.order_number || `MM-${ord.id}`}</div>
                    <div className="text-[10px] text-[#64748B] mt-0.5">
                      {ord.payment_method?.toUpperCase()} · {ord.created_at || "Recent"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#5B21F5]">₹{ord.total}</div>
                    <span className="text-[9px] uppercase font-bold text-[#64748B]">{ord.order_status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
