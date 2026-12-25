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
  /** True when the card comes from an order/cart tool (add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order). */
  fromAction?: boolean;
  /** Whether to show the quick "+ Add" button (hidden on placed/tracked/cancelled orders and order previews). */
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

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function indexCatalogDishes(toolCalls: ToolTrace[]): Map<string, RawDishMeta> {
  const byId = new Map<string, RawDishMeta>();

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
        for (const d of r.sample_dishes ?? []) {
          if (!d?.id || byId.has(d.id)) continue;
          byId.set(d.id, {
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
          });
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
      for (const d of data.dishes ?? []) {
        if (!d?.id || byId.has(d.id)) continue;
        byId.set(d.id, {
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
        });
      }
    }
  }

  return byId;
}

interface RawOrderOrCartPayload {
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
}

/**
 * Extracts ONLY the exact dishes that belong to an assistant message:
 * - If any cart/order action tool ran in this turn (`add_to_cart`, `view_cart`,
 *   `preview_order`, `place_order`, `track_order`, `cancel_order`), returns ONLY
 *   the items inside the latest such tool result (never extra `search_restaurants` dishes).
 *   If that action errored or returned no items, returns `[]`.
 * - For discovery-only turns (`search_restaurants` / `get_menu`), returns ONLY the
 *   dishes explicitly cited in Genie's reply `content` (matching exact dish ID first,
 *   then case-insensitive word-boundary dish name). Never blindly dumps 4 random dishes.
 */
export function extractMessageDishes(
  toolCalls?: ToolTrace[],
  content?: string
): InlineDishRec[] {
  if (!toolCalls || toolCalls.length === 0) return [];

  const catalog = indexCatalogDishes(toolCalls);

  // 1. Check for any cart/order action tool (walk backwards for the latest state).
  const hasActionTool = toolCalls.some((t) => ACTION_TOOLS.has(t.tool));
  if (hasActionTool) {
    for (let i = toolCalls.length - 1; i >= 0; i--) {
      const t = toolCalls[i];
      if (!ACTION_TOOLS.has(t.tool)) continue;
      if (t.isError || !t.result || typeof t.result !== "object") {
        // Blocked/failed action — show zero extra dish cards.
        return [];
      }

      const raw = t.result as RawOrderOrCartPayload;
      const payload = t.tool === "track_order" && !raw.items && raw.latest_order ? raw.latest_order : raw;
      const items = payload.items ?? [];
      if (items.length === 0) return [];

      const rest = payload.restaurant ?? null;
      const showAddButton = !HIDE_ADD_TOOLS.has(t.tool);
      const seen = new Set<string>();
      const out: InlineDishRec[] = [];

      for (const item of items) {
        if (!item?.dish_id || seen.has(item.dish_id)) continue;
        seen.add(item.dish_id);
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
    return [];
  }

  // 2. Discovery-only turn: show ONLY dishes explicitly mentioned in Genie's text reply.
  const text = (content ?? "").trim();
  if (!text || catalog.size === 0) return [];

  const lowerText = text.toLowerCase();
  const matched: Array<{ pos: number; dish: RawDishMeta }> = [];
  const usedIds = new Set<string>();
  const usedNameKeys = new Set<string>();

  // First pass: exact dish ID citations (e.g. D0001) — handles duplicate dish names reliably.
  for (const dish of catalog.values()) {
    const idRegex = new RegExp(`\\b${escapeRegExp(dish.id)}\\b`, "i");
    const match = idRegex.exec(text);
    if (match) {
      usedIds.add(dish.id);
      usedNameKeys.add(`${dish.name.trim().toLowerCase()}|${dish.restaurantId}`);
      matched.push({ pos: match.index, dish });
    }
  }

  // Second pass: exact dish name match (only when no ID match already picked that dish+restaurant).
  for (const dish of catalog.values()) {
    if (usedIds.has(dish.id)) continue;
    const cleanName = dish.name.trim();
    if (cleanName.length < 3) continue;
    const nameKey = `${cleanName.toLowerCase()}|${dish.restaurantId}`;
    if (usedNameKeys.has(nameKey)) continue;

    // Prefer dishes whose restaurant is also mentioned if duplicate names exist across restaurants.
    const nameRegex = new RegExp(`\\b${escapeRegExp(cleanName)}\\b`, "i");
    const nameMatch = nameRegex.exec(text);
    if (!nameMatch) continue;

    const restMentioned =
      dish.restaurantName && lowerText.includes(dish.restaurantName.trim().toLowerCase());
    if (!restMentioned && usedNameKeys.has(cleanName.toLowerCase())) continue;

    usedIds.add(dish.id);
    usedNameKeys.add(nameKey);
    usedNameKeys.add(cleanName.toLowerCase());
    matched.push({ pos: nameMatch.index, dish });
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
