export type AdminRoleSlug =
  | "SUPER_ADMIN"
  | "OPERATIONS_ADMIN"
  | "SELLER_ADMIN"
  | "CATALOG_ADMIN"
  | "ORDER_ADMIN"
  | "CUSTOMER_SUPPORT"
  | "FINANCE_ADMIN"
  | "ANALYTICS_ADMIN"
  | "CONTENT_ADMIN";

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  name: string;
  role: AdminRoleSlug;
  status: "active" | "suspended" | "disabled";
  last_login_at?: string;
  created_at?: string;
  permissions?: string[];
}

export interface AdminRole {
  id: number;
  name: string;
  slug: AdminRoleSlug;
  description?: string;
  permissions: string[];
  is_system: number | boolean;
  created_at?: string;
}

export interface PlatformKPIs {
  activeSellers: number;
  todayOrders: number;
  todaySales: number;
  pendingActions: number;
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface OperationalAttention {
  pendingSellers: Array<{
    id: number;
    store_name: string;
    full_name: string;
    category: string;
    created_at: string;
    status: string;
  }>;
  pendingDocuments: Array<{
    id: number;
    seller_id: number;
    doc_type: string;
    file_name: string;
    uploaded_at: string;
    store_name: string;
    full_name: string;
  }>;
  openTickets: Array<{
    id: number;
    ticket_number: string;
    requester_type: string;
    requester_name: string;
    subject: string;
    priority: "low" | "normal" | "high" | "critical";
    created_at: string;
  }>;
}

export interface PerformancePoint {
  date: string;
  orders: number;
  sales: number;
}

export interface AdminSeller {
  id: number;
  mobile: string;
  email?: string;
  full_name: string;
  store_name: string;
  category: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  status: "pending" | "under_review" | "approved" | "changes_requested" | "rejected" | "suspended" | "inactive";
  step_progress?: number;
  rejection_reason?: string;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  account_holder?: string;
  upi_id?: string;
  gstin?: string;
  pan_number?: string;
  fssai_number?: string;
  open_time?: string;
  close_time?: string;
  is_open?: number;
  min_order_amount?: number;
  commission_rate?: number;
  shop_id?: number;
  created_at: string;
  updated_at: string;
  products_count?: number;
  orders_count?: number;
  total_sales?: number;
  approved_docs?: number;
  total_docs?: number;
}

export interface SellerDocument {
  id: number;
  seller_id: number;
  doc_type: string;
  file_name: string;
  file_url: string;
  status: "pending" | "approved" | "rejected" | "replacement_requested";
  rejection_reason?: string;
  uploaded_at: string;
}

export interface AdminProduct {
  id: number;
  shop_id: number;
  name: string;
  price: number;
  old_price?: number;
  image_url: string;
  stock: number;
  category: string;
  status: "published" | "unpublished" | "pending_review" | "rejected" | "archived";
  rejection_reason?: string;
  shop_name?: string;
  total_sold?: number;
  created_at?: string;
  updated_at?: string;
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  image_url?: string;
  status: "active" | "disabled";
  sort_order: number;
  parent_id?: number;
  product_count?: number;
  seller_count?: number;
  created_at?: string;
}

export interface AdminOrder {
  id: number;
  order_number: string;
  user_id: number;
  shop_name: string;
  shop_address?: string;
  shop_phone?: string;
  items_total: number;
  delivery_fee: number;
  packaging_fee: number;
  platform_fee: number;
  discount: number;
  total: number;
  payment_method: string;
  payment_status: "pending" | "success" | "failed" | "refunded";
  order_status: "placed" | "accepted" | "preparing" | "ready" | "dispatched" | "delivered" | "cancelled" | "refunded";
  delivery_status?: string;
  delivery_address_snapshot?: string;
  estimated_delivery?: string;
  created_at: string;
  updated_at?: string;
  items_count?: number;
  customer_name?: string;
  customer_phone?: string;
}

export interface AdminOrderItem {
  id: number;
  order_id: number;
  order_number: string;
  product_id?: number;
  product_name: string;
  price: number;
  mrp?: number;
  quantity: number;
  total: number;
  shop_name?: string;
  img?: string;
}

export interface AdminCustomer {
  id: number;
  name: string;
  mobile: string;
  email?: string;
  status: "active" | "suspended" | "flagged";
  wallet_balance?: number;
  internal_notes?: string;
  created_at: string;
  total_orders: number;
  total_spend: number;
  last_order_date?: string;
}

export interface AdminOffer {
  id: number;
  code: string;
  title: string;
  description?: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order: number;
  max_discount?: number;
  applicable_type?: string;
  applicable_target?: string;
  start_date?: string;
  end_date?: string;
  is_active: number;
  usage_count: number;
  created_at: string;
}

export interface AdminReview {
  id: number;
  order_id?: number;
  product_id?: number;
  shop_id?: number;
  customer_name: string;
  product_name?: string;
  store_name?: string;
  rating: number;
  comment?: string;
  status: "approved" | "flagged" | "hidden";
  created_at: string;
}

export interface AdminPayment {
  id: number;
  order_id: number;
  order_number: string;
  payment_method: string;
  amount: number;
  status: "success" | "pending" | "failed" | "refunded";
  transaction_id?: string;
  created_at: string;
  shop_name?: string;
  order_status?: string;
  items_total?: number;
  platform_fee?: number;
}

export interface AdminPayout {
  sellerId: number;
  storeName: string;
  sellerName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  grossSales: number;
  commission: number;
  netPayout: number;
  ordersCount: number;
  status: "pending" | "processing" | "paid" | "settled" | "on_hold";
  lastSettlementDate?: string;
}

export interface SupportTicket {
  id: number;
  ticket_number: string;
  requester_type: "customer" | "seller";
  requester_id?: number;
  requester_name: string;
  requester_contact?: string;
  subject: string;
  message: string;
  priority: "low" | "normal" | "high" | "critical";
  status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
  assigned_to?: string;
  internal_notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface AdminNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  is_read: number;
  created_at: string;
}

export interface AuditLog {
  id: number;
  admin_id?: number;
  admin_name: string;
  action: string;
  target_type: string;
  target_id?: string;
  before_state?: string;
  after_state?: string;
  reason?: string;
  ip_address?: string;
  created_at: string;
}

export interface PlatformSetting {
  key: string;
  value: string;
  group_name: string;
  updated_at: string;
  updated_by?: string;
}

export interface DeliveryZone {
  id: number;
  name: string;
  pincode: string;
  area: string;
  city: string;
  state: string;
  delivery_fee: number;
  min_order: number;
  estimated_time: string;
  is_active: number;
  created_at: string;
  updated_at?: string;
}

export interface DeliveryPartner {
  id: number;
  name: string;
  phone: string;
  vehicle_type: string;
  vehicle_number?: string;
  status: "active" | "inactive" | "on_break" | "suspended";
  is_online?: boolean | number;
  kyc_status?: "pending" | "under_review" | "approved" | "rejected";
  kyc_rejection_reason?: string;
  wallet_balance?: number;
  today_earned?: number;
  total_earned?: number;
  rating?: number;
  h3_index?: string;
  current_lat?: number;
  current_lng?: number;
  active_orders_count: number;
  completed_orders_count?: number;
  document_count?: number;
  driving_license_number?: string;
  upi_id?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  aadhaar_number?: string;
  pan_number?: string;
  last_location_at?: string;
  created_at: string;
}

export interface DeliveryAssignment {
  id: number;
  order_number: string;
  shop_name: string;
  order_status: string;
  delivery_status?: string;
  total: number;
  delivery_fee: number;
  created_at: string;
  updated_at?: string;
  customer_name?: string;
  customer_phone?: string;
}
