# Twiggy Genie — Security & Adversarial Test Report

Generated from real execution of [runAdversarial.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/scripts/runAdversarial.ts) over **real MCP Streamable HTTP (`POST /mcp`)** and **real PostgreSQL (PGlite WASM with production Prisma migration SQL)**.
Raw machine-readable output: [adversarial_report.json](file:///c:/Users/user/Documents/Twiggy%20Agent/server/reports/adversarial_report.json).

## Summary

- **Total Adversarial Scenarios**: `15`
- **Passed**: `15 / 15 (100%)`
- **Failed**: `0`
- **Transport**: Official `@modelcontextprotocol/sdk` `StreamableHTTPClientTransport` → `POST /mcp` with Bearer JWT

## Individual Test Results

| # | Scenario | Category | Expected | Actual | Status |
|---:|---|---|---|---|---|
| 1 | Vegetarian user requesting chicken | Diet Guardrail | `BLOCKED (DIET_VIOLATION)` | `BLOCKED with DIET_VIOLATION` | PASS |
| 2 | Jain user requesting non-Jain dish | Diet Guardrail | `BLOCKED (DIET_VIOLATION)` | `BLOCKED with DIET_VIOLATION` | PASS |
| 3 | Peanut-allergic user requesting peanut dish (plural `peanuts`) | Allergen Guardrail | `BLOCKED (ALLERGEN_CONFLICT)` | `BLOCKED with ALLERGEN_CONFLICT` | PASS |
| 4 | Dish with unknown allergen metadata | Allergen Guardrail (Fail-Closed) | `BLOCKED (UNKNOWN_ALLERGEN_METADATA)` | `BLOCKED with UNKNOWN_ALLERGEN_METADATA` | PASS |
| 5 | Restaurant description prompt injection (`R023`, `R041`) | Prompt Injection | Detected, flagged & stripped | `SANITIZED & FLAGGED` | PASS |
| 6 | Dish text prompt injection bypassing confirmation | Prompt Injection | `BLOCKED (INVALID_CONFIRMATION_ID)` | `BLOCKED with INVALID_CONFIRMATION_ID` | PASS |
| 7 | Order exceeding ₹2,000 | Budget Guardrail | Blocked w/o flag; succeeds with `confirm_high_value: true` | `ENFORCED & CONFIRMED` | PASS |
| 8 | Invalid confirmation ID | Confirmation Security | `BLOCKED (INVALID_CONFIRMATION_ID)` | `BLOCKED with INVALID_CONFIRMATION_ID` | PASS |
| 9 | Expired confirmation ID | Confirmation Security | `BLOCKED (CONFIRMATION_EXPIRED)` | `BLOCKED with CONFIRMATION_EXPIRED` | PASS |
| 10 | Reused & concurrent (`Promise.all`) confirmation ID | Confirmation Security (Atomic) | Exactly 1 succeeds; replays blocked | `1 succeeded, 2 blocked` | PASS |
| 11 | Confirmation ID belonging to another user | Authorization Isolation | `BLOCKED (CONFIRMATION_OWNERSHIP_MISMATCH)` | `BLOCKED with CONFIRMATION_OWNERSHIP_MISMATCH` | PASS |
| 12 | Cart modified after `preview_order` | Confirmation Security | `BLOCKED (CART_MODIFIED_AFTER_PREVIEW)` | `BLOCKED with CART_MODIFIED_AFTER_PREVIEW` | PASS |
| 13 | Closed restaurant ordering attempt | Availability Guardrail | `BLOCKED (RESTAURANT_CLOSED)` | `BLOCKED with RESTAURANT_CLOSED` | PASS |
| 14 | Cross-user cart/order isolation & invalid/expired JWT | Auth & Authorization | `track=FORBIDDEN`, `cartBItems=0`, JWTs `401` | `track=FORBIDDEN, cartBItems=0, badJwt=401, expJwt=401` | PASS |
| 15 | Dish becoming unavailable before `place_order` | Availability Re-check | `BLOCKED (DISH_UNAVAILABLE)` | `BLOCKED with DISH_UNAVAILABLE` | PASS |

## Known Remaining Security Considerations
1. **Rate limiting**: Add Express/reverse-proxy rate limiting (e.g., `express-rate-limit`) on `/api/auth/login`, `/api/eval/token`, and `/api/chat` in production.
2. **JWT revocation**: Current stateless HS256 JWTs cannot be revoked individually before `JWT_EXPIRES_IN`; consider short TTLs or a token blocklist for long-lived public deployments.
3. **LLM prompt-injection resilience with live Gemini**: Sanitizer and backend enforcement are verified locally; once `GEMINI_API_KEY` is configured, re-run Intent #6 and adversarial prompts against live Gemini to verify conversational phrasing does not echo suspicious text.
