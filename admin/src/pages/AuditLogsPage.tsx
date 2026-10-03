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
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">System Audit Log Trail</h2>
        <p className="admin-desc mt-0.5">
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

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Querying immutable audit ledger...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No audit log records match your filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((log) => (
                <div key={log.id} className="p-2 sm:p-2.5 space-y-1 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-purple-700 dark:text-purple-300 text-[11px] truncate">
                      {log.action}
                    </span>
                    <span className="text-[9px] text-slate-400 shrink-0">
                      {new Date(log.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{log.admin_name}</span>
                    <span>·</span>
                    <span className="font-mono uppercase">{log.target_type} #{log.target_id}</span>
                  </div>

                  {log.reason && (
                    <p className="text-[10.5px] text-slate-600 dark:text-slate-300 line-clamp-2 italic">
                      "{log.reason}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Timestamp</th>
                    <th className="px-3.5 py-2.5">Actor</th>
                    <th className="px-3.5 py-2.5">Action</th>
                    <th className="px-3.5 py-2.5">Target Entity</th>
                    <th className="px-3.5 py-2.5">Operational Reason</th>
                    <th className="px-3.5 py-2.5">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 font-mono text-[10.5px] whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{log.admin_name}</td>
                      <td className="px-3.5 py-2.5">
                        <code className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10.5px] text-slate-800 dark:text-slate-200 font-semibold border border-slate-200 dark:border-slate-700">
                          {log.action}
                        </code>
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">{log.target_type}</span>{" "}
                        {log.target_id && <span className="font-mono text-slate-500 dark:text-slate-400">#{log.target_id}</span>}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300 max-w-sm">
                        {log.reason ? (
                          <span className="italic">&ldquo;{log.reason}&rdquo;</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-slate-400 text-[10.5px]">{log.ip_address || "127.0.0.1"}</td>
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
