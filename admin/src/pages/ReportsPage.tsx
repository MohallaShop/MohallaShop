import React, { useState } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";

export interface ReportsPageProps {
  initialType?: string;
  initialTab?: string;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ initialType }) => {
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState(initialType || "sales");
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const reportTypes = [
    { id: "sales", name: "Marketplace Sales Report", desc: "Detailed breakdown of orders, GMV, fees, and taxes." },
    { id: "orders", name: "Order History Report", desc: "Full transaction log with store, items, and status." },
    { id: "sellers", name: "Registered Merchants Report", desc: "Merchant profiles, GSTINs, addresses, and statuses." },
    { id: "inventory", name: "Inventory & Stock Levels", desc: "Stock quantities, pricing, and stock status across all shops." },
  ];

  const handleGeneratePreview = async (type: string) => {
    setSelectedType(type);
    setLoading(true);
    try {
      const res = await adminApi.getReportRows(type);
      if (res && res.rows) {
        setPreviewRows(res.rows);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to generate report preview");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = (type: string) => {
    const url = adminApi.downloadReportCsvUrl(type);
    window.open(url, "_blank");
    toast.success(`Exporting ${type} CSV report...`);
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Report & Export Center</h2>
        <p className="admin-desc mt-0.5">
          Generate structured operational summaries and download verified CSV files for audits and accounting.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
        {reportTypes.map((r) => (
          <div key={r.id} className="admin-card p-3 sm:p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base">📊</span>
                <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">{r.name}</h3>
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 mb-3 line-clamp-2">{r.desc}</p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => handleGeneratePreview(r.id)}
                className="flex-1 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded text-[11px] font-semibold transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                Preview Data
              </button>
              <button
                onClick={() => handleDownloadCsv(r.id)}
                className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-xs"
              >
                <span>📥</span> Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Section */}
      <div className="admin-card p-5">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white capitalize">
              Report Preview: {selectedType}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {previewRows.length > 0 ? `Showing latest ${Math.min(previewRows.length, 10)} records` : "Click 'Preview Data' above to inspect."}
            </p>
          </div>
          {previewRows.length > 0 && (
            <button
              onClick={() => handleDownloadCsv(selectedType)}
              className="px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 rounded border border-emerald-200 dark:border-emerald-800 cursor-pointer"
            >
              Download Full CSV ({previewRows.length} rows)
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Generating report preview...</div>
        ) : previewRows.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Select a report above to generate and inspect real records.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                  {Object.keys(previewRows[0]).map((k) => (
                    <th key={k} className="px-3 py-2 whitespace-nowrap">
                      {k.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {Object.values(row).map((v: any, vIdx) => (
                      <td key={vIdx} className="px-3 py-2 text-slate-700 dark:text-slate-200 whitespace-nowrap text-[11.5px]">
                        {String(v ?? "—")}
                      </td>
                    ))}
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
