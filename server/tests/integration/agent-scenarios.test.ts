import http from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startEmbeddedPostgres, seedEmbeddedPostgres, type EmbeddedPgHandle } from "../../src/scripts/testDb.js";

describe("Genie Multi-Turn Conversation Scenarios (A–H)", () => {
  let pg: EmbeddedPgHandle;
  let server: http.Server;
  let baseUrl: string;
  let disconnectPrisma: () => Promise<void>;
  let token: string;
  let conversationId: string;

  beforeAll(async () => {
    pg = await startEmbeddedPostgres(5444);
    const appMod = await import("../../src/app.js");
    const prismaMod = await import("../../src/db/prisma.js");
    disconnectPrisma = prismaMod.disconnectPrisma;

    await seedEmbeddedPostgres(prismaMod.prisma);

    server = http.createServer(appMod.createApp());
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as { port: number }).port;
    baseUrl = `http://127.0.0.1:${port}`;

    const tokRes = await fetch(`${baseUrl}/api/eval/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ diet: "veg", allergens: ["peanut"], city: "Bengaluru", budget: 1000 }),
    });
    const tokJson = (await tokRes.json()) as { token: string };
    token = tokJson.token;
  });

  afterAll(async () => {
    server?.close();
    await disconnectPrisma?.();
    await pg?.stop();
  });

  async function chat(message: string, convId?: string) {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message, conversation_id: convId, stream: false }),
    });
    return res.json() as Promise<{
      conversationId: string;
      reply: string;
      toolCalls: Array<{ tool: string; isError: boolean; result: Record<string, unknown> }>;
      cart: { items: Array<{ dish_id: string; name: string; quantity: number; spice_level: number }>; total: number };
      preview?: { confirmation_id: string } | null;
      order?: { order_id: string; status: string } | null;
    }>;
  }

  it("Scenario G: asks ONE clarifying question for ambiguous 'Order something.'", async () => {
    const r = await chat("Order something.");
    expect(r.reply).toContain("?");
    expect(r.order).toBeNull();
  });

  it("Scenarios A→B→C→D→E→F→H end-to-end multi-turn ordering via real MCP tools", async () => {
    // Scenario A: Spicy vegetarian food under ₹300
    const a = await chat("Find spicy vegetarian food under ₹300.");
    conversationId = a.conversationId;
    expect(a.toolCalls.some((t) => t.tool === "search_restaurants" && !t.isError)).toBe(true);

    // Seed a spicy veg paneer dish from R001/available restaurant via cart API (as user picks dish)
    const addRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dish_id: "D0001", quantity: 1 }),
    });
    expect(addRes.status).toBe(200);

    // Scenario B: "Make it two."
    const b = await chat("Make it two.", conversationId);
    expect(b.toolCalls.some((t) => t.tool === "add_to_cart" && !t.isError)).toBe(true);
    expect(b.cart.items[0].quantity).toBe(2);

    // Scenario C: "Swap the paneer for something less spicy."
    const c = await chat("Swap the paneer for something less spicy.", conversationId);
    expect(c.toolCalls.some((t) => t.tool === "get_menu")).toBe(true);
    expect(c.cart.items.length).toBeGreaterThan(0);

    // Scenario D: "Show my cart."
    const d = await chat("Show my cart.", conversationId);
    expect(d.toolCalls.some((t) => t.tool === "view_cart")).toBe(true);
    expect(d.reply).toContain("Total");

    // Scenario E: "Place my order." -> calls preview_order, does NOT place yet
    const e = await chat("Place my order.", conversationId);
    expect(e.toolCalls.some((t) => t.tool === "preview_order" && !t.isError)).toBe(true);
    expect(e.preview?.confirmation_id).toMatch(/^cfm_/);
    expect(e.order).toBeNull();

    // Scenario F: "Yes." -> calls place_order using exact confirmation_id from preview_order
    const f = await chat("Yes.", conversationId);
    expect(f.toolCalls.some((t) => t.tool === "place_order" && !t.isError)).toBe(true);
    expect(f.order?.status).toBe("PLACED");

    // Scenario H: "Track my order."
    const h = await chat("Track my order.", conversationId);
    expect(h.toolCalls.some((t) => t.tool === "track_order" && !t.isError)).toBe(true);
    expect(h.reply).toContain(f.order!.order_id);
  });
});
