import type {
  Cart,
  ConversationSummary,
  DishSummary,
  Order,
  OrderPreview,
  Restaurant,
  ToolTrace,
  User,
  UserPreferences,
} from "../types";

export const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, "") || "";

export function getStoredToken(): string | null {
  return localStorage.getItem("twiggy_token");
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem("twiggy_token", token);
  else localStorage.removeItem("twiggy_token");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = data?.error?.message || data?.message || `Request failed (${res.status})`;
    const err = new Error(errMsg) as Error & { code?: string; status?: number; details?: unknown };
    err.code = data?.error?.code;
    err.status = res.status;
    err.details = data?.error?.details;
    throw err;
  }
  return data as T;
}

export const api = {
  // Auth
  authConfig: () =>
    request<{
      googleEnabled: boolean;
      googleClientId: string | null;
      captchaEnabled: boolean;
      turnstileSiteKey: string | null;
    }>("/api/auth/config"),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    city: string;
    address?: string;
    diet: string;
    allergens: string[];
    defaultBudget: number;
    captchaToken?: string;
  }) => request<{ token: string; user: User }>("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string; captchaToken?: string }) =>
    request<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),

  googleLogin: (payload: {
    credential: string;
    city?: string;
    diet?: string;
    allergens?: string[];
    defaultBudget?: number;
    captchaToken?: string;
  }) => request<{ token: string; user: User }>("/api/auth/google", { method: "POST", body: JSON.stringify(payload) }),

  evalToken: (payload: { diet: string; allergens: string[]; city: string; budget: number }) =>
    request<{ token: string; user: User }>("/api/eval/token", { method: "POST", body: JSON.stringify(payload) }),

  me: () => request<{ user: User; preferences: UserPreferences | null }>("/api/auth/me"),

  updateProfile: (payload: Partial<Pick<User, "name" | "address" | "city" | "diet" | "allergens" | "defaultBudget">>) =>
    request<{ user: User }>("/api/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),

  // Restaurants
  restaurantMeta: () =>
    request<{ cities: string[]; cuisines: string[]; totalRestaurants: number; openRestaurants: number }>(
      "/api/restaurants/meta"
    ),

  searchRestaurants: (params: Record<string, string | number | boolean | undefined>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    }
    return request<{ total_matches: number; restaurants: Restaurant[]; query_context?: Record<string, unknown> }>(
      `/api/restaurants?${qs.toString()}`
    );
  },

  getMenu: (restaurantId: string, params: Record<string, string | number | boolean | undefined> = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    }
    return request<{ restaurant: Restaurant; dish_count: number; dishes: DishSummary[] }>(
      `/api/restaurants/${encodeURIComponent(restaurantId)}/menu?${qs.toString()}`
    );
  },

  // Cart
  getCart: () => request<Cart>("/api/cart"),

  updateCartItem: (payload: {
    dish_id: string;
    quantity?: number;
    action?: "add" | "set" | "remove";
    replace_cart?: boolean;
  }) => request<Cart>("/api/cart/items", { method: "POST", body: JSON.stringify(payload) }),

  clearCart: () => request<Cart>("/api/cart", { method: "DELETE" }),

  // Orders
  previewOrder: () => request<OrderPreview>("/api/orders/preview", { method: "POST" }),

  placeOrder: (payload: { confirmation_id: string; confirm_high_value?: boolean }) =>
    request<Order>("/api/orders", { method: "POST", body: JSON.stringify(payload) }),

  listOrders: () => request<{ latest_order?: Order; orders: Order[] }>("/api/orders"),

  getOrder: (id: string) => request<Order>(`/api/orders/${encodeURIComponent(id)}`),

  cancelOrder: (id: string, reason?: string) =>
    request<Order>(`/api/orders/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  // Conversations
  listConversations: () => request<{ conversations: ConversationSummary[] }>("/api/conversations"),
  createConversation: (title?: string) =>
    request<ConversationSummary>("/api/conversations", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  getConversation: (id: string) =>
    request<{
      id: string;
      title: string;
      messages: Array<{ id: string; role: "USER" | "ASSISTANT"; content: string; toolCalls?: ToolTrace[]; metadata?: Record<string, unknown>; createdAt: string }>;
    }>(`/api/conversations/${encodeURIComponent(id)}`),
  deleteConversation: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  // Server-side native TTS fallback for all 9 Indian languages (no device voice pack needed)
  ttsBlob: async (text: string, language: string, signal?: AbortSignal): Promise<Blob> => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/api/tts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ text, language }),
      signal,
    });
    if (!res.ok) {
      throw new Error(`TTS request failed (${res.status})`);
    }
    return res.blob();
  },

  // Group ordering (Bonus)
  createGroup: (payload: { title?: string; restaurant_id?: string }) =>
    request<{ id: string; share_code: string; title: string }>("/api/groups", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getGroup: (shareCode: string) =>
    request<{
      share_code: string;
      title: string;
      host_name: string;
      subtotal: number;
      items: Array<{ id: string; member_name: string; dish_id: string; dish_name: string; restaurant_name: string; unit_price: number; quantity: number; line_total: number; note?: string }>;
    }>(`/api/groups/${encodeURIComponent(shareCode)}`),
  addGroupItem: (shareCode: string, payload: { member_name: string; dish_id: string; quantity: number; note?: string }) =>
    request(`/api/groups/${encodeURIComponent(shareCode)}/items`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

/**
 * Streams Genie AI chat responses via SSE, emitting text deltas,
 * live MCP tool-call traces, cart updates, and order previews.
 */
export async function streamGenieChat(
  payload: { message: string; conversation_id?: string; language?: string },
  handlers: {
    onMeta?: (data: { conversationId: string; agentMode: string; model: string }) => void;
    onDelta?: (text: string) => void;
    onReplaceReply?: (text: string) => void;
    onToolStart?: (data: { tool: string; args: Record<string, unknown> }) => void;
    onToolResult?: (trace: ToolTrace) => void;
    onCartUpdate?: (cart: Cart) => void;
    onPreviewUpdate?: (preview: OrderPreview) => void;
    onDone?: (data: { conversationId: string; reply: string; cart: Cart; agentMode: string; preview?: OrderPreview | null; order?: Order | null }) => void;
    onError?: (message: string) => void;
  }
): Promise<void> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ ...payload, stream: true }),
  });

  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Chat stream failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      let event = "message";
      let dataStr = "";
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
      }
      if (!dataStr) continue;
      let parsed: unknown;
      try {
        parsed = JSON.parse(dataStr);
      } catch {
        continue;
      }

      if (event === "meta") handlers.onMeta?.(parsed as never);
      else if (event === "delta") handlers.onDelta?.((parsed as { text: string }).text);
      else if (event === "replace_reply")
        handlers.onReplaceReply?.((parsed as { text: string }).text);
      else if (event === "tool_start") handlers.onToolStart?.(parsed as never);
      else if (event === "tool_result") handlers.onToolResult?.(parsed as ToolTrace);
      else if (event === "cart_update") handlers.onCartUpdate?.(parsed as Cart);
      else if (event === "preview_update") handlers.onPreviewUpdate?.(parsed as OrderPreview);
      else if (event === "done") handlers.onDone?.(parsed as never);
      else if (event === "error") handlers.onError?.((parsed as { message: string }).message);
    }
  }
}
