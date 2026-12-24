import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../db/errors.js";
import { prisma } from "../db/prisma.js";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  isEvalUser: boolean;
  address: string;
  city: string;
  lat: number;
  lng: number;
  diet: "VEG" | "JAIN" | "EGGETARIAN" | "NONVEG";
  allergens: string[];
  defaultBudget: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      bearerToken?: string;
    }
  }
}

export interface JwtPayload {
  sub: string;
  email: string;
  isEvalUser?: boolean;
  iat?: number;
  exp?: number;
}

export function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") return null;
  return parts[1] || null;
}

export async function verifyTokenAndLoadUser(token: string): Promise<AuthenticatedUser> {
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
    }) as JwtPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "TOKEN_EXPIRED", "Authentication token has expired.");
    }
    throw new AppError(401, "INVALID_TOKEN", "Invalid authentication token.");
  }

  if (!payload?.sub || typeof payload.sub !== "string") {
    throw new AppError(401, "INVALID_TOKEN", "Authentication token missing subject.");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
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
    throw new AppError(401, "USER_NOT_FOUND", "Authenticated user account no longer exists.");
  }

  return user;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      throw new AppError(401, "UNAUTHORIZED", "Missing Bearer authentication token.");
    }
    const user = await verifyTokenAndLoadUser(token);
    // Authenticated identity ALWAYS comes from JWT — never from body/query/params!
    req.user = user;
    req.bearerToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (token) {
      req.user = await verifyTokenAndLoadUser(token);
      req.bearerToken = token;
    }
    next();
  } catch {
    // Public endpoint falls back gracefully when optional token is absent/invalid
    next();
  }
}
