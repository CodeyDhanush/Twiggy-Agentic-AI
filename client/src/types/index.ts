export interface User {
  id: string;
  email: string;
  name: string;
  isEvalUser?: boolean;
  address: string;
  city: string;
  lat: number;
  lng: number;
  diet: "veg" | "jain" | "eggetarian" | "nonveg";
  allergens: string[];
  defaultBudget: number;
}

export interface UserPreferences {
  favoriteCuisines: string[];
  preferredSpice: number | null;
  recentRestaurantIds: string[];
  totalOrders: number;
  avgOrderValue: number;
}

export interface DishSummary {
  id: string;
  restaurant_id?: string;
  name: string;
  veg_type: "veg" | "egg" | "nonveg" | "unknown";
  jain_friendly: boolean;
  spice_level: number;
  allergens: string[];
  allergens_known?: boolean;
  allergen_status?: "SAFE" | "CONFLICT" | "UNKNOWN";
  price: number;
  prep_minutes: number;
  estimated_eta_minutes?: number;
  rating: number;
  is_available?: boolean;
  safe_for_user?: boolean;
  policy_notes?: string[];
}

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  description: string;
  potential_injection_sanitized?: boolean;
  rating: number;
  open_hours: string;
  is_open: boolean;
  price_band: number;
  distance_km?: number;
  travel_minutes?: number;
  estimated_eta_minutes?: number;
  matching_dish_count?: number;
  sample_dishes?: DishSummary[];
}

export interface CartItem {
  dish_id: string;
  name: string;
  veg_type: string;
  jain_friendly: boolean;
  spice_level: number;
  allergens: string[];
  allergen_status: string;
  is_available: boolean;
  quantity: number;
  unit_price: number;
  line_total: number;
  prep_minutes: number;
  policy_ok: boolean;
}

export interface Cart {
  cart_id: string | null;
  version: number;
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine: string;
    is_open: boolean;
    rating: number;
  } | null;
  items: CartItem[];
  item_count: number;
  subtotal: number;
  delivery_fee: number;
  taxes: number;
  total: number;
  free_delivery_applied?: boolean;
  distance_km: number;
  estimated_eta_minutes: number;
  default_budget?: number;
  budget_exceeded: boolean;
  high_value_confirmation_required: boolean;
  warnings: string[];
}

export interface OrderPreview {
  confirmation_id: string;
  expires_at: string;
  cart_version: number;
  restaurant: { id: string; name: string; city: string; cuisine: string; is_open: boolean };
  items: { dish_id: string; name: string; quantity: number; unit_price: number; line_total: number }[];
  subtotal: number;
  delivery_fee: number;
  taxes: number;
  total: number;
  distance_km: number;
  estimated_eta_minutes: number;
  delivery_address: string;
  delivery_city: string;
  budget_exceeded: boolean;
  high_value_confirmation_required: boolean;
  high_value_threshold: number;
  warnings: string[];
}

export interface Order {
  order_id: string;
  confirmation_id: string;
  status: "PLACED" | "ACCEPTED" | "PREPARING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  restaurant: { id: string; name?: string; city?: string; cuisine?: string };
  items: { dish_id: string; name: string; quantity: number; unit_price: number; line_total: number }[];
  subtotal: number;
  delivery_fee: number;
  taxes: number;
  total: number;
  eta_minutes: number;
  distance_km: number;
  delivery_address: string;
  delivery_city: string;
  cancel_reason: string | null;
  cancellable?: boolean;
  cancellation_policy?: {
    cancelled_from_status: "PLACED" | "ACCEPTED" | "PREPARING";
    cancellation_fee_pct: number;
    cancellation_fee: number;
    refund_amount: number;
    refund_note: string;
  } | null;
  cancelled_from_status?: "PLACED" | "ACCEPTED" | "PREPARING" | null;
  cancellation_fee_pct?: number | null;
  cancellation_fee?: number | null;
  refund_amount?: number | null;
  refund_note?: string | null;
  placed_at: string;
  timeline: { status: string; note: string; at: string }[];
}

export interface ToolTrace {
  tool: string;
  args: Record<string, unknown>;
  result?: unknown;
  isError?: boolean;
  latencyMs?: number;
  pending?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  toolCalls?: ToolTrace[];
  agentMode?: string;
  createdAt?: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
  _count?: { messages: number };
}
