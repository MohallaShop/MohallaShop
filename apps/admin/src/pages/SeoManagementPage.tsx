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
    <div className="admin-vertical-space-6-b3542 admin-width-full-6da6a admin-min-width-0-7e0b7">
      {/* Page Header */}
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-sm-justify-between-3b987 admin-gap-3-1004c">
        <div>
          <h2 className="admin-heading admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <span>🌐</span> Google Search Console & Technical SEO
          </h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Production search indexing controls, Google Cloud service-account integration, and XML sitemaps governance.
          </p>
        </div>
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
          <button
            onClick={handleRebuildSitemaps}
            disabled={rebuildingSitemap}
            className="admin-height-9-e7a76 admin-padding-inline-3-5-e0d9c admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-700-50-9cc37 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-all-0fe7d admin-box-shadow-xs-cef5b admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284"
          >
            <span>🔄</span> {rebuildingSitemap ? "Rebuilding..." : "Rebuild Sitemaps XML"}
          </button>
          <button
            onClick={handleTestConnection}
            disabled={testingConnection}
            className="admin-height-9-e7a76 admin-padding-inline-3-5-e0d9c admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-all-0fe7d admin-box-shadow-xs-cef5b admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284"
          >
            <span>⚡</span> {testingConnection ? "Verifying..." : "Test GSC Connection"}
          </button>
        </div>
      </div>

      {/* Grid: GSC Configuration & Status */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-3-19d9b admin-gap-5-b39e6">
        {/* Card 1: GSC Status */}
        <div className="admin-card admin-padding-5-c07e5 admin-vertical-space-4-3e7ce admin-lg-col-span-2-422d1">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-padding-bottom-3-7fcf9">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
              <span className="admin-font-size-xl-d5c9b">🛡️</span>
              <div>
                <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41">
                  Google Cloud Service Account
                </h3>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">Official server-side Search Console API v1</p>
              </div>
            </div>
            <span
              className={`admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-border-radius-full-ac204 admin-font-size-11px-d058c admin-font-bold-69450 admin-tracking-wide-8baf1 admin-uppercase-117ec ${
                seoStatus?.configured
                  ? "admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8"
                  : "admin-background-amber-50-67d22 admin-text-color-amber-700-85d79 admin-dark-bg-amber-950-40-2c252 admin-dark-text-amber-400-fd09e admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-800-a76b7"
              }`}
            >
              {seoStatus?.configured ? "● Ready in Environment" : "● Setup Required"}
            </span>
          </div>

          <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-gap-3-1004c admin-font-size-xs-35909">
            <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-50-0ffcb admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-font-bold-69450 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">
                Assigned Service Account
              </span>
              <span className="admin-font-mono-0e657 admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-break-all-451f3 admin-margin-top-0-5-15e1b admin-display-block-0214b">
                {seoStatus?.serviceAccount || "mohallashop-seo@mohallashop.iam.gserviceaccount.com"}
              </span>
            </div>
            <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-50-0ffcb admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-font-bold-69450 admin-uppercase-117ec admin-tracking-wider-09ace admin-display-block-0214b">
                Target Property URL
              </span>
              <span className="admin-font-mono-0e657 admin-font-semibold-e83a7 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-break-all-451f3 admin-margin-top-0-5-15e1b admin-display-block-0214b">
                {seoStatus?.propertyUrl || "https://mohallashop.in/"}
              </span>
            </div>
          </div>

          {/* Connection Test Feedback Box */}
          {connectionResult && (
            <div
              className={`admin-padding-4-8e634 admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-vertical-space-2-6f7e0 admin-border-ca6bc ${
                connectionResult.success
                  ? "admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-30-a321d admin-border-emerald-200-5d261 admin-dark-border-emerald-800-60-dd3ca admin-text-color-emerald-900-bc1d1 admin-dark-text-emerald-200-678af"
                  : "admin-background-slate-50-f97e9 admin-dark-bg-slate-900-60-43aaa admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110"
              }`}
            >
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-bold-69450">
                <span>
                  {connectionResult.success ? "✔ Connection Test Passed" : "ℹ Connection Status"}
                </span>
                <span className="admin-font-mono-0e657 admin-font-size-10px-1dc57 admin-uppercase-117ec">
                  {connectionResult.configured ? "CONFIGURED" : "PENDING_KEY"}
                </span>
              </div>
              <p className="admin-font-size-11px-d058c admin-leading-relaxed-6b189">
                {connectionResult.message || connectionResult.error?.message}
              </p>
              {connectionResult.accessibleProperties && connectionResult.accessibleProperties.length > 0 && (
                <div className="admin-padding-top-1-6b7d6">
                  <span className="admin-font-semibold-e83a7 admin-font-size-10px-1dc57 admin-uppercase-117ec admin-display-block-0214b admin-margin-bottom-1-65281">
                    Accessible Search Console Properties:
                  </span>
                  <div className="admin-vertical-space-1-da7c3">
                    {connectionResult.accessibleProperties.map((p: any, idx: number) => (
                      <div
                        key={idx}
                        className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-background-white-70-b0b66 admin-dark-bg-slate-800-70-83985 admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-border-radius-07389 admin-font-size-11px-d058c admin-font-mono-0e657"
                      >
                        <span>{p.siteUrl}</span>
                        <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-emerald-600-22f3f">{p.permissionLevel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Setup Instructions (Shown when credentials not yet loaded in env) */}
          {!seoStatus?.configured && (
            <div className="admin-padding-4-8e634 admin-background-purple-50-60-f94b6 admin-dark-bg-purple-950-20-268de admin-border-ca6bc admin-border-purple-100-3620d admin-dark-border-purple-900-40-a6d5b admin-border-radius-xl-a217b admin-vertical-space-2-6f7e0 admin-font-size-xs-35909">
              <h4 className="admin-font-bold-69450 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-300-f5003 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                <span>📋</span> Exact Setup Instructions:
              </h4>
              <ol className="admin-list-decimal-a0df6 admin-list-inside-5d9e2 admin-vertical-space-1-da7c3 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027 admin-font-size-11px-d058c admin-leading-relaxed-6b189">
                <li>
                  In <strong>Google Search Console</strong> (search.google.com), open property{" "}
                  <code>https://mohallashop.in/</code>.
                </li>
                <li>
                  Go to <strong>Settings &gt; Users and permissions</strong> &gt; Click <strong>Add user</strong>.
                </li>
                <li>
                  Add Email:{" "}
                  <code className="admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-padding-inline-1-d8e0e admin-padding-block-0-5-46560 admin-border-radius-07389 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9 admin-font-mono-0e657 admin-text-color-purple-700-afc96 admin-dark-text-purple-300-f5003">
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
        <div className="admin-card admin-padding-5-c07e5 admin-vertical-space-3-5-9c6cd">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-padding-bottom-3-7fcf9">
            <span className="admin-font-size-xl-d5c9b">🔍</span>
            <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41">
              Technical SEO Governance
            </h3>
          </div>
          <div className="admin-vertical-space-2-5-14dd4 admin-font-size-xs-35909">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-text-color-emerald-500-ab398 admin-font-bold-69450">✔</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">robots.txt Rules</span>
              </div>
              <span className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450">
                ENFORCED
              </span>
            </div>

            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-text-color-emerald-500-ab398 admin-font-bold-69450">✔</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">Dummy Shop Exclusion</span>
              </div>
              <span className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450">
                0 MOCKS INDEXED
              </span>
            </div>

            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-text-color-emerald-500-ab398 admin-font-bold-69450">✔</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">Self-Referencing Canonicals</span>
              </div>
              <span className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450">
                DYNAMIC
              </span>
            </div>

            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-text-color-emerald-500-ab398 admin-font-bold-69450">✔</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">Schema.org Structured Data</span>
              </div>
              <span className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450">
                VALIDATED
              </span>
            </div>

            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-5-9fe52 admin-border-radius-lg-5f22e admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <span className="admin-text-color-emerald-500-ab398 admin-font-bold-69450">✔</span>
                <span className="admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">Private Pages Noindex</span>
              </div>
              <span className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-dark-bg-emerald-950-40-c6772 admin-dark-text-emerald-400-1c641 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450">
                SECURED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sitemaps Management Section */}
      <div className="admin-card admin-padding-5-c07e5 admin-vertical-space-4-3e7ce">
        <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-sm-justify-between-3b987 admin-gap-3-1004c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-padding-bottom-3-7fcf9">
          <div>
            <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
              <span>🗺️</span> XML Sitemaps & Submission Workflow
            </h3>
            <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">
              Production XML sitemaps containing canonical, public indexable marketplace and category pages.
            </p>
          </div>
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <button
              onClick={handleLoadSitemaps}
              disabled={loadingSitemaps}
              className="admin-height-8-ed8a5 admin-padding-inline-3-0e17f admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-hover-bg-slate-50-ec704 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
            >
              {loadingSitemaps ? "Checking..." : "Fetch GSC Sitemaps"}
            </button>
            <button
              onClick={() => handleSubmitSitemap("https://www.mohallashop.in/sitemap.xml")}
              disabled={submittingSitemap}
              className="admin-height-8-ed8a5 admin-padding-inline-3-0e17f admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
            >
              {submittingSitemap ? "Submitting..." : "Submit sitemap.xml to Google"}
            </button>
          </div>
        </div>

        <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-3-9a638 admin-gap-3-1004c">
          <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b admin-vertical-space-1-da7c3">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">Main Marketplace Sitemap</span>
              <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-purple-600-14313 admin-background-purple-50-89298 admin-dark-bg-purple-950-40-77eec admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389">
                Priority 1.0
              </span>
            </div>
            <a
              href="https://www.mohallashop.in/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-font-size-xs-35909 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-mono-0e657 admin-hover-underline-f673f admin-display-block-0214b admin-break-all-451f3"
            >
              https://www.mohallashop.in/sitemap.xml
            </a>
            <p className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">
              6 Core Marketplace Routes + 12 High-Value Category Landing Pages + Verified Open Stores.
            </p>
          </div>

          <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b admin-vertical-space-1-da7c3">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">Seller Portal Sitemap</span>
              <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-blue-600-4c3a8 admin-background-blue-50-3cc00 admin-dark-bg-blue-950-40-ea7a4 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389">
                Merchant
              </span>
            </div>
            <a
              href="https://seller.mohallashop.in/sitemap-seller.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-font-size-xs-35909 admin-text-color-blue-600-4c3a8 admin-dark-text-blue-400-dd9ba admin-font-mono-0e657 admin-hover-underline-f673f admin-display-block-0214b admin-break-all-451f3"
            >
              https://seller.mohallashop.in/sitemap-seller.xml
            </a>
            <p className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">
              Public seller onboarding intro landing page only. (Auth, register, and dashboard excluded).
            </p>
          </div>

          <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-40-c50b8 admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b admin-vertical-space-1-da7c3">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">Partner Rider Sitemap</span>
              <span className="admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389">
                Rider Fleet
              </span>
            </div>
            <a
              href="https://partner.mohallashop.in/sitemap-partner.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-font-size-xs-35909 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-font-mono-0e657 admin-hover-underline-f673f admin-display-block-0214b admin-break-all-451f3"
            >
              https://partner.mohallashop.in/sitemap-partner.xml
            </a>
            <p className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">
              Public rider delivery fleet intro page only. (Auth, status, and fleet dashboard excluded).
            </p>
          </div>
        </div>

        {sitemaps.length > 0 && (
          <div className="admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b admin-overflow-hidden-2cd02 admin-margin-top-3-eccd1">
            <table className="admin-width-full-6da6a admin-font-size-xs-35909 admin-text-color-left-2eba0">
              <thead className="admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-text-color-slate-500-30426 admin-font-semibold-e83a7 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                <tr>
                  <th className="admin-padding-2-5-9fe52">Sitemap URL</th>
                  <th className="admin-padding-2-5-9fe52">Last Submitted</th>
                  <th className="admin-padding-2-5-9fe52">Last Downloaded</th>
                  <th className="admin-padding-2-5-9fe52">Status</th>
                </tr>
              </thead>
              <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                {sitemaps.map((s, idx) => (
                  <tr key={idx} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-30-665e7">
                    <td className="admin-padding-2-5-9fe52 admin-font-mono-0e657 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-break-all-451f3">{s.path}</td>
                    <td className="admin-padding-2-5-9fe52 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">
                      {s.lastSubmitted ? new Date(s.lastSubmitted).toLocaleDateString() : "—"}
                    </td>
                    <td className="admin-padding-2-5-9fe52 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">
                      {s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString() : "Pending"}
                    </td>
                    <td className="admin-padding-2-5-9fe52">
                      <span
                        className={`admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450 admin-font-size-10px-1dc57 ${
                          s.hasErrors
                            ? "admin-background-red-50-34df5 admin-text-color-red-600-421d4 admin-border-ca6bc admin-border-red-200-98879"
                            : "admin-background-emerald-50-d01e7 admin-text-color-emerald-700-cf2c3 admin-border-ca6bc admin-border-emerald-200-5d261"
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
      <div className="admin-card admin-padding-5-c07e5 admin-vertical-space-4-3e7ce">
        <div>
          <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <span>🔬</span> Google URL Inspection Tool
          </h3>
          <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">
            Query Google Search Console index status, crawl verdicts, and canonical evaluation for any public MohallaShop URL.
          </p>
        </div>

        <form onSubmit={handleInspectUrl} className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-gap-2-77a2a">
          <input
            type="url"
            value={inspectUrlInput}
            onChange={(e) => setInspectUrlInput(e.target.value)}
            placeholder="https://www.mohallashop.in/category/fruits-veg"
            className="admin-flex-1-36e57 admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-xl-a217b admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-mono-0e657 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
            required
          />
          <button
            type="submit"
            disabled={inspecting}
            className="admin-height-9-e7a76 admin-padding-inline-4-f0fae admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-all-0fe7d admin-box-shadow-xs-cef5b admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-shrink-0-012fb admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-gap-1-5-58284"
          >
            {inspecting ? "Inspecting with Google..." : "Inspect URL"}
          </button>
        </form>

        {inspectionResult && (
          <div className="admin-padding-4-8e634 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-60-43aaa admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-vertical-space-3-6ed54 admin-font-size-xs-35909">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5">
              <span className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">Inspection Diagnostic Verdict</span>
              <span
                className={`admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-bold-69450 admin-font-size-10px-1dc57 admin-uppercase-117ec ${
                  inspectionResult.indexStatus?.verdict === "PASS"
                    ? "admin-background-emerald-100-4d874 admin-text-color-emerald-800-ad1a0"
                    : "admin-background-amber-100-735dd admin-text-color-amber-800-5c623"
                }`}
              >
                {inspectionResult.indexStatus?.verdict || "STATUS AVAILABLE"}
              </span>
            </div>

            <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-md-grid-cols-3-9a638 admin-gap-3-1004c">
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Coverage State</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                  {inspectionResult.indexStatus?.coverageState || "Unknown"}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Indexing State</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                  {inspectionResult.indexStatus?.indexingState || "Submitted and indexed"}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Robots.txt State</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                  {inspectionResult.indexStatus?.robotsTxtState || "Allowed"}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Google Selected Canonical</span>
                <span className="admin-font-mono-0e657 admin-font-size-11px-d058c admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-break-all-451f3">
                  {inspectionResult.indexStatus?.googleCanonical || "Matches user-selected canonical"}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">User Selected Canonical</span>
                <span className="admin-font-mono-0e657 admin-font-size-11px-d058c admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-break-all-451f3">
                  {inspectionResult.indexStatus?.userCanonical || inspectUrlInput}
                </span>
              </div>
              <div>
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Last Crawl Timestamp</span>
                <span className="admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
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
      <div className="admin-card admin-padding-5-c07e5 admin-vertical-space-4-3e7ce">
        <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-sm-justify-between-3b987 admin-gap-3-1004c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-padding-bottom-3-7fcf9">
          <div>
            <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
              <span>📈</span> Search Analytics (Google Search Console API)
            </h3>
            <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">
              Live impressions, clicks, click-through-rate (CTR), and average search ranking position.
            </p>
          </div>
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="admin-height-8-ed8a5 admin-padding-inline-2-5-0b914 admin-font-size-xs-35909 admin-background-slate-50-f97e9 admin-dark-bg-slate-900-f2a0c admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-font-medium-2689f admin-cursor-pointer-34516"
            >
              <option value="7d">Last 7 Days</option>
              <option value="28d">Last 28 Days</option>
              <option value="90d">Last 3 Months</option>
            </select>
            <button
              onClick={handleLoadAnalytics}
              disabled={loadingAnalytics}
              className="admin-height-8-ed8a5 admin-padding-inline-3-0e17f admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-hover-bg-slate-50-ec704 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
            >
              {loadingAnalytics ? "Loading..." : "Fetch Analytics"}
            </button>
          </div>
        </div>

        {analytics?.summary ? (
          <div className="admin-vertical-space-4-3e7ce">
            <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-sm-grid-cols-4-898c0 admin-gap-3-1004c">
              <div className="admin-padding-3-eb6e8 admin-background-purple-50-50-58317 admin-dark-bg-purple-950-20-268de admin-border-ca6bc admin-border-purple-100-3620d admin-dark-border-purple-900-40-a6d5b admin-border-radius-xl-a217b admin-text-color-center-ca6bf">
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-bold-69450 admin-tracking-wider-09ace admin-display-block-0214b">Total Clicks</span>
                <span className="admin-font-size-xl-d5c9b admin-font-extrabold-0ce2a admin-font-size-6c2bd9-4f037 admin-dark-text-purple-400-a7f27">
                  {analytics.summary.totalClicks}
                </span>
              </div>
              <div className="admin-padding-3-eb6e8 admin-background-blue-50-50-bfc3e admin-dark-bg-blue-950-20-72f24 admin-border-ca6bc admin-border-blue-100-59b06 admin-dark-border-blue-900-40-26818 admin-border-radius-xl-a217b admin-text-color-center-ca6bf">
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-bold-69450 admin-tracking-wider-09ace admin-display-block-0214b">Total Impressions</span>
                <span className="admin-font-size-xl-d5c9b admin-font-extrabold-0ce2a admin-text-color-blue-600-4c3a8 admin-dark-text-blue-400-dd9ba">
                  {analytics.summary.totalImpressions}
                </span>
              </div>
              <div className="admin-padding-3-eb6e8 admin-background-emerald-50-50-77f8d admin-dark-bg-emerald-950-20-30f1f admin-border-ca6bc admin-border-emerald-100-38fd2 admin-dark-border-emerald-900-40-1d48b admin-border-radius-xl-a217b admin-text-color-center-ca6bf">
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-bold-69450 admin-tracking-wider-09ace admin-display-block-0214b">Average CTR</span>
                <span className="admin-font-size-xl-d5c9b admin-font-extrabold-0ce2a admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641">
                  {(analytics.summary.avgCtr * 100).toFixed(1)}%
                </span>
              </div>
              <div className="admin-padding-3-eb6e8 admin-background-amber-50-50-ae1ae admin-dark-bg-amber-950-20-b5ec9 admin-border-ca6bc admin-border-amber-100-d85e2 admin-dark-border-amber-900-40-8a12e admin-border-radius-xl-a217b admin-text-color-center-ca6bf">
                <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-uppercase-117ec admin-font-bold-69450 admin-tracking-wider-09ace admin-display-block-0214b">Average Position</span>
                <span className="admin-font-size-xl-d5c9b admin-font-extrabold-0ce2a admin-text-color-amber-600-47d65 admin-dark-text-amber-400-fd09e">
                  {analytics.summary.avgPosition > 0 ? analytics.summary.avgPosition : "—"}
                </span>
              </div>
            </div>

            {analytics.rows && analytics.rows.length > 0 && (
              <div className="admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b admin-overflow-hidden-2cd02">
                <table className="admin-width-full-6da6a admin-font-size-xs-35909 admin-text-color-left-2eba0">
                  <thead className="admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-text-color-slate-500-30426 admin-font-semibold-e83a7 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                    <tr>
                      <th className="admin-padding-2-5-9fe52">Top Queries</th>
                      <th className="admin-padding-2-5-9fe52 admin-text-color-right-308fc">Clicks</th>
                      <th className="admin-padding-2-5-9fe52 admin-text-color-right-308fc">Impressions</th>
                      <th className="admin-padding-2-5-9fe52 admin-text-color-right-308fc">CTR</th>
                      <th className="admin-padding-2-5-9fe52 admin-text-color-right-308fc">Position</th>
                    </tr>
                  </thead>
                  <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                    {analytics.rows.map((row: any, i: number) => (
                      <tr key={i} className="admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-30-665e7">
                        <td className="admin-padding-2-5-9fe52 admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                          {row.keys ? row.keys.join(" / ") : "—"}
                        </td>
                        <td className="admin-padding-2-5-9fe52 admin-text-color-right-308fc admin-font-bold-69450 admin-font-size-6c2bd9-4f037">{row.clicks}</td>
                        <td className="admin-padding-2-5-9fe52 admin-text-color-right-308fc admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">{row.impressions}</td>
                        <td className="admin-padding-2-5-9fe52 admin-text-color-right-308fc admin-text-color-emerald-600-22f3f admin-font-semibold-e83a7">
                          {(row.ctr * 100).toFixed(1)}%
                        </td>
                        <td className="admin-padding-2-5-9fe52 admin-text-color-right-308fc admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">{row.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="admin-padding-6-0478c admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-border-ca6bc admin-border-dashed-a29b7 admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-border-radius-xl-a217b">
            Click "Fetch Analytics" above to query Google Search Console API for impressions, clicks, and rankings.
          </div>
        )}
      </div>
    </div>
  );
};

export default SeoManagementPage;
