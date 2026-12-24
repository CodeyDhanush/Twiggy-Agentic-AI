import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { AppError } from "../db/errors.js";
import { requireAuth } from "../middleware/auth.js";
import {
  cancelOrder,
  placeOrder,
  previewOrder,
  serializeOrder,
  trackOrder,
} from "../services/order.service.js";

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post("/preview", async (req, res, next) => {
  try {
    const preview = await previewOrder(req.user!);
    res.json(preview);
  } catch (err) {
    next(err);
  }
});

orderRouter.post("/", async (req, res, next) => {
  try {
    const body = z
      .object({
        confirmation_id: z.string().min(1),
        confirm_high_value: z.boolean().optional(),
      })
      .parse(req.body);

    const order = await placeOrder(req.user!, body);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

orderRouter.get("/", async (req, res, next) => {
  try {
    const data = await trackOrder(req.user!);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

orderRouter.get("/:id", async (req, res, next) => {
  try {
    const data = await trackOrder(req.user!, req.params.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * Bonus Priority 1: Live order tracking via Server-Sent Events (SSE)
 */
orderRouter.get("/:id/stream", async (req, res, next) => {
  try {
    const orderId = req.params.id.trim();
    const initial = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: { select: { id: true, name: true, city: true, cuisine: true } },
        items: true,
        events: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!initial) {
      throw new AppError(404, "ORDER_NOT_FOUND", `Order "${orderId}" not found.`);
    }
    if (initial.userId !== req.user!.id) {
      throw new AppError(403, "FORBIDDEN", "You cannot stream another user's order.");
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const sendEvent = (payload: unknown) => {
      res.write(`event: order_update\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    sendEvent(serializeOrder(initial));

    let lastStatus = initial.status;
    let lastEventCount = initial.events.length;

    const timer = setInterval(() => {
      void (async () => {
        try {
          const latest = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
              restaurant: { select: { id: true, name: true, city: true, cuisine: true } },
              items: true,
              events: { orderBy: { createdAt: "asc" } },
            },
          });
          if (!latest) {
            clearInterval(timer);
            res.end();
            return;
          }
          if (latest.status !== lastStatus || latest.events.length !== lastEventCount) {
            lastStatus = latest.status;
            lastEventCount = latest.events.length;
            sendEvent(serializeOrder(latest));
          }
          if (latest.status === "DELIVERED" || latest.status === "CANCELLED") {
            res.write(`event: done\ndata: ${JSON.stringify({ status: latest.status })}\n\n`);
            clearInterval(timer);
            res.end();
          }
        } catch {
          clearInterval(timer);
          res.end();
        }
      })();
    }, 3000);

    req.on("close", () => {
      clearInterval(timer);
    });
  } catch (err) {
    next(err);
  }
});

orderRouter.post("/:id/cancel", async (req, res, next) => {
  try {
    const body = z
      .object({
        reason: z.string().max(200).optional(),
      })
      .parse(req.body ?? {});

    const order = await cancelOrder(req.user!, {
      order_id: req.params.id,
      reason: body.reason,
    });
    res.json(order);
  } catch (err) {
    next(err);
  }
});
