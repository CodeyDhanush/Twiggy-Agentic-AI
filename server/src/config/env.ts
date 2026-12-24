import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MCP_PORT: z.coerce.number().int().positive().default(4001),
  DATABASE_URL: z.string().default("postgresql://postgres:postgres@localhost:5432/twiggy_genie"),
  JWT_SECRET: z.string().min(16).default("twiggy-genie-dev-jwt-secret-change-in-production"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  GEMINI_API_KEY: z.string().optional().default(""),
  GEMINI_MODEL: z.string().default("gemini-3.5-flash-lite"),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"),
  MCP_PUBLIC_URL: z.string().default(""),
  CONFIRMATION_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  ORDER_SIMULATOR_INTERVAL_MS: z.coerce.number().int().nonnegative().default(15000),
  ORDER_STAGE_ADVANCE_SECONDS: z.coerce.number().int().positive().default(20),
  DATASET_DIR: z.string().default("../twiggy_genie_v1"),
  USE_IN_MEMORY_DB: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  TURNSTILE_SITE_KEY: z.string().optional().default(""),
  TURNSTILE_SECRET_KEY: z.string().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

export function isGeminiConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 10);
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_ID.trim().length > 10);
}

export function isCaptchaConfigured(): boolean {
  return Boolean(
    env.TURNSTILE_SECRET_KEY &&
      env.TURNSTILE_SECRET_KEY.trim().length > 10 &&
      env.TURNSTILE_SITE_KEY &&
      env.TURNSTILE_SITE_KEY.trim().length > 5
  );
}
