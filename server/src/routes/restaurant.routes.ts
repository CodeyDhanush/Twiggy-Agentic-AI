import { Router } from "express";
import { z } from "zod";
import { optionalAuth } from "../middleware/auth.js";
import {
  getRestaurantMenu,
  listCitiesAndCuisines,
  searchRestaurants,
} from "../services/restaurant.service.js";

export const restaurantRouter = Router();

const searchQuerySchema = z.object({
  query: z.string().optional(),
  city: z.string().optional(),
  cuisine: z.string().optional(),
  dietary: z.enum(["veg", "jain", "eggetarian", "nonveg"]).optional(),
  max_price: z.coerce.number().int().positive().optional(),
  min_rating: z.coerce.number().min(0).max(5).optional(),
  max_eta_minutes: z.coerce.number().int().positive().optional(),
  spice_level_min: z.coerce.number().int().min(0).max(5).optional(),
  spice_level_max: z.coerce.number().int().min(0).max(5).optional(),
  allergen_free: z.string().optional(),
  include_closed: z.coerce.boolean().optional(),
  limit: z.coerce.number().int().min(1).max(30).optional(),
});

restaurantRouter.get("/meta", async (_req, res, next) => {
  try {
    const data = await listCitiesAndCuisines();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

restaurantRouter.get("/", optionalAuth, async (req, res, next) => {
  try {
    const q = searchQuerySchema.parse(req.query);
    const allergenList = q.allergen_free
      ? q.allergen_free
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const data = await searchRestaurants(
      {
        ...q,
        allergen_free: allergenList,
      },
      req.user
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
});

restaurantRouter.get("/:id/menu", optionalAuth, async (req, res, next) => {
  try {
    const q = z
      .object({
        query: z.string().optional(),
        dietary_only: z.coerce.boolean().optional(),
        max_price: z.coerce.number().int().positive().optional(),
        spice_level_min: z.coerce.number().int().min(0).max(5).optional(),
        spice_level_max: z.coerce.number().int().min(0).max(5).optional(),
        include_unavailable: z.coerce.boolean().optional(),
      })
      .parse(req.query);

    const data = await getRestaurantMenu({
      restaurant_id: String(req.params.id),
      ...q,
      userProfile: req.user,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});
