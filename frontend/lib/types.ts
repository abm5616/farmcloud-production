// Customer types
export interface Customer {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  emirate: string;
  postal_code?: string;
  customer_type: 'INDIVIDUAL' | 'BUSINESS';
  preferred_language: 'EN' | 'AR';
  whatsapp_number?: string;
  notes?: string;
  is_active: boolean;
  is_vip: boolean;
  created_at: string;
  updated_at: string;
  last_order_date?: string;
  total_orders_count: number;
  total_spent: number;
}

// Order types
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'ONLINE';
export type DeliveryMethod = 'FARM_PICKUP' | 'HOME_DELIVERY';

export interface Order {
  id: number;
  order_number: string;
  customer: number;
  customer_name?: string;
  status: OrderStatus;
  delivery_method: DeliveryMethod;
  delivery_address?: string;
  delivery_date?: string;
  delivery_time_slot?: string;
  delivery_notes?: string;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod;
  subtotal: string;
  delivery_fee: string;
  discount_amount: string;
  total_amount: string;
  amount_paid: string;
  customer_notes?: string;
  internal_notes?: string;
  created_at: string;
  updated_at: string;
  confirmed_at?: string;
  completed_at?: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order: number;
  animal?: number;
  offer?: number;
  item_name: string;
  item_description?: string;
  quantity: number;
  unit_price: string;
  total_price: string;
  processing_instructions?: string;
  created_at: string;
}

// Inventory types
export type AnimalType = 'GOAT' | 'SHEEP';
export type AnimalStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'PROCESSING';

export interface Breed {
  id: number;
  name: string;
  animal_type: AnimalType;
  description?: string;
  typical_weight_min: string;
  typical_weight_max: string;
}

export interface Animal {
  id: number;
  tag_number: string;
  animal_type: AnimalType;
  breed: number;
  breed_name?: string;
  weight: string;
  age_months: number;
  gender: 'MALE' | 'FEMALE';
  color?: string;
  status: AnimalStatus;
  price: string;
  date_acquired: string;
  location: string;
  health_notes?: string;
  image?: string;
  created_at: string;
  updated_at: string;
}

export interface Offer {
  id: number;
  name: string;
  slug: string;
  offer_type: 'WHOLE' | 'HALF' | 'QUARTER' | 'PACKAGE' | 'CUTS';
  animal_type?: AnimalType;
  description: string;
  details?: string;
  price: string;
  original_price?: string;
  is_active: boolean;
  is_featured: boolean;
  stock_quantity: number;
  image?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// Delivery
export interface Delivery {
  id: number;
  order: number;
  driver_name?: string;
  driver_phone?: string;
  vehicle_info?: string;
  dispatched_at?: string;
  delivered_at?: string;
  delivery_notes?: string;
  created_at: string;
  updated_at: string;
}

// API Response types
export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface DashboardStats {
  todays_orders: number;
  todays_revenue: number;
  pending_orders: number;
  available_stock: number;
  goat_count: number;
  sheep_count: number;
}

// User types
export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'DELIVERY';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  phone_number?: string;
  avatar?: string;
  date_joined: string;
  last_login?: string;
  last_login_display: string;
  is_active: boolean;
}

// Settings types
export interface Settings {
  id: number;
  currency: string;
  timezone: string;
  language: string;
  business_name: string;
  email: string;
  phone: string;
  address: string;
  email_notifications: boolean;
  sms_notifications: boolean;
  order_alerts: boolean;
  low_stock_alerts: boolean;
  delivery_fee: string;
  tax_rate: string;
  min_order_amount: string;
  updated_at: string;
  updated_by?: string;
}
