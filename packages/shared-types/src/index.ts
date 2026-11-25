// packages/shared-types/src/index.ts
// Central shared types for MohallaShop monorepo across all frontends and backend

export type ProductVariantOption = {
  id?: string;
  name: string;
  label?: string;
  price?: number;
  mrp?: number;
  discount?: string;
  colorCode?: string;
  inStock?: boolean;
};

export type CartItem = {
  name: string;
  price: number;
  qty: number;
  shop: string;
  emoji: string;
  img: string;
  mrp?: number;
  unit?: string;
  weight?: string;
  selectedSize?: string;
  selectedColor?: string;
  sizes?: (string | ProductVariantOption)[];
  colors?: (string | ProductVariantOption)[];
  __skipVariantModal?: boolean;
};

export type View =
  | "home"
  | "shop"
  | "cart"
  | "payment"
  | "order-confirmation"
  | "track-order"
  | "order-details"
  | "login"
  | "register"
  | "account"
  | "search"
  | "all-shops"
  | "combo-offers"
  | "categories"
  | "products"
  | "product-detail"
  | "seller"
  | "become-a-seller"
  | "rider"
  | "admin"
  | "not-found";

export type AccountSection =
  | "menu"
  | "profile"
  | "addresses"
  | "orders"
  | "udhar"
  | "basket"
  | "security"
  | "help"
  | "faq"
  | "wallet"
  | "refer"
  | "seller"
  | "favourites" | "offers";

export type Address = {
  id?: number;
  user_id?: string | number;
  name?: string;
  phone?: string;
  receiver_name?: string;
  receiver_phone?: string;
  house: string;
  street: string;
  area: string;
  city: string;
  state?: string;
  pincode?: string;
  landmark?: string;
  map_link?: string;
  maps_link?: string;
  latitude?: number | null;
  longitude?: number | null;
  complete_address?: string;
  formatted_address?: string;
  district?: string;
  locality?: string;
  tag?: string;
  is_default?: number | boolean;
  isDefault?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type SavedAddress = Address & {
  address?: string;
};

export type User = {
  id?: number | string;
  name: string;
  mobile: string;
  email?: string;
  avatar?: string;
  gender?: string;
  dob?: string;
  altPhone?: string;
  language?: string;
  city?: string;
  memberSince?: string;
};

export type Shop = {
  id?: number | string;
  slug?: string;
  name: string;
  category?: string;
  tag: string;
  dist?: string;
  distance?: string;
  time?: string;
  delivery_time?: string;
  min?: string;
  minimum_order?: string;
  rating: string | number;
  img?: string;
  image?: string;
  image_url?: string;
  profileImage?: string;
  shopImage?: string;
  logo?: string;
  address?: string;
  phone?: string;
  shop_phone?: string;
  contactNumber?: string;
  reviews_count?: number;
  review_count?: number;
  reviewsCount?: string | number;
  lat?: number;
  lng?: number;
  isOpen?: boolean;
  instantDelivery?: boolean;
  area?: string;
  seller_id?: number;
  sellerId?: number;
  sellerStatus?: string;
  seller_status?: string;
};

export type ProductItem = {
  id?: number;
  name: string;
  qty?: string;
  unit?: string;
  weight?: string;
  price: number;
  emoji: string;
  off?: string;
  shop: string;
  img: string;
  mrp?: number;
  old?: string;
  old_price?: number;
  stock?: number;
  category?: string;
  sizes?: (string | ProductVariantOption)[];
  colors?: (string | ProductVariantOption)[];
  selectedSize?: string;
  selectedColor?: string;
  __skipVariantModal?: boolean;
};

export type CategoryItem = {
  emoji: string;
  label: string;
  slug?: string;
};

export type OrderItemRecord = {
  id?: number;
  order_id?: number;
  order_number?: string;
  product_id?: number;
  product_name: string;
  name?: string;
  price: number;
  mrp?: number;
  quantity: number;
  qty?: number;
  total: number;
  shop_name?: string;
  img?: string;
  emoji?: string;
};

export type OrderTrackingEvent = {
  id?: number;
  order_id?: number;
  order_number?: string;
  status: string;
  title: string;
  description?: string;
  timestamp: string;
};

export type OrderRecord = {
  id: number;
  order_number: string;
  user_id: number;
  shop_name: string;
  shop_address?: string;
  shop_phone?: string;
  shop_image?: string;
  items_total: number;
  delivery_fee: number;
  packaging_fee: number;
  platform_fee: number;
  discount: number;
  taxes: number;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status:
    | "placed"
    | "accepted"
    | "preparing"
    | "ready"
    | "rider_assigned"
    | "picked_up"
    | "out_for_delivery"
    | "delivered"
    | "cancelled"
    | string;
  delivery_status: string;
  delivery_option?: string;
  scheduled_slot?: string;
  delivery_address_snapshot?: string;
  deliveryAddress?: Address;
  idempotency_key?: string;
  estimated_delivery?: string;
  created_at: string;
  updated_at?: string;
  status?: string;
  customer_name?: string;
  customer_phone?: string;
  items?: OrderItemRecord[];
  payment?: {
    payment_method: string;
    amount: number;
    status: string;
    transaction_id?: string;
  };
  delivery?: {
    rider_name?: string;
    rider_phone?: string;
    rider_vehicle?: string;
    rider_vehicle_no?: string;
    rider_lat?: number;
    rider_lng?: number;
    shop_lat?: number;
    shop_lng?: number;
    customer_lat?: number;
    customer_lng?: number;
  };
  tracking?: OrderTrackingEvent[];
};

export type Seller = {
  id: number;
  shop_id?: number;
  store_name: string;
  owner_name: string;
  phone: string;
  email?: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  created_at?: string;
};

export type Rider = {
  id: number;
  name: string;
  phone: string;
  vehicle_type?: string;
  vehicle_no?: string;
  status: "active" | "inactive" | "busy";
  is_online?: boolean;
};

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
};
