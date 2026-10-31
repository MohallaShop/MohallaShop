import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";
import { AuditLog } from "../types/admin";

export interface AuditLogsPageProps {
  initialTab?: string;
  initialAction?: string;
}

export const AuditLogsPage: React.FC<AuditLogsPageProps> = ({ initialAction }) => {
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState(initialAction || "");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAuditLogs({
        action: actionFilter,
        target_type: targetTypeFilter,
        page,
        limit,
      });
      if (res) {
        setLogs(res.logs || []);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter, targetTypeFilter, page]);

  return (
    <div className="admin-audit-logs-page__section-6a39c3a">
      <div>
        <h2 className="admin-heading">System Audit Log Trail</h2>
        <p className="admin-audit-logs-page__body-text-e2f4302 admin-desc">
          Immutable forensic ledger recording every administrative decision, moderation action, and status mutation.
        </p>
      </div>

      <FilterBar
        searchQuery={actionFilter}
        onSearchChange={setActionFilter}
        searchPlaceholder="Filter by action (e.g. SELLER_APPROVED, PRODUCT_UNPUBLISHED)..."
        totalCount={total}
        itemLabel="audit records"
        hasActiveFilters={actionFilter !== "" || targetTypeFilter !== ""}
        onClearFilters={() => {
          setActionFilter("");
          setTargetTypeFilter("");
          setPage(1);
        }}
        filters={[
          {
            key: "target",
            label: "Target Entity",
            value: targetTypeFilter,
            onChange: (v) => {
              setTargetTypeFilter(v);
              setPage(1);
            },
            options: [
              { label: "All Target Entities", value: "" },
              { label: "Sellers", value: "SELLER" },
              { label: "Documents", value: "SELLER_DOCUMENT" },
              { label: "Products", value: "PRODUCT" },
              { label: "Orders", value: "ORDER" },
              { label: "Settings", value: "SETTING" },
              { label: "Payouts", value: "PAYOUT" },
              { label: "Admins", value: "ADMIN_USER" },
            ],
          },
        ]}
      />

      <div className="admin-audit-logs-page__section-dcb8292 admin-card">
        {loading ? (
          <div className="admin-audit-logs-page__section-c0461eb">Querying immutable audit ledger...</div>
        ) : logs.length === 0 ? (
          <div className="admin-audit-logs-page__section-2b0bc10">No audit log records match your filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-audit-logs-page__section-d18d42a">
              {logs.map((log) => (
                <div key={log.id} className="admin-audit-logs-page__section-a938724">
                  <div className="admin-audit-logs-page__layout-992e1a8">
                    <span className="admin-audit-logs-page__text-5878b63">
                      {log.action}
                    </span>
                    <span className="admin-audit-logs-page__text-88ff146">
                      {new Date(log.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <div className="admin-audit-logs-page__layout-80ad75b">
                    <span className="admin-audit-logs-page__text-33b919f">{log.admin_name}</span>
                    <span>·</span>
                    <span className="admin-audit-logs-page__text-86b5918">{log.target_type} #{log.target_id}</span>
                  </div>

                  {log.reason && (
                    <p className="admin-audit-logs-page__body-text-eae5605">
                      "{log.reason}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-audit-logs-page__section-bbfef9f">
              <table className="admin-audit-logs-page__table-bf5d722">
                <thead>
                  <tr className="admin-audit-logs-page__row-6a0657c">
                    <th className="admin-audit-logs-page__column-heading-47e783e">Timestamp</th>
                    <th className="admin-audit-logs-page__column-heading-47e783e">Actor</th>
                    <th className="admin-audit-logs-page__column-heading-47e783e">Action</th>
                    <th className="admin-audit-logs-page__column-heading-47e783e">Target Entity</th>
                    <th className="admin-audit-logs-page__column-heading-47e783e">Operational Reason</th>
                    <th className="admin-audit-logs-page__column-heading-47e783e">IP Address</th>
                  </tr>
                </thead>
                <tbody className="admin-audit-logs-page__tbody-0104d22">
                  {logs.map((log) => (
                    <tr key={log.id} className="admin-audit-logs-page__row-2751a52">
                      <td className="admin-audit-logs-page__cell-1d68610">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="admin-audit-logs-page__cell-f63914c">{log.admin_name}</td>
                      <td className="admin-audit-logs-page__cell-3f39c73">
                        <code className="admin-audit-logs-page__code-7ac88ef">
                          {log.action}
                        </code>
                      </td>
                      <td className="admin-audit-logs-page__cell-db53f5b">
                        <span className="admin-audit-logs-page__text-5126cda">{log.target_type}</span>{" "}
                        {log.target_id && <span className="admin-audit-logs-page__text-333a1f5">#{log.target_id}</span>}
                      </td>
                      <td className="admin-audit-logs-page__cell-0397333">
                        {log.reason ? (
                          <span className="admin-audit-logs-page__text-a94d6e4">&ldquo;{log.reason}&rdquo;</span>
                        ) : (
                          <span className="admin-audit-logs-page__text-f8e58fb">—</span>
                        )}
                      </td>
                      <td className="admin-audit-logs-page__cell-d135794">{log.ip_address || "127.0.0.1"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
