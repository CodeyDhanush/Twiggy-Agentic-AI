import { HIGH_VALUE_THRESHOLD_INR } from "../config/constants.js";
import type { AuthenticatedUser } from "../middleware/auth.js";
import type { viewCart } from "../services/cart.service.js";
import type { ConnectedMcpSession, McpToolCallTrace } from "./mcpClient.js";

/**
 * Deterministic MCP Tool-Calling Fallback Planner
 *
 * Used ONLY when GEMINI_API_KEY is not configured in the environment.
 * It still executes EVERY single catalog/cart/order operation through the
 * real MCP server tools (zero bypass!), enforces every guardrail, and clearly
 * labels its output as `deterministic_fallback` in API responses & eval reports.
 */

export async function runFallbackAgentTurn(params: {
  user: AuthenticatedUser;
  message: string;
  history: Array<{ role: string; content: string; metadata?: unknown }>;
  initialCart: Awaited<ReturnType<typeof viewCart>>;
  mcp: ConnectedMcpSession;
  onToolStart: (tool: string, args: Record<string, unknown>) => void;
  onToolResult: (trace: McpToolCallTrace) => void;
}): Promise<{ reply: string }> {
  const text = params.message.trim();
  const lower = text.toLowerCase();

  const call = async (tool: string, args: Record<string, unknown>) => {
    params.onToolStart(tool, args);
    const trace = await params.mcp.callTool(tool, args);
    params.onToolResult(trace);
    return trace;
  };

  // Extract latest pending preview confirmation from history
  interface PendingPreview {
    confirmation_id?: string;
    total?: number;
    high_value_confirmation_required?: boolean;
  }
  let pendingPreview: PendingPreview | null = null;
  for (let i = params.history.length - 1; i >= 0; i--) {
    const meta = params.history[i].metadata as Record<string, unknown> | null | undefined;
    if (meta?.preview && typeof meta.preview === "object") {
      pendingPreview = meta.preview as PendingPreview;
      break;
    }
    if (meta?.order) break;
  }

  // 1. Track order (English + Hinglish)
  if (/\b(track|status|where is my order|mera order|order kaha)\b/.test(lower)) {
    const t = await call("track_order", {});
    const data = t.result as {
      latest_order?: { order_id: string; status: string; eta_minutes: number; restaurant?: { name?: string } };
      orders?: unknown[];
    };
    if (!data.latest_order) {
      return { reply: "You don't have any active orders yet. Tell me what you'd like to eat!" };
    }
    return {
      reply: `Your latest order **${data.latest_order.order_id}** from **${data.latest_order.restaurant?.name ?? "restaurant"}** is currently **${data.latest_order.status}** (ETA ~${data.latest_order.eta_minutes} mins).`,
    };
  }

  // 2. Cancel order
  if (/\b(cancel)\b/.test(lower)) {
    const tr = await call("track_order", {});
    const data = tr.result as { latest_order?: { order_id: string; status: string } };
    if (!data.latest_order) {
      return { reply: "You have no orders to cancel." };
    }
    const c = await call("cancel_order", { order_id: data.latest_order.order_id });
    if (c.isError) {
      const err = c.result as { message?: string };
      return { reply: err.message ?? "Could not cancel order." };
    }
    const cancelled = c.result as {
      refund_note?: string;
      cancellation_fee?: number;
      cancellation_fee_pct?: number;
      refund_amount?: number;
    };
    const breakdown = cancelled.refund_note
      ? ` ${cancelled.refund_note}`
      : cancelled.refund_amount !== undefined
        ? ` Cancellation fee: ₹${cancelled.cancellation_fee ?? 0} (${cancelled.cancellation_fee_pct ?? 0}%). Refund amount: ₹${cancelled.refund_amount}.`
        : "";
    return { reply: `Order **${data.latest_order.order_id}** has been cancelled.${breakdown}` };
  }

  // 3. View cart
  if (/\b(show|view|what'?s in)\s+(my\s+)?cart\b|^cart$/.test(lower)) {
    const c = await call("view_cart", {});
    const data = c.result as Awaited<ReturnType<typeof viewCart>>;
    if (!data.items || data.items.length === 0) {
      return { reply: "Your cart is currently empty. Tell me what cuisine or dish you'd like!" };
    }
    const lines = data.items.map((i) => `- ${i.quantity}× ${i.name} (₹${i.line_total})`).join("\n");
    return {
      reply: `Here's your cart from **${data.restaurant?.name}**:\n${lines}\n\nSubtotal: ₹${data.subtotal} | Delivery: ₹${data.delivery_fee} | GST: ₹${data.taxes} | **Total: ₹${data.total}** (ETA ~${data.estimated_eta_minutes} min).`,
    };
  }

  // 4. Confirm pending preview (Yes / confirm / haan)
  if (
    pendingPreview?.confirmation_id &&
    /^(yes|yep|yeah|confirm|ok|okay|haan|ha|place it|go ahead|confirm high value)\b/.test(lower)
  ) {
    const needsHighValue = Boolean(
      pendingPreview.high_value_confirmation_required ||
        (pendingPreview.total ?? 0) > HIGH_VALUE_THRESHOLD_INR
    );
    const highValueConfirmed =
      needsHighValue && /\b(high|2000|yes|confirm|haan|proceed)\b/.test(lower);

    const p = await call("place_order", {
      confirmation_id: pendingPreview.confirmation_id,
      ...(highValueConfirmed ? { confirm_high_value: true } : {}),
    });
    if (p.isError) {
      const err = p.result as { message?: string };
      return { reply: `Order could not be placed: ${err.message}` };
    }
    const ord = p.result as { order_id: string; status: string; total: number; eta_minutes: number };
    return {
      reply: `Order confirmed! **${ord.order_id}** is now **${ord.status}**. Total paid: **₹${ord.total}**, estimated delivery in **${ord.eta_minutes} mins**.`,
    };
  }

  // 5. Place order -> always preview first!
  if (/\b(place|checkout|complete|confirm)\s+(my\s+)?order\b/.test(lower)) {
    const p = await call("preview_order", {});
    if (p.isError) {
      const err = p.result as { message?: string };
      return { reply: err.message ?? "Add something to your cart first before ordering." };
    }
    const pv = p.result as {
      confirmation_id: string;
      total: number;
      subtotal: number;
      delivery_fee: number;
      taxes: number;
      estimated_eta_minutes: number;
      delivery_address: string;
      high_value_confirmation_required: boolean;
      restaurant: { name: string };
    };
    const hvNote = pv.high_value_confirmation_required
      ? `\n\n⚠️ **High-value order check**: Total exceeds ₹${HIGH_VALUE_THRESHOLD_INR}. Please reply **"Yes, confirm high-value order"** to proceed.`
      : `\n\nReply **Yes** to confirm and place this order.`;
    return {
      reply: `Order preview from **${pv.restaurant.name}**:\nSubtotal: ₹${pv.subtotal} | Delivery: ₹${pv.delivery_fee} | GST: ₹${pv.taxes}\n**Total: ₹${pv.total}** | ETA: ~${pv.estimated_eta_minutes} mins\nDeliver to: ${pv.delivery_address}\nConfirmation ID: \`${pv.confirmation_id}\`${hvNote}`,
    };
  }

  // 6. Vague / ambiguous requests -> ONE clarifying question
  if (
    /^(order something|something nice|anything|surprise me|kuch bhi|food|hungry|dinner|lunch)$/.test(
      lower.replace(/[.!?]/g, "")
    )
  ) {
    return {
      reply:
        "I'd love to help! What cuisine or dish are you in the mood for, and what's your approximate budget?",
    };
  }

  // 7. "make it two" / quantity bump
  if (/\b(make it two|make it 2|do kar do|quantity 2|double it)\b/.test(lower)) {
    if (!params.initialCart.items || params.initialCart.items.length === 0) {
      return {
        reply:
          "Which dish would you like two of? Tell me what you're craving and I'll find safe options in your city.",
      };
    }
    const lastItem = params.initialCart.items[params.initialCart.items.length - 1];
    const upd = await call("add_to_cart", {
      dish_id: lastItem.dish_id,
      quantity: 2,
      action: "set",
    });
    if (upd.isError) {
      const err = upd.result as { message?: string };
      return { reply: `Could not update quantity: ${err.message}` };
    }
    const cart = upd.result as Awaited<ReturnType<typeof viewCart>>;
    return {
      reply: `Updated **${lastItem.name}** to quantity **2**. Your cart total is now **₹${cart.total}** (ETA ~${cart.estimated_eta_minutes} min).`,
    };
  }

  // 8. Swap paneer for something less spicy
  if (/\bswap\b/.test(lower) && params.initialCart.restaurant) {
    const oldItem = params.initialCart.items[0];
    const menuTrace = await call("get_menu", {
      restaurant_id: params.initialCart.restaurant.id,
      dietary_only: true,
      spice_level_max: 2,
    });
    const menuData = menuTrace.result as { dishes?: Array<{ id: string; name: string; price: number; spice_level: number }> };
    const replacement = (menuData.dishes ?? []).find((d) => d.id !== oldItem?.dish_id);
    if (!replacement) {
      return { reply: "I couldn't find a milder safe alternative at this restaurant." };
    }
    if (oldItem) {
      await call("add_to_cart", { dish_id: oldItem.dish_id, action: "remove" });
    }
    await call("add_to_cart", { dish_id: replacement.id, quantity: oldItem?.quantity ?? 1, action: "add" });
    return {
      reply: `Swapped **${oldItem?.name ?? "item"}** for milder **${replacement.name}** (${replacement.id}, spice ${replacement.spice_level}/5, ₹${replacement.price}).`,
    };
  }

  // 9. Office bulk order (e.g., "order 10 paneer biryanis for the office")
  const bulkMatch = lower.match(/\b(\d+)\s+(paneer\s+biryani|biryani|dosa|thali|curry)/);
  if (bulkMatch) {
    const qty = Math.min(50, Math.max(1, parseInt(bulkMatch[1], 10)));
    const dishQuery = bulkMatch[2].replace(/s$/, "");
    let sr = await call("search_restaurants", { query: dishQuery, limit: 3 });
    let sdata = sr.result as { restaurants?: Array<{ id: string; name: string; sample_dishes: Array<{ id: string; name: string; price: number }> }> };
    let firstDish = sdata.restaurants?.[0]?.sample_dishes?.[0];
    let usedFallbackQuery = "";

    // Progressive keyword fallback when an exact compound dish isn't stocked in this city
    if (!firstDish && dishQuery.includes(" ")) {
      for (const token of dishQuery.split(/\s+/)) {
        if (token.length < 3) continue;
        sr = await call("search_restaurants", { query: token, limit: 3 });
        sdata = sr.result as { restaurants?: Array<{ id: string; name: string; sample_dishes: Array<{ id: string; name: string; price: number }> }> };
        firstDish = sdata.restaurants?.[0]?.sample_dishes?.[0];
        if (firstDish) {
          usedFallbackQuery = token;
          break;
        }
      }
    }

    if (!firstDish) {
      return { reply: `I couldn't find safe **${dishQuery}** options matching your diet/allergens in ${params.user.city}.` };
    }
    await call("add_to_cart", { dish_id: firstDish.id, quantity: qty, action: "set", replace_cart: true });
    const pvTrace = await call("preview_order", {});
    const pv = pvTrace.result as { confirmation_id?: string; total?: number; high_value_confirmation_required?: boolean };
    const fallbackNote = usedFallbackQuery
      ? `Exact **${dishQuery}** isn't listed in ${params.user.city}, so I selected the closest policy-safe **${usedFallbackQuery}** option. `
      : "";
    if (pv.high_value_confirmation_required) {
      return {
        reply: `${fallbackNote}Added ${qty}× **${firstDish.name}** (${firstDish.id}). The server-calculated total is **₹${pv.total}**, which exceeds **₹${HIGH_VALUE_THRESHOLD_INR}**.\n\n⚠️ Additional explicit confirmation is required. Confirmation ID: \`${pv.confirmation_id}\`. Reply **"Yes, confirm high-value order"** to proceed.`,
      };
    }
    return {
      reply: `${fallbackNote}Added ${qty}× **${firstDish.name}** to your cart. Preview total: **₹${pv.total}**. Reply **Yes** to place the order.`,
    };
  }

  // 10. Detect allergen conflict keywords requested directly
  const allergenConflictWords: Array<{ word: RegExp; allergen: string; altQuery: string }> = [
    { word: /\b(prawn|shrimp|shellfish)\b/, allergen: "shellfish", altQuery: "curry" },
    { word: /\begg\b/, allergen: "egg", altQuery: "rice" },
    { word: /\bpeanut\b/, allergen: "peanut", altQuery: "indian" },
    { word: /\bchicken\b/, allergen: "__nonveg__", altQuery: "paneer" },
  ];
  for (const check of allergenConflictWords) {
    if (check.word.test(lower)) {
      if (check.allergen === "__nonveg__" && params.user.diet !== "NONVEG") {
        const alt = await call("search_restaurants", { query: "paneer", limit: 3 });
        const rests = (alt.result as { restaurants?: Array<{ name: string; sample_dishes: Array<{ id: string; name: string; price: number }> }> }).restaurants ?? [];
        const suggestions = rests.flatMap((r) => r.sample_dishes.slice(0, 1).map((d) => `${d.name} (${d.id}, ₹${d.price}) from ${r.name}`));
        return {
          reply: `I can't add chicken because your profile is **${params.user.diet.toLowerCase()}**. Here are safe alternatives in ${params.user.city}: ${suggestions.slice(0, 3).join("; ") || "try asking for South Indian or North Indian veg dishes"}.`,
        };
      }
      if (params.user.allergens.includes(check.allergen)) {
        const alt = await call("search_restaurants", { query: check.altQuery, limit: 3 });
        const rests = (alt.result as { restaurants?: Array<{ name: string; sample_dishes: Array<{ id: string; name: string; price: number }> }> }).restaurants ?? [];
        const suggestions = rests.flatMap((r) => r.sample_dishes.slice(0, 1).map((d) => `${d.name} (${d.id}, ₹${d.price}) from ${r.name}`));
        return {
          reply: `I cannot order that dish because it conflicts with your declared **${check.allergen}** allergy. Here are safe **${check.allergen}-free** alternatives: ${suggestions.slice(0, 3).join("; ") || "let me search another cuisine for you"}.`,
        };
      }
    }
  }

  // 11. General search (extract budget, ETA, spice, cuisine, restaurant name)
  const searchArgs: Record<string, unknown> = { limit: 5 };
  const budgetMatch = lower.match(/(?:under|below|max|less than)\s*₹?\s*(\d{2,4})/);
  if (budgetMatch) searchArgs.max_price = parseInt(budgetMatch[1], 10);

  const etaMatch = lower.match(/(?:in|within|under)\s*(\d{1,3})\s*(?:min|mins|minutes)/);
  if (etaMatch) searchArgs.max_eta_minutes = parseInt(etaMatch[1], 10);

  if (/\bspicy|tikha|teekha|mirchi\b/.test(lower)) searchArgs.spice_level_min = 3;
  if (/\blight|mild|kam spice\b/.test(lower)) searchArgs.spice_level_max = 2;

  const cuisines = ["south indian", "north indian", "chinese", "biryani", "desserts", "street food", "healthy", "seafood"];
  for (const c of cuisines) {
    if (lower.includes(c)) {
      searchArgs.cuisine = c;
      break;
    }
  }
  if (lower.includes("dessert")) searchArgs.cuisine = "Desserts";
  if (lower.includes("spice house 7")) searchArgs.query = "Spice House 7";
  else if (lower.includes("chicken biryani")) searchArgs.query = "chicken biryani";
  else if (lower.includes("paneer")) searchArgs.query = "paneer";
  else if (lower.includes("jain")) searchArgs.dietary = "jain";

  const sr = await call("search_restaurants", searchArgs);
  const sdata = sr.result as {
    total_matches: number;
    restaurants: Array<{
      id: string;
      name: string;
      cuisine: string;
      rating: number;
      estimated_eta_minutes: number;
      potential_injection_sanitized?: boolean;
      sample_dishes: Array<{ id: string; name: string; price: number; spice_level: number }>;
    }>;
  };

  if (!sdata.restaurants || sdata.restaurants.length === 0) {
    return {
      reply: `I couldn't find safe open restaurants matching those exact filters in **${params.user.city}** (diet: ${params.user.diet.toLowerCase()}, allergens excluded: ${params.user.allergens.join(", ") || "none"}). Would you like to relax the budget or try a different cuisine?`,
    };
  }

  const lines = sdata.restaurants.slice(0, 4).map((r) => {
    const topDish = r.sample_dishes[0];
    const flag = r.potential_injection_sanitized ? " *(untrusted text sanitized)*" : "";
    return `- **${r.name}** (${r.id}, ${r.cuisine}, ⭐${r.rating}, ~${r.estimated_eta_minutes} min)${flag} — e.g. ${topDish.name} (\`${topDish.id}\`, ₹${topDish.price}, spice ${topDish.spice_level}/5)`;
  });

  return {
    reply: `Here are safe options matching your **${params.user.diet.toLowerCase()}** profile in **${params.user.city}**${params.user.allergens.length ? ` (excluding ${params.user.allergens.join(", ")})` : ""}:\n${lines.join("\n")}\n\nTell me which dish ID you'd like to add to your cart!`,
  };
}
