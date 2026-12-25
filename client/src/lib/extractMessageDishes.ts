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
  fromAction?: boolean;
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

function dishUniqueKey(restaurantId: string, name: string): string {
  return `${restaurantId.trim().toLowerCase()}|${normalizeForMatch(name)}`;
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
        const seenBucketKeys = new Set(bucket.dishes.map((d) => dishUniqueKey(d.restaurantId, d.name)));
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
          // Deduplicate duplicate `(restaurant_id, dish_name)` rows inside the dataset.
          const key = dishUniqueKey(r.id, d.name);
          if (!seenBucketKeys.has(key)) {
            seenBucketKeys.add(key);
            bucket.dishes.push(entry);
          }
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
      const seenBucketKeys = new Set(bucket.dishes.map((d) => dishUniqueKey(d.restaurantId, d.name)));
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
        const key = dishUniqueKey(r.id, d.name);
        if (!seenBucketKeys.has(key)) {
          seenBucketKeys.add(key);
          bucket.dishes.push(entry);
        }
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
  const byUniqueKey = new Map<string, InlineDishRec>();

  for (const item of items) {
    if (!item?.dish_id) continue;
    const meta = catalog.get(item.dish_id);
    const restId = rest?.id ?? meta?.restaurantId ?? "";
    const name = item.name || meta?.name || item.dish_id;
    const key = dishUniqueKey(restId, name);
    const unitPrice = item.unit_price ?? meta?.price ?? 0;
    const quantity = item.quantity ?? 1;
    const lineTotal = item.line_total ?? unitPrice * quantity;

    const existing = byUniqueKey.get(key);
    if (existing) {
      // Collapse duplicate rows for the exact same restaurant + dish name by summing qty/total.
      existing.quantity = (existing.quantity ?? 1) + quantity;
      existing.lineTotal = (existing.lineTotal ?? existing.price) + lineTotal;
      existing.price = existing.lineTotal;
      continue;
    }

    const rec: InlineDishRec = {
      id: item.dish_id,
      name,
      price: lineTotal,
      unitPrice,
      lineTotal,
      quantity,
      spice_level: item.spice_level ?? meta?.spice_level ?? 0,
      veg_type: item.veg_type ?? meta?.veg_type ?? "veg",
      jain_friendly: item.jain_friendly ?? meta?.jain_friendly ?? false,
      restaurantId: restId,
      restaurantName: rest?.name ?? meta?.restaurantName ?? "",
      cuisine: rest?.cuisine ?? meta?.cuisine ?? "",
      rating: rest?.rating ?? meta?.rating,
      eta: payload.estimated_eta_minutes ?? payload.eta_minutes ?? meta?.eta,
      fromAction: true,
      showAddButton,
    };
    byUniqueKey.set(key, rec);
    out.push(rec);
  }

  return out;
}

/**
 * Extracts strictly UNIQUE dishes/items belonging to an assistant message:
 * - Deduplicates by BOTH `dish.id` AND `(restaurantId, normalizedDishName)` so duplicate
 *   catalog entries (e.g. 6 items in the reply/dataset never render as 12 duplicate cards!).
 * - For cart/order action tools (`place_order`, `preview_order`, `add_to_cart`, `view_cart`,
 *   `track_order`, `cancel_order`): returns the exact unique items from the latest action.
 * - For discovery-only turns (`search_restaurants` / `get_menu`): returns every unique dish
 *   actually referenced in Genie's reply (by dish ID, dish name, or mentioned restaurant name).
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
          const citedOrders = raw.orders.filter(
            (o) => o.order_id && text.includes(o.order_id.toLowerCase())
          );
          const targetOrders =
            citedOrders.length > 0
              ? citedOrders
              : raw.latest_order
                ? [raw.latest_order]
                : [raw.orders[0]];
          const combined: InlineDishRec[] = [];
          const seenKeys = new Set<string>();
          for (const o of targetOrders) {
            for (const rec of mapActionItems(o, catalog, showAddButton)) {
              const key = dishUniqueKey(rec.restaurantId, rec.name);
              if (seenKeys.has(key)) continue;
              seenKeys.add(key);
              combined.push(rec);
            }
          }
          return combined;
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

  // 2. Discovery-only turn: show strictly UNIQUE dishes referenced in Genie's reply.
  const text = (content ?? "").trim();
  if (!text || catalog.size === 0) return [];

  const lowerText = text.toLowerCase();
  const normalizedText = normalizeForMatch(text);
  const matched: Array<{ pos: number; dish: RawDishMeta }> = [];
  const usedIds = new Set<string>();
  const usedDishKeys = new Set<string>(); // `${restaurantId}|${normalizedDishName}`
  const matchedRestIds = new Set<string>();

  const pushUnique = (pos: number, dish: RawDishMeta): boolean => {
    const key = dishUniqueKey(dish.restaurantId, dish.name);
    if (usedIds.has(dish.id) || usedDishKeys.has(key)) return false;
    usedIds.add(dish.id);
    usedDishKeys.add(key);
    matchedRestIds.add(dish.restaurantId);
    matched.push({ pos, dish });
    return true;
  };

  // Pass 1: exact dish ID citations (e.g. D0001).
  for (const dish of catalog.values()) {
    const idRegex = new RegExp(`\\b${escapeRegExp(dish.id)}\\b`, "i");
    const match = idRegex.exec(text);
    if (match) {
      pushUnique(match.index, dish);
    }
  }

  // Pass 2: exact dish name matches.
  // Allows same dish name across DIFFERENT mentioned restaurants,
  // while NEVER duplicating the same dish name within the same restaurant!
  const singleNameSeen = new Set<string>();
  for (const dish of catalog.values()) {
    const key = dishUniqueKey(dish.restaurantId, dish.name);
    if (usedIds.has(dish.id) || usedDishKeys.has(key)) continue;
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

    const globalNameKey = normalizeForMatch(cleanName);
    if (!restMentioned && singleNameSeen.has(globalNameKey)) continue;

    const pos = restMentioned
      ? Math.max(0, lowerText.indexOf(dish.restaurantName.trim().toLowerCase()))
      : (nameMatch?.index ?? normalizedText.indexOf(normDish));

    if (pushUnique(pos, dish)) {
      singleNameSeen.add(globalNameKey);
    }
  }

  // Pass 3: include top unique dish for any mentioned restaurant that had no dish matched yet.
  for (const r of restaurants) {
    if (matchedRestIds.has(r.id) || r.dishes.length === 0) continue;
    const restNameLower = r.name.trim().toLowerCase();
    const idx = lowerText.indexOf(restNameLower);
    const idIdx = text.indexOf(r.id);
    if (idx >= 0 || idIdx >= 0) {
      pushUnique(idx >= 0 ? idx : idIdx, r.dishes[0]);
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
