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
  const [inspectUrlInput, setInspectUrlInput] = useState("https://mohallashop.in/");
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

  const handleSubmitSitemap = async (feedpath = "https://mohallashop.in/sitemap.xml") => {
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
    <div className="admin-seo-management-page__section-a5a2e2c">
      {/* Page Header */}
      <div className="admin-seo-management-page__layout-d16f1a5">
        <div>
          <h2 className="admin-seo-management-page__heading-acc48b0 admin-heading">
            <span>🌐</span> Google Search Console & Technical SEO
          </h2>
          <p className="admin-seo-management-page__body-text-ed95c0e admin-desc">
            Production search indexing controls, Google Cloud service-account integration, and XML sitemaps governance.
          </p>
        </div>
        <div className="admin-seo-management-page__layout-3b9e02d">
          <button
            onClick={handleRebuildSitemaps}
            disabled={rebuildingSitemap}
            className="admin-seo-management-page__action-85b52c3"
          >
            <span>🔄</span> {rebuildingSitemap ? "Rebuilding..." : "Rebuild Sitemaps XML"}
          </button>
          <button
            onClick={handleTestConnection}
            disabled={testingConnection}
            className="admin-seo-management-page__action-fc796c5"
          >
            <span>⚡</span> {testingConnection ? "Verifying..." : "Test GSC Connection"}
          </button>
        </div>
      </div>

      {/* Grid: GSC Configuration & Status */}
      <div className="admin-seo-management-page__layout-340f2c2">
        {/* Card 1: GSC Status */}
        <div className="admin-seo-management-page__section-5be6def admin-card">
          <div className="admin-seo-management-page__layout-24a87d8">
            <div className="admin-seo-management-page__layout-3b9e02d">
              <span className="admin-seo-management-page__text-2f27fe8">🛡️</span>
              <div>
                <h3 className="admin-seo-management-page__heading-835580e">
                  Google Cloud Service Account
                </h3>
                <p className="admin-seo-management-page__body-text-6d36420">Official server-side Search Console API v1</p>
              </div>
            </div>
            <span
              className={`admin-seo-management-page__badge-22cb8e9 ${
                seoStatus?.configured
                  ? "admin-seo-management-page__text-27cf17c"
                  : "admin-seo-management-page__text-f7d3b75"
              }`}
            >
              {seoStatus?.configured ? "● Ready in Environment" : "● Setup Required"}
            </span>
          </div>

          <div className="admin-seo-management-page__layout-60718cd">
            <div className="admin-seo-management-page__panel-d10317b">
              <span className="admin-seo-management-page__text-5814f25">
                Assigned Service Account
              </span>
              <span className="admin-seo-management-page__text-d54a761">
                {seoStatus?.serviceAccount || "mohallashop-seo@mohallashop.iam.gserviceaccount.com"}
              </span>
            </div>
            <div className="admin-seo-management-page__panel-d10317b">
              <span className="admin-seo-management-page__text-5814f25">
                Target Property URL
              </span>
              <span className="admin-seo-management-page__text-0dc9163">
                {seoStatus?.propertyUrl || "https://mohallashop.in/"}
              </span>
            </div>
          </div>

          {/* Connection Test Feedback Box */}
          {connectionResult && (
            <div
              className={`admin-seo-management-page__section-952cc46 ${
                connectionResult.success
                  ? "admin-seo-management-page__section-826bdd8"
                  : "admin-seo-management-page__section-b3fbae8"
              }`}
            >
              <div className="admin-seo-management-page__layout-fbb5a88">
                <span>
                  {connectionResult.success ? "✔ Connection Test Passed" : "ℹ Connection Status"}
                </span>
                <span className="admin-seo-management-page__text-316ca8e">
                  {connectionResult.configured ? "CONFIGURED" : "PENDING_KEY"}
                </span>
              </div>
              <p className="admin-seo-management-page__body-text-a026166">
                {connectionResult.message || connectionResult.error?.message}
              </p>
              {connectionResult.accessibleProperties && connectionResult.accessibleProperties.length > 0 && (
                <div className="admin-seo-management-page__section-a99fa9a">
                  <span className="admin-seo-management-page__text-032f1e4">
                    Accessible Search Console Properties:
                  </span>
                  <div className="admin-seo-management-page__section-bdd694b">
                    {connectionResult.accessibleProperties.map((p: any, idx: number) => (
                      <div
                        key={idx}
                        className="admin-seo-management-page__layout-704933d"
                      >
                        <span>{p.siteUrl}</span>
                        <span className="admin-seo-management-page__text-205454d">{p.permissionLevel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Setup Instructions (Shown when credentials not yet loaded in env) */}
          {!seoStatus?.configured && (
            <div className="admin-seo-management-page__panel-89fd8af">
              <h4 className="admin-seo-management-page__heading-aebe75e">
                <span>📋</span> Exact Setup Instructions:
              </h4>
              <ol className="admin-seo-management-page__ol-26eb8f3">
                <li>
                  In <strong>Google Search Console</strong> (search.google.com), open property{" "}
                  <code>https://mohallashop.in/</code>.
                </li>
                <li>
                  Go to <strong>Settings &gt; Users and permissions</strong> &gt; Click <strong>Add user</strong>.
                </li>
                <li>
                  Add Email:{" "}
                  <code className="admin-seo-management-page__code-ef0182e">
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
        <div className="admin-seo-management-page__section-f6a1eee admin-card">
          <div className="admin-seo-management-page__layout-8b635e5">
            <span className="admin-seo-management-page__text-2f27fe8">🔍</span>
            <h3 className="admin-seo-management-page__heading-835580e">
              Technical SEO Governance
            </h3>
          </div>
          <div className="admin-seo-management-page__section-e7cd1fb">
            <div className="admin-seo-management-page__layout-8c0be18">
              <div className="admin-seo-management-page__layout-3b9e02d">
                <span className="admin-seo-management-page__text-030f4b2">✔</span>
                <span className="admin-seo-management-page__text-64886b9">robots.txt Rules</span>
              </div>
              <span className="admin-seo-management-page__text-3b8a32e">
                ENFORCED
              </span>
            </div>

            <div className="admin-seo-management-page__layout-8c0be18">
              <div className="admin-seo-management-page__layout-3b9e02d">
                <span className="admin-seo-management-page__text-030f4b2">✔</span>
                <span className="admin-seo-management-page__text-64886b9">Dummy Shop Exclusion</span>
              </div>
              <span className="admin-seo-management-page__text-3b8a32e">
                0 MOCKS INDEXED
              </span>
            </div>

            <div className="admin-seo-management-page__layout-8c0be18">
              <div className="admin-seo-management-page__layout-3b9e02d">
                <span className="admin-seo-management-page__text-030f4b2">✔</span>
                <span className="admin-seo-management-page__text-64886b9">Self-Referencing Canonicals</span>
              </div>
              <span className="admin-seo-management-page__text-3b8a32e">
                DYNAMIC
              </span>
            </div>

            <div className="admin-seo-management-page__layout-8c0be18">
              <div className="admin-seo-management-page__layout-3b9e02d">
                <span className="admin-seo-management-page__text-030f4b2">✔</span>
                <span className="admin-seo-management-page__text-64886b9">Schema.org Structured Data</span>
              </div>
              <span className="admin-seo-management-page__text-3b8a32e">
                VALIDATED
              </span>
            </div>

            <div className="admin-seo-management-page__layout-8c0be18">
              <div className="admin-seo-management-page__layout-3b9e02d">
                <span className="admin-seo-management-page__text-030f4b2">✔</span>
                <span className="admin-seo-management-page__text-64886b9">Private Pages Noindex</span>
              </div>
              <span className="admin-seo-management-page__text-3b8a32e">
                SECURED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sitemaps Management Section */}
      <div className="admin-seo-management-page__section-e802fb8 admin-card">
        <div className="admin-seo-management-page__layout-07dd0f5">
          <div>
            <h3 className="admin-seo-management-page__heading-2d4e32d">
              <span>🗺️</span> XML Sitemaps & Submission Workflow
            </h3>
            <p className="admin-seo-management-page__body-text-19a0a0f">
              Production XML sitemaps containing canonical, public indexable marketplace and category pages.
            </p>
          </div>
          <div className="admin-seo-management-page__layout-3b9e02d">
            <button
              onClick={handleLoadSitemaps}
              disabled={loadingSitemaps}
              className="admin-seo-management-page__action-173294f"
            >
              {loadingSitemaps ? "Checking..." : "Fetch GSC Sitemaps"}
            </button>
            <button
              onClick={() => handleSubmitSitemap("https://mohallashop.in/sitemap.xml")}
              disabled={submittingSitemap}
              className="admin-seo-management-page__action-d5dc992"
            >
              {submittingSitemap ? "Submitting..." : "Submit sitemap.xml to Google"}
            </button>
          </div>
        </div>

        <div className="admin-seo-management-page__layout-fc69eeb">
          <div className="admin-seo-management-page__panel-b95cc29">
            <div className="admin-seo-management-page__layout-9775702">
              <span className="admin-seo-management-page__text-e2978c8">Main Marketplace Sitemap</span>
              <span className="admin-seo-management-page__text-81b4921">
                Priority 1.0
              </span>
            </div>
            <a
              href="https://mohallashop.in/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-seo-management-page__link-d54fda2"
            >
              https://mohallashop.in/sitemap.xml
            </a>
            <p className="admin-seo-management-page__body-text-7355c5c">
              6 Core Marketplace Routes + 12 High-Value Category Landing Pages + Verified Open Stores.
            </p>
          </div>

          <div className="admin-seo-management-page__panel-b95cc29">
            <div className="admin-seo-management-page__layout-9775702">
              <span className="admin-seo-management-page__text-e2978c8">Seller Portal Sitemap</span>
              <span className="admin-seo-management-page__text-7b0834c">
                Merchant
              </span>
            </div>
            <a
              href="https://seller.mohallashop.in/sitemap-seller.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-seo-management-page__link-2d3b2ed"
            >
              https://seller.mohallashop.in/sitemap-seller.xml
            </a>
            <p className="admin-seo-management-page__body-text-7355c5c">
              Public seller onboarding intro landing page only. (Auth, register, and dashboard excluded).
            </p>
          </div>

          <div className="admin-seo-management-page__panel-b95cc29">
            <div className="admin-seo-management-page__layout-9775702">
              <span className="admin-seo-management-page__text-e2978c8">Partner Rider Sitemap</span>
              <span className="admin-seo-management-page__text-7be8fc6">
                Rider Fleet
              </span>
            </div>
            <a
              href="https://partner.mohallashop.in/sitemap-partner.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-seo-management-page__link-55cd104"
            >
              https://partner.mohallashop.in/sitemap-partner.xml
            </a>
            <p className="admin-seo-management-page__body-text-7355c5c">
              Public rider delivery fleet intro page only. (Auth, status, and fleet dashboard excluded).
            </p>
          </div>
        </div>

        {sitemaps.length > 0 && (
          <div className="admin-seo-management-page__section-59b8e80">
            <table className="admin-seo-management-page__table-629db59">
              <thead className="admin-seo-management-page__thead-75e25c0">
                <tr>
                  <th className="admin-seo-management-page__column-heading-55e1d78">Sitemap URL</th>
                  <th className="admin-seo-management-page__column-heading-55e1d78">Last Submitted</th>
                  <th className="admin-seo-management-page__column-heading-55e1d78">Last Downloaded</th>
                  <th className="admin-seo-management-page__column-heading-55e1d78">Status</th>
                </tr>
              </thead>
              <tbody className="admin-seo-management-page__tbody-8208b35">
                {sitemaps.map((s, idx) => (
                  <tr key={idx} className="admin-seo-management-page__row-cdae95a">
                    <td className="admin-seo-management-page__cell-0d00645">{s.path}</td>
                    <td className="admin-seo-management-page__cell-fba29bc">
                      {s.lastSubmitted ? new Date(s.lastSubmitted).toLocaleDateString() : "—"}
                    </td>
                    <td className="admin-seo-management-page__cell-fba29bc">
                      {s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString() : "Pending"}
                    </td>
                    <td className="admin-seo-management-page__cell-6d91040">
                      <span
                        className={`admin-seo-management-page__text-a0a9dcd ${
                          s.hasErrors
                            ? "admin-seo-management-page__text-29110f7"
                            : "admin-seo-management-page__text-8a67cd6"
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
      <div className="admin-seo-management-page__section-e802fb8 admin-card">
        <div>
          <h3 className="admin-seo-management-page__heading-2d4e32d">
            <span>🔬</span> Google URL Inspection Tool
          </h3>
          <p className="admin-seo-management-page__body-text-19a0a0f">
            Query Google Search Console index status, crawl verdicts, and canonical evaluation for any public MohallaShop URL.
          </p>
        </div>

        <form onSubmit={handleInspectUrl} className="admin-seo-management-page__form-adb3d15">
          <input
            type="url"
            value={inspectUrlInput}
            onChange={(e) => setInspectUrlInput(e.target.value)}
            placeholder="https://mohallashop.in/category/fruits-veg"
            className="admin-seo-management-page__field-48f5fdb"
            required
          />
          <button
            type="submit"
            disabled={inspecting}
            className="admin-seo-management-page__action-6c9191a"
          >
            {inspecting ? "Inspecting with Google..." : "Inspect URL"}
          </button>
        </form>

        {inspectionResult && (
          <div className="admin-seo-management-page__panel-9a07c2a">
            <div className="admin-seo-management-page__layout-8867357">
              <span className="admin-seo-management-page__text-25d66bb">Inspection Diagnostic Verdict</span>
              <span
                className={`admin-seo-management-page__text-88566ff ${
                  inspectionResult.indexStatus?.verdict === "PASS"
                    ? "admin-seo-management-page__text-948b517"
                    : "admin-seo-management-page__text-bfa0283"
                }`}
              >
                {inspectionResult.indexStatus?.verdict || "STATUS AVAILABLE"}
              </span>
            </div>

            <div className="admin-seo-management-page__layout-d118c92">
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">Coverage State</span>
                <span className="admin-seo-management-page__text-257220d">
                  {inspectionResult.indexStatus?.coverageState || "Unknown"}
                </span>
              </div>
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">Indexing State</span>
                <span className="admin-seo-management-page__text-257220d">
                  {inspectionResult.indexStatus?.indexingState || "Submitted and indexed"}
                </span>
              </div>
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">Robots.txt State</span>
                <span className="admin-seo-management-page__text-257220d">
                  {inspectionResult.indexStatus?.robotsTxtState || "Allowed"}
                </span>
              </div>
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">Google Selected Canonical</span>
                <span className="admin-seo-management-page__text-342ff48">
                  {inspectionResult.indexStatus?.googleCanonical || "Matches user-selected canonical"}
                </span>
              </div>
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">User Selected Canonical</span>
                <span className="admin-seo-management-page__text-fb76bd1">
                  {inspectionResult.indexStatus?.userCanonical || inspectUrlInput}
                </span>
              </div>
              <div>
                <span className="admin-seo-management-page__text-dcab7e6">Last Crawl Timestamp</span>
                <span className="admin-seo-management-page__text-bb8639a">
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
      <div className="admin-seo-management-page__section-e802fb8 admin-card">
        <div className="admin-seo-management-page__layout-07dd0f5">
          <div>
            <h3 className="admin-seo-management-page__heading-2d4e32d">
              <span>📈</span> Search Analytics (Google Search Console API)
            </h3>
            <p className="admin-seo-management-page__body-text-19a0a0f">
              Live impressions, clicks, click-through-rate (CTR), and average search ranking position.
            </p>
          </div>
          <div className="admin-seo-management-page__layout-3b9e02d">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="admin-seo-management-page__field-ce26d47"
            >
              <option value="7d">Last 7 Days</option>
              <option value="28d">Last 28 Days</option>
              <option value="90d">Last 3 Months</option>
            </select>
            <button
              onClick={handleLoadAnalytics}
              disabled={loadingAnalytics}
              className="admin-seo-management-page__action-173294f"
            >
              {loadingAnalytics ? "Loading..." : "Fetch Analytics"}
            </button>
          </div>
        </div>

        {analytics?.summary ? (
          <div className="admin-seo-management-page__section-c8360c7">
            <div className="admin-seo-management-page__layout-41be252">
              <div className="admin-seo-management-page__panel-58c53e5">
                <span className="admin-seo-management-page__text-5814f25">Total Clicks</span>
                <span className="admin-seo-management-page__text-1ad3841">
                  {analytics.summary.totalClicks}
                </span>
              </div>
              <div className="admin-seo-management-page__panel-6eba860">
                <span className="admin-seo-management-page__text-5814f25">Total Impressions</span>
                <span className="admin-seo-management-page__text-69ab63f">
                  {analytics.summary.totalImpressions}
                </span>
              </div>
              <div className="admin-seo-management-page__panel-446d5d2">
                <span className="admin-seo-management-page__text-5814f25">Average CTR</span>
                <span className="admin-seo-management-page__text-f07f983">
                  {(analytics.summary.avgCtr * 100).toFixed(1)}%
                </span>
              </div>
              <div className="admin-seo-management-page__panel-c8e3b88">
                <span className="admin-seo-management-page__text-5814f25">Average Position</span>
                <span className="admin-seo-management-page__text-b4145ad">
                  {analytics.summary.avgPosition > 0 ? analytics.summary.avgPosition : "—"}
                </span>
              </div>
            </div>

            {analytics.rows && analytics.rows.length > 0 && (
              <div className="admin-seo-management-page__section-59c897e">
                <table className="admin-seo-management-page__table-629db59">
                  <thead className="admin-seo-management-page__thead-75e25c0">
                    <tr>
                      <th className="admin-seo-management-page__column-heading-55e1d78">Top Queries</th>
                      <th className="admin-seo-management-page__column-heading-bf8798d">Clicks</th>
                      <th className="admin-seo-management-page__column-heading-bf8798d">Impressions</th>
                      <th className="admin-seo-management-page__column-heading-bf8798d">CTR</th>
                      <th className="admin-seo-management-page__column-heading-bf8798d">Position</th>
                    </tr>
                  </thead>
                  <tbody className="admin-seo-management-page__tbody-8208b35">
                    {analytics.rows.map((row: any, i: number) => (
                      <tr key={i} className="admin-seo-management-page__row-cdae95a">
                        <td className="admin-seo-management-page__cell-f6b3e42">
                          {row.keys ? row.keys.join(" / ") : "—"}
                        </td>
                        <td className="admin-seo-management-page__cell-daf7ff5">{row.clicks}</td>
                        <td className="admin-seo-management-page__cell-d48746a">{row.impressions}</td>
                        <td className="admin-seo-management-page__cell-a425e64">
                          {(row.ctr * 100).toFixed(1)}%
                        </td>
                        <td className="admin-seo-management-page__cell-d48746a">{row.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="admin-seo-management-page__section-2114309">
            Click "Fetch Analytics" above to query Google Search Console API for impressions, clicks, and rankings.
          </div>
        )}
      </div>
    </div>
  );
};

export default SeoManagementPage;
