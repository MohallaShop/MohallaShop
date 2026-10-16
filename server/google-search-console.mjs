/**
 * Google Search Console API Server-Side Integration for MohallaShop
 *
 * Implements:
 * 1. Secure Server-Side Google Cloud Service Account Authentication (GoogleAuth)
 * 2. Search Console Property Access Verification
 * 3. Sitemaps List, Status Retrieval & API Submission
 * 4. Search Analytics Query (Clicks, Impressions, CTR, Position)
 * 5. URL Inspection API Integration (Index Status, Canonical, Robots State)
 * 6. Zero credential exposure: Private keys/tokens never exposed in responses or logs
 */

import { google } from "googleapis";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const DEFAULT_PROPERTY_URL = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "https://mohallashop.in/";
const EXPECTED_SERVICE_ACCOUNT = "mohallashop-seo@mohallashop.iam.gserviceaccount.com";

// Supported API scopes
const GSC_SCOPES = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/webmasters",
];

/**
 * Safely parse credentials from environment or optional local credential file.
 * Returns { email, privateKey, source } or null if not configured.
 */
export function getGSCCredentials() {
  // 1. Direct environment variables (Recommended for production platforms / Vercel / server)
  const clientEmail = process.env.GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL;
  let privateKey = process.env.GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY;

  if (clientEmail && privateKey) {
    // Normalize newlines in private key if escaped as string
    privateKey = privateKey.replace(/\\n/g, "\n");
    return {
      clientEmail: clientEmail.trim(),
      privateKey: privateKey.trim(),
      source: "environment_variables",
    };
  }

  // 2. Full JSON string in environment variable
  const jsonString = process.env.GOOGLE_SEARCH_CONSOLE_KEY_JSON || process.env.GOOGLE_CREDENTIALS_JSON;
  if (jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.client_email && parsed.private_key) {
        return {
          clientEmail: parsed.client_email.trim(),
          privateKey: parsed.private_key.replace(/\\n/g, "\n").trim(),
          projectId: parsed.project_id,
          source: "environment_json",
        };
      }
    } catch {
      // Ignore JSON parse error, fall through
    }
  }

  // 3. Local file path via GOOGLE_APPLICATION_CREDENTIALS if specified
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credPath) {
    try {
      const resolved = path.isAbsolute(credPath) ? credPath : path.resolve(process.cwd(), credPath);
      if (fs.existsSync(resolved)) {
        const raw = fs.readFileSync(resolved, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.client_email && parsed.private_key) {
          return {
            clientEmail: parsed.client_email.trim(),
            privateKey: parsed.private_key.replace(/\\n/g, "\n").trim(),
            projectId: parsed.project_id,
            source: "credentials_file",
          };
        }
      }
    } catch {
      // Ignore file reading errors
    }
  }

  return null;
}

/**
 * Initializes the official Google Search Console API client.
 * Returns { searchconsole, credentials, error }
 */
export function initGSCClient() {
  const creds = getGSCCredentials();
  if (!creds || !creds.clientEmail || !creds.privateKey) {
    return {
      searchconsole: null,
      credentials: null,
      error: {
        code: "CREDENTIALS_MISSING",
        message: "Google Search Console service account credentials are not configured.",
        configuredServiceAccount: EXPECTED_SERVICE_ACCOUNT,
        propertyUrl: DEFAULT_PROPERTY_URL,
        setupInstructions: [
          `1. Add service account '${EXPECTED_SERVICE_ACCOUNT}' to Google Search Console under Property Settings > Users and permissions as 'Owner' or 'Full'.`,
          "2. Generate a JSON private key in Google Cloud Console for this service account.",
          "3. Set GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL and GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY in your server environment variables.",
          "4. Verify property URL matches 'https://mohallashop.in/'.",
        ],
      },
    };
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: creds.clientEmail,
        private_key: creds.privateKey,
      },
      scopes: GSC_SCOPES,
    });

    const searchconsole = google.searchconsole({ version: "v1", auth });
    return {
      searchconsole,
      credentials: {
        clientEmail: creds.clientEmail,
        source: creds.source,
        projectId: creds.projectId || "mohallashop",
      },
      error: null,
    };
  } catch (err) {
    return {
      searchconsole: null,
      credentials: null,
      error: {
        code: "AUTH_INIT_ERROR",
        message: "Failed to initialize GoogleAuth client: " + (err.message || "Unknown error"),
      },
    };
  }
}

/**
 * 1. Test Connection / Authentication with Google OAuth
 */
export async function testGSCConnection() {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) {
    return {
      success: false,
      configured: false,
      ...error,
    };
  }

  try {
    // Attempt to list properties accessible to this service account
    const res = await searchconsole.sites.list();
    const siteEntries = res.data.siteEntry || [];

    const accessibleProperties = siteEntries.map((site) => ({
      siteUrl: site.siteUrl,
      permissionLevel: site.permissionLevel,
    }));

    const hasExpectedProperty = siteEntries.some(
      (s) => s.siteUrl === DEFAULT_PROPERTY_URL || s.siteUrl === "sc-domain:mohallashop.in"
    );

    return {
      success: true,
      configured: true,
      serviceAccount: credentials.clientEmail,
      credentialSource: credentials.source,
      propertyUrl: DEFAULT_PROPERTY_URL,
      hasExpectedProperty,
      accessibleProperties,
      message: hasExpectedProperty
        ? `Successfully connected to Google Search Console API. Service account has verified access to ${DEFAULT_PROPERTY_URL}.`
        : `Connected to Google Cloud API, but property ${DEFAULT_PROPERTY_URL} is not yet shared with service account '${credentials.clientEmail}' in Search Console.`,
    };
  } catch (err) {
    return {
      success: false,
      configured: true,
      serviceAccount: credentials.clientEmail,
      error: {
        code: "API_CALL_FAILED",
        status: err.code || 500,
        message: err.message || "Failed to communicate with Google Search Console API",
        details: err.errors || null,
      },
      setupInstructions: [
        `Ensure Search Console API is enabled in Google Cloud project for ${credentials.clientEmail}.`,
        `Add '${credentials.clientEmail}' as an Owner or Full User in Google Search Console for property ${DEFAULT_PROPERTY_URL}.`,
      ],
    };
  }
}

/**
 * Helper to resolve the best matching siteUrl from accessible properties.
 * E.g., if user asks for "https://mohallashop.in/" but GSC registered property is "sc-domain:mohallashop.in",
 * this automatically resolves to "sc-domain:mohallashop.in" so the API call succeeds without 404.
 */
export async function resolveSearchConsoleSite(searchconsole, requestedSiteUrl) {
  if (requestedSiteUrl && requestedSiteUrl.startsWith("sc-domain:")) {
    return requestedSiteUrl;
  }
  try {
    const res = await searchconsole.sites.list();
    const sites = res.data.siteEntry || [];
    if (requestedSiteUrl) {
      // 1. Exact match
      const exact = sites.find((s) => s.siteUrl === requestedSiteUrl);
      if (exact) return exact.siteUrl;

      // 2. Domain property match
      const host = requestedSiteUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
      const domainMatch = sites.find((s) => s.siteUrl === `sc-domain:${host}`);
      if (domainMatch) return domainMatch.siteUrl;
    }
    // 3. Fallback: if only one site exists, use it
    if (sites.length === 1) {
      return sites[0].siteUrl;
    }
  } catch {
    // If sites.list fails, return the requested URL as-is
  }
  return requestedSiteUrl || "sc-domain:mohallashop.in";
}

/**
 * 2. Test Property Access & Permissions
 */
export async function verifyPropertyAccess(targetSiteUrl = DEFAULT_PROPERTY_URL) {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) return { success: false, ...error };

  try {
    const resolvedSiteUrl = await resolveSearchConsoleSite(searchconsole, targetSiteUrl);
    const res = await searchconsole.sites.get({ siteUrl: resolvedSiteUrl });
    return {
      success: true,
      siteUrl: resolvedSiteUrl,
      requestedSiteUrl: targetSiteUrl,
      permissionLevel: res.data.permissionLevel || "unknown",
      serviceAccount: credentials.clientEmail,
    };
  } catch (err) {
    return {
      success: false,
      siteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      error: {
        status: err.code || 403,
        message: err.message || "Failed to retrieve site permissions",
      },
    };
  }
}

/**
 * 3. List Submitted Sitemaps and Processing Status
 */
export async function listGscSitemaps(targetSiteUrl = DEFAULT_PROPERTY_URL) {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) return { success: false, ...error };

  try {
    const resolvedSiteUrl = await resolveSearchConsoleSite(searchconsole, targetSiteUrl);
    const res = await searchconsole.sitemaps.list({ siteUrl: resolvedSiteUrl });
    const sitemaps = (res.data.sitemap || []).map((s) => ({
      path: s.path,
      lastSubmitted: s.lastSubmitted,
      lastDownloaded: s.lastDownloaded,
      hasErrors: s.hasErrors || false,
      errorsCount: s.errors || 0,
      isPending: s.isPending || false,
      type: s.type,
      contents: (s.contents || []).map((c) => ({
        type: c.type,
        submitted: c.submitted,
        indexed: c.indexed,
      })),
    }));

    return {
      success: true,
      siteUrl: resolvedSiteUrl,
      requestedSiteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      sitemaps,
    };
  } catch (err) {
    return {
      success: false,
      siteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      error: {
        status: err.code || 500,
        message: err.message || "Failed to list sitemaps from Search Console API",
      },
    };
  }
}

/**
 * 4. Submit a Sitemap via Google Search Console API
 */
export async function submitGscSitemap(feedpath = "https://mohallashop.in/sitemap.xml", targetSiteUrl = DEFAULT_PROPERTY_URL) {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) return { success: false, ...error };

  try {
    const resolvedSiteUrl = await resolveSearchConsoleSite(searchconsole, targetSiteUrl);
    await searchconsole.sitemaps.submit({
      siteUrl: resolvedSiteUrl,
      feedpath,
    });

    return {
      success: true,
      siteUrl: resolvedSiteUrl,
      requestedSiteUrl: targetSiteUrl,
      feedpath,
      serviceAccount: credentials.clientEmail,
      message: `Sitemap '${feedpath}' successfully submitted to Google Search Console (${resolvedSiteUrl}).`,
    };
  } catch (err) {
    return {
      success: false,
      siteUrl: targetSiteUrl,
      feedpath,
      serviceAccount: credentials.clientEmail,
      error: {
        status: err.code || 500,
        message: err.message || "Failed to submit sitemap via Search Console API",
      },
    };
  }
}

/**
 * 5. Query Search Analytics (Clicks, Impressions, CTR, Average Position)
 */
export async function querySearchAnalytics({
  targetSiteUrl = DEFAULT_PROPERTY_URL,
  startDate,
  endDate,
  dimensions = ["query"],
  rowLimit = 25,
} = {}) {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) return { success: false, ...error };

  // Default to past 28 days if not specified
  const end = endDate || new Date().toISOString().split("T")[0];
  const startObj = new Date();
  startObj.setDate(startObj.getDate() - 28);
  const start = startDate || startObj.toISOString().split("T")[0];

  try {
    const resolvedSiteUrl = await resolveSearchConsoleSite(searchconsole, targetSiteUrl);
    const res = await searchconsole.searchanalytics.query({
      siteUrl: resolvedSiteUrl,
      requestBody: {
        startDate: start,
        endDate: end,
        dimensions,
        rowLimit,
        dataState: "all",
      },
    });

    const rows = res.data.rows || [];
    let totalClicks = 0;
    let totalImpressions = 0;
    let sumCtr = 0;
    let sumPosition = 0;

    rows.forEach((r) => {
      totalClicks += r.clicks || 0;
      totalImpressions += r.impressions || 0;
      sumCtr += r.ctr || 0;
      sumPosition += r.position || 0;
    });

    const avgCtr = rows.length ? Number((sumCtr / rows.length).toFixed(4)) : 0;
    const avgPosition = rows.length ? Number((sumPosition / rows.length).toFixed(1)) : 0;

    return {
      success: true,
      siteUrl: resolvedSiteUrl,
      requestedSiteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      dateRange: { startDate: start, endDate: end },
      summary: {
        totalClicks,
        totalImpressions,
        avgCtr,
        avgPosition,
        rowCount: rows.length,
      },
      rows: rows.map((r) => ({
        keys: r.keys,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Number((r.ctr || 0).toFixed(4)),
        position: Number((r.position || 0).toFixed(1)),
      })),
    };
  } catch (err) {
    return {
      success: false,
      siteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      error: {
        status: err.code || 500,
        message: err.message || "Failed to query Search Analytics",
      },
    };
  }
}

/**
 * 6. URL Inspection API Integration
 * Inspects a specific URL's live indexing and crawl status from Google.
 */
export async function inspectUrlWithGsc(inspectionUrl, targetSiteUrl = DEFAULT_PROPERTY_URL) {
  const { searchconsole, credentials, error } = initGSCClient();
  if (error) return { success: false, ...error };

  if (!inspectionUrl) {
    return {
      success: false,
      error: { message: "inspectionUrl parameter is required." },
    };
  }

  try {
    const resolvedSiteUrl = await resolveSearchConsoleSite(searchconsole, targetSiteUrl);
    const res = await searchconsole.urlInspection.index.inspect({
      requestBody: {
        inspectionUrl,
        siteUrl: resolvedSiteUrl,
        languageCode: "en-US",
      },
    });

    const inspectionResult = res.data.inspectionResult || {};
    const indexStatus = inspectionResult.indexStatusResult || {};

    return {
      success: true,
      inspectionUrl,
      siteUrl: resolvedSiteUrl,
      requestedSiteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      indexStatus: {
        verdict: indexStatus.verdict || "UNKNOWN",
        coverageState: indexStatus.coverageState || "UNKNOWN",
        indexingState: indexStatus.indexingState || "UNKNOWN",
        lastCrawlTime: indexStatus.lastCrawlTime || null,
        pageFetchState: indexStatus.pageFetchState || null,
        robotsTxtState: indexStatus.robotsTxtState || null,
        googleCanonical: indexStatus.googleCanonical || null,
        userCanonical: indexStatus.userCanonical || null,
        crawledAs: indexStatus.crawledAs || null,
      },
    };
  } catch (err) {
    return {
      success: false,
      inspectionUrl,
      siteUrl: targetSiteUrl,
      serviceAccount: credentials.clientEmail,
      error: {
        status: err.code || 500,
        message: err.message || "URL Inspection request failed",
        details: err.errors || null,
      },
    };
  }
}
