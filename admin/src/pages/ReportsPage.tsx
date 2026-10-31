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
    <div className="admin-reports-page__section-67a8173">
      <div>
        <h2 className="admin-heading">Report & Export Center</h2>
        <p className="admin-reports-page__body-text-716f512 admin-desc">
          Generate structured operational summaries and download verified CSV files for audits and accounting.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="admin-reports-page__layout-eee9ace">
        {reportTypes.map((r) => (
          <div key={r.id} className="admin-reports-page__layout-22a10bd admin-card">
            <div>
              <div className="admin-reports-page__layout-3cd521c">
                <span className="admin-reports-page__text-c3172b2">📊</span>
                <h3 className="admin-reports-page__heading-21ca2e6">{r.name}</h3>
              </div>
              <p className="admin-reports-page__body-text-e3ff870">{r.desc}</p>
            </div>
            <div className="admin-reports-page__layout-cbbd319">
              <button
                onClick={() => handleGeneratePreview(r.id)}
                className="admin-reports-page__action-9c60857"
              >
                Preview Data
              </button>
              <button
                onClick={() => handleDownloadCsv(r.id)}
                className="admin-reports-page__action-a7b5e25"
              >
                <span>📥</span> Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Section */}
      <div className="admin-reports-page__section-eb31c73 admin-card">
        <div className="admin-reports-page__layout-ad8aff5">
          <div>
            <h3 className="admin-reports-page__heading-da5a288">
              Report Preview: {selectedType}
            </h3>
            <p className="admin-reports-page__body-text-e57254c">
              {previewRows.length > 0 ? `Showing latest ${Math.min(previewRows.length, 10)} records` : "Click 'Preview Data' above to inspect."}
            </p>
          </div>
          {previewRows.length > 0 && (
            <button
              onClick={() => handleDownloadCsv(selectedType)}
              className="admin-reports-page__action-c1c69b1"
            >
              Download Full CSV ({previewRows.length} rows)
            </button>
          )}
        </div>

        {loading ? (
          <div className="admin-reports-page__section-8a9f90c">Generating report preview...</div>
        ) : previewRows.length === 0 ? (
          <div className="admin-reports-page__section-8a9f90c">
            Select a report above to generate and inspect real records.
          </div>
        ) : (
          <div className="admin-reports-page__section-e2c2585">
            <table className="admin-reports-page__table-74a29a4">
              <thead>
                <tr className="admin-reports-page__row-486efb4">
                  {Object.keys(previewRows[0]).map((k) => (
                    <th key={k} className="admin-reports-page__column-heading-9a74d9f">
                      {k.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="admin-reports-page__tbody-5d79162">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="admin-reports-page__row-b711fc3">
                    {Object.values(row).map((v: any, vIdx) => (
                      <td key={vIdx} className="admin-reports-page__cell-c5e433f">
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
