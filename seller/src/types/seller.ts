export type SellerStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected";

export interface Seller {
  id: number;
  mobile: string;
  email?: string;
  full_name?: string;
  store_name?: string;
  display_name?: string; // Short customer-facing shop name
  logo_url?: string;
  cover_url?: string;
  category?: string;
  business_entity_type?:
    | "sole_proprietorship"
    | "partnership"
    | "llp"
    | "private_limited"
    | "other";
  business_legal_name?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  lat?: number;
  lng?: number;
  status: SellerStatus;
  step_progress: number;
  rejection_reason?: string;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  account_holder?: string;
  upi_id?: string;
  gstin?: string;
  pan_number?: string;
  fssai_number?: string;
  drug_license_number?: string;
  local_license_number?: string;
  open_time?: string;
  close_time?: string;
  weekly_off?: string;
  is_open?: number;
  auto_accept?: number;
  delivery_radius_km?: number;
  min_order_amount?: number;
  shop_id?: number;
  created_at?: string;
  updated_at?: string;
}

export type SellerDocType =
  | "aadhaar_front"
  | "aadhaar_back"
  | "pan_card"
  | "pan"
  | "fssai_cert"
  | "gst_cert"
  | "shop_banner"
  | "shop_front"
  | "shop_inside"
  | "shop_interior"
  | "cancelled_cheque";

export interface SellerDocument {
  id: number;
  seller_id: number;
  doc_type: SellerDocType;
  file_name: string;
  file_url: string;
  status: "pending" | "verified" | "rejected";
  uploaded_at: string;
}

export interface SalesDataPoint {
  day: string;
  amount: number;
  orders?: number;
}

export interface SellerDashboardMetrics {
  todaySales: number;
  todaySalesGrowth: string;
  totalOrders: number;
  pendingOrders: number;
  pendingSubtitle: string;
  todayOrders: number;
  lowStockAlerts: number;
  lowStockSubtitle: string;
  availablePayout: number;
  totalProducts: number;
  activeCredit?: number;
  activeCreditSubtitle?: string;
}

export interface SellerDashboardData {
  seller: Seller;
  shop?: any;
  metrics: SellerDashboardMetrics;
  salesTrend: SalesDataPoint[];
  lowStockItems: any[];
  recentOrders: any[];
}

export type ProductStatus = "draft" | "published" | "out_of_stock" | "inactive" | "archived";

export interface SellerProduct {
  id: number;
  shop_id: number;
  name: string;
  display_name?: string;
  price: number;
  old_price?: number | null;
  mrp?: number;
  discount?: string;
  image_url: string;
  stock: number;
  reserved_stock?: number;
  low_stock_threshold?: number;
  category: string;
  subcategory?: string;
  brand?: string;
  description?: string;
  unit?: string;
  quantity?: string;
  sku?: string;
  barcode?: string;
  weight?: string;
  dimensions?: string;
  status?: ProductStatus;
  tags?: string[];
  updated_at?: string;
  created_at?: string;
}

export interface SellerOrder {
  id: number;
  order_number: string;
  user_id: number;
  shop_name: string;
  customer_name?: string;
  customer_phone?: string;
  items_total: number;
  delivery_fee: number;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string; // "placed" | "accepted" | "preparing" | "ready" | "delivered" | "cancelled" | "returned"
  status?: string;
  notes?: string;
  delivery_status: string;
  delivery_address_snapshot?: string;
  estimated_delivery?: string;
  items?: Array<{
    name: string;
    product_name?: string;
    quantity: number;
    price: number;
    mrp?: number;
    image?: string;
    img?: string;
    unit?: string;
  }>;
  created_at: string;
}

export interface SellerCustomer {
  id: number;
  name: string;
  phone?: string;
  orders_count: number;
  total_spent: number;
  last_order_date: string;
  status: "regular" | "new" | "vip";
  recent_orders?: SellerOrder[];
}

export type OfferType = "percentage" | "flat" | "category" | "combo";
export type OfferStatus = "active" | "scheduled" | "expired" | "disabled";

export interface SellerOffer {
  id: string;
  name: string;
  code?: string;
  type: OfferType;
  discount_value: number;
  applicable_to: string;
  min_order?: number;
  start_date: string;
  end_date: string;
  status: OfferStatus;
}

export interface SellerEarningTransaction {
  id: string;
  date: string;
  order_id: string;
  gross_amount: number;
  platform_fee: number;
  net_amount: number;
  status: "pending" | "processing" | "paid" | "failed";
}

export interface SellerNotification {
  id: string;
  type: "order" | "stock" | "payment" | "verification" | "system";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link_tab?: string;
}

export interface StockAdjustmentLog {
  id: string;
  product_id: number;
  product_name: string;
  previous_qty: number;
  new_qty: number;
  difference: number;
  reason: "New stock" | "Damaged" | "Sold" | "Manual correction" | "Returned" | "Expired";
  timestamp: string;
  updated_by: string;
}
