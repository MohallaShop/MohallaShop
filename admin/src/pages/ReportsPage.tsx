import React, { useState } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";

export const ReportsPage: React.FC = () => {
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState("sales");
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
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Report & Export Center</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Generate structured operational summaries and download verified CSV files for audits and accounting.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {reportTypes.map((r) => (
          <div key={r.id} className="admin-card p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg">📊</span>
                <h3 className="font-bold text-slate-900 text-sm">{r.name}</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1 mb-4">{r.desc}</p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleGeneratePreview(r.id)}
                className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold transition-colors cursor-pointer"
              >
                Preview Data
              </button>
              <button
                onClick={() => handleDownloadCsv(r.id)}
                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-xs"
              >
                <span>📥</span> Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Section */}
      <div className="admin-card p-5">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 capitalize">
              Report Preview: {selectedType}
            </h3>
            <p className="text-xs text-slate-500">
              {previewRows.length > 0 ? `Showing latest ${Math.min(previewRows.length, 10)} records` : "Click 'Preview Data' above to inspect."}
            </p>
          </div>
          {previewRows.length > 0 && (
            <button
              onClick={() => handleDownloadCsv(selectedType)}
              className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 cursor-pointer"
            >
              Download Full CSV ({previewRows.length} rows)
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Generating report preview...</div>
        ) : previewRows.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Select a report above to generate and inspect real records.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  {Object.keys(previewRows[0]).map((k) => (
                    <th key={k} className="px-3.5 py-2.5 whitespace-nowrap">
                      {k.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    {Object.values(row).map((v: any, vIdx) => (
                      <td key={vIdx} className="px-3.5 py-2 text-slate-700 whitespace-nowrap">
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
