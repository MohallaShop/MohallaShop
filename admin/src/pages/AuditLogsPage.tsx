import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";
import { AuditLog } from "../types/admin";

export const AuditLogsPage: React.FC = () => {
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("");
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
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">System Audit Log Trail</h2>
        <p className="text-xs text-slate-500 mt-0.5">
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
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target Entity</th>
                  <th className="px-4 py-3">Operational Reason</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{log.admin_name}</td>
                    <td className="px-4 py-3">
                      <code className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-800 font-semibold border border-slate-200">
                        {log.action}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-semibold text-slate-900">{log.target_type}</span>{" "}
                      {log.target_id && <span className="font-mono text-slate-500">#{log.target_id}</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-sm">
                      {log.reason ? (
                        <span className="italic">&ldquo;{log.reason}&rdquo;</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-400 text-[11px]">{log.ip_address || "127.0.0.1"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
