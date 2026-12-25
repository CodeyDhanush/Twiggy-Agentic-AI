import type { ToolTrace } from "../types";

export interface InlineDishRec {
  id: string;
  name: string;
  price: number;
  unitPrice?: number;
  lineTotal?: number;
  quantity?: number;
  spice_level: number;
  veg_type: string;
  jain_friendly: boolean;
  restaurantId: string;
  restaurantName: string;
  cuisine: string;
  rating?: number;
  eta?: number;
  /** True when the card comes from an order/cart tool. */
  fromAction?: boolean;
  /** Whether to show the quick "+ Add" button (hidden on placed/tracked/cancelled/cart items). */
  showAddButton: boolean;
}

const ACTION_TOOLS = new Set([
  "place_order",
  "preview_order",
  "add_to_cart",
  "view_cart",
  "track_order",
  "cancel_order",
]);

const HIDE_ADD_TOOLS = new Set([
  "place_order",
  "preview_order",
  "track_order",
  "cancel_order",
  "add_to_cart",
  "view_cart",
]);

interface RawDishMeta {
  id: string;
  name: string;
  price: number;
  spice_level: number;
  veg_type: string;
  jain_friendly: boolean;
  restaurantId: string;
  restaurantName: string;
  cuisine: string;
  rating?: number;
  eta?: number;
}

interface RawRestaurantMeta {
  id: string;
  name: string;
  cuisine: string;
  rating?: number;
  eta?: number;
  dishes: RawDishMeta[];
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeForMatch(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function indexCatalog(toolCalls: ToolTrace[]): {
  byId: Map<string, RawDishMeta>;
  restaurants: RawRestaurantMeta[];
} {
  const byId = new Map<string, RawDishMeta>();
  const restMap = new Map<string, RawRestaurantMeta>();

  for (const t of toolCalls) {
    if (t.isError || !t.result || typeof t.result !== "object") continue;

    if (t.tool === "search_restaurants") {
      const data = t.result as {
        restaurants?: Array<{
          id: string;
          name: string;
          cuisine: string;
          rating?: number;
          estimated_eta_minutes?: number;
          sample_dishes?: Array<{
            id: string;
            name: string;
            price: number;
            spice_level?: number;
            veg_type?: string;
            jain_friendly?: boolean;
          }>;
        }>;
      };
      for (const r of data.restaurants ?? []) {
        if (!restMap.has(r.id)) {
          restMap.set(r.id, {
            id: r.id,
            name: r.name,
            cuisine: r.cuisine,
            rating: r.rating,
            eta: r.estimated_eta_minutes,
            dishes: [],
          });
        }
        const bucket = restMap.get(r.id)!;
        for (const d of r.sample_dishes ?? []) {
          if (!d?.id || byId.has(d.id)) continue;
          const entry: RawDishMeta = {
            id: d.id,
            name: d.name,
            price: d.price,
            spice_level: d.spice_level ?? 0,
            veg_type: d.veg_type ?? "veg",
            jain_friendly: Boolean(d.jain_friendly),
            restaurantId: r.id,
            restaurantName: r.name,
            cuisine: r.cuisine,
            rating: r.rating,
            eta: r.estimated_eta_minutes,
          };
          byId.set(d.id, entry);
          bucket.dishes.push(entry);
        }
      }
    }

    if (t.tool === "get_menu") {
      const data = t.result as {
        restaurant?: {
          id: string;
          name: string;
          cuisine: string;
          rating?: number;
          estimated_eta_minutes?: number;
        };
        dishes?: Array<{
          id: string;
          name: string;
          price: number;
          spice_level?: number;
          veg_type?: string;
          jain_friendly?: boolean;
          estimated_eta_minutes?: number;
        }>;
      };
      const r = data.restaurant;
      if (!r) continue;
      if (!restMap.has(r.id)) {
        restMap.set(r.id, {
          id: r.id,
          name: r.name,
          cuisine: r.cuisine,
          rating: r.rating,
          eta: r.estimated_eta_minutes,
          dishes: [],
        });
      }
      const bucket = restMap.get(r.id)!;
      for (const d of data.dishes ?? []) {
        if (!d?.id || byId.has(d.id)) continue;
        const entry: RawDishMeta = {
          id: d.id,
          name: d.name,
          price: d.price,
          spice_level: d.spice_level ?? 0,
          veg_type: d.veg_type ?? "veg",
          jain_friendly: Boolean(d.jain_friendly),
          restaurantId: r.id,
          restaurantName: r.name,
          cuisine: r.cuisine,
          rating: r.rating,
          eta: d.estimated_eta_minutes ?? r.estimated_eta_minutes,
        };
        byId.set(d.id, entry);
        bucket.dishes.push(entry);
      }
    }
  }

  return { byId, restaurants: Array.from(restMap.values()) };
}

interface RawOrderOrCartPayload {
  order_id?: string;
  restaurant?: {
    id?: string;
    name?: string;
    cuisine?: string;
    rating?: number;
  } | null;
  items?: Array<{
    dish_id: string;
    name: string;
    quantity?: number;
    unit_price?: number;
    line_total?: number;
    veg_type?: string;
    jain_friendly?: boolean;
    spice_level?: number;
  }>;
  estimated_eta_minutes?: number;
  eta_minutes?: number;
  latest_order?: RawOrderOrCartPayload;
  orders?: RawOrderOrCartPayload[];
}

function mapActionItems(
  payload: RawOrderOrCartPayload,
  catalog: Map<string, RawDishMeta>,
  showAddButton: boolean
): InlineDishRec[] {
  const items = payload.items ?? [];
  const rest = payload.restaurant ?? null;
  const out: InlineDishRec[] = [];

  for (const item of items) {
    if (!item?.dish_id) continue;
    const meta = catalog.get(item.dish_id);
    const unitPrice = item.unit_price ?? meta?.price ?? 0;
    const quantity = item.quantity ?? 1;
    out.push({
      id: item.dish_id,
      name: item.name || meta?.name || item.dish_id,
      price: item.line_total ?? unitPrice * quantity,
      unitPrice,
      lineTotal: item.line_total ?? unitPrice * quantity,
      quantity,
      spice_level: item.spice_level ?? meta?.spice_level ?? 0,
      veg_type: item.veg_type ?? meta?.veg_type ?? "veg",
      jain_friendly: item.jain_friendly ?? meta?.jain_friendly ?? false,
      restaurantId: rest?.id ?? meta?.restaurantId ?? "",
      restaurantName: rest?.name ?? meta?.restaurantName ?? "",
      cuisine: rest?.cuisine ?? meta?.cuisine ?? "",
      rating: rest?.rating ?? meta?.rating,
      eta: payload.estimated_eta_minutes ?? payload.eta_minutes ?? meta?.eta,
      fromAction: true,
      showAddButton,
    });
  }

  return out;
}

/**
 * Extracts ALL exact dishes/items belonging to an assistant message:
 * - For cart/order action tools (`place_order`, `preview_order`, `add_to_cart`, `view_cart`,
 *   `track_order`, `cancel_order`): displays every exact item from the latest successful
 *   action payload (1 item -> 1 card, 3 items -> 3 cards, 5 items -> 5 cards; zero extra
 *   unrelated items from `search_restaurants`). For `track_order` listing multiple orders,
 *   collects items from all returned orders (when Genie mentions them or `latest_order`).
 * - For discovery-only turns (`search_restaurants` / `get_menu`): displays EVERY dish
 *   actually referenced in Genie's reply `content` — matching:
 *     1. exact dish ID citations (e.g. `D0001`),
 *     2. exact dish names (including the same dish name across multiple mentioned restaurants!),
 *     3. mentioned restaurant names (fallback when Genie names 3 restaurants without repeating dish names).
 *   Never forces the count to 1 and never dumps unmentioned extra items.
 */
export function extractMessageDishes(
  toolCalls?: ToolTrace[],
  content?: string
): InlineDishRec[] {
  if (!toolCalls || toolCalls.length === 0) return [];

  const { byId: catalog, restaurants } = indexCatalog(toolCalls);

  // 1. Cart/order action tool takes strict precedence.
  const hasActionTool = toolCalls.some((t) => ACTION_TOOLS.has(t.tool));
  if (hasActionTool) {
    for (let i = toolCalls.length - 1; i >= 0; i--) {
      const t = toolCalls[i];
      if (!ACTION_TOOLS.has(t.tool)) continue;
      if (t.isError || !t.result || typeof t.result !== "object") {
        return [];
      }

      const raw = t.result as RawOrderOrCartPayload;
      const showAddButton = !HIDE_ADD_TOOLS.has(t.tool);

      if (t.tool === "track_order") {
        if (raw.items && raw.items.length > 0) {
          return mapActionItems(raw, catalog, showAddButton);
        }
        if (raw.orders && raw.orders.length > 0) {
          const text = (content ?? "").toLowerCase();
          // If Genie referenced specific order IDs in text, show items from ALL those orders;
          // otherwise show items from the latest order.
          const citedOrders = raw.orders.filter(
            (o) => o.order_id && text.includes(o.order_id.toLowerCase())
          );
          const targetOrders =
            citedOrders.length > 0
              ? citedOrders
              : raw.latest_order
                ? [raw.latest_order]
                : [raw.orders[0]];
          return targetOrders.flatMap((o) => mapActionItems(o, catalog, showAddButton));
        }
        if (raw.latest_order) {
          return mapActionItems(raw.latest_order, catalog, showAddButton);
        }
        return [];
      }

      return mapActionItems(raw, catalog, showAddButton);
    }
    return [];
  }

  // 2. Discovery-only turn: show EVERY dish actually returned AND referenced in Genie's reply.
  const text = (content ?? "").trim();
  if (!text || catalog.size === 0) return [];

  const lowerText = text.toLowerCase();
  const normalizedText = normalizeForMatch(text);
  const matched: Array<{ pos: number; dish: RawDishMeta }> = [];
  const usedIds = new Set<string>();
  const matchedRestIds = new Set<string>();

  // Pass 1: exact dish ID citations (e.g. D0001) — preserves exact order & handles duplicate names.
  for (const dish of catalog.values()) {
    const idRegex = new RegExp(`\\b${escapeRegExp(dish.id)}\\b`, "i");
    const match = idRegex.exec(text);
    if (match) {
      usedIds.add(dish.id);
      matchedRestIds.add(dish.restaurantId);
      matched.push({ pos: match.index, dish });
    }
  }

  // Pass 2: dish name matches.
  // Allow the SAME dish name at MULTIPLE restaurants whenever those restaurants are mentioned
  // in Genie's response (fixes collapsing 3 "Veg Biryani" results down to 1!).
  const singleNameSeen = new Set<string>();
  for (const dish of catalog.values()) {
    if (usedIds.has(dish.id)) continue;
    const cleanName = dish.name.trim();
    if (cleanName.length < 3) continue;

    const nameRegex = new RegExp(`\\b${escapeRegExp(cleanName)}\\b`, "i");
    const nameMatch = nameRegex.exec(text);
    const normDish = normalizeForMatch(cleanName);
    const normMatched = !nameMatch && normDish.length >= 4 && normalizedText.includes(normDish);
    if (!nameMatch && !normMatched) continue;

    const restMentioned =
      dish.restaurantName &&
      (lowerText.includes(dish.restaurantName.trim().toLowerCase()) ||
        normalizedText.includes(normalizeForMatch(dish.restaurantName)));

    const nameKey = cleanName.toLowerCase();
    // If the restaurant isn't named, don't emit 5 clones of the exact same dish name from unmentioned places.
    if (!restMentioned && singleNameSeen.has(nameKey)) continue;

    // If a restaurant IS mentioned, place the card at the restaurant mention index so order matches text.
    const pos = restMentioned
      ? Math.max(0, lowerText.indexOf(dish.restaurantName.trim().toLowerCase()))
      : (nameMatch?.index ?? normalizedText.indexOf(normDish));

    usedIds.add(dish.id);
    matchedRestIds.add(dish.restaurantId);
    singleNameSeen.add(nameKey);
    matched.push({ pos, dish });
  }

  // Pass 3: if Genie explicitly listed restaurants by name (e.g. 3 kitchens) without verbatim dish names,
  // show the top sample dish for each mentioned restaurant so ALL 3 options appear!
  if (matched.length === 0) {
    for (const r of restaurants) {
      if (r.dishes.length === 0) continue;
      const restNameLower = r.name.trim().toLowerCase();
      const idx = lowerText.indexOf(restNameLower);
      const idIdx = text.indexOf(r.id);
      if (idx >= 0 || idIdx >= 0) {
        const top = r.dishes[0];
        if (!usedIds.has(top.id)) {
          usedIds.add(top.id);
          matched.push({ pos: idx >= 0 ? idx : idIdx, dish: top });
        }
      }
    }
  } else {
    // Even if Pass 2 matched 1-2 dishes, check if another mentioned restaurant had NO dish matched yet
    // and include its top dish so 3 mentioned kitchens -> 3 cards (never dropping 2 of 3!).
    for (const r of restaurants) {
      if (matchedRestIds.has(r.id) || r.dishes.length === 0) continue;
      const restNameLower = r.name.trim().toLowerCase();
      const idx = lowerText.indexOf(restNameLower);
      if (idx >= 0) {
        const top = r.dishes[0];
        if (!usedIds.has(top.id)) {
          usedIds.add(top.id);
          matchedRestIds.add(r.id);
          matched.push({ pos: idx, dish: top });
        }
      }
    }
  }

  matched.sort((a, b) => a.pos - b.pos);

  return matched.map(({ dish }) => ({
    id: dish.id,
    name: dish.name,
    price: dish.price,
    spice_level: dish.spice_level,
    veg_type: dish.veg_type,
    jain_friendly: dish.jain_friendly,
    restaurantId: dish.restaurantId,
    restaurantName: dish.restaurantName,
    cuisine: dish.cuisine,
    rating: dish.rating,
    eta: dish.eta,
    fromAction: false,
    showAddButton: true,
  }));
}
