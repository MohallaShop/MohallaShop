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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Report & Export Center</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Generate structured operational summaries and download verified CSV files for audits and accounting.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-2-5-7e9a2 admin-sm-gap-3-153fd">
        {reportTypes.map((r) => (
          <div key={r.id} className="admin-card admin-padding-3-eb6e8 admin-sm-p-3-5-1dde3 admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
            <div>
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-font-size-base-4ee73">📊</span>
                <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-sm-text-sm-e2327">{r.name}</h3>
              </div>
              <p className="admin-font-size-10-5px-b486a admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-1-b6b02 admin-margin-bottom-3-1bb88 admin-line-clamp-2-054cb">{r.desc}</p>
            </div>
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <button
                onClick={() => handleGeneratePreview(r.id)}
                className="admin-flex-1-36e57 admin-padding-block-1-660d2 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-border-radius-07389 admin-font-size-11px-d058c admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7"
              >
                Preview Data
              </button>
              <button
                onClick={() => handleDownloadCsv(r.id)}
                className="admin-flex-1-36e57 admin-padding-block-1-660d2 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-11px-d058c admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-gap-1-44ee8 admin-box-shadow-xs-cef5b"
              >
                <span>📥</span> Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Section */}
      <div className="admin-card admin-padding-5-c07e5">
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-3-1bb88 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-padding-bottom-2-5-c1e24">
          <div>
            <h3 className="admin-font-size-xs-35909 admin-sm-text-sm-e2327 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-capitalize-d01a3">
              Report Preview: {selectedType}
            </h3>
            <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
              {previewRows.length > 0 ? `Showing latest ${Math.min(previewRows.length, 10)} records` : "Click 'Preview Data' above to inspect."}
            </p>
          </div>
          {previewRows.length > 0 && (
            <button
              onClick={() => handleDownloadCsv(selectedType)}
              className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-hover-bg-emerald-100-8c8cc admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-cursor-pointer-34516"
            >
              Download Full CSV ({previewRows.length} rows)
            </button>
          )}
        </div>

        {loading ? (
          <div className="admin-padding-block-10-1100b admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Generating report preview...</div>
        ) : previewRows.length === 0 ? (
          <div className="admin-padding-block-10-1100b admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
            Select a report above to generate and inspect real records.
          </div>
        ) : (
          <div className="admin-overflow-x-auto-1384f">
            <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
              <thead>
                <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                  {Object.keys(previewRows[0]).map((k) => (
                    <th key={k} className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-whitespace-nowrap-e82ae">
                      {k.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92">
                    {Object.values(row).map((v: any, vIdx) => (
                      <td key={vIdx} className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-whitespace-nowrap-e82ae admin-font-size-11-5px-4563c">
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
