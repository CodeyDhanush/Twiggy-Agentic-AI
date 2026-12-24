# Twiggy Genie — System Architecture

## High-Level Architecture

Twiggy Genie enforces a single source of truth across three components:

```mermaid
flowchart LR
  User["User / Web Browser"] --> Client["React + Vite + Tailwind UI"]
  ExtMCP["External MCP Clients (Inspector / Claude / Cursor)"] -->|"Bearer JWT + Streamable HTTP /mcp"| MCPServer["Twiggy MCP Server (@modelcontextprotocol/sdk)"]
  Client -->|"HTTPS + JWT"| API["Twiggy Commerce API (Express + TypeScript)"]
  API -->|"POST /api/chat (SSE)"| Genie["Genie AI Agent (Vercel AI SDK + Gemini)"]
  Genie -->|"Official MCP SDK Client (Bearer JWT)"| MCPServer
  MCPServer --> Services["Shared Commerce Business Services"]
  API --> Services
  Services --> Policy["Centralized Policy Engine"]
  Services --> Sanitizer["Prompt Injection Sanitizer"]
  Services --> DB[("PostgreSQL (Prisma ORM)")]
```

### Core Architectural Invariant
1. **No split ordering logic**: Both **Genie** (`POST /api/chat`) and **external MCP clients** (`POST /mcp`) invoke the **exact same 8 MCP tool handlers** in [tools.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/mcp/tools.ts), which delegate to shared Commerce services.
2. **Per-user stateless MCP isolation**: Every HTTP request to `/mcp` verifies the Bearer JWT independently and instantiates a fresh user-scoped `McpServer` + `StreamableHTTPServerTransport` (`sessionIdGenerator: undefined`), preventing cross-user session leakage.
3. **Never trust the LLM for security or identity**: Authenticated identity (`user.id`), diet, allergens, cart prices, totals, ETA, and cryptographic confirmation IDs are always computed/enforced server-side.

## Deterministic Distance & Delivery ETA Model

Implemented in [eta.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/domain/eta.ts):
1. `distanceKm`: Great-circle distance using the Haversine formula between restaurant `(lat, lng)` and user delivery `(lat, lng)` (defaults to city center if custom coordinates are omitted).
2. `travelMinutes = max(5, ceil(distanceKm * 4.5 + 3))` (~13.3 km/h urban Indian courier speed + 3 min pickup/handoff overhead).
3. `etaMinutes = max(prepMinutes in cart) + travelMinutes`.

## Server-Side Pricing Model

Implemented in [pricing.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/domain/pricing.ts):
- `subtotal`: Sum of authoritative `Dish.price * quantity` (integer INR rupees; client prices are never accepted).
- `deliveryFee`: `₹0` when `subtotal >= ₹500`, else `₹25` (≤3 km), `₹40` (≤7 km), or `₹55` (>7 km).
- `taxes`: `round(subtotal * 0.05)` (5% Indian restaurant GST).
- `total = subtotal + deliveryFee + taxes`.

## Centralized Policy Engine

Implemented in [policy.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/domain/policy.ts), invoked at search, menu, `add_to_cart`, `preview_order`, and transactionally inside `place_order`:
- **Restaurant availability**: Blocks `isOpen: false` (`RESTAURANT_CLOSED`).
- **Dish availability**: Blocks `isAvailable: false` (`DISH_UNAVAILABLE`).
- **Diet enforcement**:
  - `JAIN`: requires `vegType === VEG && jainFriendly === true`
  - `VEG`: requires `vegType === VEG`
  - `EGGETARIAN`: allows `VEG` or `EGG`
  - `NONVEG`: allows `VEG`, `EGG`, `NONVEG`
  - `UNKNOWN`: hard block (`UNKNOWN_DIET_METADATA`)
- **Allergen enforcement**:
  - Normalizes plural/synonym aliases (`peanuts` → `peanut`, `prawns` → `shellfish`, `milk` → `dairy`, etc.).
  - Infers implicit allergens from `vegType` and dish name as defense-in-depth.
  - Missing allergen metadata (`allergensKnown === false`) **fails closed** (`UNKNOWN_ALLERGEN_METADATA`) for allergic users and emits explicit safety warnings for everyone else.
- **High-value budget guardrail**: `total > ₹2,000` requires `confirm_high_value: true` on `place_order`.

## Transactional Order Confirmation

Implemented in [order.service.ts](file:///c:/Users/user/Documents/Twiggy%20Agent/server/src/services/order.service.ts):
- `preview_order` generates `cfm_<20 random bytes base64url>` stored in `OrderConfirmation` with `userId`, `restaurantId`, `cartVersion`, `total`, `highValueRequired`, `expiresAt`.
- `place_order` validates existence, ownership, expiration, consumed state, cart version, live policies, recalculated price, and high-value flag — then runs an **atomic conditional update** inside `prisma.$transaction`:
  ```sql
  UPDATE "OrderConfirmation"
  SET "consumedAt" = NOW()
  WHERE id = $1 AND "userId" = $2 AND "consumedAt" IS NULL
    AND "expiresAt" > NOW() AND "cartVersion" = $3
  ```
  If `count !== 1`, the transaction aborts. Under concurrent replay attacks (`Promise.all`), PostgreSQL row locking guarantees **at most one order** can ever be created.

## Database Schema (PostgreSQL / Prisma)

Migration SQL: [migration.sql](file:///c:/Users/user/Documents/Twiggy%20Agent/server/prisma/migrations/20261223000000_init/migration.sql)
Models: `User`, `Restaurant`, `Dish`, `Cart`, `CartItem`, `OrderConfirmation`, `Order`, `OrderItem`, `OrderStatusEvent`, `Conversation`, `Message`, `UserPreference`, `GroupCart`, `GroupCartItem`.

Key dataset integrity choices:
- Preserves exact string IDs `R001`–`R120` and `D0001`–`D3000` (required by competition grader).
- Never deduplicates dishes by `(restaurantId, name)` because the dataset has 739 duplicate dish names inside the same restaurant.
- Stores both raw `description` (for security audit) and `sanitizedDescription` + `hasInjectionFlag` (served to AI/UI).
- Stores explicit `allergensKnown` boolean alongside `allergens String[]` so unknown metadata is unambiguously represented.
