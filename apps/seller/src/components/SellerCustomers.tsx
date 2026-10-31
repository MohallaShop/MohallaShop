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
    <div className="seller-spacing-space-y-5 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
            Customer Management ({customers.length})
          </h2>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            View repeat neighborhood buyers, purchase history and order frequencies.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-4 seller-spacing-gap-3">
        <div className="seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-white seller-surface-border seller-color-border-violet-200 seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-hover-color-border-violet-400 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-violet-50 seller-color-text-7c3aed seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0 seller-layout-flex-1">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-none">Total Customers</span>
            <div className="seller-color-text-xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter value={customers.length} />
            </div>
            <div className="seller-layout-flex seller-layout-items-end seller-layout-justify-between seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-type-truncate">↑ 6 new this week</span>
              <svg viewBox="0 0 60 20" className="seller-sizing-w-10 seller-sizing-h-4 seller-color-text-violet-500 seller-layout-shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-white seller-surface-border seller-color-border-sky-200 seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-hover-color-border-sky-400 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-sky-50 seller-color-text-sky-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0 seller-layout-flex-1">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-none">Regular Buyers</span>
            <div className="seller-color-text-xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter value={customers.filter((c) => c.status === "regular" || c.status === "vip").length} />
            </div>
            <div className="seller-layout-flex seller-layout-items-end seller-layout-justify-between seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-sky-600 seller-type-truncate">2+ orders placed</span>
              <svg viewBox="0 0 60 20" className="seller-sizing-w-10 seller-sizing-h-4 seller-color-text-sky-500 seller-layout-shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-white seller-surface-border seller-color-border-amber-200 seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-hover-color-border-amber-400 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-amber-50 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.539 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118L2.98 10.1c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0 seller-layout-flex-1">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-none">VIP Customers</span>
            <div className="seller-color-text-xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter value={customers.filter((c) => c.status === "vip").length} />
            </div>
            <div className="seller-layout-flex seller-layout-items-end seller-layout-justify-between seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-amber-600 seller-type-truncate">5+ orders placed</span>
              <svg viewBox="0 0 60 20" className="seller-sizing-w-10 seller-sizing-h-4 seller-color-text-amber-500 seller-layout-shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-white seller-surface-border seller-color-border-emerald-200 seller-surface-shadow-2xs seller-hover-surface-shadow-md seller-hover-color-border-emerald-400 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0 seller-layout-flex-1">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-none">Avg. Spend / Customer</span>
            <div className="seller-color-text-xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter
                value={customers.length ? Math.round(customers.reduce((acc, c) => acc + c.total_spent, 0) / customers.length) : 0}
                prefix="₹"
              />
            </div>
            <div className="seller-layout-flex seller-layout-items-end seller-layout-justify-between seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-type-truncate">Per buyer average</span>
              <svg viewBox="0 0 60 20" className="seller-sizing-w-10 seller-sizing-h-4 seller-color-text-emerald-500 seller-layout-shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-layout-items-center seller-spacing-gap-3 seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
        <div className="seller-layout-relative seller-layout-flex-1 seller-sizing-w-full">
          <span className="seller-layout-absolute seller-layout-left-3 seller-layout-top-1-2 seller-utility-translate-y-1-2 seller-color-text-94a3b8 seller-type-text-xs">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name..."
            className="seller-sizing-w-full seller-spacing-pl-8 seller-spacing-pr-3 seller-spacing-py-1-5 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="seller-sizing-w-full seller-sm-sizing-w-auto seller-spacing-px-3 seller-spacing-py-1-5 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
        >
          <option value="all">All Customer Types</option>
          <option value="vip">⭐ VIP Buyers (5+ Orders)</option>
          <option value="regular">🔄 Regular Buyers (2+ Orders)</option>
          <option value="new">🌱 New Customers (1 Order)</option>
        </select>
      </div>

      {/* Customers Table / Cards */}
      {filtered.length === 0 ? (
        <div className="seller-spacing-p-12 seller-color-text-center seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
          <div className="seller-type-text-3xl seller-spacing-mb-2">👥</div>
          <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">No customers found</h3>
          <p className="seller-type-text-xs seller-color-text-64748b seller-sizing-max-w-sm seller-spacing-mx-auto seller-spacing-mt-1">
            Customer profiles will be automatically created here when orders are placed.
          </p>
        </div>
      ) : (
        <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-layout-overflow-hidden seller-surface-shadow-xs">
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-e2e8f0 seller-color-text-64748b seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4">Customer Name</th>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4">Orders Count</th>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4">Total Purchase</th>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4">Last Order</th>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4">Status</th>
                  <th className="seller-spacing-py-3-5 seller-spacing-px-4 seller-color-text-right">Action</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-f1f5f9">
                {filtered.map((c) => (
                  <tr key={c.name} className="seller-hover-type-bg-f8fafc-80 seller-interaction-transition-colors">
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                        <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="seller-type-font-bold seller-color-text-1e1b4b">{c.name}</div>
                          {c.phone && <div className="seller-color-text-10px seller-color-text-64748b">{c.phone}</div>}
                        </div>
                      </div>
                    </td>

                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-bold seller-color-text-1e1b4b">
                      {c.orders_count} {c.orders_count === 1 ? "order" : "orders"}
                    </td>

                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-black seller-color-text-5b21f5">
                      ₹{c.total_spent.toLocaleString()}
                    </td>

                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-64748b">
                      {c.last_order_date}
                    </td>

                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span
                        className={`seller-layout-inline-block seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${
                          c.status === "vip"
                            ? "seller-type-bg-ede9fe seller-color-text-5b21f5"
                            : c.status === "regular"
                            ? "seller-type-bg-ede9fe seller-color-text-4c1d95"
                            : "seller-type-bg-f1f5f9 seller-color-text-64748b"
                        }`}
                      >
                        {c.status === "vip" ? "⭐ VIP" : c.status === "regular" ? "Regular" : "New"}
                      </span>
                    </td>

                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-xl seller-type-bg-f8fafc seller-hover-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-surface-border seller-color-border-e2e8f0 seller-interaction-transition-colors seller-interaction-cursor-pointer"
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
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c">
          <div className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-md seller-surface-shadow-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-6 seller-spacing-space-y-4 seller-sizing-max-h-85vh seller-layout-flex seller-layout-flex-col">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-e2e8f0 seller-layout-shrink-0">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
                <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-sm seller-layout-flex seller-layout-items-center seller-layout-justify-center">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="seller-type-font-bold seller-type-text-base seller-color-text-1e1b4b">{selectedCustomer.name}</h3>
                  <div className="seller-color-text-11px seller-color-text-64748b">
                    {selectedCustomer.orders_count} orders · Total spent: ₹{selectedCustomer.total_spent.toLocaleString()}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="seller-spacing-space-y-3 seller-layout-overflow-y-auto seller-layout-flex-1 seller-spacing-pr-1 seller-type-text-xs">
              <div className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b">Order History</div>
              {selectedCustomer.recent_orders?.map((ord) => (
                <div
                  key={ord.id}
                  className="seller-spacing-p-3 seller-surface-rounded-2xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-between"
                >
                  <div>
                    <div className="seller-type-font-mono seller-type-font-bold seller-color-text-1e1b4b">{ord.order_number || `MM-${ord.id}`}</div>
                    <div className="seller-color-text-10px seller-color-text-64748b seller-spacing-mt-0-5">
                      {ord.payment_method?.toUpperCase()} · {ord.created_at || "Recent"}
                    </div>
                  </div>
                  <div className="seller-color-text-right">
                    <div className="seller-type-font-bold seller-color-text-5b21f5">₹{ord.total}</div>
                    <span className="seller-color-text-9px seller-type-uppercase seller-type-font-bold seller-color-text-64748b">{ord.order_status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="seller-spacing-pt-2 seller-color-border-t seller-color-border-e2e8f0 seller-layout-flex seller-layout-justify-end seller-layout-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-f1f5f9 seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-hover-type-bg-e2e8f0 seller-interaction-cursor-pointer"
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
