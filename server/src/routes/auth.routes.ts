import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  loginSchema,
  loginUser,
  registerSchema,
  registerUser,
  serializeUser,
  updateProfileSchema,
  updateUserProfile,
} from "../services/auth.service.js";
import { prisma } from "../db/prisma.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await registerUser(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await loginUser(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const preferences = await prisma.userPreference.findUnique({
      where: { userId: req.user!.id },
    });
    res.json({
      user: serializeUser(req.user!),
      preferences,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.put("/profile", requireAuth, async (req, res, next) => {
  try {
    const input = updateProfileSchema.parse(req.body);
    // Explicitly uses authenticated user's id — ignores any userId sent in body
    const user = await updateUserProfile(req.user!.id, input);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});
