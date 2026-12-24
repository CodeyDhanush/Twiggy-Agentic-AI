import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  addGroupCartItem,
  createGroupCart,
  getGroupCart,
} from "../services/group.service.js";

export const groupRouter = Router();

groupRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = z
      .object({
        title: z.string().max(100).optional(),
        restaurant_id: z.string().optional(),
      })
      .parse(req.body ?? {});
    const created = await createGroupCart(req.user!, body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

groupRouter.get("/:shareCode", async (req, res, next) => {
  try {
    const group = await getGroupCart(req.params.shareCode);
    res.json(group);
  } catch (err) {
    next(err);
  }
});

groupRouter.post("/:shareCode/items", async (req, res, next) => {
  try {
    const body = z
      .object({
        member_name: z.string().min(1).max(60),
        dish_id: z.string().min(1),
        quantity: z.number().int().min(1).max(20).default(1),
        note: z.string().max(120).optional(),
      })
      .parse(req.body);
    const group = await addGroupCartItem(req.params.shareCode, body);
    res.status(201).json(group);
  } catch (err) {
    next(err);
  }
});
