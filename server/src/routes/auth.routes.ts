import { Router } from "express";
import { env, isCaptchaConfigured, isGoogleOAuthConfigured } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import {
  googleAuthSchema,
  loginSchema,
  loginUser,
  loginWithGoogle,
  registerSchema,
  registerUser,
  serializeUser,
  updateProfileSchema,
  updateUserProfile,
} from "../services/auth.service.js";
import { verifyCaptchaToken } from "../services/captcha.service.js";
import { prisma } from "../db/prisma.js";

export const authRouter = Router();

/**
 * Public client configuration for Google Sign-In & Cloudflare Turnstile CAPTCHA.
 * Exposes ONLY public site keys/client IDs — never secrets.
 */
authRouter.get("/config", (_req, res) => {
  res.json({
    googleEnabled: isGoogleOAuthConfigured(),
    googleClientId: isGoogleOAuthConfigured() ? env.GOOGLE_CLIENT_ID.trim() : null,
    captchaEnabled: isCaptchaConfigured(),
    turnstileSiteKey: isCaptchaConfigured() ? env.TURNSTILE_SITE_KEY.trim() : null,
  });
});

authRouter.post("/register", async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    await verifyCaptchaToken(input.captchaToken, req.ip);
    const result = await registerUser(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    await verifyCaptchaToken(input.captchaToken, req.ip);
    const result = await loginUser(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/google", async (req, res, next) => {
  try {
    const input = googleAuthSchema.parse(req.body);
    // Google OAuth itself verifies account ownership; still enforce CAPTCHA if caller sends one or enabled
    await verifyCaptchaToken(input.captchaToken, req.ip);
    const result = await loginWithGoogle(input);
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
