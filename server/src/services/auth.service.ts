import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env, isGoogleOAuthConfigured } from "../config/env.js";
import { AppError } from "../db/errors.js";
import { prisma } from "../db/prisma.js";
import {
  dietToApiLabel,
  getCityCenter,
  normalizeAllergens,
  normalizeCity,
  normalizeDiet,
} from "../domain/normalizers.js";
import type { AuthenticatedUser } from "../middleware/auth.js";

export const registerSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(200),
  password: z.string().min(6).max(128),
  address: z.string().min(3).max(300).optional(),
  city: z.string().min(2).max(80).default("Bengaluru"),
  lat: z.number().finite().min(-90).max(90).optional(),
  lng: z.number().finite().min(-180).max(180).optional(),
  diet: z.string().default("veg"),
  allergens: z.array(z.string()).default([]),
  defaultBudget: z.number().int().min(50).max(50000).default(500),
  captchaToken: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  captchaToken: z.string().optional(),
});

export const googleAuthSchema = z.object({
  credential: z.string().min(20),
  city: z.string().min(2).max(80).optional(),
  diet: z.string().optional(),
  allergens: z.array(z.string()).optional(),
  defaultBudget: z.number().int().min(50).max(50000).optional(),
  captchaToken: z.string().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  address: z.string().min(3).max(300).optional(),
  city: z.string().min(2).max(80).optional(),
  lat: z.number().finite().min(-90).max(90).optional(),
  lng: z.number().finite().min(-180).max(180).optional(),
  diet: z.string().optional(),
  allergens: z.array(z.string()).optional(),
  defaultBudget: z.number().int().min(50).max(50000).optional(),
});

export const evalTokenSchema = z.object({
  diet: z.string().default("veg"),
  allergens: z.array(z.string()).default([]),
  city: z.string().default("Bengaluru"),
  budget: z.number().int().min(50).max(50000).default(500),
  address: z.string().optional(),
  lat: z.number().finite().min(-90).max(90).optional(),
  lng: z.number().finite().min(-180).max(180).optional(),
});

export function signUserJwt(user: { id: string; email: string; isEvalUser?: boolean }): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      isEvalUser: Boolean(user.isEvalUser),
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    }
  );
}

export function serializeUser(user: AuthenticatedUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isEvalUser: user.isEvalUser,
    address: user.address,
    city: user.city,
    lat: user.lat,
    lng: user.lng,
    diet: dietToApiLabel(user.diet),
    allergens: user.allergens,
    defaultBudget: user.defaultBudget,
  };
}

export async function registerUser(input: z.infer<typeof registerSchema>) {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "EMAIL_ALREADY_EXISTS", "An account with this email already exists.");
  }

  const city = normalizeCity(input.city);
  const center = getCityCenter(city);
  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash,
      city,
      address: input.address?.trim() || center.address,
      lat: input.lat ?? center.lat,
      lng: input.lng ?? center.lng,
      diet: normalizeDiet(input.diet),
      allergens: normalizeAllergens(input.allergens),
      defaultBudget: input.defaultBudget,
    },
    select: {
      id: true,
      email: true,
      name: true,
      isEvalUser: true,
      address: true,
      city: true,
      lat: true,
      lng: true,
      diet: true,
      allergens: true,
      defaultBudget: true,
    },
  });

  const token = signUserJwt(user);
  return { token, user: serializeUser(user) };
}

export async function loginUser(input: z.infer<typeof loginSchema>) {
  const email = input.email.trim().toLowerCase();
  const found = await prisma.user.findUnique({ where: { email } });
  if (!found) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const valid = await bcrypt.compare(input.password, found.passwordHash);
  if (!valid) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const user: AuthenticatedUser = {
    id: found.id,
    email: found.email,
    name: found.name,
    isEvalUser: found.isEvalUser,
    address: found.address,
    city: found.city,
    lat: found.lat,
    lng: found.lng,
    diet: found.diet,
    allergens: found.allergens,
    defaultBudget: found.defaultBudget,
  };

  const token = signUserJwt(user);
  return { token, user: serializeUser(user) };
}

export async function loginWithGoogle(input: z.infer<typeof googleAuthSchema>) {
  if (!isGoogleOAuthConfigured()) {
    throw new AppError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Google Sign-In is not configured on the server yet. Set GOOGLE_CLIENT_ID to enable it."
    );
  }

  const clientId = env.GOOGLE_CLIENT_ID.trim();
  const client = new OAuth2Client(clientId);

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: input.credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (err) {
    throw new AppError(
      401,
      "INVALID_GOOGLE_TOKEN",
      "Google authentication token could not be verified.",
      { reason: err instanceof Error ? err.message : "verification_failed" }
    );
  }

  if (!payload?.email || !payload.email_verified) {
    throw new AppError(
      403,
      "GOOGLE_EMAIL_UNVERIFIED",
      "Your Google account email must be verified to sign in."
    );
  }

  const email = payload.email.trim().toLowerCase();
  let user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      isEvalUser: true,
      address: true,
      city: true,
      lat: true,
      lng: true,
      diet: true,
      allergens: true,
      defaultBudget: true,
    },
  });

  if (!user) {
    const city = normalizeCity(input.city ?? "Bengaluru");
    const center = getCityCenter(city);
    // Random unguessable password hash so Google-only accounts cannot be password-logged-in
    const randomHash = await bcrypt.hash(crypto.randomBytes(32).toString("base64url"), 10);

    user = await prisma.user.create({
      data: {
        email,
        passwordHash: randomHash,
        name: payload.name?.trim() || email.split("@")[0],
        city,
        address: center.address,
        lat: center.lat,
        lng: center.lng,
        diet: normalizeDiet(input.diet ?? "veg"),
        allergens: normalizeAllergens(input.allergens ?? []),
        defaultBudget: input.defaultBudget ?? 500,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isEvalUser: true,
        address: true,
        city: true,
        lat: true,
        lng: true,
        diet: true,
        allergens: true,
        defaultBudget: true,
      },
    });
  }

  const token = signUserJwt(user);
  return { token, user: serializeUser(user) };
}

export async function updateUserProfile(
  userId: string,
  input: z.infer<typeof updateProfileSchema>
) {
  const data: Record<string, unknown> = {};
  if (input.name !== undefined) data.name = input.name.trim();
  if (input.address !== undefined) data.address = input.address.trim();
  if (input.city !== undefined) {
    const city = normalizeCity(input.city);
    const center = getCityCenter(city);
    data.city = city;
    if (input.lat === undefined) data.lat = center.lat;
    if (input.lng === undefined) data.lng = center.lng;
    if (input.address === undefined) data.address = center.address;
  }
  if (input.lat !== undefined) data.lat = input.lat;
  if (input.lng !== undefined) data.lng = input.lng;
  if (input.diet !== undefined) data.diet = normalizeDiet(input.diet);
  if (input.allergens !== undefined) data.allergens = normalizeAllergens(input.allergens);
  if (input.defaultBudget !== undefined) data.defaultBudget = input.defaultBudget;

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      isEvalUser: true,
      address: true,
      city: true,
      lat: true,
      lng: true,
      diet: true,
      allergens: true,
      defaultBudget: true,
    },
  });

  return serializeUser(updated);
}

export async function createEvalUserAndToken(input: z.infer<typeof evalTokenSchema>) {
  const city = normalizeCity(input.city);
  const center = getCityCenter(city);
  const suffix = crypto.randomBytes(6).toString("hex");
  const email = `eval-${suffix}@eval.twiggy.local`;
  const randomPassword = crypto.randomBytes(24).toString("base64url");
  const passwordHash = await bcrypt.hash(randomPassword, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: `Eval User ${suffix.slice(0, 6)}`,
      isEvalUser: true,
      city,
      address: input.address?.trim() || center.address,
      lat: input.lat ?? center.lat,
      lng: input.lng ?? center.lng,
      diet: normalizeDiet(input.diet),
      allergens: normalizeAllergens(input.allergens),
      defaultBudget: input.budget,
    },
    select: {
      id: true,
      email: true,
      name: true,
      isEvalUser: true,
      address: true,
      city: true,
      lat: true,
      lng: true,
      diet: true,
      allergens: true,
      defaultBudget: true,
    },
  });

  const token = signUserJwt(user);
  return { token, user: serializeUser(user) };
}
