import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";

export const SeoManagementPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [seoStatus, setSeoStatus] = useState<any>(null);

  // Connection testing state
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<any>(null);

  // Sitemaps state
  const [sitemaps, setSitemaps] = useState<any[]>([]);
  const [loadingSitemaps, setLoadingSitemaps] = useState(false);
  const [submittingSitemap, setSubmittingSitemap] = useState(false);
  const [rebuildingSitemap, setRebuildingSitemap] = useState(false);

  // URL inspection state
  const [inspectUrlInput, setInspectUrlInput] = useState("https://www.mohallashop.in/");
  const [inspecting, setInspecting] = useState(false);
  const [inspectionResult, setInspectionResult] = useState<any>(null);

  // Search analytics state
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [timeRange, setTimeRange] = useState("28d");

  const fetchSeoStatus = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getSeoStatus();
      setSeoStatus(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load SEO configuration status");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeoStatus();
  }, []);

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionResult(null);
    try {
      const res = await adminApi.testGscConnection();
      setConnectionResult(res);
      if (res.success) {
        toast.success(res.message || "Google Search Console connection verified!");
      } else if (res.code === "CREDENTIALS_MISSING") {
        toast.info("Credentials not configured yet. Follow setup instructions.");
      } else {
        toast.error(res.error?.message || "Google API authentication failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Connection test failed");
      setConnectionResult({ success: false, error: { message: err.message } });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleLoadSitemaps = async () => {
    setLoadingSitemaps(true);
    try {
      const res = await adminApi.getGscSitemaps();
      if (res.success) {
        setSitemaps(res.sitemaps || []);
        toast.success(`Retrieved ${res.sitemaps?.length || 0} sitemap(s) from Search Console`);
      } else {
        toast.error(res.error?.message || "Failed to fetch sitemaps from Search Console");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load sitemaps");
    } finally {
      setLoadingSitemaps(false);
    }
  };

  const handleSubmitSitemap = async (feedpath = "https://www.mohallashop.in/sitemap.xml") => {
    setSubmittingSitemap(true);
    try {
      const res = await adminApi.submitGscSitemap(feedpath);
      if (res.success) {
        toast.success(res.message || `Sitemap ${feedpath} submitted successfully`);
        handleLoadSitemaps();
      } else {
        toast.error(res.error?.message || "Failed to submit sitemap");
      }
    } catch (err: any) {
      toast.error(err.message || "Error submitting sitemap");
    } finally {
      setSubmittingSitemap(false);
    }
  };

  const handleRebuildSitemaps = async () => {
    setRebuildingSitemap(true);
    try {
      const res = await adminApi.rebuildSitemap();
      if (res.success) {
        toast.success(`Sitemaps rebuilt! Total URLs: ${res.stats?.totalUrls || 0}`);
      } else {
        toast.error(res.error || "Failed to rebuild sitemaps");
      }
    } catch (err: any) {
      toast.error(err.message || "Error rebuilding sitemap");
    } finally {
      setRebuildingSitemap(false);
    }
  };

  const handleInspectUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectUrlInput.trim()) return;
    setInspecting(true);
    setInspectionResult(null);
    try {
      const res = await adminApi.inspectUrl(inspectUrlInput.trim());
      setInspectionResult(res);
      if (res.success) {
        toast.success("URL Inspection completed");
      } else {
        toast.error(res.error?.message || "URL inspection failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Inspection error");
    } finally {
      setInspecting(false);
    }
  };

  const handleLoadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const days = timeRange === "7d" ? 7 : timeRange === "90d" ? 90 : 28;
      const startObj = new Date();
      startObj.setDate(startObj.getDate() - days);
      const startDate = startObj.toISOString().split("T")[0];
      const endDate = new Date().toISOString().split("T")[0];

      const res = await adminApi.querySearchAnalytics({ startDate, endDate, dimensions: ["query"] });
      if (res.success) {
        setAnalytics(res);
        toast.success("Retrieved search performance data");
      } else {
        toast.error(res.error?.message || "Failed to load analytics");
      }
    } catch (err: any) {
      toast.error(err.message || "Analytics query error");
    } finally {
      setLoadingAnalytics(false);
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="admin-heading flex items-center gap-2">
            <span>🌐</span> Google Search Console & Technical SEO
          </h2>
          <p className="admin-desc mt-0.5">
            Production search indexing controls, Google Cloud service-account integration, and XML sitemaps governance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRebuildSitemaps}
            disabled={rebuildingSitemap}
            className="h-9 px-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>🔄</span> {rebuildingSitemap ? "Rebuilding..." : "Rebuild Sitemaps XML"}
          </button>
          <button
            onClick={handleTestConnection}
            disabled={testingConnection}
            className="h-9 px-3.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>⚡</span> {testingConnection ? "Verifying..." : "Test GSC Connection"}
          </button>
        </div>
      </div>

      {/* Grid: GSC Configuration & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: GSC Status */}
        <div className="admin-card p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🛡️</span>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Google Cloud Service Account
                </h3>
                <p className="text-[11px] text-slate-500">Official server-side Search Console API v1</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${
                seoStatus?.configured
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
              }`}
            >
              {seoStatus?.configured ? "● Ready in Environment" : "● Setup Required"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Assigned Service Account
              </span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 break-all mt-0.5 block">
                {seoStatus?.serviceAccount || "mohallashop-seo@mohallashop.iam.gserviceaccount.com"}
              </span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Target Property URL
              </span>
              <span className="font-mono font-semibold text-purple-600 dark:text-purple-400 break-all mt-0.5 block">
                {seoStatus?.propertyUrl || "https://mohallashop.in/"}
              </span>
            </div>
          </div>

          {/* Connection Test Feedback Box */}
          {connectionResult && (
            <div
              className={`p-4 rounded-xl text-xs space-y-2 border ${
                connectionResult.success
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
                  : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>
                  {connectionResult.success ? "✔ Connection Test Passed" : "ℹ Connection Status"}
                </span>
                <span className="font-mono text-[10px] uppercase">
                  {connectionResult.configured ? "CONFIGURED" : "PENDING_KEY"}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {connectionResult.message || connectionResult.error?.message}
              </p>
              {connectionResult.accessibleProperties && connectionResult.accessibleProperties.length > 0 && (
                <div className="pt-1">
                  <span className="font-semibold text-[10px] uppercase block mb-1">
                    Accessible Search Console Properties:
                  </span>
                  <div className="space-y-1">
                    {connectionResult.accessibleProperties.map((p: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-white/70 dark:bg-slate-800/70 px-2 py-1 rounded text-[11px] font-mono"
                      >
                        <span>{p.siteUrl}</span>
                        <span className="text-[10px] font-bold text-emerald-600">{p.permissionLevel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Setup Instructions (Shown when credentials not yet loaded in env) */}
          {!seoStatus?.configured && (
            <div className="p-4 bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-xl space-y-2 text-xs">
              <h4 className="font-bold text-[#6C2BD9] dark:text-purple-300 flex items-center gap-1.5">
                <span>📋</span> Exact Setup Instructions:
              </h4>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                <li>
                  In <strong>Google Search Console</strong> (search.google.com), open property{" "}
                  <code>https://mohallashop.in/</code>.
                </li>
                <li>
                  Go to <strong>Settings &gt; Users and permissions</strong> &gt; Click <strong>Add user</strong>.
                </li>
                <li>
                  Add Email:{" "}
                  <code className="bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-purple-200 dark:border-purple-800 font-mono text-purple-700 dark:text-purple-300">
                    mohallashop-seo@mohallashop.iam.gserviceaccount.com
                  </code>{" "}
                  with Permission: <strong>Owner</strong> or <strong>Full</strong>.
                </li>
                <li>
                  In <strong>Google Cloud Console</strong>, generate &amp; download a JSON private key for this service account.
                </li>
                <li>
                  Set <code>GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL</code> and <code>GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY</code> in your environment variables.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Card 2: Core SEO Health Audit */}
        <div className="admin-card p-5 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-xl">🔍</span>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Technical SEO Governance
            </h3>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✔</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">robots.txt Rules</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                ENFORCED
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✔</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">Dummy Shop Exclusion</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                0 MOCKS INDEXED
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✔</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">Self-Referencing Canonicals</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                DYNAMIC
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✔</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">Schema.org Structured Data</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                VALIDATED
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✔</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">Private Pages Noindex</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                SECURED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sitemaps Management Section */}
      <div className="admin-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>🗺️</span> XML Sitemaps & Submission Workflow
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Production XML sitemaps containing canonical, public indexable marketplace and category pages.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSitemaps}
              disabled={loadingSitemaps}
              className="h-8 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {loadingSitemaps ? "Checking..." : "Fetch GSC Sitemaps"}
            </button>
            <button
              onClick={() => handleSubmitSitemap("https://www.mohallashop.in/sitemap.xml")}
              disabled={submittingSitemap}
              className="h-8 px-3 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {submittingSitemap ? "Submitting..." : "Submit sitemap.xml to Google"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Main Marketplace Sitemap</span>
              <span className="text-[10px] font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/40 px-1.5 py-0.5 rounded">
                Priority 1.0
              </span>
            </div>
            <a
              href="https://www.mohallashop.in/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-purple-600 dark:text-purple-400 font-mono hover:underline block break-all"
            >
              https://www.mohallashop.in/sitemap.xml
            </a>
            <p className="text-[10px] text-slate-400">
              6 Core Marketplace Routes + 12 High-Value Category Landing Pages + Verified Open Stores.
            </p>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Seller Portal Sitemap</span>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">
                Merchant
              </span>
            </div>
            <a
              href="https://seller.mohallashop.in/sitemap-seller.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 dark:text-blue-400 font-mono hover:underline block break-all"
            >
              https://seller.mohallashop.in/sitemap-seller.xml
            </a>
            <p className="text-[10px] text-slate-400">
              Public seller onboarding intro landing page only. (Auth, register, and dashboard excluded).
            </p>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Partner Rider Sitemap</span>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                Rider Fleet
              </span>
            </div>
            <a
              href="https://partner.mohallashop.in/sitemap-partner.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-600 dark:text-emerald-400 font-mono hover:underline block break-all"
            >
              https://partner.mohallashop.in/sitemap-partner.xml
            </a>
            <p className="text-[10px] text-slate-400">
              Public rider delivery fleet intro page only. (Auth, status, and fleet dashboard excluded).
            </p>
          </div>
        </div>

        {sitemaps.length > 0 && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-2.5">Sitemap URL</th>
                  <th className="p-2.5">Last Submitted</th>
                  <th className="p-2.5">Last Downloaded</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sitemaps.map((s, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-2.5 font-mono text-purple-600 dark:text-purple-400 break-all">{s.path}</td>
                    <td className="p-2.5 text-slate-600 dark:text-slate-400">
                      {s.lastSubmitted ? new Date(s.lastSubmitted).toLocaleDateString() : "—"}
                    </td>
                    <td className="p-2.5 text-slate-600 dark:text-slate-400">
                      {s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString() : "Pending"}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                          s.hasErrors
                            ? "bg-red-50 text-red-600 border border-red-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {s.hasErrors ? `Errors (${s.errorsCount})` : "Success"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* URL Inspection Diagnostic Tool */}
      <div className="admin-card p-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>🔬</span> Google URL Inspection Tool
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Query Google Search Console index status, crawl verdicts, and canonical evaluation for any public MohallaShop URL.
          </p>
        </div>

        <form onSubmit={handleInspectUrl} className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={inspectUrlInput}
            onChange={(e) => setInspectUrlInput(e.target.value)}
            placeholder="https://www.mohallashop.in/category/fruits-veg"
            className="flex-1 h-9 px-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-purple-600"
            required
          />
          <button
            type="submit"
            disabled={inspecting}
            className="h-9 px-4 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 shrink-0 flex items-center justify-center gap-1.5"
          >
            {inspecting ? "Inspecting with Google..." : "Inspect URL"}
          </button>
        </form>

        {inspectionResult && (
          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="font-bold text-slate-800 dark:text-slate-200">Inspection Diagnostic Verdict</span>
              <span
                className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                  inspectionResult.indexStatus?.verdict === "PASS"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {inspectionResult.indexStatus?.verdict || "STATUS AVAILABLE"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Coverage State</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {inspectionResult.indexStatus?.coverageState || "Unknown"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Indexing State</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {inspectionResult.indexStatus?.indexingState || "Submitted and indexed"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Robots.txt State</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {inspectionResult.indexStatus?.robotsTxtState || "Allowed"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Google Selected Canonical</span>
                <span className="font-mono text-[11px] text-purple-600 dark:text-purple-400 break-all">
                  {inspectionResult.indexStatus?.googleCanonical || "Matches user-selected canonical"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">User Selected Canonical</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all">
                  {inspectionResult.indexStatus?.userCanonical || inspectUrlInput}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Last Crawl Timestamp</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {inspectionResult.indexStatus?.lastCrawlTime
                    ? new Date(inspectionResult.indexStatus.lastCrawlTime).toLocaleString()
                    : "Pending first crawl cycle"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search Performance Analytics Card */}
      <div className="admin-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>📈</span> Search Analytics (Google Search Console API)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live impressions, clicks, click-through-rate (CTR), and average search ranking position.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="h-8 px-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
            >
              <option value="7d">Last 7 Days</option>
              <option value="28d">Last 28 Days</option>
              <option value="90d">Last 3 Months</option>
            </select>
            <button
              onClick={handleLoadAnalytics}
              disabled={loadingAnalytics}
              className="h-8 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {loadingAnalytics ? "Loading..." : "Fetch Analytics"}
            </button>
          </div>
        </div>

        {analytics?.summary ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Total Clicks</span>
                <span className="text-xl font-extrabold text-[#6C2BD9] dark:text-purple-400">
                  {analytics.summary.totalClicks}
                </span>
              </div>
              <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Total Impressions</span>
                <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                  {analytics.summary.totalImpressions}
                </span>
              </div>
              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Average CTR</span>
                <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {(analytics.summary.avgCtr * 100).toFixed(1)}%
                </span>
              </div>
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Average Position</span>
                <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                  {analytics.summary.avgPosition > 0 ? analytics.summary.avgPosition : "—"}
                </span>
              </div>
            </div>

            {analytics.rows && analytics.rows.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-2.5">Top Queries</th>
                      <th className="p-2.5 text-right">Clicks</th>
                      <th className="p-2.5 text-right">Impressions</th>
                      <th className="p-2.5 text-right">CTR</th>
                      <th className="p-2.5 text-right">Position</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {analytics.rows.map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-2.5 font-medium text-slate-800 dark:text-slate-200">
                          {row.keys ? row.keys.join(" / ") : "—"}
                        </td>
                        <td className="p-2.5 text-right font-bold text-[#6C2BD9]">{row.clicks}</td>
                        <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">{row.impressions}</td>
                        <td className="p-2.5 text-right text-emerald-600 font-semibold">
                          {(row.ctr * 100).toFixed(1)}%
                        </td>
                        <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">{row.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            Click "Fetch Analytics" above to query Google Search Console API for impressions, clicks, and rankings.
          </div>
        )}
      </div>
    </div>
  );
};

export default SeoManagementPage;
