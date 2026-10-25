import React, { useState } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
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
        <div className="p-3 sm:p-3.5 rounded-2xl bg-white border border-violet-200 shadow-2xs hover:shadow-md hover:border-violet-400 transition-all flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-[#7C3AED] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Total Customers</span>
            <div className="text-xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter value={customers.length} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 6 new this week</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-violet-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white border border-sky-200 shadow-2xs hover:shadow-md hover:border-sky-400 transition-all flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Regular Buyers</span>
            <div className="text-xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter value={customers.filter((c) => c.status === "regular" || c.status === "vip").length} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-sky-600 truncate">2+ orders placed</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-sky-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white border border-amber-200 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.539 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118L2.98 10.1c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">VIP Customers</span>
            <div className="text-xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter value={customers.filter((c) => c.status === "vip").length} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-amber-600 truncate">5+ orders placed</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-amber-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-2xs hover:shadow-md hover:border-emerald-400 transition-all flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Avg. Spend / Customer</span>
            <div className="text-xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter
                value={customers.length ? Math.round(customers.reduce((acc, c) => acc + c.total_spent, 0) / customers.length) : 0}
                prefix="₹"
              />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">Per buyer average</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-emerald-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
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
