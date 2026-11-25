// Real-time Google Search Console Live Diagnostics Script
const API_BASE = "https://mohallashop.in/api";

async function run() {
  console.log("=== MOHALLASHOP GSC LIVE AUDIT & DIAGNOSTICS ===");
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || "Bhanu@8889";

  console.log("1. Authenticating with Super Admin Credentials...");
  const loginRes = await fetch(`${API_BASE}/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "bhanujonwar", password: adminPassword }),
  });
  const loginData = await loginRes.json();
  if (!loginData.token) {
    console.error("Login failed:", loginData);
    process.exit(1);
  }
  const token = loginData.token;
  const headers = {
    "Authorization": `Bearer ${token}`,
    "x-admin-token": token,
    "Content-Type": "application/json",
  };

  console.log("2. Checking GSC Connection & Configuration Status...");
  const statusRes = await fetch(`${API_BASE}/admin/seo/status`, { headers });
  const statusData = await statusRes.json();
  console.log("GSC Status:", {
    configured: statusData.configured,
    serviceAccount: statusData.serviceAccount,
    propertyUrl: statusData.propertyUrl,
    credentialSource: statusData.credentialSource,
  });

  console.log("\n3. Testing GSC API Permissions & Property Resolution...");
  const testRes = await fetch(`${API_BASE}/admin/seo/test-connection`, {
    method: "POST",
    headers,
  });
  const testData = await testRes.json();
  console.log("Test Connection:", {
    success: testData.success,
    propertyUrl: testData.propertyUrl,
    hasExpectedProperty: testData.hasExpectedProperty,
    permissionLevel: testData.permissionLevel,
    accessibleProperties: testData.accessibleProperties,
  });

  console.log("\n4. Checking Sitemaps in Google Search Console...");
  const sitemapsRes = await fetch(`${API_BASE}/admin/seo/sitemaps`, { headers });
  const sitemapsData = await sitemapsRes.json();
  console.log("Sitemaps List:", JSON.stringify(sitemapsData.sitemaps || [], null, 2));

  console.log("\n5. Checking Search Analytics (Performance Data)...");
  const end = new Date();
  const start = new Date(end.getTime() - 28 * 24 * 60 * 60 * 1000);
  const analyticsRes = await fetch(`${API_BASE}/admin/seo/search-analytics`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      dimensions: ["query", "page"],
      rowLimit: 10,
    }),
  });
  const analyticsData = await analyticsRes.json();
  console.log("Search Analytics Result:", {
    success: analyticsData.success,
    rowsCount: analyticsData.data?.rows?.length || 0,
    rows: analyticsData.data?.rows || [],
    error: analyticsData.error,
  });

  console.log("\n6. Inspecting Important Public URLs via Google URL Inspection API...");
  const candidateUrls = [
    "https://www.mohallashop.in/",
    "https://www.mohallashop.in/all-shops",
    "https://www.mohallashop.in/categories",
    "https://www.mohallashop.in/combo-offers",
    "https://www.mohallashop.in/products",
    "https://partner.mohallashop.in/",
  ];

  for (const url of candidateUrls) {
    try {
      const inspectRes = await fetch(`${API_BASE}/admin/seo/inspect-url`, {
        method: "POST",
        headers,
        body: JSON.stringify({ inspectionUrl: url, siteUrl: "sc-domain:mohallashop.in" }),
      });
      const inspectData = await inspectRes.json();
      const result = inspectData.data?.inspectionResult?.indexStatusResult || {};
      console.log(`\nURL: ${url}`);
      console.log(`- Verdict: ${result.verdict || "UNKNOWN"}`);
      console.log(`- Coverage State: ${result.coverageState || "N/A"}`);
      console.log(`- Robots Txt State: ${result.robotsTxtState || "N/A"}`);
      console.log(`- Indexing State: ${result.indexingState || "N/A"}`);
      console.log(`- Last Crawl Time: ${result.lastCrawlTime || "Never crawled"}`);
      console.log(`- Crawled As: ${result.crawledAs || "N/A"}`);
      console.log(`- User Declared Canonical: ${result.userCanonical || "N/A"}`);
      console.log(`- Google Selected Canonical: ${result.googleCanonical || "N/A"}`);
      if (inspectData.error) {
        console.log(`- API Error: ${inspectData.error.message || JSON.stringify(inspectData.error)}`);
      }
    } catch (err) {
      console.error(`- Inspection Request Failed: ${err.message}`);
    }
  }

  console.log("\n7. Validating Live Production HTTP Headers & Meta tags...");
  for (const url of candidateUrls) {
    try {
      const liveRes = await fetch(url, { headers: { "User-Agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" } });
      const html = await liveRes.text();
      const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) ||
                             html.match(/<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["']/i);
      const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']+)["']/i);
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);

      console.log(`\nLive Page [${url}]:`);
      console.log(`- Status: ${liveRes.status}`);
      console.log(`- Title: ${titleMatch ? titleMatch[1] : "N/A"}`);
      console.log(`- Canonical Tag: ${canonicalMatch ? canonicalMatch[1] : "N/A"}`);
      console.log(`- Robots Meta: ${robotsMatch ? robotsMatch[1] : "N/A"}`);
    } catch (err) {
      console.error(`- Live Page Fetch Failed: ${err.message}`);
    }
  }
}

run().catch((err) => console.error("Fatal Error:", err));
