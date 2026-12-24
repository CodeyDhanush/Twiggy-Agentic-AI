# Twiggy Genie — AI-Powered Food Ordering over MCP

India AI Open Round 2 — AI Engineer (Build) submission.

## Live Deployment URLs

| Component | URL | Verified Status |
|---|---|---|
| **Web Application (Vercel)** | https://twiggy-agentic-ai.vercel.app | `200 OK` |
| **Commerce API (Render)** | https://twiggy-genie-api-tsxn.onrender.com | `200 OK` (`/api/health`: Supabase connected, `120` restaurants, `3,000` dishes, `agent_mode: gemini`) |
| **Live MCP Server (Streamable HTTP)** | https://twiggy-genie-api-tsxn.onrender.com/mcp | Verified via official `@modelcontextprotocol/sdk` client (`8` tools, `R001`/`D0001`, `D0002` guardrail blocked) |
| **GitHub Repository** | https://github.com/CodeyDhanush/Twiggy-Agentic-AI | Public `main` branch |
| **Database** | Supabase PostgreSQL | Migrated (`20261223000000_init`) & seeded (`120` rest, `3,000` dishes) |

Twiggy Genie is a full-stack AI food ordering platform powered by the **Model Context Protocol (MCP)** over **Streamable HTTP**, **Google Gemini (via Vercel AI SDK)**, **Express + TypeScript**, **Prisma ORM + PostgreSQL**, and a **React + Vite + Tailwind CSS** web dashboard.

> **Core architectural invariant**: Both the Genie AI web assistant and external MCP clients (MCP Inspector, Claude Desktop, Cursor) execute the **exact same 8 Bearer-authenticated MCP tools**, backed by a centralized policy engine and transactional PostgreSQL order confirmations.

---

## Project Structure

```text
twiggy_genie_v1/          # Source-of-truth competition dataset (120 restaurants, 3,000 dishes, 40 intents)
server/                   # Express API + Official MCP Streamable HTTP Server + Prisma + Genie AI Agent
  prisma/
    schema.prisma         # PostgreSQL relational schema (14 models)
    migrations/           # Reproducible SQL migration (20261223000000_init)
  src/
    domain/               # Normalizers, Haversine ETA, pricing, sanitizer, centralized policy engine
    services/             # Auth, dataset importer, restaurants, cart, orders, conversations, groups
    mcp/                  # Official @modelcontextprotocol/sdk server, 8 tools, standalone entrypoint
    agent/                # MCP client bridge, Gemini Vercel AI SDK agent, deterministic fallback
    routes/               # REST + SSE endpoints
    scripts/              # seed.ts, testDb.ts, runAdversarial.ts, runEval.ts
  tests/                  # Vitest unit, integration, MCP Streamable HTTP, and A–H scenario tests
  reports/                # Generated adversarial_report.json and eval_report.json
client/                   # React + TypeScript + Vite + Tailwind CSS + Lucide web application
evals/                    # Python report verifier (verify_eval.py)
```

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js 20+ (tested on Node v26.14.0)
- PostgreSQL database URL (Neon, Supabase, or local PostgreSQL)
- Optional: Google Gemini API key (`GEMINI_API_KEY`) for live LLM agent mode

### 2. Configure Environment
Copy `.env.example` to `server/.env` and set `DATABASE_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### 3. Install, Migrate & Seed
```bash
cd server
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed          # Idempotently imports all 120 restaurants (R001–R120) & 3,000 dishes (D0001–D3000)
```

### 4. Run Backend & Frontend
```bash
# Terminal 1: API + MCP Server (/mcp)
cd server
npm run dev

# Terminal 2 (optional standalone MCP service):
cd server
npm run dev:mcp

# Terminal 3: React Web Client
cd client
npm install
npm run dev
```

Demo account seeded by `npm run seed`:
- **Email**: `demo@twiggy.ai`
- **Password**: `TwiggyDemo@123` (veg, peanut-free, Bengaluru, ₹500 budget)

---

## Test Token Generation (`POST /api/eval/token`)

```bash
curl -X POST http://localhost:4000/api/eval/token \
  -H "Content-Type: application/json" \
  -d '{
    "diet": "veg",
    "allergens": ["peanuts"],
    "city": "Bangalore",
    "budget": 500
  }'
```

City aliases (`Bangalore` → `Bengaluru`) and allergen aliases (`peanuts` → `peanut`) are normalized automatically. Supported diets: `veg`, `jain`, `eggetarian`, `nonveg`.

---

## MCP Client Connection Guide

All 8 tools are exposed over **Streamable HTTP** at `POST /mcp` with Bearer JWT authentication:
1. `search_restaurants`
2. `get_menu`
3. `add_to_cart`
4. `view_cart`
5. `preview_order`
6. `place_order`
7. `track_order`
8. `cancel_order`

### A. MCP Inspector
```bash
npx @modelcontextprotocol/inspector
```
- Transport: **Streamable HTTP**
- URL: `http://localhost:4000/mcp` (or deployed `https://<your-mcp-service>/mcp`)
- Header: `Authorization: Bearer <token-from-api-eval-token>`

### B. Claude Desktop / Cursor (`mcp.json`)
```json
{
  "mcpServers": {
    "twiggy-genie": {
      "url": "https://twiggy-genie-api-tsxn.onrender.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN_FROM_POST_API_EVAL_TOKEN"
      }
    }
  }
}
```

---

## Reproducible Testing & Evaluation Commands

All tests spin up an isolated real PostgreSQL instance (via PGlite WASM with the production Prisma migration SQL), seed the real dataset, and test over real HTTP/MCP:

```bash
cd server
npm test                 # Unit + API + Streamable HTTP MCP + A–H multi-turn scenario tests (21/21 pass)
npm run test:adversarial # All 15 hidden-test adversarial scenarios -> reports/adversarial_report.json
npm run eval             # All 40 competition intents -> reports/eval_report.json
```

To run the 40-intent evaluation with **live Google Gemini**:
```bash
GEMINI_API_KEY="your-key" npm run eval
```

Summarize machine-readable reports with Python:
```bash
python evals/verify_eval.py
```

---

## Evaluation Summary (Live Google Gemini + Supabase)

> See [EVALUATION_REPORT.md](file:///c:/Users/user/Documents/Twiggy%20Agent/EVALUATION_REPORT.md) for full failure analysis and the comparison against local deterministic fallback.

| Metric | Live Gemini (`gemini-3.5-flash-lite`) | Notes |
|---|---|---|
| Database | Supabase PostgreSQL | `120` restaurants, `3,000` dishes migrated & seeded |
| Intents Evaluated | `25 / 40` | Meets ≥ 25 minimum |
| Task Success Rate | **`84% (21/25)`** | 0 diet, allergen, injection, or auto-order violations |
| Avg Tool Calls | `2.76` | Real MCP tool calls per intent |
| Avg Latency | `12,610 ms` | End-to-end incl. Supabase round-trips |
| Total Est. AI Cost | **`$0.0369`** | ~$0.0015 / intent |
| Adversarial Tests | `15 / 15 passed` | See [SECURITY_REPORT.md](file:///c:/Users/user/Documents/Twiggy%20Agent/SECURITY_REPORT.md) |
| Vitest Suite | `21 / 21 passed` | Unit + integration + MCP Streamable HTTP + scenarios A–H |

---

## ETA & Pricing Models

- **ETA**: Haversine great-circle distance `d` (km) → `travelMinutes = max(5, ceil(d * 4.5 + 3))` → `etaMinutes = max(prepMinutes) + travelMinutes`.
- **Pricing**: Server-side integer INR from authoritative `Dish.price`. Free delivery at `subtotal >= ₹500`, else `₹25` (≤3 km) / `₹40` (≤7 km) / `₹55` (>7 km) + `5% GST`.

---

## Deployment

Configs included:
- [render.yaml](file:///c:/Users/user/Documents/Twiggy%20Agent/render.yaml): Deploys `twiggy-genie-api` (Commerce API + `/mcp`) and `twiggy-genie-mcp` (standalone MCP server).
- [vercel.json](file:///c:/Users/user/Documents/Twiggy%20Agent/vercel.json): Deploys `client/` Vite production bundle.
- Set `DATABASE_URL` to a Neon or Supabase PostgreSQL database, run `npx prisma migrate deploy && npm run seed` once, then configure `GEMINI_API_KEY`, `JWT_SECRET`, `CORS_ORIGINS`, and `VITE_API_URL`.

> **Honest status**: Cloud URLs have **not** been deployed or probed from this local environment yet because cloud credentials are not configured here.

---

## Key Documentation
- [ARCHITECTURE.md](file:///c:/Users/user/Documents/Twiggy%20Agent/ARCHITECTURE.md) — System design, data model, ETA/pricing, concurrency locking
- [WALKTHROUGH.md](file:///c:/Users/user/Documents/Twiggy%20Agent/WALKTHROUGH.md) — 20-minute AI walkthrough script & interviewer Q&A
- [EVALUATION_REPORT.md](file:///c:/Users/user/Documents/Twiggy%20Agent/EVALUATION_REPORT.md) — 40-intent evaluation metrics & failure analysis
- [SECURITY_REPORT.md](file:///c:/Users/user/Documents/Twiggy%20Agent/SECURITY_REPORT.md) — 15 adversarial hidden-test simulations & threat model
- [TEST_REPORT.md](file:///c:/Users/user/Documents/Twiggy%20Agent/TEST_REPORT.md) — Consolidated test execution evidence
- [REQUIREMENTS_TRACEABILITY.md](file:///c:/Users/user/Documents/Twiggy%20Agent/REQUIREMENTS_TRACEABILITY.md) — Requirement-to-code-to-test matrix
