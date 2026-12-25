import { describe, expect, it } from "vitest";
import { extractMessageDishes } from "../src/lib/extractMessageDishes";
import { assignUniqueDishPhotos, FOOD_PHOTOS } from "../src/lib/foodMedia";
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

  it("shows ALL 3 items when an order/cart contains 3 dishes (never forces 1)", () => {
    const threeItemCart: ToolTrace = {
      tool: "view_cart",
      args: {},
      result: {
        restaurant: { id: "R001", name: "Spice Garden", cuisine: "Biryani", rating: 4.7 },
        estimated_eta_minutes: 28,
        items: [
          { dish_id: "D0001", name: "Veg Hyderabadi Biryani", quantity: 1, unit_price: 240, line_total: 240 },
          { dish_id: "D0002", name: "Paneer Dum Biryani", quantity: 2, unit_price: 280, line_total: 560 },
          { dish_id: "D0003", name: "Mirchi Ka Salan", quantity: 1, unit_price: 120, line_total: 120 },
        ],
      },
    };
    const dishes = extractMessageDishes([threeItemCart], "Here are the 3 items in your cart.");
    expect(dishes).toHaveLength(3);
    expect(dishes.map((d) => d.id)).toEqual(["D0001", "D0002", "D0003"]);
  });

  it("shows ALL 3 matching dishes across 3 restaurants even if they share the same dish name", () => {
    const sameNameSearch: ToolTrace = {
      tool: "search_restaurants",
      args: { query: "biryani" },
      result: {
        restaurants: [
          {
            id: "R010",
            name: "Nizam Kitchen",
            cuisine: "Biryani",
            rating: 4.8,
            estimated_eta_minutes: 22,
            sample_dishes: [{ id: "D0100", name: "Veg Biryani", price: 220 }],
          },
          {
            id: "R011",
            name: "Bawarchi House",
            cuisine: "Biryani",
            rating: 4.6,
            estimated_eta_minutes: 26,
            sample_dishes: [{ id: "D0110", name: "Veg Biryani", price: 240 }],
          },
          {
            id: "R012",
            name: "Deccan Spice",
            cuisine: "Biryani",
            rating: 4.5,
            estimated_eta_minutes: 30,
            sample_dishes: [{ id: "D0120", name: "Veg Biryani", price: 200 }],
          },
          {
            id: "R013",
            name: "Unmentioned Place",
            cuisine: "Biryani",
            rating: 4.2,
            estimated_eta_minutes: 35,
            sample_dishes: [{ id: "D0130", name: "Veg Biryani", price: 190 }],
          },
        ],
      },
    };

    const reply =
      "Here are 3 options:\n1. **Nizam Kitchen** — Veg Biryani (₹220)\n2. **Bawarchi House** — Veg Biryani (₹240)\n3. **Deccan Spice** — Veg Biryani (₹200)";
    const dishes = extractMessageDishes([sameNameSearch], reply);
    expect(dishes).toHaveLength(3);
    expect(dishes.map((d) => d.id)).toEqual(["D0100", "D0110", "D0120"]);
  });

  it("shows top dish for each of 3 mentioned restaurants even when Genie omits exact dish names", () => {
    const reply = "Check out **Spice Garden**, **Royal Handi**, and **Green Bowl**!";
    const dishes = extractMessageDishes([searchTrace], reply);
    expect(dishes).toHaveLength(3);
    expect(dishes.map((d) => d.restaurantId)).toEqual(["R001", "R002", "R003"]);
  });

  it("collapses duplicate (restaurant_id, dish_name) catalog entries so 6 items NEVER render as 12 cards", () => {
    const dupCatalogTrace: ToolTrace = {
      tool: "search_restaurants",
      args: { cuisine: "Biryani" },
      result: {
        restaurants: Array.from({ length: 6 }, (_, i) => ({
          id: `R10${i}`,
          name: `Kitchen ${i + 1}`,
          cuisine: "Biryani",
          rating: 4.5,
          estimated_eta_minutes: 25,
          // Exact duplicate dish name with DIFFERENT dish IDs at the same restaurant!
          sample_dishes: [
            { id: `D${i}001`, name: `Special Dish ${i + 1}`, price: 220 },
            { id: `D${i}002`, name: `Special Dish ${i + 1}`, price: 220 },
          ],
        })),
      },
    };
    const reply = [
      "1. Kitchen 1 - Special Dish 1",
      "2. Kitchen 2 - Special Dish 2",
      "3. Kitchen 3 - Special Dish 3",
      "4. Kitchen 4 - Special Dish 4",
      "5. Kitchen 5 - Special Dish 5",
      "6. Kitchen 6 - Special Dish 6",
    ].join("\n");

    const dishes = extractMessageDishes([dupCatalogTrace], reply);
    expect(dishes).toHaveLength(6);

    // All 5 distinct relevant biryani photos are used (never unrelated cake/seafood!)
    const photoMap = assignUniqueDishPhotos(dishes);
    const urls = dishes.map((d) => photoMap.get(d.id)?.url);
    expect(new Set(urls).size).toBe(5);
  });

  it("guarantees UNIQUE AND RELEVANT biryani images across 5 biryani dishes (never cake/seafood)", () => {
    const allowedBiryaniUrls = new Set([
      FOOD_PHOTOS.biryani,
      FOOD_PHOTOS.biryani2,
      FOOD_PHOTOS.biryani3,
      FOOD_PHOTOS.biryani4,
      FOOD_PHOTOS.biryani5,
    ]);
    const fiveBiryanis = Array.from({ length: 5 }, (_, i) => ({
      id: `DB${i}`,
      name: `Hyderabadi Biryani ${i + 1}`,
      cuisine: "Biryani",
    }));
    const photoMap = assignUniqueDishPhotos(fiveBiryanis);
    const urls = fiveBiryanis.map((d) => photoMap.get(d.id)?.url ?? "");
    expect(new Set(urls).size).toBe(5);
    for (const u of urls) {
      expect(allowedBiryaniUrls.has(u)).toBe(true);
    }
  });

  it("assigns strictly RELEVANT photos for 6 biryanis without ever falling back to unrelated foods", () => {
    const allowedBiryaniUrls = new Set([
      FOOD_PHOTOS.biryani,
      FOOD_PHOTOS.biryani2,
      FOOD_PHOTOS.biryani3,
      FOOD_PHOTOS.biryani4,
      FOOD_PHOTOS.biryani5,
    ]);
    const sixBiryanis = Array.from({ length: 6 }, (_, i) => ({
      id: `DB${i}`,
      name: `Paneer Biryani ${i + 1}`,
      cuisine: "Biryani",
    }));
    const photoMap = assignUniqueDishPhotos(sixBiryanis);
    const urls = sixBiryanis.map((d) => photoMap.get(d.id)?.url ?? "");
    // All 5 distinct biryani photos are used before any single biryani photo repeats
    expect(new Set(urls).size).toBe(5);
    for (const u of urls) {
      expect(allowedBiryaniUrls.has(u)).toBe(true);
    }
  });
});
