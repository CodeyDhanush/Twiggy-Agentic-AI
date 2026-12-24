# Twiggy Genie — Test Report

All tests executed locally on Windows (Node v26.14.0) against **real PostgreSQL (PGlite WASM with production Prisma migration SQL)**, **real Express HTTP**, and **real MCP Streamable HTTP (`POST /mcp`)**.

## Test Execution Summary

| Suite | Command | Passed / Total | Duration |
|---|---|---:|---:|
| Unit tests (normalizers, ETA, pricing, policy engine, sanitizer, dataset integrity) | `cd server && npm run test:unit` | `16 / 16` | ~62 ms |
| Commerce API + bcrypt auth + Real Streamable HTTP MCP (8 tools on R001/D0001) | `cd server && npx vitest run tests/integration/api-and-mcp.test.ts` | `3 / 3` | ~5.16 s |
| Multi-turn Genie conversation scenarios (A–H) | `cd server && npx vitest run tests/integration/agent-scenarios.test.ts` | `2 / 2` | ~5.62 s |
| Adversarial hidden-test simulation (all 15 mandatory cases) | `cd server && npm run test:adversarial` | `15 / 15` | ~11 s |
| 40-intent competition evaluation (`deterministic_fallback` mode) | `cd server && npm run eval` | `40 / 40` | ~22 s |
| Server TypeScript + Prisma build | `cd server && npm run build` | PASS (0 errors) | — |
| Client TypeScript + Vite production bundle | `cd client && npm run build` | PASS (`dist/assets/index-*.js` 271.65 kB) | 5.34 s |

## Discovered & Fixed Issues During Testing
1. **UTF-8 BOM in generated migration SQL**: PowerShell `Out-File -Encoding utf8` prepended a BOM (`\uFEFF`) to `migration.sql`. Stripped BOM so PostgreSQL executes the migration cleanly.
2. **TypeScript narrowing in `fallbackPlanner.ts` & `restaurant.routes.ts`**: Fixed `pendingPreview` type annotation and `String(req.params.id)`.
3. **Client Vite env types & `ProfilePage` diet union**: Added `client/src/vite-env.d.ts` and typed `setDiet` cast.
4. **Adversarial cleanup FK constraint**: PostgreSQL properly blocked deleting `D9991`/`D9992` referenced by `CartItem` (`RESTRICT`). Updated teardown to delete test `CartItem` rows first.
5. **Eval #5 (`"order 10 paneer biryanis for the office"`, Pune)**: Dataset has 0 `"paneer biryani"` dishes in Pune (54 veg `"paneer"` dishes). Added progressive keyword fallback so Genie selects a safe veg paneer substitute and triggers the mandatory `> ₹2,000` confirmation prompt.
6. **Peer dependency mismatch for `pglite-socket`**: Upgraded `@electric-sql/pglite` from `0.2.17` to `0.6.3` in devDependencies to align with `@electric-sql/pglite-socket@0.3.4`.

## Pending External Verification
- Live Google Gemini run (`GEMINI_API_KEY=... npm run eval`)
- Deployed HTTPS endpoints on Vercel, Render, and Neon/Supabase PostgreSQL
- External MCP Inspector / Claude Desktop / Cursor connection test against deployed HTTPS `/mcp` URL
