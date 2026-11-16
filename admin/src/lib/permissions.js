export const PERMISSION_MODULES = [
    {
        module: "dashboard",
        name: "Dashboard & KPIs",
        actions: [
            { key: "dashboard.view", name: "View Overview", description: "Access platform KPI metrics and performance charts" },
        ],
    },
    {
        module: "sellers",
        name: "Seller Management",
        actions: [
            { key: "sellers.view", name: "View Sellers", description: "Browse seller list and seller details" },
            { key: "sellers.create", name: "Create Seller", description: "Onboard new seller directly" },
            { key: "sellers.edit", name: "Edit Seller", description: "Modify store and profile info" },
            { key: "sellers.approve", name: "Approve Seller", description: "Approve application and documents" },
            { key: "sellers.reject", name: "Reject Seller", description: "Reject application with mandatory reason" },
            { key: "sellers.suspend", name: "Suspend Seller", description: "Suspend store operations" },
        ],
    },
    {
        module: "products",
        name: "Catalog & Products",
        actions: [
            { key: "products.view", name: "View Products", description: "Browse product catalog" },
            { key: "products.create", name: "Create Product", description: "Add product directly" },
            { key: "products.edit", name: "Edit Product", description: "Update product price, details and inventory" },
            { key: "products.publish", name: "Publish Product", description: "Make product visible on platform" },
            { key: "products.unpublish", name: "Unpublish Product", description: "Remove product from customer app" },
            { key: "products.archive", name: "Archive Product", description: "Archive deprecated listings" },
            { key: "products.delete", name: "Delete Product", description: "Permanently delete listings" },
        ],
    },
    {
        module: "categories",
        name: "Category Taxonomy",
        actions: [
            { key: "categories.view", name: "View Categories", description: "View global categories and taxonomy" },
            { key: "categories.create", name: "Create Category", description: "Add new master categories" },
            { key: "categories.edit", name: "Edit Category", description: "Modify names, icons, or sorting" },
            { key: "categories.delete", name: "Delete Category", description: "Delete or disable categories" },
        ],
    },
    {
        module: "inventory",
        name: "Inventory Management",
        actions: [
            { key: "inventory.view", name: "View Inventory", description: "Monitor stock across all stores" },
            { key: "inventory.edit", name: "Edit Stock", description: "Update product stock quantity" },
            { key: "inventory.adjust", name: "Adjust Stock", description: "Execute stock adjustments with reason" },
        ],
    },
    {
        module: "orders",
        name: "Order Monitoring",
        actions: [
            { key: "orders.view", name: "View Orders", description: "Monitor orders and tracking timelines" },
            { key: "orders.edit", name: "Edit Order", description: "Update internal notes" },
            { key: "orders.cancel", name: "Cancel Order", description: "Cancel customer or seller orders" },
            { key: "orders.refund", name: "Process Refund", description: "Issue refund for failed/cancelled orders" },
        ],
    },
    {
        module: "customers",
        name: "Customer Accounts",
        actions: [
            { key: "customers.view", name: "View Customers", description: "View customer profiles and order history" },
            { key: "customers.edit", name: "Edit Customer", description: "Update customer records" },
            { key: "customers.suspend", name: "Suspend Customer", description: "Block abusive customer accounts" },
        ],
    },
    {
        module: "offers",
        name: "Offers & Promotions",
        actions: [
            { key: "offers.view", name: "View Offers", description: "View active coupons and promotions" },
            { key: "offers.create", name: "Create Offer", description: "Launch new promotional codes" },
            { key: "offers.edit", name: "Edit Offer", description: "Modify discount or validity" },
            { key: "offers.delete", name: "Delete Offer", description: "Deactivate or delete offers" },
        ],
    },
    {
        module: "reviews",
        name: "Reviews Moderation",
        actions: [
            { key: "reviews.view", name: "View Reviews", description: "Read ratings and comments" },
            { key: "reviews.moderate", name: "Moderate Reviews", description: "Approve, flag, or hide reviews" },
        ],
    },
    {
        module: "finance",
        name: "Payments & Payouts",
        actions: [
            { key: "payments.view", name: "View Payments", description: "Audit payment transactions" },
            { key: "payouts.view", name: "View Payouts", description: "View seller balances and dues" },
            { key: "payouts.process", name: "Process Payouts", description: "Execute seller bank transfers" },
        ],
    },
    {
        module: "reports",
        name: "Analytics & Reports",
        actions: [
            { key: "reports.view", name: "View Reports", description: "Inspect platform trends and metrics" },
            { key: "reports.export", name: "Export Reports", description: "Download CSV reports" },
        ],
    },
    {
        module: "support",
        name: "Helpdesk & Support",
        actions: [
            { key: "support.view", name: "View Tickets", description: "Read customer and seller support inquiries" },
            { key: "support.edit", name: "Manage Tickets", description: "Update ticket status and assignments" },
            { key: "support.respond", name: "Respond to Tickets", description: "Add notes and resolutions" },
        ],
    },
    {
        module: "admins",
        name: "Admin User Management",
        actions: [
            { key: "admins.view", name: "View Admin Users", description: "List internal administrator accounts" },
            { key: "admins.create", name: "Create Admin", description: "Provision new internal admin" },
            { key: "admins.edit", name: "Edit Admin", description: "Update role or permissions" },
            { key: "admins.suspend", name: "Suspend Admin", description: "Deactivate administrator access" },
        ],
    },
    {
        module: "roles",
        name: "Roles & Permissions",
        actions: [
            { key: "roles.view", name: "View Roles", description: "Inspect RBAC permission matrix" },
            { key: "roles.create", name: "Create Role", description: "Add custom admin roles" },
            { key: "roles.edit", name: "Edit Role", description: "Adjust permissions assigned to roles" },
            { key: "roles.delete", name: "Delete Role", description: "Remove custom roles" },
        ],
    },
    {
        module: "audit",
        name: "System Audit Logs",
        actions: [
            { key: "audit.view", name: "View Audit Logs", description: "Inspect immutable admin activity log" },
        ],
    },
    {
        module: "settings",
        name: "Platform Settings",
        actions: [
            { key: "settings.view", name: "View Settings", description: "Inspect marketplace configurations" },
            { key: "settings.edit", name: "Edit Settings", description: "Modify fees, policies, and parameters" },
        ],
    },
];
export function hasPermission(user, permissionKey) {
    if (!user)
        return false;
    const roleUpper = String(user.role || "").toUpperCase();
    if (roleUpper === "SUPER_ADMIN" || roleUpper === "SUPERADMIN" || roleUpper === "ADMIN")
        return true;
    if (!user.permissions || !Array.isArray(user.permissions))
        return false;
    if (user.permissions.includes("*") || user.permissions.includes("all"))
        return true;
    return user.permissions.includes(permissionKey);
}
export const ROLE_LABELS = {
    SUPER_ADMIN: "Super Admin",
    OPERATIONS_ADMIN: "Operations Admin",
    SELLER_ADMIN: "Seller Admin",
    CATALOG_ADMIN: "Catalog Admin",
    ORDER_ADMIN: "Order Admin",
    CUSTOMER_SUPPORT: "Customer Support",
    FINANCE_ADMIN: "Finance Admin",
    ANALYTICS_ADMIN: "Analytics Admin",
    CONTENT_ADMIN: "Content Admin",
};
