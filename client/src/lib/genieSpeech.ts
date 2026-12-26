import type { ToolTrace } from "../types";
import type { InlineDishRec } from "./extractMessageDishes";
import type { VoiceLanguage } from "./voiceSession";

export interface FollowUpAction {
  label: string;
  prompt: string;
}

export interface FollowUpSuggestion {
  /** Concise human question to display & speak aloud (null when Genie already asked one). */
  displayQuestion: string | null;
  /** Question appended to spoken TTS only if Genie's reply didn't already end with a question. */
  spokenQuestion: string | null;
  /** One-tap quick reply chips rendered below the latest assistant message. */
  actions: FollowUpAction[];
}

/**
 * Cleans markdown and internal IDs so browser TTS reads Genie replies naturally like a human.
 */
export function formatTextForSpeech(raw: string): string {
  if (!raw) return "";
  let s = raw;

  // Remove confirmation IDs and raw dish/restaurant codes that sound robotic aloud.
  s = s.replace(/\bcfm_[A-Za-z0-9_-]+\b/g, "your confirmation code");
  s = s.replace(/\s*\(\s*(?:D\d{3,5}|R\d{2,4})\s*\)/gi, "");
  s = s.replace(/`(?:D\d{3,5}|R\d{2,4})`/gi, "");
  s = s.replace(/\b(?:D\d{4}|R\d{3})\b/g, "");

  // Convert currency & common food-delivery shorthand into natural spoken English.
  s = s.replace(/₹\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g, "$1 rupees");
  s = s.replace(/~\s*(\d+)\s*mins?\b/gi, "about $1 minutes");
  s = s.replace(/\b(\d+)\s*mins?\b/gi, "$1 minutes");
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*km\b/gi, "$1 kilometers");
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*\/\s*5\b/g, "$1 out of 5");
  s = s.replace(/×/g, " times ");
  s = s.replace(/&/g, " and ");

  // Strip markdown formatting, code fences, bullet markers, and decorative symbols.
  s = s.replace(/```[\s\S]*?```/g, " ");
  s = s.replace(/`([^`]+)`/g, "$1");
  s = s.replace(/\*\*([^*]+)\*\*/g, "$1");
  s = s.replace(/\*([^*]+)\*/g, "$1");
  s = s.replace(/#{1,6}\s*/g, "");
  s = s.replace(/^\s*[-*•]\s+/gm, ". ");
  s = s.replace(/\n{2,}/g, ". ");
  s = s.replace(/\n/g, ". ");
  s = s.replace(/[→←✓✔⚠️✨🍽️🔥🌿🥗🛒]/g, "");

  // Collapse repeated punctuation/spaces.
  s = s.replace(/\(\s*\)/g, "");
  s = s.replace(/\.{2,}/g, ".");
  s = s.replace(/\s*\.\s*\./g, ".");
  s = s.replace(/\s+,/g, ",");
  s = s.replace(/\s{2,}/g, " ").trim();

  // Keep long multi-dish walls comfortable to listen to without rambling forever.
  if (s.length > 520) {
    const cut = s.lastIndexOf(".", 520);
    s = (cut > 200 ? s.slice(0, cut + 1) : s.slice(0, 520)).trim();
  }

  return s;
}

interface TrackOrderLike {
  status?: string;
  restaurant?: { name?: string; id?: string } | null;
  items?: Array<{ name?: string; quantity?: number }>;
  total?: number;
  eta_minutes?: number;
  delivery_address?: string;
  refund_amount?: number | null;
  cancellation_fee?: number | null;
  latest_order?: TrackOrderLike;
  orders?: TrackOrderLike[];
}

/**
 * Formats a concise, structured spoken script specifically for `track_order`:
 * 1. "Here is the current status of your latest order."
 * 2. Restaurant name
 * 3. Status
 * 4. Items ordered
 * 5. Total amount
 * 6. Delivery time (if active)
 * 7. Delivering to / Delivered to address
 * 8. Next-step closing line ("I will let you know once the restaurant accepts and starts preparing.")
 */
export function formatTrackOrderForSpeech(toolCalls?: ToolTrace[]): string | null {
  if (!toolCalls || toolCalls.length === 0) return null;
  const latestTrack = [...toolCalls].reverse().find((t) => t.tool === "track_order" && !t.isError);
  if (!latestTrack || !latestTrack.result || typeof latestTrack.result !== "object") return null;

  const raw = latestTrack.result as TrackOrderLike;
  const order: TrackOrderLike | null =
    raw.status || raw.items?.length
      ? raw
      : raw.latest_order
        ? raw.latest_order
        : raw.orders?.[0] ?? null;

  if (!order) return null;

  const statusRaw = (order.status ?? "").toUpperCase();
  const statusWords = statusRaw ? statusRaw.replace(/_/g, " ").toLowerCase() : "";
  const parts: string[] = ["Here is the current status of your latest order."];

  if (order.restaurant?.name) {
    parts.push(`Restaurant: ${order.restaurant.name}.`);
  }
  if (statusWords) {
    parts.push(`Status: ${statusWords}.`);
  }
  if (order.items && order.items.length > 0) {
    const itemList = order.items
      .filter((i) => i.name)
      .map((i) => `${i.quantity ?? 1} ${i.name}`)
      .join(", ");
    if (itemList) {
      parts.push(`Item ordered: ${itemList}.`);
    }
  }
  if (order.total !== undefined && order.total !== null) {
    parts.push(`Total amount: ${order.total} rupees.`);
  }
  if (
    order.eta_minutes !== undefined &&
    order.eta_minutes !== null &&
    statusRaw !== "DELIVERED" &&
    statusRaw !== "CANCELLED"
  ) {
    parts.push(`Delivery time: about ${order.eta_minutes} minutes.`);
  }
  if (order.delivery_address) {
    const prefix = statusRaw === "DELIVERED" ? "Delivered to" : "Delivering to";
    parts.push(`${prefix}: ${order.delivery_address}.`);
  }

  switch (statusRaw) {
    case "PLACED":
      parts.push("I will let you know once the restaurant accepts and starts preparing.");
      break;
    case "ACCEPTED":
      parts.push("I will let you know once the restaurant starts preparing.");
      break;
    case "PREPARING":
      parts.push("I will let you know once it is out for delivery.");
      break;
    case "OUT_FOR_DELIVERY":
      parts.push("Your order is on the way and will arrive shortly.");
      break;
    case "DELIVERED":
      parts.push("It has been delivered to your address. Enjoy your meal.");
      break;
    case "CANCELLED":
      if (order.refund_amount !== undefined && order.refund_amount !== null) {
        parts.push(
          `Refund amount is ${order.refund_amount} rupees after a ${order.cancellation_fee ?? 0} rupees cancellation fee.`
        );
      }
      break;
    default:
      break;
  }

  return parts.join(" ");
}

/**
 * Returns the exact spoken text for an assistant message:
 * - For `track_order`, returns the concise structured order summary.
 * - For all other turns, cleans the assistant text and appends any non-duplicate follow-up question.
 */
export function buildSpokenReply(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  spokenQuestion?: string | null
): string {
  const trackScript = formatTrackOrderForSpeech(toolCalls);
  if (trackScript) return trackScript;
  return formatTextForSpeech([content, spokenQuestion].filter(Boolean).join(". "));
}

function alreadyAsksQuestion(content: string): boolean {
  const tail = content.trim().slice(-220);
  if (tail.includes("?")) return true;
  return /\b(would you like|shall i|do you want|want me to|should i|ready to place|confirm)\b/i.test(
    tail
  );
}

/**
 * Generates contextual, human-like follow-up questions and quick-reply buttons
 * matching the latest MCP tool action (order placement, preview, tracking, cancellation, search).
 */
export function buildFollowUp(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  dishes: InlineDishRec[]
): FollowUpSuggestion {
  const hasQuestion = alreadyAsksQuestion(content);

  if (!toolCalls || toolCalls.length === 0) {
    return { displayQuestion: null, spokenQuestion: null, actions: [] };
  }

  // Inspect latest successful tool call
  const latest = [...toolCalls].reverse().find((t) => !t.isError);
  if (!latest) {
    return {
      displayQuestion: hasQuestion ? null : "Would you like me to find a safer alternative?",
      spokenQuestion: hasQuestion ? null : "Would you like me to find a safer alternative?",
      actions: [
        { label: "Find safe alternatives", prompt: "Show safe dishes matching my profile" },
        { label: "Show my cart", prompt: "Show my cart" },
      ],
    };
  }

  if (latest.tool === "place_order") {
    const q = "Would you like to track your order or cancel it?";
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: "Track my order", prompt: "Track my latest order" },
        { label: "Cancel my order", prompt: "Cancel my latest order" },
        { label: "Order something else", prompt: "Show popular dishes near me" },
      ],
    };
  }

  if (latest.tool === "preview_order") {
    const q = "Should I confirm and place this order, or would you like to make changes?";
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: "Yes, place order", prompt: "Yes, confirm and place my order" },
        { label: "Show my cart", prompt: "Show my cart" },
        { label: "No, cancel", prompt: "Do not place the order yet" },
      ],
    };
  }

  if (latest.tool === "track_order") {
    const result = latest.result as {
      status?: string;
      latest_order?: { status?: string };
      orders?: Array<{ status?: string }>;
    } | null;
    const status =
      result?.status ?? result?.latest_order?.status ?? result?.orders?.[0]?.status ?? "";
    const cancellable =
      status === "PLACED" || status === "ACCEPTED" || status === "PREPARING";
    const feePct = status === "PREPARING" ? 40 : status === "ACCEPTED" ? 15 : 5;
    const q = cancellable
      ? `Would you like to cancel this order (${feePct}% fee applies in ${status.toLowerCase()} stage), or keep tracking it?`
      : "Would you like to refresh the status or order something else?";
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: cancellable
        ? [
            { label: "Cancel my order", prompt: "Cancel my latest order" },
            { label: "Refresh status", prompt: "Track my latest order" },
            { label: "Order something else", prompt: "Find something tasty to eat" },
          ]
        : [
            { label: "Refresh status", prompt: "Track my latest order" },
            { label: "Order something else", prompt: "Show top rated dishes near me" },
          ],
    };
  }

  if (latest.tool === "cancel_order") {
    const result = latest.result as {
      refund_amount?: number;
      cancellation_fee?: number;
      cancellation_fee_pct?: number;
    } | null;
    const refundSummary =
      result?.refund_amount !== undefined
        ? ` ₹${result.refund_amount} will be refunded after a ₹${result.cancellation_fee ?? 0} (${result.cancellation_fee_pct ?? 0}%) fee.`
        : "";
    const q = `Your order is cancelled.${refundSummary} Would you like to order something else?`;
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: "Find biryani nearby", prompt: "Show top rated biryani options near me" },
        { label: "Light veg meal", prompt: "Find a light vegetarian meal under ₹300" },
      ],
    };
  }

  if (latest.tool === "add_to_cart" || latest.tool === "view_cart") {
    const result = latest.result as { items?: unknown[] } | null;
    const hasItems = (result?.items?.length ?? 0) > 0;
    if (!hasItems) {
      const q = "Your cart is empty. What would you like to order?";
      return {
        displayQuestion: hasQuestion ? null : q,
        spokenQuestion: hasQuestion ? null : q,
        actions: [
          { label: "Spicy veg under ₹300", prompt: "Find spicy vegetarian food under ₹300" },
          { label: "Best biryani nearby", prompt: "Show top rated biryani options near me" },
        ],
      };
    }
    const q = "Would you like to place this order now, or add another item?";
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: "Place my order", prompt: "Place my order" },
        { label: "Make it two", prompt: "Make it two" },
        { label: "Show my cart", prompt: "Show my cart" },
      ],
    };
  }

  if (latest.tool === "search_restaurants" || latest.tool === "get_menu") {
    const first = dishes[0];
    const q = first
      ? "Would you like me to add any of these dishes to your cart, or look for something else?"
      : "Would you like to try a different cuisine, budget, or spice level?";
    const actions: FollowUpAction[] = first
      ? [
          { label: `Add ${first.name}`, prompt: `Add ${first.name} from ${first.restaurantName} to my cart` },
          { label: "Something less spicy", prompt: "Show something less spicy" },
          { label: "Show my cart", prompt: "Show my cart" },
        ]
      : [
          { label: "Under ₹300", prompt: "Show veg options under ₹300" },
          { label: "Light Jain lunch", prompt: "Find a light Jain lunch near me" },
        ];
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions,
    };
  }

  return { displayQuestion: null, spokenQuestion: null, actions: [] };
}

/**
 * Selects the most natural-sounding available voice matching the user's selected language.
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const target = lang.toLowerCase();
  const baseLang = target.split("-")[0];

  const score = (v: SpeechSynthesisVoice): number => {
    const vLang = (v.lang || "").toLowerCase();
    const vName = (v.name || "").toLowerCase();
    let s = 0;
    if (vLang === target) s += 100;
    else if (vLang.startsWith(baseLang)) s += 60;
    if (/natural|neural|online/.test(vName)) s += 30;
    if (/google|neerja|heera|ravi|samantha|aria|jenny/.test(vName)) s += 20;
    if (v.localService) s += 2;
    return s;
  };

  const ranked = [...voices].sort((a, b) => score(b) - score(a));
  return score(ranked[0]) > 0 ? ranked[0] : voices[0];
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export interface SpeakerState {
  isSupported: boolean;
  isSpeaking: boolean;
  activeMessageId: string | null;
}

export class GenieSpeaker {
  private activeMessageId: string | null = null;
  private isSpeaking = false;
  private listeners = new Set<(state: SpeakerState) => void>();

  public getState(): SpeakerState {
    return {
      isSupported: isSpeechSynthesisSupported(),
      isSpeaking: this.isSpeaking,
      activeMessageId: this.activeMessageId,
    };
  }

  public subscribe(fn: (state: SpeakerState) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public speak(text: string, options: { messageId?: string; lang?: VoiceLanguage; rate?: number } = {}): void {
    if (!isSpeechSynthesisSupported()) return;
    const clean = formatTextForSpeech(text);
    if (!clean) return;

    this.stop();

    try {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(clean);
      const lang = options.lang ?? "en-IN";
      utterance.lang = lang;
      // Snappy conversational speed (default 1.28x — noticeably faster & clearer than 1.0x).
      utterance.rate = options.rate ?? 1.28;
      utterance.pitch = 1.0;

      const voice = selectBestVoice(synth.getVoices(), lang);
      if (voice) utterance.voice = voice;

      const msgId = options.messageId ?? null;
      this.activeMessageId = msgId;
      this.isSpeaking = true;
      this.emit();

      utterance.onend = () => {
        if (this.activeMessageId === msgId) {
          this.activeMessageId = null;
          this.isSpeaking = false;
          this.emit();
        }
      };

      utterance.onerror = () => {
        if (this.activeMessageId === msgId) {
          this.activeMessageId = null;
          this.isSpeaking = false;
          this.emit();
        }
      };

      synth.speak(utterance);
    } catch {
      this.activeMessageId = null;
      this.isSpeaking = false;
      this.emit();
    }
  }

  public stop(): void {
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.isSpeaking || this.activeMessageId !== null) {
      this.isSpeaking = false;
      this.activeMessageId = null;
      this.emit();
    }
  }

  private emit(): void {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }
}
