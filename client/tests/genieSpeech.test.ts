import { describe, expect, it } from "vitest";
import { buildFollowUp, formatTextForSpeech } from "../src/lib/genieSpeech";
import type { ToolTrace } from "../src/types";

describe("genieSpeech — natural voice replies & proactive follow-up questions", () => {
  it("strips markdown, raw dish/restaurant IDs, and expands ₹ and mins naturally", () => {
    const raw =
      "I added **Veg Hyderabadi Biryani** (`D0001`) from Spice Garden (R001) — ₹240, ETA ~25 mins! Code: cfm_abc123XYZ.";
    const spoken = formatTextForSpeech(raw);
    expect(spoken).not.toContain("**");
    expect(spoken).not.toContain("D0001");
    expect(spoken).not.toContain("R001");
    expect(spoken).not.toContain("cfm_");
    expect(spoken).toContain("240 rupees");
    expect(spoken).toContain("about 25 minutes");
  });

  it("asks to track or cancel after place_order", () => {
    const trace: ToolTrace = { tool: "place_order", args: {}, result: { order_id: "ORD-1", status: "PLACED" } };
    const fu = buildFollowUp([trace], "Your order ORD-1 has been placed.", []);
    expect(fu.displayQuestion).toMatch(/track your order or cancel/i);
    expect(fu.actions.map((a) => a.label)).toContain("Track my order");
    expect(fu.actions.map((a) => a.label)).toContain("Cancel my order");
  });

  it("asks to confirm or make changes after preview_order", () => {
    const trace: ToolTrace = { tool: "preview_order", args: {}, result: { confirmation_id: "cfm_123" } };
    const fu = buildFollowUp([trace], "Here is your order preview for ₹320.", []);
    expect(fu.displayQuestion).toMatch(/confirm and place this order/i);
    expect(fu.actions.some((a) => /place order/i.test(a.label))).toBe(true);
  });

  it("asks whether to cancel or keep tracking for PLACED/ACCEPTED/PREPARING orders in track_order", () => {
    const trace: ToolTrace = { tool: "track_order", args: {}, result: { status: "PLACED" } };
    const fu = buildFollowUp([trace], "Your order is placed.", []);
    expect(fu.displayQuestion).toMatch(/cancel this order/i);
    expect(fu.displayQuestion).toMatch(/5%/);
    expect(fu.actions.map((a) => a.label)).toContain("Cancel my order");

    const prepTrace: ToolTrace = { tool: "track_order", args: {}, result: { status: "PREPARING" } };
    const prepFu = buildFollowUp([prepTrace], "Your order is being prepared.", []);
    expect(prepFu.displayQuestion).toMatch(/40%/);
    expect(prepFu.actions.map((a) => a.label)).toContain("Cancel my order");
  });

  it("does NOT duplicate a follow-up question when Genie already ended with a question", () => {
    const trace: ToolTrace = { tool: "preview_order", args: {}, result: {} };
    const fu = buildFollowUp([trace], "Your total is ₹240. Would you like me to place this order?", []);
    expect(fu.displayQuestion).toBeNull();
    expect(fu.spokenQuestion).toBeNull();
    // Still offers tappable quick-reply buttons!
    expect(fu.actions.length).toBeGreaterThan(0);
  });
});
