import { describe, expect, it } from "vitest";
import {
  buildFollowUp,
  buildSpokenReply,
  formatTextForSpeech,
  formatTrackOrderForSpeech,
  selectBestVoice,
} from "../src/lib/genieSpeech";
import { INDIAN_LANGUAGES } from "../src/i18n/languages";
import { translate } from "../src/i18n/translations";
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

  it("reads track_order in the exact concise ordered format with PLACED closing line", () => {
    const trace: ToolTrace = {
      tool: "track_order",
      args: {},
      result: {
        order_id: "ORD-99",
        status: "PLACED",
        restaurant: { name: "Spice Garden" },
        items: [{ name: "Hyderabadi Biryani", quantity: 2 }],
        total: 480,
        eta_minutes: 25,
        delivery_address: "42 Indiranagar, Bengaluru",
      },
    };

    const spoken = formatTrackOrderForSpeech([trace]);
    expect(spoken).toBe(
      "Here is the current status of your latest order. " +
        "Restaurant: Spice Garden. " +
        "Status: placed. " +
        "Item ordered: 2 Hyderabadi Biryani. " +
        "Total amount: 480 rupees. " +
        "Delivery time: about 25 minutes. " +
        "Delivering to: 42 Indiranagar, Bengaluru. " +
        "I will let you know once the restaurant accepts and starts preparing."
    );
    // buildSpokenReply uses the concise script instead of verbose markdown text
    expect(buildSpokenReply([trace], "Long verbose markdown reply with ORD-99 and extra timestamps")).toBe(spoken);
  });

  it("handles DELIVERED state with Delivered to phrasing", () => {
    const trace: ToolTrace = {
      tool: "track_order",
      args: {},
      result: {
        status: "DELIVERED",
        restaurant: { name: "Udupi Kitchen" },
        items: [{ name: "Masala Dosa", quantity: 1 }],
        total: 150,
        delivery_address: "MG Road",
      },
    };
    const spoken = formatTrackOrderForSpeech([trace])!;
    expect(spoken).toContain("Delivered to: MG Road.");
    expect(spoken).not.toContain("Delivery time:");
    expect(spoken).toContain("Enjoy your meal.");
  });

  it("supports all 9 strictly Indian languages with non-empty localized track_order speech", () => {
    expect(INDIAN_LANGUAGES.map((l) => l.code)).toEqual([
      "en-IN",
      "hi-IN",
      "ta-IN",
      "te-IN",
      "ml-IN",
      "kn-IN",
      "bn-IN",
      "mr-IN",
      "gu-IN",
    ]);

    const trace: ToolTrace = {
      tool: "track_order",
      args: {},
      result: {
        status: "PLACED",
        restaurant: { name: "Spice Garden" },
        items: [{ name: "Biryani", quantity: 1 }],
        total: 240,
        eta_minutes: 25,
        delivery_address: "MG Road",
      },
    };

    for (const lang of ["hi-IN", "ta-IN", "te-IN"] as const) {
      const spoken = formatTrackOrderForSpeech([trace], lang)!;
      expect(spoken).toContain(translate(lang, "trackIntro"));
      expect(spoken).toContain(translate(lang, "trackClosePlaced"));
      expect(spoken).not.toContain("Here is the current status of your latest order.");
    }
  });

  it("localizes follow-up questions in Tamil, Telugu, and Hindi", () => {
    const placeTrace: ToolTrace = { tool: "place_order", args: {}, result: { order_id: "ORD-1", status: "PLACED" } };
    expect(buildFollowUp([placeTrace], "Done", [], "ta-IN").displayQuestion).toBe(
      translate("ta-IN", "fuPlacedQuestion")
    );
    expect(buildFollowUp([placeTrace], "Done", [], "te-IN").displayQuestion).toBe(
      translate("te-IN", "fuPlacedQuestion")
    );
    expect(buildFollowUp([placeTrace], "Done", [], "hi-IN").displayQuestion).toBe(
      translate("hi-IN", "fuPlacedQuestion")
    );
  });

  it("NEVER falls back to an English voice when a regional Indian language is selected", () => {
    const englishOnlyVoices = [
      { name: "Google US English", lang: "en-US", localService: false },
      { name: "Microsoft Heera - English (India)", lang: "en-IN", localService: true },
    ] as SpeechSynthesisVoice[];

    expect(selectBestVoice(englishOnlyVoices, "ta-IN")).toBeNull();
    expect(selectBestVoice(englishOnlyVoices, "te-IN")).toBeNull();
    expect(selectBestVoice(englishOnlyVoices, "hi-IN")).toBeNull();
    expect(selectBestVoice(englishOnlyVoices, "en-IN")?.lang).toBe("en-IN");

    const withTamil = [
      ...englishOnlyVoices,
      { name: "Microsoft Valluvar - Tamil (India)", lang: "ta-IN", localService: true },
    ] as SpeechSynthesisVoice[];
    expect(selectBestVoice(withTamil, "ta-IN")?.lang).toBe("ta-IN");
  });
});
