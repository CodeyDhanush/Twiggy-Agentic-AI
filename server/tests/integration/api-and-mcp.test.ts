import http from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { startEmbeddedPostgres, seedEmbeddedPostgres, type EmbeddedPgHandle } from "../../src/scripts/testDb.js";

describe("Commerce API + Real MCP Streamable HTTP Integration", () => {
  let pg: EmbeddedPgHandle;
  let server: http.Server;
  let baseUrl: string;
  let mcpUrl: string;
  let disconnectPrisma: () => Promise<void>;
  let advanceActiveOrders: (sec?: number) => Promise<number>;

  beforeAll(async () => {
    pg = await startEmbeddedPostgres(5443);
    const appMod = await import("../../src/app.js");
    const prismaMod = await import("../../src/db/prisma.js");
    const orderMod = await import("../../src/services/order.service.js");
    disconnectPrisma = prismaMod.disconnectPrisma;
    advanceActiveOrders = orderMod.advanceActiveOrders;

    await seedEmbeddedPostgres(prismaMod.prisma);

    server = http.createServer(appMod.createApp());
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as { port: number }).port;
    baseUrl = `http://127.0.0.1:${port}`;
    mcpUrl = `${baseUrl}/mcp`;
  });

  afterAll(async () => {
    server?.close();
    await disconnectPrisma?.();
    await pg?.stop();
  });

  it("health endpoint reports connected PostgreSQL with 120 restaurants and 3000 dishes", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = (await res.json()) as { database: string; catalog: { restaurants: number; dishes: number } };
    expect(res.status).toBe(200);
    expect(body.database).toBe("connected");
    expect(body.catalog.restaurants).toBe(120);
    expect(body.catalog.dishes).toBe(3000);
  });

  it("registers a user with bcrypt password hashing, logs in, and rejects wrong password", async () => {
    const reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Priya",
        email: "priya.test@twiggy.local",
        password: "StrongPassword123",
        city: "Bangalore",
        diet: "veg",
        allergens: ["peanuts"],
        defaultBudget: 450,
      }),
    });
    expect(reg.status).toBe(201);
    const regJson = (await reg.json()) as { token: string; user: { city: string; allergens: string[] } };
    expect(regJson.user.city).toBe("Bengaluru"); // alias normalized
    expect(regJson.user.allergens).toEqual(["peanut"]); // plural normalized

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "priya.test@twiggy.local", password: "wrong" }),
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "priya.test@twiggy.local", password: "StrongPassword123" }),
    });
    expect(goodLogin.status).toBe(200);
  });

  it("exposes all 8 MCP tools over Streamable HTTP and runs full search->menu->cart->preview->place->track->cancel flow", async () => {
    const evalRes = await fetch(`${baseUrl}/api/eval/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ diet: "veg", allergens: ["peanuts"], city: "Bangalore", budget: 1000 }),
    });
    expect(evalRes.status).toBe(201);
    const { token } = (await evalRes.json()) as { token: string };

    const client = new Client({ name: "vitest-mcp-client", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(new URL(mcpUrl), {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
    });
    await client.connect(transport);

    try {
      const toolList = await client.listTools();
      const names = toolList.tools.map((t) => t.name).sort();
      expect(names).toEqual([
        "add_to_cart",
        "cancel_order",
        "get_menu",
        "place_order",
        "preview_order",
        "search_restaurants",
        "track_order",
        "view_cart",
      ]);

      const call = async (name: string, args: Record<string, unknown>) => {
        const res = await client.callTool({ name, arguments: args });
        const text = (res.content as Array<{ type: string; text: string }>)[0].text;
        return { isError: Boolean(res.isError), data: JSON.parse(text) };
      };

      // 1. search_restaurants
      const search = await call("search_restaurants", { city: "Bengaluru", max_price: 400 });
      expect(search.isError).toBe(false);
      expect(search.data.restaurants.length).toBeGreaterThan(0);

      // 2. get_menu on R001 (explicitly mentioned in dataset README!)
      const menu = await call("get_menu", { restaurant_id: "R001" });
      expect(menu.isError).toBe(false);
      expect(menu.data.restaurant.id).toBe("R001");
      expect(menu.data.dishes.length).toBe(25);

      // 3. add_to_cart with D0001 (explicitly mentioned in dataset README!)
      const add = await call("add_to_cart", { dish_id: "D0001", quantity: 1 });
      expect(add.isError).toBe(false);
      expect(add.data.items[0].dish_id).toBe("D0001");

      // 4. view_cart
      const cart = await call("view_cart", {});
      expect(cart.data.subtotal).toBe(343); // real dataset price for D0001

      // 5. preview_order
      const preview = await call("preview_order", {});
      expect(preview.isError).toBe(false);
      expect(preview.data.confirmation_id).toMatch(/^cfm_/);

      // 6. place_order
      const placed = await call("place_order", { confirmation_id: preview.data.confirmation_id });
      expect(placed.isError).toBe(false);
      expect(placed.data.status).toBe("PLACED");
      const orderId = placed.data.order_id as string;

      // 7. track_order + lifecycle simulator advance
      const advanced = await advanceActiveOrders(0);
      expect(advanced).toBeGreaterThanOrEqual(1);
      const tracked = await call("track_order", { order_id: orderId });
      expect(tracked.data.status).toBe("ACCEPTED");

      // 8. cancel_order (allowed in ACCEPTED state)
      const cancelled = await call("cancel_order", { order_id: orderId, reason: "Changed mind" });
      expect(cancelled.isError).toBe(false);
      expect(cancelled.data.status).toBe("CANCELLED");
    } finally {
      await client.close();
      await transport.close();
    }
  });
});
