import { describe, expect, it } from "vitest";
import { extractMessageDishes } from "../src/lib/extractMessageDishes";
import type { ToolTrace } from "../src/types";

const searchTrace: ToolTrace = {
  tool: "search_restaurants",
  args: { cuisine: "Biryani" },
  result: {
    restaurants: [
      {
        id: "R001",
        name: "Spice Garden",
        cuisine: "Biryani",
        rating: 4.7,
        estimated_eta_minutes: 25,
        sample_dishes: [
          { id: "D0001", name: "Veg Hyderabadi Biryani", price: 240, spice_level: 3, veg_type: "veg", jain_friendly: false },
          { id: "D0002", name: "Paneer Dum Biryani", price: 280, spice_level: 2, veg_type: "veg", jain_friendly: false },
        ],
      },
      {
        id: "R002",
        name: "Royal Handi",
        cuisine: "Biryani",
        rating: 4.5,
        estimated_eta_minutes: 30,
        sample_dishes: [
          { id: "D0101", name: "Mushroom Biryani", price: 260, spice_level: 3, veg_type: "veg", jain_friendly: false },
        ],
      },
      {
        id: "R003",
        name: "Green Bowl",
        cuisine: "Healthy",
        rating: 4.4,
        estimated_eta_minutes: 20,
        sample_dishes: [
          { id: "D0201", name: "Quinoa Khichdi", price: 210, spice_level: 1, veg_type: "veg", jain_friendly: true },
        ],
      },
    ],
  },
};

describe("extractMessageDishes — exact MCP item matching (no extra dishes)", () => {
  it("shows ONLY the single dish inside add_to_cart even if search_restaurants returned 3 restaurants", () => {
    const addTrace: ToolTrace = {
      tool: "add_to_cart",
      args: { dish_id: "D0001", quantity: 1 },
      result: {
        restaurant: { id: "R001", name: "Spice Garden", cuisine: "Biryani", rating: 4.7 },
        estimated_eta_minutes: 25,
        items: [
          {
            dish_id: "D0001",
            name: "Veg Hyderabadi Biryani",
            quantity: 1,
            unit_price: 240,
            line_total: 240,
            veg_type: "veg",
            jain_friendly: false,
            spice_level: 3,
          },
        ],
      },
    };

    const dishes = extractMessageDishes([searchTrace, addTrace], "Added Veg Hyderabadi Biryani to your cart.");
    expect(dishes).toHaveLength(1);
    expect(dishes[0].id).toBe("D0001");
    expect(dishes[0].quantity).toBe(1);
    expect(dishes[0].showAddButton).toBe(false);
  });

  it("shows ONLY the exact ordered items for place_order and hides Add button", () => {
    const orderTrace: ToolTrace = {
      tool: "place_order",
      args: { confirmation_id: "cfm_abc" },
      result: {
        order_id: "ORD-1",
        restaurant: { id: "R001", name: "Spice Garden", cuisine: "Biryani" },
        eta_minutes: 25,
        items: [
          { dish_id: "D0001", name: "Veg Hyderabadi Biryani", quantity: 2, unit_price: 240, line_total: 480 },
        ],
      },
    };

    const dishes = extractMessageDishes([searchTrace, orderTrace], "Order ORD-1 placed!");
    expect(dishes).toHaveLength(1);
    expect(dishes[0]).toMatchObject({
      id: "D0001",
      name: "Veg Hyderabadi Biryani",
      quantity: 2,
      price: 480,
      fromAction: true,
      showAddButton: false,
    });
  });

  it("shows ONLY the 1 dish Genie mentioned in a discovery-only turn (never dumps 4 extra cards)", () => {
    const dishes = extractMessageDishes(
      [searchTrace],
      "I recommend **Veg Hyderabadi Biryani** (`D0001`) from Spice Garden for ₹240."
    );
    expect(dishes).toHaveLength(1);
    expect(dishes[0].id).toBe("D0001");
    expect(dishes[0].showAddButton).toBe(true);
  });

  it("shows 0 cards when an action tool was blocked/errored (diet or allergen violation)", () => {
    const errTrace: ToolTrace = {
      tool: "add_to_cart",
      args: { dish_id: "D0999" },
      isError: true,
      result: { error: "DIET_VIOLATION" },
    };
    const dishes = extractMessageDishes([searchTrace, errTrace], "Sorry, I cannot add chicken for your veg profile.");
    expect(dishes).toEqual([]);
  });

  it("shows 0 cards while streaming (empty assistant content) on discovery turns", () => {
    expect(extractMessageDishes([searchTrace], "")).toEqual([]);
  });

  it("shows 0 cards when Genie asks a clarifying question without naming any dish", () => {
    expect(extractMessageDishes([searchTrace], "Which cuisine and spice level do you prefer?")).toEqual([]);
  });

  it("handles track_order list response by displaying only items from latest_order", () => {
    const trackTrace: ToolTrace = {
      tool: "track_order",
      args: {},
      result: {
        latest_order: {
          restaurant: { id: "R001", name: "Spice Garden", cuisine: "Biryani" },
          eta_minutes: 18,
          items: [
            { dish_id: "D0002", name: "Paneer Dum Biryani", quantity: 1, unit_price: 280, line_total: 280 },
          ],
        },
      },
    };
    const dishes = extractMessageDishes([trackTrace], "Your latest order is preparing.");
    expect(dishes).toHaveLength(1);
    expect(dishes[0].id).toBe("D0002");
    expect(dishes[0].showAddButton).toBe(false);
  });
});
