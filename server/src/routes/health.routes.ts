import { Router } from "express";
import { isGeminiConfigured } from "../config/env.js";
import { prisma } from "../db/prisma.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  let dbOk = false;
  let restaurants = 0;
  let dishes = 0;
  try {
    restaurants = await prisma.restaurant.count();
    dishes = await prisma.dish.count();
    dbOk = true;
  } catch {
    dbOk = false;
  }

  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? "ok" : "degraded",
    service: "twiggy-genie-api",
    database: dbOk ? "connected" : "disconnected",
    catalog: { restaurants, dishes },
    mcp_endpoint: "/mcp",
    agent_mode: isGeminiConfigured() ? "gemini" : "deterministic_fallback",
    timestamp: new Date().toISOString(),
  });
});
