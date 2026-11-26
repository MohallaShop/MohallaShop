// Temporary connectivity audit: every admin GET endpoint the admin UI calls.
const BASE = "http://localhost:8787";
const identifier = process.env.AUDIT_ADMIN_IDENTIFIER;
const password = process.env.AUDIT_ADMIN_PASSWORD;
if (!identifier || !password) throw new Error("Set AUDIT_ADMIN_IDENTIFIER and AUDIT_ADMIN_PASSWORD for a test account.");

const login = await fetch(`${BASE}/api/admin/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: identifier, password }),
}).then((r) => r.json());

if (!login.token) {
  console.log("LOGIN FAILED", JSON.stringify(login));
  process.exit(1);
}

const paths = [
  "/api/admin/dashboard?range=7d",
  "/api/admin/sellers",
  "/api/admin/sellers/1",
  "/api/admin/products",
  "/api/admin/products/1",
  "/api/admin/categories",
  "/api/admin/inventory",
  "/api/admin/orders",
  "/api/admin/orders/1",
  "/api/admin/customers",
  "/api/admin/customers/1",
  "/api/admin/delivery/zones",
  "/api/admin/delivery/partners",
  "/api/admin/delivery/assignments",
  "/api/admin/riders",
  "/api/admin/riders/1",
  "/api/admin/riders/available-for-order/1",
  "/api/admin/riders/payouts",
  "/api/admin/delivery-overview",
  "/api/admin/offers",
  "/api/admin/reviews",
  "/api/admin/payments",
  "/api/admin/payouts",
  "/api/admin/analytics?range=30d",
  "/api/admin/reports?type=sales&format=json",
  "/api/admin/support",
  "/api/admin/notifications",
  "/api/admin/users",
  "/api/admin/roles",
  "/api/admin/audit-logs",
  "/api/admin/settings",
  "/api/admin/seo/status",
  "/api/admin/seo/sitemaps",
  "/api/admin/seo/search-analytics?days=7",
  "/api/admin/search?q=test",
];

for (const p of paths) {
  try {
    const res = await fetch(`${BASE}${p}`, { headers: { Authorization: `Bearer ${login.token}` } });
    const text = await res.text();
    let note = "";
    try {
      const json = JSON.parse(text);
      note = Object.keys(json).slice(0, 6).join(",");
    } catch {
      note = text.slice(0, 60);
    }
    console.log(`${res.status} ${p} -> ${note}`);
  } catch (err) {
    console.log(`ERR ${p} -> ${err.message}`);
  }
}
