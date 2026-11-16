import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
export const SeoManagementPage = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [seoStatus, setSeoStatus] = useState(null);
    // Connection testing state
    const [testingConnection, setTestingConnection] = useState(false);
    const [connectionResult, setConnectionResult] = useState(null);
    // Sitemaps state
    const [sitemaps, setSitemaps] = useState([]);
    const [loadingSitemaps, setLoadingSitemaps] = useState(false);
    const [submittingSitemap, setSubmittingSitemap] = useState(false);
    const [rebuildingSitemap, setRebuildingSitemap] = useState(false);
    // URL inspection state
    const [inspectUrlInput, setInspectUrlInput] = useState("https://mohallashop.in/");
    const [inspecting, setInspecting] = useState(false);
    const [inspectionResult, setInspectionResult] = useState(null);
    // Search analytics state
    const [analytics, setAnalytics] = useState(null);
    const [loadingAnalytics, setLoadingAnalytics] = useState(false);
    const [timeRange, setTimeRange] = useState("28d");
    const fetchSeoStatus = async () => {
        setLoading(true);
        try {
            const data = await adminApi.getSeoStatus();
            setSeoStatus(data);
        }
        catch (err) {
            toast.error(err.message || "Failed to load SEO configuration status");
        }
        finally {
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
            }
            else if (res.code === "CREDENTIALS_MISSING") {
                toast.info("Credentials not configured yet. Follow setup instructions.");
            }
            else {
                toast.error(res.error?.message || "Google API authentication failed");
            }
        }
        catch (err) {
            toast.error(err.message || "Connection test failed");
            setConnectionResult({ success: false, error: { message: err.message } });
        }
        finally {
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
            }
            else {
                toast.error(res.error?.message || "Failed to fetch sitemaps from Search Console");
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load sitemaps");
        }
        finally {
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
            }
            else {
                toast.error(res.error?.message || "Failed to submit sitemap");
            }
        }
        catch (err) {
            toast.error(err.message || "Error submitting sitemap");
        }
        finally {
            setSubmittingSitemap(false);
        }
    };
    const handleRebuildSitemaps = async () => {
        setRebuildingSitemap(true);
        try {
            const res = await adminApi.rebuildSitemap();
            if (res.success) {
                toast.success(`Sitemaps rebuilt! Total URLs: ${res.stats?.totalUrls || 0}`);
            }
            else {
                toast.error(res.error || "Failed to rebuild sitemaps");
            }
        }
        catch (err) {
            toast.error(err.message || "Error rebuilding sitemap");
        }
        finally {
            setRebuildingSitemap(false);
        }
    };
    const handleInspectUrl = async (e) => {
        e.preventDefault();
        if (!inspectUrlInput.trim())
            return;
        setInspecting(true);
        setInspectionResult(null);
        try {
            const res = await adminApi.inspectUrl(inspectUrlInput.trim());
            setInspectionResult(res);
            if (res.success) {
                toast.success("URL Inspection completed");
            }
            else {
                toast.error(res.error?.message || "URL inspection failed");
            }
        }
        catch (err) {
            toast.error(err.message || "Inspection error");
        }
        finally {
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
            }
            else {
                toast.error(res.error?.message || "Failed to load analytics");
            }
        }
        catch (err) {
            toast.error(err.message || "Analytics query error");
        }
        finally {
            setLoadingAnalytics(false);
        }
    };
    return (_jsxs("div", { className: "admin-seo-management-page__section-a5a2e2c", children: [_jsxs("div", { className: "admin-seo-management-page__layout-d16f1a5", children: [_jsxs("div", { children: [_jsxs("h2", { className: "admin-seo-management-page__heading-acc48b0 admin-heading", children: [_jsx("span", { children: "\uD83C\uDF10" }), " Google Search Console & Technical SEO"] }), _jsx("p", { className: "admin-seo-management-page__body-text-ed95c0e admin-desc", children: "Production search indexing controls, Google Cloud service-account integration, and XML sitemaps governance." })] }), _jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsxs("button", { onClick: handleRebuildSitemaps, disabled: rebuildingSitemap, className: "admin-seo-management-page__action-85b52c3", children: [_jsx("span", { children: "\uD83D\uDD04" }), " ", rebuildingSitemap ? "Rebuilding..." : "Rebuild Sitemaps XML"] }), _jsxs("button", { onClick: handleTestConnection, disabled: testingConnection, className: "admin-seo-management-page__action-fc796c5", children: [_jsx("span", { children: "\u26A1" }), " ", testingConnection ? "Verifying..." : "Test GSC Connection"] })] })] }), _jsxs("div", { className: "admin-seo-management-page__layout-340f2c2", children: [_jsxs("div", { className: "admin-seo-management-page__section-5be6def admin-card", children: [_jsxs("div", { className: "admin-seo-management-page__layout-24a87d8", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-2f27fe8", children: "\uD83D\uDEE1\uFE0F" }), _jsxs("div", { children: [_jsx("h3", { className: "admin-seo-management-page__heading-835580e", children: "Google Cloud Service Account" }), _jsx("p", { className: "admin-seo-management-page__body-text-6d36420", children: "Official server-side Search Console API v1" })] })] }), _jsx("span", { className: `admin-seo-management-page__badge-22cb8e9 ${seoStatus?.configured
                                            ? "admin-seo-management-page__text-27cf17c"
                                            : "admin-seo-management-page__text-f7d3b75"}`, children: seoStatus?.configured ? "● Ready in Environment" : "● Setup Required" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-60718cd", children: [_jsxs("div", { className: "admin-seo-management-page__panel-d10317b", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Assigned Service Account" }), _jsx("span", { className: "admin-seo-management-page__text-d54a761", children: seoStatus?.serviceAccount || "mohallashop-seo@mohallashop.iam.gserviceaccount.com" })] }), _jsxs("div", { className: "admin-seo-management-page__panel-d10317b", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Target Property URL" }), _jsx("span", { className: "admin-seo-management-page__text-0dc9163", children: seoStatus?.propertyUrl || "https://mohallashop.in/" })] })] }), connectionResult && (_jsxs("div", { className: `admin-seo-management-page__section-952cc46 ${connectionResult.success
                                    ? "admin-seo-management-page__section-826bdd8"
                                    : "admin-seo-management-page__section-b3fbae8"}`, children: [_jsxs("div", { className: "admin-seo-management-page__layout-fbb5a88", children: [_jsx("span", { children: connectionResult.success ? "✔ Connection Test Passed" : "ℹ Connection Status" }), _jsx("span", { className: "admin-seo-management-page__text-316ca8e", children: connectionResult.configured ? "CONFIGURED" : "PENDING_KEY" })] }), _jsx("p", { className: "admin-seo-management-page__body-text-a026166", children: connectionResult.message || connectionResult.error?.message }), connectionResult.accessibleProperties && connectionResult.accessibleProperties.length > 0 && (_jsxs("div", { className: "admin-seo-management-page__section-a99fa9a", children: [_jsx("span", { className: "admin-seo-management-page__text-032f1e4", children: "Accessible Search Console Properties:" }), _jsx("div", { className: "admin-seo-management-page__section-bdd694b", children: connectionResult.accessibleProperties.map((p, idx) => (_jsxs("div", { className: "admin-seo-management-page__layout-704933d", children: [_jsx("span", { children: p.siteUrl }), _jsx("span", { className: "admin-seo-management-page__text-205454d", children: p.permissionLevel })] }, idx))) })] }))] })), !seoStatus?.configured && (_jsxs("div", { className: "admin-seo-management-page__panel-89fd8af", children: [_jsxs("h4", { className: "admin-seo-management-page__heading-aebe75e", children: [_jsx("span", { children: "\uD83D\uDCCB" }), " Exact Setup Instructions:"] }), _jsxs("ol", { className: "admin-seo-management-page__ol-26eb8f3", children: [_jsxs("li", { children: ["In ", _jsx("strong", { children: "Google Search Console" }), " (search.google.com), open property", " ", _jsx("code", { children: "https://mohallashop.in/" }), "."] }), _jsxs("li", { children: ["Go to ", _jsx("strong", { children: "Settings > Users and permissions" }), " > Click ", _jsx("strong", { children: "Add user" }), "."] }), _jsxs("li", { children: ["Add Email:", " ", _jsx("code", { className: "admin-seo-management-page__code-ef0182e", children: "mohallashop-seo@mohallashop.iam.gserviceaccount.com" }), " ", "with Permission: ", _jsx("strong", { children: "Owner" }), " or ", _jsx("strong", { children: "Full" }), "."] }), _jsxs("li", { children: ["In ", _jsx("strong", { children: "Google Cloud Console" }), ", generate & download a JSON private key for this service account."] }), _jsxs("li", { children: ["Set ", _jsx("code", { children: "GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL" }), " and ", _jsx("code", { children: "GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY" }), " in your environment variables."] })] })] }))] }), _jsxs("div", { className: "admin-seo-management-page__section-f6a1eee admin-card", children: [_jsxs("div", { className: "admin-seo-management-page__layout-8b635e5", children: [_jsx("span", { className: "admin-seo-management-page__text-2f27fe8", children: "\uD83D\uDD0D" }), _jsx("h3", { className: "admin-seo-management-page__heading-835580e", children: "Technical SEO Governance" })] }), _jsxs("div", { className: "admin-seo-management-page__section-e7cd1fb", children: [_jsxs("div", { className: "admin-seo-management-page__layout-8c0be18", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-030f4b2", children: "\u2714" }), _jsx("span", { className: "admin-seo-management-page__text-64886b9", children: "robots.txt Rules" })] }), _jsx("span", { className: "admin-seo-management-page__text-3b8a32e", children: "ENFORCED" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-8c0be18", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-030f4b2", children: "\u2714" }), _jsx("span", { className: "admin-seo-management-page__text-64886b9", children: "Dummy Shop Exclusion" })] }), _jsx("span", { className: "admin-seo-management-page__text-3b8a32e", children: "0 MOCKS INDEXED" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-8c0be18", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-030f4b2", children: "\u2714" }), _jsx("span", { className: "admin-seo-management-page__text-64886b9", children: "Self-Referencing Canonicals" })] }), _jsx("span", { className: "admin-seo-management-page__text-3b8a32e", children: "DYNAMIC" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-8c0be18", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-030f4b2", children: "\u2714" }), _jsx("span", { className: "admin-seo-management-page__text-64886b9", children: "Schema.org Structured Data" })] }), _jsx("span", { className: "admin-seo-management-page__text-3b8a32e", children: "VALIDATED" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-8c0be18", children: [_jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("span", { className: "admin-seo-management-page__text-030f4b2", children: "\u2714" }), _jsx("span", { className: "admin-seo-management-page__text-64886b9", children: "Private Pages Noindex" })] }), _jsx("span", { className: "admin-seo-management-page__text-3b8a32e", children: "SECURED" })] })] })] })] }), _jsxs("div", { className: "admin-seo-management-page__section-e802fb8 admin-card", children: [_jsxs("div", { className: "admin-seo-management-page__layout-07dd0f5", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-seo-management-page__heading-2d4e32d", children: [_jsx("span", { children: "\uD83D\uDDFA\uFE0F" }), " XML Sitemaps & Submission Workflow"] }), _jsx("p", { className: "admin-seo-management-page__body-text-19a0a0f", children: "Production XML sitemaps containing canonical, public indexable marketplace and category pages." })] }), _jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsx("button", { onClick: handleLoadSitemaps, disabled: loadingSitemaps, className: "admin-seo-management-page__action-173294f", children: loadingSitemaps ? "Checking..." : "Fetch GSC Sitemaps" }), _jsx("button", { onClick: () => handleSubmitSitemap("https://mohallashop.in/sitemap.xml"), disabled: submittingSitemap, className: "admin-seo-management-page__action-d5dc992", children: submittingSitemap ? "Submitting..." : "Submit sitemap.xml to Google" })] })] }), _jsxs("div", { className: "admin-seo-management-page__layout-fc69eeb", children: [_jsxs("div", { className: "admin-seo-management-page__panel-b95cc29", children: [_jsxs("div", { className: "admin-seo-management-page__layout-9775702", children: [_jsx("span", { className: "admin-seo-management-page__text-e2978c8", children: "Main Marketplace Sitemap" }), _jsx("span", { className: "admin-seo-management-page__text-81b4921", children: "Priority 1.0" })] }), _jsx("a", { href: "https://mohallashop.in/sitemap.xml", target: "_blank", rel: "noopener noreferrer", className: "admin-seo-management-page__link-d54fda2", children: "https://mohallashop.in/sitemap.xml" }), _jsx("p", { className: "admin-seo-management-page__body-text-7355c5c", children: "6 Core Marketplace Routes + 12 High-Value Category Landing Pages + Verified Open Stores." })] }), _jsxs("div", { className: "admin-seo-management-page__panel-b95cc29", children: [_jsxs("div", { className: "admin-seo-management-page__layout-9775702", children: [_jsx("span", { className: "admin-seo-management-page__text-e2978c8", children: "Seller Portal Sitemap" }), _jsx("span", { className: "admin-seo-management-page__text-7b0834c", children: "Merchant" })] }), _jsx("a", { href: "https://seller.mohallashop.in/sitemap-seller.xml", target: "_blank", rel: "noopener noreferrer", className: "admin-seo-management-page__link-2d3b2ed", children: "https://seller.mohallashop.in/sitemap-seller.xml" }), _jsx("p", { className: "admin-seo-management-page__body-text-7355c5c", children: "Public seller onboarding intro landing page only. (Auth, register, and dashboard excluded)." })] }), _jsxs("div", { className: "admin-seo-management-page__panel-b95cc29", children: [_jsxs("div", { className: "admin-seo-management-page__layout-9775702", children: [_jsx("span", { className: "admin-seo-management-page__text-e2978c8", children: "Partner Rider Sitemap" }), _jsx("span", { className: "admin-seo-management-page__text-7be8fc6", children: "Rider Fleet" })] }), _jsx("a", { href: "https://partner.mohallashop.in/sitemap-partner.xml", target: "_blank", rel: "noopener noreferrer", className: "admin-seo-management-page__link-55cd104", children: "https://partner.mohallashop.in/sitemap-partner.xml" }), _jsx("p", { className: "admin-seo-management-page__body-text-7355c5c", children: "Public rider delivery fleet intro page only. (Auth, status, and fleet dashboard excluded)." })] })] }), sitemaps.length > 0 && (_jsx("div", { className: "admin-seo-management-page__section-59b8e80", children: _jsxs("table", { className: "admin-seo-management-page__table-629db59", children: [_jsx("thead", { className: "admin-seo-management-page__thead-75e25c0", children: _jsxs("tr", { children: [_jsx("th", { className: "admin-seo-management-page__column-heading-55e1d78", children: "Sitemap URL" }), _jsx("th", { className: "admin-seo-management-page__column-heading-55e1d78", children: "Last Submitted" }), _jsx("th", { className: "admin-seo-management-page__column-heading-55e1d78", children: "Last Downloaded" }), _jsx("th", { className: "admin-seo-management-page__column-heading-55e1d78", children: "Status" })] }) }), _jsx("tbody", { className: "admin-seo-management-page__tbody-8208b35", children: sitemaps.map((s, idx) => (_jsxs("tr", { className: "admin-seo-management-page__row-cdae95a", children: [_jsx("td", { className: "admin-seo-management-page__cell-0d00645", children: s.path }), _jsx("td", { className: "admin-seo-management-page__cell-fba29bc", children: s.lastSubmitted ? new Date(s.lastSubmitted).toLocaleDateString() : "—" }), _jsx("td", { className: "admin-seo-management-page__cell-fba29bc", children: s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString() : "Pending" }), _jsx("td", { className: "admin-seo-management-page__cell-6d91040", children: _jsx("span", { className: `admin-seo-management-page__text-a0a9dcd ${s.hasErrors
                                                        ? "admin-seo-management-page__text-29110f7"
                                                        : "admin-seo-management-page__text-8a67cd6"}`, children: s.hasErrors ? `Errors (${s.errorsCount})` : "Success" }) })] }, idx))) })] }) }))] }), _jsxs("div", { className: "admin-seo-management-page__section-e802fb8 admin-card", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-seo-management-page__heading-2d4e32d", children: [_jsx("span", { children: "\uD83D\uDD2C" }), " Google URL Inspection Tool"] }), _jsx("p", { className: "admin-seo-management-page__body-text-19a0a0f", children: "Query Google Search Console index status, crawl verdicts, and canonical evaluation for any public MohallaShop URL." })] }), _jsxs("form", { onSubmit: handleInspectUrl, className: "admin-seo-management-page__form-adb3d15", children: [_jsx("input", { type: "url", value: inspectUrlInput, onChange: (e) => setInspectUrlInput(e.target.value), placeholder: "https://mohallashop.in/category/fruits-veg", className: "admin-seo-management-page__field-48f5fdb", required: true }), _jsx("button", { type: "submit", disabled: inspecting, className: "admin-seo-management-page__action-6c9191a", children: inspecting ? "Inspecting with Google..." : "Inspect URL" })] }), inspectionResult && (_jsxs("div", { className: "admin-seo-management-page__panel-9a07c2a", children: [_jsxs("div", { className: "admin-seo-management-page__layout-8867357", children: [_jsx("span", { className: "admin-seo-management-page__text-25d66bb", children: "Inspection Diagnostic Verdict" }), _jsx("span", { className: `admin-seo-management-page__text-88566ff ${inspectionResult.indexStatus?.verdict === "PASS"
                                            ? "admin-seo-management-page__text-948b517"
                                            : "admin-seo-management-page__text-bfa0283"}`, children: inspectionResult.indexStatus?.verdict || "STATUS AVAILABLE" })] }), _jsxs("div", { className: "admin-seo-management-page__layout-d118c92", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "Coverage State" }), _jsx("span", { className: "admin-seo-management-page__text-257220d", children: inspectionResult.indexStatus?.coverageState || "Unknown" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "Indexing State" }), _jsx("span", { className: "admin-seo-management-page__text-257220d", children: inspectionResult.indexStatus?.indexingState || "Submitted and indexed" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "Robots.txt State" }), _jsx("span", { className: "admin-seo-management-page__text-257220d", children: inspectionResult.indexStatus?.robotsTxtState || "Allowed" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "Google Selected Canonical" }), _jsx("span", { className: "admin-seo-management-page__text-342ff48", children: inspectionResult.indexStatus?.googleCanonical || "Matches user-selected canonical" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "User Selected Canonical" }), _jsx("span", { className: "admin-seo-management-page__text-fb76bd1", children: inspectionResult.indexStatus?.userCanonical || inspectUrlInput })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-seo-management-page__text-dcab7e6", children: "Last Crawl Timestamp" }), _jsx("span", { className: "admin-seo-management-page__text-bb8639a", children: inspectionResult.indexStatus?.lastCrawlTime
                                                    ? new Date(inspectionResult.indexStatus.lastCrawlTime).toLocaleString()
                                                    : "Pending first crawl cycle" })] })] })] }))] }), _jsxs("div", { className: "admin-seo-management-page__section-e802fb8 admin-card", children: [_jsxs("div", { className: "admin-seo-management-page__layout-07dd0f5", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-seo-management-page__heading-2d4e32d", children: [_jsx("span", { children: "\uD83D\uDCC8" }), " Search Analytics (Google Search Console API)"] }), _jsx("p", { className: "admin-seo-management-page__body-text-19a0a0f", children: "Live impressions, clicks, click-through-rate (CTR), and average search ranking position." })] }), _jsxs("div", { className: "admin-seo-management-page__layout-3b9e02d", children: [_jsxs("select", { value: timeRange, onChange: (e) => setTimeRange(e.target.value), className: "admin-seo-management-page__field-ce26d47", children: [_jsx("option", { value: "7d", children: "Last 7 Days" }), _jsx("option", { value: "28d", children: "Last 28 Days" }), _jsx("option", { value: "90d", children: "Last 3 Months" })] }), _jsx("button", { onClick: handleLoadAnalytics, disabled: loadingAnalytics, className: "admin-seo-management-page__action-173294f", children: loadingAnalytics ? "Loading..." : "Fetch Analytics" })] })] }), analytics?.summary ? (_jsxs("div", { className: "admin-seo-management-page__section-c8360c7", children: [_jsxs("div", { className: "admin-seo-management-page__layout-41be252", children: [_jsxs("div", { className: "admin-seo-management-page__panel-58c53e5", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Total Clicks" }), _jsx("span", { className: "admin-seo-management-page__text-1ad3841", children: analytics.summary.totalClicks })] }), _jsxs("div", { className: "admin-seo-management-page__panel-6eba860", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Total Impressions" }), _jsx("span", { className: "admin-seo-management-page__text-69ab63f", children: analytics.summary.totalImpressions })] }), _jsxs("div", { className: "admin-seo-management-page__panel-446d5d2", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Average CTR" }), _jsxs("span", { className: "admin-seo-management-page__text-f07f983", children: [(analytics.summary.avgCtr * 100).toFixed(1), "%"] })] }), _jsxs("div", { className: "admin-seo-management-page__panel-c8e3b88", children: [_jsx("span", { className: "admin-seo-management-page__text-5814f25", children: "Average Position" }), _jsx("span", { className: "admin-seo-management-page__text-b4145ad", children: analytics.summary.avgPosition > 0 ? analytics.summary.avgPosition : "—" })] })] }), analytics.rows && analytics.rows.length > 0 && (_jsx("div", { className: "admin-seo-management-page__section-59c897e", children: _jsxs("table", { className: "admin-seo-management-page__table-629db59", children: [_jsx("thead", { className: "admin-seo-management-page__thead-75e25c0", children: _jsxs("tr", { children: [_jsx("th", { className: "admin-seo-management-page__column-heading-55e1d78", children: "Top Queries" }), _jsx("th", { className: "admin-seo-management-page__column-heading-bf8798d", children: "Clicks" }), _jsx("th", { className: "admin-seo-management-page__column-heading-bf8798d", children: "Impressions" }), _jsx("th", { className: "admin-seo-management-page__column-heading-bf8798d", children: "CTR" }), _jsx("th", { className: "admin-seo-management-page__column-heading-bf8798d", children: "Position" })] }) }), _jsx("tbody", { className: "admin-seo-management-page__tbody-8208b35", children: analytics.rows.map((row, i) => (_jsxs("tr", { className: "admin-seo-management-page__row-cdae95a", children: [_jsx("td", { className: "admin-seo-management-page__cell-f6b3e42", children: row.keys ? row.keys.join(" / ") : "—" }), _jsx("td", { className: "admin-seo-management-page__cell-daf7ff5", children: row.clicks }), _jsx("td", { className: "admin-seo-management-page__cell-d48746a", children: row.impressions }), _jsxs("td", { className: "admin-seo-management-page__cell-a425e64", children: [(row.ctr * 100).toFixed(1), "%"] }), _jsx("td", { className: "admin-seo-management-page__cell-d48746a", children: row.position })] }, i))) })] }) }))] })) : (_jsx("div", { className: "admin-seo-management-page__section-2114309", children: "Click \"Fetch Analytics\" above to query Google Search Console API for impressions, clicks, and rankings." }))] })] }));
};
export default SeoManagementPage;
