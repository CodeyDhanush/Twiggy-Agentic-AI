import { env, isCaptchaConfigured } from "../config/env.js";
import { AppError } from "../db/errors.js";

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
  hostname?: string;
}

/**
 * Verifies a Cloudflare Turnstile CAPTCHA token server-side.
 * - When TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY are configured, verification
 *   is strictly enforced (fails closed on missing/invalid/expired tokens).
 * - When unconfigured (local dev before keys are added), it safely no-ops.
 */
export async function verifyCaptchaToken(
  token: string | undefined,
  remoteIp?: string
): Promise<void> {
  if (!isCaptchaConfigured()) {
    return;
  }

  const trimmed = token?.trim();
  if (!trimmed) {
    throw new AppError(
      400,
      "CAPTCHA_REQUIRED",
      "Please complete the CAPTCHA verification before continuing."
    );
  }

  const form = new URLSearchParams();
  form.set("secret", env.TURNSTILE_SECRET_KEY.trim());
  form.set("response", trimmed);
  if (remoteIp) form.set("remoteip", remoteIp);

  let data: TurnstileVerifyResponse;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    if (!res.ok) {
      throw new Error(`Turnstile HTTP ${res.status}`);
    }
    data = (await res.json()) as TurnstileVerifyResponse;
  } catch (err) {
    throw new AppError(
      502,
      "CAPTCHA_VERIFY_UNAVAILABLE",
      "Could not verify CAPTCHA right now. Please try again.",
      { reason: err instanceof Error ? err.message : "unknown" }
    );
  }

  if (!data.success) {
    throw new AppError(
      403,
      "CAPTCHA_INVALID",
      "CAPTCHA verification failed or expired. Please try again.",
      { errorCodes: data["error-codes"] ?? [] }
    );
  }
}
