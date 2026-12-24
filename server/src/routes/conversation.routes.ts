import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  createConversation,
  deleteConversation,
  getConversationWithMessages,
  listConversations,
} from "../services/conversation.service.js";

export const conversationRouter = Router();

conversationRouter.use(requireAuth);

conversationRouter.get("/", async (req, res, next) => {
  try {
    const list = await listConversations(req.user!);
    res.json({ conversations: list });
  } catch (err) {
    next(err);
  }
});

conversationRouter.post("/", async (req, res, next) => {
  try {
    const body = z.object({ title: z.string().max(80).optional() }).parse(req.body ?? {});
    const created = await createConversation(req.user!, body.title);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

conversationRouter.get("/:id", async (req, res, next) => {
  try {
    const conv = await getConversationWithMessages(req.user!, req.params.id);
    res.json(conv);
  } catch (err) {
    next(err);
  }
});

conversationRouter.delete("/:id", async (req, res, next) => {
  try {
    const result = await deleteConversation(req.user!, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
