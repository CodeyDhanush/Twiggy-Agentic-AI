import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { addToCart, clearCart, viewCart } from "../services/cart.service.js";

export const cartRouter = Router();

cartRouter.use(requireAuth);

cartRouter.get("/", async (req, res, next) => {
  try {
    const cart = await viewCart(req.user!);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

cartRouter.post("/items", async (req, res, next) => {
  try {
    const body = z
      .object({
        dish_id: z.string().min(1),
        quantity: z.number().int().min(1).max(50).default(1),
        action: z.enum(["add", "set", "remove"]).default("add"),
        replace_cart: z.boolean().optional(),
      })
      .parse(req.body);

    const cart = await addToCart(req.user!, body);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

cartRouter.delete("/", async (req, res, next) => {
  try {
    const cart = await clearCart(req.user!);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});
