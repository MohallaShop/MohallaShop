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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">System Audit Log Trail</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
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

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Querying immutable audit ledger...</div>
        ) : logs.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No audit log records match your filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {logs.map((log) => (
                <div key={log.id} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-da7c3 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003 admin-font-size-11px-d058c admin-truncate-f283e">
                      {log.action}
                    </span>
                    <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c admin-shrink-0-012fb">
                      {new Date(log.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                    <span className="admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">{log.admin_name}</span>
                    <span>·</span>
                    <span className="admin-font-mono-0e657 admin-uppercase-117ec">{log.target_type} #{log.target_id}</span>
                  </div>

                  {log.reason && (
                    <p className="admin-font-size-10-5px-b486a admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-line-clamp-2-054cb admin-italic-90665">
                      "{log.reason}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Timestamp</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Actor</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Action</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Target Entity</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Operational Reason</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">IP Address</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {logs.map((log) => (
                    <tr key={log.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-mono-0e657 admin-font-size-10-5px-b486a admin-whitespace-nowrap-e82ae">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{log.admin_name}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <code className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-font-mono-0e657 admin-font-size-10-5px-b486a admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-semibold-e83a7 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                          {log.action}
                        </code>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
                        <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{log.target_type}</span>{" "}
                        {log.target_id && <span className="admin-font-mono-0e657 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">#{log.target_id}</span>}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-max-width-sm-2472e">
                        {log.reason ? (
                          <span className="admin-italic-90665">&ldquo;{log.reason}&rdquo;</span>
                        ) : (
                          <span className="admin-text-color-slate-400-8d44c">—</span>
                        )}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-text-color-slate-400-8d44c admin-font-size-10-5px-b486a">{log.ip_address || "127.0.0.1"}</td>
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
