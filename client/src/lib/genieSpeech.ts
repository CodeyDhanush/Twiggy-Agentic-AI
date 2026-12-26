import type { IndianLanguageCode } from "../i18n/languages";
import { translate } from "../i18n/translations";
import type { ToolTrace } from "../types";
import type { InlineDishRec } from "./extractMessageDishes";
import type { VoiceLanguage } from "./voiceSession";

export interface FollowUpAction {
  label: string;
  prompt: string;
}

export interface FollowUpSuggestion {
  displayQuestion: string | null;
  spokenQuestion: string | null;
  actions: FollowUpAction[];
}

/**
 * Cleans markdown and internal IDs so browser TTS reads Genie replies naturally in any Indian language.
 */
export function formatTextForSpeech(raw: string, lang: IndianLanguageCode = "en-IN"): string {
  if (!raw) return "";
  let s = raw;
  const rupeesWord = translate(lang, "trackRupees");

  // Remove confirmation IDs and raw dish/restaurant codes that sound robotic aloud.
  s = s.replace(/\bcfm_[A-Za-z0-9_-]+\b/g, "");
  s = s.replace(/\s*\(\s*(?:D\d{3,5}|R\d{2,4})\s*\)/gi, "");
  s = s.replace(/`(?:D\d{3,5}|R\d{2,4})`/gi, "");
  s = s.replace(/\b(?:D\d{4}|R\d{3})\b/g, "");

  // Convert currency & shorthand into the selected language's spoken form.
  s = s.replace(/₹\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g, `$1 ${rupeesWord}`);
  s = s.replace(/~\s*(\d+)\s*mins?\b/gi, (_, m) => translate(lang, "trackAboutMins", { eta: m }));
  s = s.replace(/\b(\d+)\s*mins?\b/gi, "$1 minutes");
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*km\b/gi, "$1 km");
  s = s.replace(/×/g, " ");
  s = s.replace(/&/g, " ");

  // Strip markdown formatting, code fences, bullet markers, and emojis.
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

function localizeStatus(statusRaw: string, lang: IndianLanguageCode): string {
  switch (statusRaw) {
    case "PLACED":
      return translate(lang, "statusPlaced");
    case "ACCEPTED":
      return translate(lang, "statusAccepted");
    case "PREPARING":
      return translate(lang, "statusPreparing");
    case "OUT_FOR_DELIVERY":
      return translate(lang, "statusOutForDelivery");
    case "DELIVERED":
      return translate(lang, "statusDelivered");
    case "CANCELLED":
      return translate(lang, "statusCancelled");
    default:
      return statusRaw.replace(/_/g, " ").toLowerCase();
  }
}

/**
 * Formats a concise, structured spoken script for `track_order` strictly in the user's selected Indian language.
 */
export function formatTrackOrderForSpeech(
  toolCalls?: ToolTrace[],
  lang: IndianLanguageCode = "en-IN"
): string | null {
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
  const statusWords = statusRaw
    ? lang === "en-IN"
      ? statusRaw.replace(/_/g, " ").toLowerCase()
      : localizeStatus(statusRaw, lang)
    : "";
  const parts: string[] = [translate(lang, "trackIntro")];

  if (order.restaurant?.name) {
    parts.push(`${translate(lang, "trackRestaurant")}: ${order.restaurant.name}.`);
  }
  if (statusWords) {
    parts.push(`${translate(lang, "trackStatus")}: ${statusWords}.`);
  }
  if (order.items && order.items.length > 0) {
    const itemList = order.items
      .filter((i) => i.name)
      .map((i) => `${i.quantity ?? 1} ${i.name}`)
      .join(", ");
    if (itemList) {
      parts.push(`${translate(lang, "trackItemOrdered")}: ${itemList}.`);
    }
  }
  if (order.total !== undefined && order.total !== null) {
    parts.push(`${translate(lang, "trackTotalAmount")}: ${order.total} ${translate(lang, "trackRupees")}.`);
  }
  if (
    order.eta_minutes !== undefined &&
    order.eta_minutes !== null &&
    statusRaw !== "DELIVERED" &&
    statusRaw !== "CANCELLED"
  ) {
    parts.push(`${translate(lang, "trackDeliveryTime")}: ${translate(lang, "trackAboutMins", { eta: order.eta_minutes })}.`);
  }
  if (order.delivery_address) {
    const prefix = statusRaw === "DELIVERED" ? translate(lang, "trackDeliveredTo") : translate(lang, "trackDeliveringTo");
    parts.push(`${prefix}: ${order.delivery_address}.`);
  }

  switch (statusRaw) {
    case "PLACED":
      parts.push(translate(lang, "trackClosePlaced"));
      break;
    case "ACCEPTED":
      parts.push(translate(lang, "trackCloseAccepted"));
      break;
    case "PREPARING":
      parts.push(translate(lang, "trackClosePreparing"));
      break;
    case "OUT_FOR_DELIVERY":
      parts.push(translate(lang, "trackCloseOut"));
      break;
    case "DELIVERED":
      parts.push(translate(lang, "trackCloseDelivered"));
      break;
    case "CANCELLED":
      if (order.refund_amount !== undefined && order.refund_amount !== null) {
        parts.push(
          translate(lang, "trackRefundLine", {
            refund: order.refund_amount,
            fee: order.cancellation_fee ?? 0,
          })
        );
      }
      break;
    default:
      break;
  }

  return parts.join(" ");
}

export function buildSpokenReply(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  spokenQuestion?: string | null,
  lang: IndianLanguageCode = "en-IN"
): string {
  const trackScript = formatTrackOrderForSpeech(toolCalls, lang);
  if (trackScript) return trackScript;
  return formatTextForSpeech([content, spokenQuestion].filter(Boolean).join(". "), lang);
}

function alreadyAsksQuestion(content: string): boolean {
  const tail = content.trim().slice(-220);
  if (tail.includes("?")) return true;
  return /\b(would you like|shall i|do you want|want me to|should i|ready to place|confirm)\b/i.test(
    tail
  );
}

/**
 * Generates contextual follow-up questions and quick-reply buttons strictly in the selected Indian language.
 */
export function buildFollowUp(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  dishes: InlineDishRec[],
  lang: IndianLanguageCode = "en-IN"
): FollowUpSuggestion {
  const hasQuestion = alreadyAsksQuestion(content);

  if (!toolCalls || toolCalls.length === 0) {
    return { displayQuestion: null, spokenQuestion: null, actions: [] };
  }

  const latest = [...toolCalls].reverse().find((t) => !t.isError);
  if (!latest) {
    const q = translate(lang, "fuSearchQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuLightVeg"), prompt: "Show safe dishes matching my profile" },
        { label: translate(lang, "fuShowCart"), prompt: "Show my cart" },
      ],
    };
  }

  if (latest.tool === "place_order") {
    const q = translate(lang, "fuPlacedQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuTrackOrder"), prompt: "Track my latest order" },
        { label: translate(lang, "fuCancelOrder"), prompt: "Cancel my latest order" },
        { label: translate(lang, "fuOrderElse"), prompt: "Show popular dishes near me" },
      ],
    };
  }

  if (latest.tool === "preview_order") {
    const q = translate(lang, "fuPreviewQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuYesPlace"), prompt: "Yes, confirm and place my order" },
        { label: translate(lang, "fuShowCart"), prompt: "Show my cart" },
        { label: translate(lang, "fuNoCancel"), prompt: "Do not place the order yet" },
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
      ? translate(lang, "fuTrackCancellable", {
          fee: feePct,
          status: status.toLowerCase(),
        })
      : translate(lang, "fuTrackActive");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: cancellable
        ? [
            { label: translate(lang, "fuCancelOrder"), prompt: "Cancel my latest order" },
            { label: translate(lang, "fuRefreshStatus"), prompt: "Track my latest order" },
            { label: translate(lang, "fuOrderElse"), prompt: "Find something tasty to eat" },
          ]
        : [
            { label: translate(lang, "fuRefreshStatus"), prompt: "Track my latest order" },
            { label: translate(lang, "fuOrderElse"), prompt: "Show top rated dishes near me" },
          ],
    };
  }

  if (latest.tool === "cancel_order") {
    const result = latest.result as {
      refund_amount?: number;
      cancellation_fee?: number;
    } | null;
    const refundLine =
      result?.refund_amount !== undefined
        ? ` ${translate(lang, "trackRefundLine", {
            refund: result.refund_amount,
            fee: result.cancellation_fee ?? 0,
          })}`
        : "";
    const q = `${translate(lang, "fuCancelledQuestion")}${refundLine}`;
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuFindBiryani"), prompt: "Show top rated biryani options near me" },
        { label: translate(lang, "fuLightVeg"), prompt: "Find a light vegetarian meal under ₹300" },
      ],
    };
  }

  if (latest.tool === "add_to_cart" || latest.tool === "view_cart") {
    const result = latest.result as { items?: unknown[] } | null;
    const hasItems = (result?.items?.length ?? 0) > 0;
    if (!hasItems) {
      const q = translate(lang, "cartEmptyTitle");
      return {
        displayQuestion: hasQuestion ? null : q,
        spokenQuestion: hasQuestion ? null : q,
        actions: [
          { label: translate(lang, "promptSpicyTitle"), prompt: "Find spicy vegetarian food under ₹300" },
          { label: translate(lang, "fuFindBiryani"), prompt: "Show top rated biryani options near me" },
        ],
      };
    }
    const q = translate(lang, "fuCartQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuPlaceOrder"), prompt: "Place my order" },
        { label: translate(lang, "fuMakeItTwo"), prompt: "Make it two" },
        { label: translate(lang, "fuShowCart"), prompt: "Show my cart" },
      ],
    };
  }

  if (latest.tool === "search_restaurants" || latest.tool === "get_menu") {
    const first = dishes[0];
    const q = translate(lang, "fuSearchQuestion");
    const actions: FollowUpAction[] = first
      ? [
          {
            label: translate(lang, "fuAddItem", { name: first.name }),
            prompt: `Add ${first.name} from ${first.restaurantName} to my cart`,
          },
          { label: translate(lang, "fuLessSpicy"), prompt: "Show something less spicy" },
          { label: translate(lang, "fuShowCart"), prompt: "Show my cart" },
        ]
      : [
          { label: translate(lang, "promptSpicyTitle"), prompt: "Show veg options under ₹300" },
          { label: translate(lang, "promptJainTitle"), prompt: "Find a light Jain lunch near me" },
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
 * Selects a matching voice STRICTLY for the user's selected Indian language.
 * Returns `null` if no voice for that language is installed on the device so we never
 * silently fall back to reading Tamil/Telugu/Hindi text with an English voice!
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const target = lang.toLowerCase();
  const baseLang = target.split("-")[0];

  const matching = voices.filter((v) => {
    const vLang = (v.lang || "").toLowerCase();
    return vLang === target || vLang.startsWith(`${baseLang}-`) || vLang === baseLang;
  });

  if (matching.length === 0) return null;

  const score = (v: SpeechSynthesisVoice): number => {
    const vLang = (v.lang || "").toLowerCase();
    const vName = (v.name || "").toLowerCase();
    let s = 0;
    if (vLang === target) s += 100;
    else s += 60;
    if (/natural|neural|online/.test(vName)) s += 30;
    if (/google|neerja|heera|ravi|pallavi|shruti|mohan|valluvar|kalpana|midhun|sobha|tanishaa|aarohi|dhwani/.test(vName)) {
      s += 20;
    }
    if (v.localService) s += 2;
    return s;
  };

  matching.sort((a, b) => score(b) - score(a));
  return matching[0];
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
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

  public speak(
    text: string,
    options: {
      messageId?: string;
      lang?: VoiceLanguage;
      rate?: number;
      onMissingVoice?: (lang: VoiceLanguage) => void;
    } = {}
  ): void {
    if (!isSpeechSynthesisSupported()) return;
    const lang = options.lang ?? "en-IN";
    const clean = formatTextForSpeech(text, lang);
    if (!clean) return;

    this.stop();

    try {
      const synth = window.speechSynthesis;
      const voices = synth.getVoices();
      const matchedVoice = selectBestVoice(voices, lang);

      // Never speak a non-English Indian language using an unrelated English voice!
      if (lang !== "en-IN" && voices.length > 0 && !matchedVoice) {
        options.onMissingVoice?.(lang);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = lang;
      // Snappy conversational speed (default 1.28x).
      utterance.rate = options.rate ?? 1.28;
      utterance.pitch = 1.0;

      if (matchedVoice) utterance.voice = matchedVoice;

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
