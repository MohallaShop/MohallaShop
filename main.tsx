// Single-deployment host switch. Each role is a genuinely independent app;
// this file only selects which module entry point to load.
const host = (window.location.hostname || "").toLowerCase();
const path = (window.location.pathname || "/").toLowerCase();

const isRider =
  host === "partner.mohallashop.in" ||
  host.startsWith("partner.") ||
  host.startsWith("rider.") ||
  host.startsWith("delivery.") ||
  path === "/rider" ||
  path.startsWith("/rider/") ||
  path === "/is" ||
  path.startsWith("/is/") ||
  path === "/partner" ||
  path.startsWith("/partner/");

const isSeller =
  host === "seller.mohallashop.in" ||
  host.startsWith("seller.") ||
  host.startsWith("shop.") ||
  path === "/seller" ||
  path.startsWith("/seller/") ||
  path === "/become-a-seller";

const isAdmin =
  host.startsWith("admin.") ||
  path === "/admin" ||
  path.startsWith("/admin/");

async function boot() {
  if (isRider) await import("./rider/src/main");
  else if (isSeller) await import("./seller/src/main");
  else if (isAdmin) await import("./admin/src/main");
  else await import("./customer/src/main");
}

void boot();
