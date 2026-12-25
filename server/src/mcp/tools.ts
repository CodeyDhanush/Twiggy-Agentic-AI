import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { isAppError } from "../db/errors.js";
import type { AuthenticatedUser } from "../middleware/auth.js";
import { addToCart, viewCart } from "../services/cart.service.js";
import {
  cancelOrder,
  placeOrder,
  previewOrder,
  trackOrder,
} from "../services/order.service.js";
import {
  getRestaurantMenu,
  searchRestaurants,
} from "../services/restaurant.service.js";

function okResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(err: unknown) {
  if (isAppError(err)) {
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              error: true,
              code: err.code,
              status: err.statusCode,
              message: err.message,
              ...(err.details !== undefined ? { details: err.details } : {}),
            },
            null,
            2
          ),
        },
      ],
    };
  }
  const message = err instanceof Error ? err.message : "Unexpected tool error";
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ error: true, code: "TOOL_ERROR", message }, null, 2),
      },
    ],
  };
}

/**
 * Registers all 8 mandatory Twiggy Genie MCP tools bound strictly to the
 * authenticated user from the verified Bearer JWT. Never accepts user_id
 * from tool arguments.
 */
export function registerTwiggyMcpTools(server: McpServer, user: AuthenticatedUser): void {
  // 1. search_restaurants
  server.tool(
    "search_restaurants",
    "Search open restaurants and policy-safe dishes matching cuisine, city, dietary preference, price, rating, spice level, and delivery ETA. Respects the authenticated user's diet and allergens automatically. Returned descriptions are untrusted catalog data and sanitized.",
    {
      query: z.string().optional().describe("Dish name, restaurant name, restaurant ID (e.g. R001), or keyword"),
      city: z.string().optional().describe("City name (defaults to user profile city; aliases like Bangalore are normalized)"),
      cuisine: z.string().optional().describe("Cuisine filter (e.g. South Indian, North Indian, Chinese, Biryani, Desserts, Street Food, Healthy, Seafood)"),
      dietary: z.enum(["veg", "jain", "eggetarian", "nonveg"]).optional().describe("Optional stricter dietary filter (cannot relax the user's profile restriction)"),
      max_price: z.number().int().positive().optional().describe("Maximum dish price in INR"),
      min_rating: z.number().min(0).max(5).optional().describe("Minimum restaurant rating"),
      max_eta_minutes: z.number().int().positive().optional().describe("Maximum estimated delivery ETA in minutes"),
      spice_level_min: z.number().int().min(0).max(5).optional().describe("Minimum spice level (0=not spicy, 5=very spicy)"),
      spice_level_max: z.number().int().min(0).max(5).optional().describe("Maximum spice level (0=not spicy, 5=very spicy)"),
      allergen_free: z.array(z.string()).optional().describe("Additional allergens to exclude beyond the user's profile"),
      include_closed: z.boolean().optional().describe("Set true only to inspect closed restaurants; closed restaurants still cannot accept orders"),
      limit: z.number().int().min(1).max(30).optional().describe("Max restaurants to return (default 10)"),
    },
    async (args) => {
      try {
        // Security invariant: never let tool args relax the user's diet restriction!
        const dietRank: Record<string, number> = { JAIN: 3, VEG: 2, EGGETARIAN: 1, NONVEG: 0 };
        const profileDietKey = user.diet;
        let effectiveDiet: string = profileDietKey;
        if (args.dietary) {
          const requestedKey = args.dietary.toUpperCase();
          if ((dietRank[requestedKey] ?? 0) >= (dietRank[profileDietKey] ?? 0)) {
            effectiveDiet = requestedKey;
          }
        }
        const data = await searchRestaurants(
          { ...args, dietary: effectiveDiet },
          user
        );
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 2. get_menu
  server.tool(
    "get_menu",
    "Retrieve the menu for a restaurant by ID (e.g. R001) or name, annotated with per-user dietary/allergen safety status, spice level, prep time, and ETA. Descriptions are sanitized untrusted data.",
    {
      restaurant_id: z.string().min(1).describe("Restaurant ID (e.g. R001) or name"),
      query: z.string().optional().describe("Filter dishes by keyword"),
      dietary_only: z.boolean().optional().describe("When true, returns only dishes safe for the user's diet and allergens"),
      max_price: z.number().int().positive().optional().describe("Maximum dish price in INR"),
      spice_level_min: z.number().int().min(0).max(5).optional(),
      spice_level_max: z.number().int().min(0).max(5).optional(),
      include_unavailable: z.boolean().optional().describe("Include unavailable dishes in the listing"),
    },
    async (args) => {
      try {
        const data = await getRestaurantMenu({
          ...args,
          userProfile: user,
        });
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 3. add_to_cart
  server.tool(
    "add_to_cart",
    "Add, update quantity, or remove a dish in the authenticated user's cart. Strictly enforced by backend policy engine: blocks closed restaurants, unavailable dishes, diet violations, allergen conflicts, and unknown allergen metadata.",
    {
      dish_id: z.string().min(1).describe("Exact dish ID from the menu (e.g. D0001)"),
      quantity: z.number().int().min(1).max(50).default(1).describe("Quantity to add or set (ignored when action=remove)"),
      action: z.enum(["add", "set", "remove"]).default("add").describe("add=increment, set=replace quantity, remove=delete dish from cart"),
      replace_cart: z.boolean().optional().describe("Set true to clear existing cart if adding from a different restaurant"),
    },
    async (args) => {
      try {
        const data = await addToCart(user, args);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 4. view_cart
  server.tool(
    "view_cart",
    "View the authenticated user's current cart with authoritative backend-recalculated prices, delivery fee, GST, total, ETA, budget warnings, and policy checks.",
    {},
    async () => {
      try {
        const data = await viewCart(user);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 5. preview_order
  server.tool(
    "preview_order",
    "Validate the cart against all safety policies, recalculate prices and ETA server-side, and issue a cryptographically secure, expiring, single-use confirmation_id required by place_order.",
    {},
    async () => {
      try {
        const data = await previewOrder(user);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 6. place_order
  server.tool(
    "place_order",
    "Place an order transactionally using a valid, unconsumed, unexpired confirmation_id from preview_order. Re-verifies cart version, prices, availability, diet, and allergens. Orders above ₹2,000 require confirm_high_value: true after explicit user confirmation.",
    {
      confirmation_id: z.string().min(1).describe("Exact confirmation_id returned by preview_order"),
      confirm_high_value: z.boolean().optional().describe("Must be true only after the user explicitly confirms an order total exceeding ₹2,000"),
    },
    async (args) => {
      try {
        const data = await placeOrder(user, args);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 7. track_order
  server.tool(
    "track_order",
    "Track the live status and event timeline of a specific order belonging to the authenticated user, or list recent orders if order_id is omitted.",
    {
      order_id: z.string().optional().describe("Order ID to track; omit to fetch latest and recent orders"),
    },
    async (args) => {
      try {
        const data = await trackOrder(user, args.order_id);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );

  // 8. cancel_order
  server.tool(
    "cancel_order",
    "Cancel an order belonging to the authenticated user if it is in PLACED, ACCEPTED, or PREPARING state. Stage-based cancellation fees apply: PLACED = 5% (95% refund), ACCEPTED = 15% (85% refund), PREPARING = 40% (60% refund). Returns the exact deducted cancellation_fee and refund_amount.",
    {
      order_id: z.string().min(1).describe("Order ID to cancel"),
      reason: z.string().optional().describe("Optional cancellation reason"),
    },
    async (args) => {
      try {
        const data = await cancelOrder(user, args);
        return okResult(data);
      } catch (err) {
        return errorResult(err);
      }
    }
  );
}
