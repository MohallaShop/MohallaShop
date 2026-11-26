export interface Rider {
  id: number;
  user_id?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  profile_photo?: string | null;
  vehicle_type: "bike" | "scooter" | "bicycle" | "ev";
  vehicle_number?: string | null;
  city: string;
  service_pincode: string;
  status: "active" | "suspended" | "inactive";
  is_online: boolean;
  kyc_status: "pending" | "under_review" | "approved" | "rejected";
  kyc_rejection_reason?: string | null;
  onboarding_step: number;
  wallet_balance: number;
  total_earned: number;
  today_earned: number;
  completed_orders_count: number;
  rating: number;
  active_orders_count: number;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_ifsc_code?: string | null;
  bank_account_holder?: string | null;
  upi_id?: string | null;
  current_lat?: number | null;
  current_lng?: number | null;
  h3_index?: string | null;
  location_accuracy?: number | null;
  last_location_at?: string | null;
  driving_license_number?: string | null;
  rc_number?: string | null;
  id_card_front_url?: string | null;
  id_card_back_url?: string | null;
  driving_license_url?: string | null;
  rc_document_url?: string | null;
  father_name?: string | null;
  dob?: string | null;
  gender?: string | null;
  blood_group?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_relation?: string | null;
  emergency_contact_phone?: string | null;
  current_address?: string | null;
  pan_number?: string | null;
  pan_card_url?: string | null;
  tshirt_size?: string | null;
  bag_type?: string | null;
  dl_expiry_date?: string | null;
}

export type RiderDocType =
  | "profile_photo"
  | "id_card_front"
  | "id_card_back"
  | "driving_license"
  | "rc_book"
  | "pan_card"
  | "insurance";

export interface RiderDocument {
  id?: number;
  rider_id?: number;
  doc_type: RiderDocType;
  file_name: string;
  file_url: string;
  status: "pending" | "verified" | "rejected";
  rejection_reason?: string | null;
  expiry_date?: string | null;
  uploaded_at?: string;
}

export interface DeliveryOffer {
  id: number;
  orderId: number;
  orderNumber: string;
  shopName: string;
  shopAddress: string;
  shopPhone?: string;
  customerName: string;
  customerAddress: string;
  pickupDistanceKm: number | null;
  deliveryDistanceKm: number | null;
  totalDistanceKm: number | null;
  estTravelTimeMins: number | null;
  payoutAmount: number;
  orderTotal: number;
  paymentMethod: string;
  pickupH3?: string;
  createdAt: string;
  expiresAt: string;
}

export type DeliveryStatusStep =
  | "ASSIGNED"
  | "ACCEPTED"
  | "ARRIVED_AT_PICKUP"
  | "PICKED_UP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED";

export interface ActiveDelivery {
  id: number;
  order_id: number;
  order_number: string;
  order_status: string;
  delivery_status: string;
  total: number;
  payment_method: string;
  payment_status: string;
  shop_name: string;
  shop_address: string;
  shop_phone: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  pickup_lat: number;
  pickup_lng: number;
  delivery_lat: number;
  delivery_lng: number;
  status: DeliveryStatusStep;
  delivery_otp?: string;
  proof_of_delivery_photo_url?: string;
  distanceToNextKm: number;
  isPickupPhase: boolean;
  items?: Array<{
    id: number;
    product_name: string;
    quantity: number;
    price: number;
    img?: string;
  }>;
}

export interface RiderLedgerEntry {
  id: number;
  rider_id: number;
  order_id?: number;
  type: string;
  amount: number;
  balance_after: number;
  description: string;
  reference_id?: string;
  created_at: string;
}

export interface RiderPayout {
  id: number;
  payout_number: string;
  amount: number;
  method: string;
  status: "pending" | "completed" | "rejected";
  transaction_reference?: string;
  created_at: string;
}

export interface RiderEarningsData {
  wallet_balance: number;
  today_earned: number;
  total_earned: number;
  completed_orders_count: number;
  ledger: RiderLedgerEntry[];
  payouts: RiderPayout[];
  upi_id?: string | null;
  bank_account_number?: string | null;
}

export interface RiderSupportTicket {
  id: number;
  ticket_number: string;
  category: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "normal" | "urgent";
  created_at: string;
}
