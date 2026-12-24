import { Router } from "express";
import { createEvalUserAndToken, evalTokenSchema } from "../services/auth.service.js";

export const evalRouter = Router();

/**
 * MANDATORY Competition Endpoint: POST /api/eval/token
 * Creates a fresh isolated user with the requested profile and returns a Bearer JWT
 * that authenticates directly against both the Commerce API and /mcp endpoint.
 */
evalRouter.post("/token", async (req, res, next) => {
  try {
    const input = evalTokenSchema.parse(req.body ?? {});
    const result = await createEvalUserAndToken(input);
    res.status(201).json({
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
});
