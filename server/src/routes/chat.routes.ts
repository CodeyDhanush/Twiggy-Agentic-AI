import { Router } from "express";
import { z } from "zod";
import { runGenieTurn } from "../agent/genie.js";
import { requireAuth } from "../middleware/auth.js";

export const chatRouter = Router();

chatRouter.use(requireAuth);

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  conversation_id: z.string().optional(),
  language: z.string().max(16).optional(),
  stream: z.boolean().optional().default(true),
});

chatRouter.post("/", async (req, res, next) => {
  try {
    const body = chatSchema.parse(req.body);

    if (!body.stream) {
      const result = await runGenieTurn({
        user: req.user!,
        bearerToken: req.bearerToken!,
        message: body.message,
        conversationId: body.conversation_id,
        language: body.language,
      });
      res.json(result);
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const writeEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      await runGenieTurn({
        user: req.user!,
        bearerToken: req.bearerToken!,
        message: body.message,
        conversationId: body.conversation_id,
        language: body.language,
        onEvent: (ev) => {
          writeEvent(ev.type, ev.data);
        },
      });
    } catch (err) {
      writeEvent("error", {
        message: err instanceof Error ? err.message : "Agent execution error",
      });
    } finally {
      res.end();
    }
  } catch (err) {
    next(err);
  }
});
