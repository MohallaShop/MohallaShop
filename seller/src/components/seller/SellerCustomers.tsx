import React, { useState } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
import type { SellerOrder, SellerCustomer } from "@seller/types/seller";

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
    <div className="sellersellercustomers__container-001">
      {/* Header */}
      <div className="sellersellercustomers__layout-001">
        <div>
          <h2 className="sellersellercustomers__heading-001">
            Customer Management ({customers.length})
          </h2>
          <p className="sellersellercustomers__copy-001">
            View repeat neighborhood buyers, purchase history and order frequencies.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="sellersellercustomers__grid-001">
        <div className="sellersellercustomers__card-001">
          <div className="sellersellercustomers__layout-002">
            <svg className="sellersellercustomers__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="sellersellercustomers__container-002">
            <span className="sellersellercustomers__text-001">Total Customers</span>
            <div className="sellersellercustomers__container-003">
              <AnimatedCounter value={customers.length} />
            </div>
            <div className="sellersellercustomers__layout-003">
              <span className="sellersellercustomers__text-002">↑ 6 new this week</span>
              <svg viewBox="0 0 60 20" className="sellersellercustomers__icon-002" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="sellersellercustomers__card-002">
          <div className="sellersellercustomers__layout-004">
            <svg className="sellersellercustomers__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <div className="sellersellercustomers__container-002">
            <span className="sellersellercustomers__text-001">Regular Buyers</span>
            <div className="sellersellercustomers__container-003">
              <AnimatedCounter value={customers.filter((c) => c.status === "regular" || c.status === "vip").length} />
            </div>
            <div className="sellersellercustomers__layout-003">
              <span className="sellersellercustomers__text-003">2+ orders placed</span>
              <svg viewBox="0 0 60 20" className="sellersellercustomers__icon-003" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="sellersellercustomers__card-003">
          <div className="sellersellercustomers__layout-005">
            <svg className="sellersellercustomers__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.539 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118L2.98 10.1c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <div className="sellersellercustomers__container-002">
            <span className="sellersellercustomers__text-001">VIP Customers</span>
            <div className="sellersellercustomers__container-003">
              <AnimatedCounter value={customers.filter((c) => c.status === "vip").length} />
            </div>
            <div className="sellersellercustomers__layout-003">
              <span className="sellersellercustomers__text-004">5+ orders placed</span>
              <svg viewBox="0 0 60 20" className="sellersellercustomers__icon-004" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="sellersellercustomers__card-004">
          <div className="sellersellercustomers__layout-006">
            <svg className="sellersellercustomers__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="sellersellercustomers__container-002">
            <span className="sellersellercustomers__text-001">Avg. Spend / Customer</span>
            <div className="sellersellercustomers__container-003">
              <AnimatedCounter
                value={customers.length ? Math.round(customers.reduce((acc, c) => acc + c.total_spent, 0) / customers.length) : 0}
                prefix="₹"
              />
            </div>
            <div className="sellersellercustomers__layout-003">
              <span className="sellersellercustomers__text-002">Per buyer average</span>
              <svg viewBox="0 0 60 20" className="sellersellercustomers__icon-005" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="sellersellercustomers__card-005">
        <div className="sellersellercustomers__container-004">
          <span className="sellersellercustomers__text-005">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name..."
            className="sellersellercustomers__form-field-001"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sellersellercustomers__form-field-002"
        >
          <option value="all">All Customer Types</option>
          <option value="vip">⭐ VIP Buyers (5+ Orders)</option>
          <option value="regular">🔄 Regular Buyers (2+ Orders)</option>
          <option value="new">🌱 New Customers (1 Order)</option>
        </select>
      </div>

      {/* Customers Table / Cards */}
      {filtered.length === 0 ? (
        <div className="sellersellercustomers__card-006">
          <div className="sellersellercustomers__container-005">👥</div>
          <h3 className="sellersellercustomers__heading-002">No customers found</h3>
          <p className="sellersellercustomers__copy-002">
            Customer profiles will be automatically created here when orders are placed.
          </p>
        </div>
      ) : (
        <div className="sellersellercustomers__card-007">
          <div className="sellersellercustomers__container-006">
            <table className="sellersellercustomers__table-001">
              <thead className="sellersellercustomers__thead-001">
                <tr>
                  <th className="sellersellercustomers__th-001">Customer Name</th>
                  <th className="sellersellercustomers__th-001">Orders Count</th>
                  <th className="sellersellercustomers__th-001">Total Purchase</th>
                  <th className="sellersellercustomers__th-001">Last Order</th>
                  <th className="sellersellercustomers__th-001">Status</th>
                  <th className="sellersellercustomers__th-002">Action</th>
                </tr>
              </thead>
              <tbody className="sellersellercustomers__tbody-001">
                {filtered.map((c) => (
                  <tr key={c.name} className="sellersellercustomers__tr-001">
                    <td className="sellersellercustomers__td-001">
                      <div className="sellersellercustomers__layout-007">
                        <div className="sellersellercustomers__layout-008">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="sellersellercustomers__container-007">{c.name}</div>
                          {c.phone && <div className="sellersellercustomers__container-008">{c.phone}</div>}
                        </div>
                      </div>
                    </td>

                    <td className="sellersellercustomers__td-002">
                      {c.orders_count} {c.orders_count === 1 ? "order" : "orders"}
                    </td>

                    <td className="sellersellercustomers__td-003">
                      ₹{c.total_spent.toLocaleString()}
                    </td>

                    <td className="sellersellercustomers__td-004">
                      {c.last_order_date}
                    </td>

                    <td className="sellersellercustomers__td-001">
                      <span
                        className={`sellersellercustomers__status-badge-001 ${
                          c.status === "vip"
                            ? "sellersellercustomers__text-006"
                            : c.status === "regular"
                            ? "sellersellercustomers__text-007"
                            : "sellersellercustomers__text-008"
                        }`}
                      >
                        {c.status === "vip" ? "⭐ VIP" : c.status === "regular" ? "Regular" : "New"}
                      </span>
                    </td>

                    <td className="sellersellercustomers__td-005">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="sellersellercustomers__action-button-001"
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
        <div className="sellersellercustomers__overlay-001 animate-fadeIn">
          <div className="sellersellercustomers__card-008">
            <div className="sellersellercustomers__layout-009">
              <div className="sellersellercustomers__layout-010">
                <div className="sellersellercustomers__layout-011">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="sellersellercustomers__heading-003">{selectedCustomer.name}</h3>
                  <div className="sellersellercustomers__container-009">
                    {selectedCustomer.orders_count} orders · Total spent: ₹{selectedCustomer.total_spent.toLocaleString()}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="sellersellercustomers__action-button-002"
              >
                ✕
              </button>
            </div>

            <div className="sellersellercustomers__container-010">
              <div className="sellersellercustomers__container-011">Order History</div>
              {selectedCustomer.recent_orders?.map((ord) => (
                <div
                  key={ord.id}
                  className="sellersellercustomers__layout-012"
                >
                  <div>
                    <div className="sellersellercustomers__container-012">{ord.order_number || `MM-${ord.id}`}</div>
                    <div className="sellersellercustomers__container-013">
                      {ord.payment_method?.toUpperCase()} · {ord.created_at || "Recent"}
                    </div>
                  </div>
                  <div className="sellersellercustomers__container-014">
                    <div className="sellersellercustomers__container-015">₹{ord.total}</div>
                    <span className="sellersellercustomers__text-009">{ord.order_status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="sellersellercustomers__layout-013">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="sellersellercustomers__action-button-003"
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
